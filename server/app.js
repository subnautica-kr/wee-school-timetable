import { forced } from './lastAdmin.js';
import { audit } from './audit.js';
import { fail } from './fail.js';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import rateLimit from 'express-rate-limit';
import { secret } from './db.js';
import { authRouter } from './routes/auth.js';
import { signupRouter } from './routes/signup.js';
import { adminRouter } from './routes/admin.js';
import { orgRouter } from './routes/org.js';
import { auditRouter } from './routes/audit-log.js';
import { rosterRouter } from './routes/roster.js';
import { schoolRouter } from './routes/school.js';
import { loadsRouter } from './routes/loads.js';
import { schoolSetupRouter } from './routes/schoolSetup.js';
import { pinsRouter } from './routes/pins.js';
import { rulesRouter } from './routes/rules.js';
import { timetablesRouter } from './routes/timetables.js';
import { gridExcelRouter } from './routes/gridExcel.js';
import { attendanceRouter } from './routes/attendance.js';
import { softWeightsRouter } from './routes/soft-weights.js';
import { substituteRouter } from './routes/substitute.js';
import { bookingRouter } from './routes/booking.js';
import { exportRouter } from './routes/export.js';
import { backupRouter } from './routes/backup.js';
import { trashRouter } from './routes/trash.js';
import { notificationsRouter } from './routes/notifications.js';
import { meRouter } from './routes/me.js';
import { linkRequestRouter } from './routes/linkRequest.js';
import { boardRouter, recordServerError } from './routes/board.js';
import { transferRouter } from './routes/transfer.js';
import { preCompressed } from './precompressed.js';
import { t } from '../shared/text/index.js';
import { wordsScope } from './words.js';

const PgStore = connectPgSimple(session);
const here = path.dirname(fileURLToPath(import.meta.url));

export function createApp(pool, opts = {}) {
  const app = express();
  app.disable('x-powered-by');
  // HTTPS 프록시 뒤 전제로 기본 1단. TRUST_PROXY: 숫자(단수) · true/false · loopback 같은 이름·주소 목록.
  const tp = process.env.TRUST_PROXY ?? '1';
  app.set('trust proxy', /^\d+$/.test(tp) ? Number(tp) : tp === 'true' ? true : tp === 'false' ? false : tp);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // Mantine 은 인라인 스타일을 쓴다
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          workerSrc: ["'self'", 'blob:'],
        },
      },
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  // NUL 글자(\u0000)는 Postgres text·jsonb 가 못 받아 500 이 난다 — 들어오는 문에서 400 으로
  const hasNul = (v, depth = 0) =>
    depth > 20 ? false
      : typeof v === 'string' ? v.includes('\u0000')
        : v && typeof v === 'object' ? Object.entries(v).some(([k, x]) => k.includes('\u0000') || hasNul(x, depth + 1)) : false;
  app.use((req, res, next) => (hasNul(req.body) || hasNul(req.query) ? res.status(400).json({ error: t('admin.err.bad_input') }) : next()));

  // 건강 확인(런6) — `/` 는 서버만 본다(Render 가 보는 주소라 그대로 둔다). 이 주소는 DB 에 짧은 쿼리를 날려 실패·시간 초과면 503.
  app.get('/healthz/db', async (req, res) => {
    let timer;
    try {
      await Promise.race([
        pool.query('SELECT 1'),
        new Promise((_, no) => { timer = setTimeout(() => no(new Error('timeout')), opts.dbCheckMs ?? 2000); }),
      ]);
      res.set('Cache-Control', 'no-store').json({ ok: true });
    } catch { res.set('Cache-Control', 'no-store').status(503).json({ ok: false }); } finally { clearTimeout(timer); }
  });

  const sessionSecret = secret('SESSION_SECRET') || (opts.testMode ? 'test-secret' : null);
  if (!sessionSecret) throw new Error(t('admin.srv_boot.no_session_secret'));
  app.use(
    session({
      store: new PgStore({ pool, tableName: 'session', pruneSessionInterval: 60 * 15 }),
      secret: sessionSecret.split(','), // 쉼표로 여러 개 — 앞이 새 키, 뒤는 옛 키(교체용)
      name: 'sid',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: opts.cookieSecure ?? process.env.COOKIE_SECURE !== 'false',
      },
    }),
  );

  // CSRF: 세션에 든 토큰을 헤더로 되돌려 받는다(상태를 바꾸는 요청만)
  app.use((req, res, next) => {
    if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const sent = req.get('x-csrf-token') || '';
    const a = Buffer.from(sent);
    const b = Buffer.from(req.session.csrf);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      // 세션이 바뀌었거나 끊긴 것 — 화면이 로그인으로 보낸다(T-1342). 지금 세션의 토큰을 실어 그 로그인 요청이 옛 토큰으로 또 막히지 않게(T-1349 · /auth/session 이 주는 것과 같은 값)
      return res.status(403).json({ error: t('admin.srv_app.csrf_bad'), session: 'csrf', csrf: req.session.csrf });
    }
    next();
  });

  // API 응답은 개인·기관 자료라 브라우저·중간 캐시에 남기지 않는다
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  const apiLimit = rateLimit({ windowMs: 60_000, limit: opts.apiLimit ?? 300, standardHeaders: true, legacyHeaders: false, message: { error: t('common.api.too_many') } });
  app.use('/api', apiLimit);
  app.use('/api', wordsScope(pool)); // 서버가 만드는 글도 그 학교가 고른 낱말로(T-1364)

  app.use('/api/auth', authRouter(pool, opts));
  app.use('/api/signup', signupRouter(pool, opts));
  app.use('/api/admin', adminRouter(pool));
  app.use('/api/notifications', notificationsRouter(pool));
  app.use('/api/me', meRouter(pool));
  app.use('/api/link-requests', linkRequestRouter(pool)); // 본인에게 온 연결 요청(T-1440)
  app.use('/api/board', boardRouter(pool));
  // 지난(보관) 학기 자료 고치기는 막지 않고 되묻는다 — 409 needConfirm, 화면이 force 를 실어 다시 보내면 허용(T-1368)
  app.use('/api/orgs/:orgId/timetables/:tid', async (req, res, next) => {
    if (!req.session?.userId || String(req.session.orgId) !== req.params.orgId) return next(); // 남의 학교·세션 없음은 되묻지 않고 뒤 권한 길목(401·404)으로
    if (req.method === 'GET' || req.method === 'HEAD' || !/^\d+$/.test(req.params.tid) || !/^\d+$/.test(req.params.orgId)) return next();
    try {
      const { rows } = await pool.query(`SELECT 1 FROM timetable tt JOIN term t ON t.id = tt.term_id WHERE tt.id = $1 AND tt.org_id = $2 AND t.status = '보관'`, [req.params.tid, req.params.orgId]); // 문구-예외: 저장 값
      if (rows[0] && forced(req) && req.session?.userId) await audit(pool, { orgId: Number(req.params.orgId), userId: req.session?.userId ?? null, action: 'archived.force_edit', table: 'timetable', rowId: Number(req.params.tid), after: { method: req.method, path: req.originalUrl.split('?')[0] } }); // 지난 학기를 확인받고 고친 기록
      return rows[0] && !forced(req) ? fail(res, 409, 'admin.srv_app.archived_tt', undefined, { needConfirm: true, archived: true }) : next();
    } catch (e) { return next(e); }
  });
  // 보관 학기의 시수·고정 핀·반도 id 로 직접 고치기 거부(같은 409)
  const ARCHIVED_SQL = {
    loads: `SELECT 1 FROM teaching_load x JOIN term t ON t.id = x.term_id WHERE x.id = $1 AND x.org_id = $2 AND t.status = '보관'`, // 문구-예외: 저장 값
    pins: `SELECT 1 FROM pin x JOIN term t ON t.id = x.term_id WHERE x.id = $1 AND x.org_id = $2 AND t.status = '보관'`, // 문구-예외: 저장 값
    classrooms: `SELECT 1 FROM classroom x JOIN term t ON t.id = x.term_id WHERE x.id = $1 AND x.org_id = $2 AND t.status = '보관'`, // 문구-예외: 저장 값
  };
  app.use('/api/orgs/:orgId/:kind/:id', async (req, res, next) => {
    const sql = Object.hasOwn(ARCHIVED_SQL, req.params.kind) && ARCHIVED_SQL[req.params.kind];
    if (!req.session?.userId || String(req.session.orgId) !== req.params.orgId) return next(); // 남의 학교·세션 없음은 되묻지 않고 뒤 권한 길목(401·404)으로
    if (!sql || req.method === 'GET' || req.method === 'HEAD' || !/^\d+$/.test(req.params.id) || !/^\d+$/.test(req.params.orgId)) return next();
    if (req.params.kind === 'classrooms' && req.method === 'DELETE') return next(); // 보관 학기 반 지우기는 되묻지 않고 거절한다(cascade.js · T-1678)
    try {
      const { rows } = await pool.query(sql, [req.params.id, req.params.orgId]);
      if (rows[0] && forced(req) && req.session?.userId) await audit(pool, { orgId: Number(req.params.orgId), userId: req.session?.userId ?? null, action: 'archived.force_edit', table: req.params.kind, rowId: Number(req.params.id), after: { method: req.method, path: req.originalUrl.split('?')[0] } });
      return rows[0] && !forced(req) ? fail(res, 409, 'admin.srv_app.archived', undefined, { needConfirm: true, archived: true }) : next();
    } catch (e) { return next(e); }
  });
  app.use('/api/orgs/:orgId/roster', rosterRouter(pool));
  app.use('/api/orgs/:orgId', auditRouter(pool));
  app.use('/api/orgs/:orgId', orgRouter(pool));
  app.use('/api/orgs/:orgId', schoolRouter(pool));
  app.use('/api/orgs/:orgId', loadsRouter(pool));
  app.use('/api/orgs/:orgId', schoolSetupRouter(pool));
  app.use('/api/orgs/:orgId', pinsRouter(pool));
  app.use('/api/orgs/:orgId', rulesRouter(pool));
  app.use('/api/orgs/:orgId', timetablesRouter(pool));
  app.use('/api/orgs/:orgId', gridExcelRouter(pool));
  app.use('/api/orgs/:orgId', attendanceRouter(pool));
  app.use('/api/orgs/:orgId', softWeightsRouter(pool));
  app.use('/api/orgs/:orgId', substituteRouter(pool, opts));
  app.use('/api/orgs/:orgId', bookingRouter(pool));
  app.use('/api/orgs/:orgId', transferRouter(pool)); // 전출 요청(T-1322b①)
  app.use('/api/orgs/:orgId', exportRouter(pool));
  app.use('/api/orgs/:orgId', backupRouter(pool));
  app.use('/api/orgs/:orgId', trashRouter(pool));

  app.use('/api', (req, res) => res.status(404).json({ error: t('admin.err.not_found') }));

  // 화면 파일 — 해시 붙은 assets 는 1년 캐시
  const dist = process.env.WEB_DIST || path.join(here, '..', 'web', 'dist');
  app.use('/assets', preCompressed(path.join(dist, 'assets')));
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(preCompressed(dist));
  app.use(express.static(dist, { index: false }));
  // SPA 폴백도 index.html.br/.gz 가 있으면 압축본으로(주소는 index.html 로 바꿔 같은 압축 미들웨어를 탄다)
  const indexPre = preCompressed(dist);
  const indexStatic = express.static(dist, { index: false });
  app.get('*', (req, res, next) => {
    req.url = '/index.html';
    indexPre(req, res, () => indexStatic(req, res, (e) => (e ? next(e) : res.status(404).end())));
  });

  // 오류 — 스택 트레이스는 응답에 내지 않는다
  // eslint-disable-next-line no-unused-vars
  // 500 은 오류 기록에 남기고(서버에서 가린다) 기록 번호를 응답에 싣는다
  app.use(async (err, req, res, next) => {
    console.error(err);
    const status = err.status && err.status < 500 ? err.status : 500;
    const reportId = status === 500 ? await recordServerError(pool, req, err) : null;
    res.status(status).json({ error: t('admin.srv_app.fail'), ...(reportId ? { reportId } : {}) });
  });
  return app;
}
