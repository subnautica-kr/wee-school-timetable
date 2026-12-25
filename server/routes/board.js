import express from 'express';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { registerCleanup } from '../cleanup.js';
import { requireLogin } from '../guard.js';
import { can, ROLES } from '../permissions.js';
import { audit } from '../audit.js';
import { fail } from '../fail.js';
import { notify } from '../notify.js';
import { withTx } from '../link.js';
import { t } from '../../shared/text/index.js';
import { BOARD_KIND, BOARD_VISIBILITY, BOARD_STAGE } from '../../shared/codes.js';

// 도움·요청(요청 보드) 서버 — 기관 경로가 아니라 /api/board 다(총괄관리자는 기관 경로에서 404 라서).
// 글쓴이 이름·번호는 응답에 싣지 않는다 — 학교 이름과 mine(내 글인가)만.
// 보는 사람: 글쓴이 본인(늘) · 공개 범위가 허락한 쪽(아래 VIS).
const KINDS = Object.values(BOARD_KIND);
const VISIBILITIES = Object.values(BOARD_VISIBILITY);
const STAGES = Object.values(BOARD_STAGE);
// 공개 범위 좁히기 — 지금 범위에서 「보는 쪽이 줄기만 하는」 범위들(넓히기는 글쓴이 고치기로 못 한다 · 올리기는 따로)
const NARROW = {
  [BOARD_VISIBILITY.PUBLIC]: [BOARD_VISIBILITY.ORG_AND_SYSADMIN, BOARD_VISIBILITY.ORG_ADMINS, BOARD_VISIBILITY.SYSADMIN],
  [BOARD_VISIBILITY.ORG_AND_SYSADMIN]: [BOARD_VISIBILITY.ORG_ADMINS, BOARD_VISIBILITY.SYSADMIN],
  [BOARD_VISIBILITY.ORG_ADMINS]: [],
  [BOARD_VISIBILITY.SYSADMIN]: [],
};
const SYS = ROLES[0]; // 시스템관리자
const ADMIN = ROLES[1]; // 기관관리자

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

const id = z.coerce.number().int().positive();
const postIn = z.object({
  kind: z.enum(KINDS),
  visibility: z.enum(VISIBILITIES), // 기본값 없음 — 꼭 고른다
  title: z.string().trim().min(1).max(200),
  body: z.string().max(20000).default(''),
  context: z.record(z.string(), z.unknown()).default({}),
  errorReportId: id.optional(), // 오류 기록에서 글쓰기 창을 연 경우 — 그 기록 번호
});

const who = (req) => ({ uid: req.session.userId, orgId: req.session.orgId ?? null, sys: req.session.role === SYS, admin: req.session.role === ADMIN && req.session.orgId != null });

// 보는 줄 조건(p = board_post). 자리표시자 $1 보는 사람 · $2 총괄관리자인가 · $3 기관 관리자인가 · $4 내 학교
const VIS = `(p.author_user_id = $1 OR p.visibility = 'public'
  OR ($2::boolean AND p.visibility IN ('sysadmin','org_and_sysadmin'))
  OR ($3::boolean AND p.org_id = $4 AND p.visibility IN ('org_admins','org_and_sysadmin')))`;
const visArgs = (w) => [w.uid, w.sys, w.admin, w.orgId];

const COLS = `p.id, p.kind, p.visibility, p.stage, p.title, p.body, p.tags, p.group_id AS "groupId", p.context, p.created_at AS "createdAt", p.updated_at AS "updatedAt", p.edited_at AS "editedAt",
  o.name AS "school", (p.author_user_id = $1) AS mine,
  (SELECT count(*)::int FROM board_post c WHERE c.group_id = p.id AND c.deleted_at IS NULL) AS "groupCount",
  (SELECT count(*)::int FROM board_comment k WHERE k.post_id = p.id AND k.deleted_at IS NULL) AS "commentCount"`;

// 세로 순서: 손에 잡힌 글(검토 중·처리 중) → 접수·보류 → 완료
const ORDER = `CASE p.stage WHEN 'reviewing' THEN 0 WHEN 'working' THEN 0 WHEN 'received' THEN 1 WHEN 'hold' THEN 1 ELSE 2 END`;

// SQL 조각 상수(VIS·COLS·ORDER)만 이름으로 끼운다 — 요청 값은 전부 $n 자리표시자
const q = (sql) => sql.replaceAll('{VIS}', VIS).replaceAll('{COLS}', COLS).replaceAll('{ORDER}', ORDER);

const show = (r) => ({ ...r, id: Number(r.id), groupId: r.groupId == null ? null : Number(r.groupId) });

async function findVisible(pool, w, postId) {
  const { rows } = await pool.query(
    q(`SELECT {COLS}, p.org_id AS "orgId", p.author_user_id AS "authorId" FROM board_post p JOIN org o ON o.id = p.org_id WHERE p.id = $5 AND p.deleted_at IS NULL AND {VIS}`),
    [...visArgs(w), postId],
  );
  return rows[0] ?? null;
}

// 총괄관리자는 보이는 글 모두, 기관 관리자는 우리 학교 글 가운데 자기가 볼 수 있는 글만
const mayManage = (w, p) => w.sys || (w.admin && p.orgId != null && String(p.orgId) === String(w.orgId));
// 답글 — 관리할 수 있는 사람 또는 그 글을 쓴 본인(「더 알려 주세요」에 글쓴이가 답한다)
const isAuthor = (w, authorId) => authorId != null && String(authorId) === String(w.uid);
const mayReply = (w, p) => mayManage(w, p) || isAuthor(w, p.authorId);
// 내리기(소프트 삭제) — 글쓴이 본인 · 관리할 수 있는 사람(총괄관리자 · 우리 학교 기관 관리자). 고치기는 글쓴이 본인만.
const mayTakeDown = (w, p, authorId) => isAuthor(w, authorId) || mayManage(w, p);

// 본 일(글·답글 넣기)이 끝난 뒤의 알림·기록 — 실패해도 본 응답은 간다(다시 눌러 두 벌이 생기지 않게)
async function after(fn) {
  try { await fn(); } catch (e) { console.error('board after-step failed', e.message); }
}

// ── 오류 기록(자동 수집) — 서버에서 가린 뒤 싣는다 ─────────────────────────
const MASK = t('board.errlog.mask');
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE = /(?:\+?82[-\s]?)?0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}/g;
const RRN = /\d{6}[-\s]?[1-4]\d{6}/g;
const PERSON_KEY = /("(?:name|userName|loginId|login_id|username|password|phone|tel|email|birth|birthDate)"\s*:\s*)"[^"]*"/gi;
const HONORIFIC = /[가-힣]{2,4}(?=\s?(?:선생님|님|교사|주무관))/g;
const URL_QUERY = /(\/[\w\-./:%]*)\?[^\s'")#\]]*/g;

// 이름·아이디·전화·이메일 같은 개인 정보를 지우고 남긴다. secrets = 그 요청 사람의 이름·아이디(글자 그대로 찾아 가림)
export function scrubText(s, secrets = []) {
  let out = String(s ?? '');
  for (const x of secrets) if (x && String(x).length >= 2) out = out.split(String(x)).join(MASK);
  return out
    .replace(PERSON_KEY, `$1"${MASK}"`)
    .replace(EMAIL, MASK).replace(RRN, MASK).replace(PHONE, MASK)
    .replace(URL_QUERY, '$1')
    .replace(HONORIFIC, MASK);
}

// 직전 요청 경로·화면 이름은 쿼리값을 뺀 경로만
const pathOnly = (s) => String(s ?? '').split('?')[0].slice(0, 200);

async function secretsOf(pool, req) {
  const out = [req.session?.name];
  if (req.session?.userId) {
    try { out.push((await pool.query(`SELECT login_id FROM app_user WHERE id = $1`, [req.session.userId])).rows[0]?.login_id); } catch { /* 가림 보조라 실패해도 본 일은 간다 */ }
  }
  return out.filter(Boolean);
}

export async function saveErrorReport(pool, req, rep) {
  const sec = await secretsOf(pool, req);
  const sc = (x, n) => scrubText(x, sec).slice(0, n);
  const recent = (Array.isArray(rep.recent) ? rep.recent : []).slice(-20).map((x) => sc(pathOnly(x), 200));
  const { rows } = await pool.query(
    `INSERT INTO error_report (org_id, user_id, message, stack, screen, version, ua, recent) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [req.session?.orgId ?? null, req.session?.userId ?? null, sc(rep.message, 2000), rep.stack ? sc(rep.stack, 8000) : null,
      rep.screen ? sc(pathOnly(rep.screen), 300) : null, rep.version ? sc(rep.version, 50) : null, sc(req.get('user-agent') ?? '', 300), JSON.stringify(recent)],
  );
  return Number(rows[0].id);
}

// 서버 500 — app.js 오류 처리가 부른다. 기록하다 실패해도 본 응답은 간다. 폭주하면(1분 30건) 더 안 쓴다.
let serverErrWindow = [];
export async function recordServerError(pool, req, err) {
  try {
    const now = Date.now();
    serverErrWindow = serverErrWindow.filter((x) => now - x < 60_000);
    if (serverErrWindow.length >= 30) return null;
    serverErrWindow.push(now);
    return await saveErrorReport(pool, req, { message: err?.message || String(err), stack: err?.stack, screen: `${req.method} ${req.originalUrl}`, recent: [] });
  } catch (e) {
    console.error('error report save failed', e.message);
    return null;
  }
}

const errIn = z.object({
  message: z.string().trim().min(1).max(4000),
  stack: z.string().max(20000).optional(),
  screen: z.string().max(500).optional(),
  version: z.string().max(100).optional(),
  recent: z.array(z.string().max(500)).max(100).default([]),
});

// ── 첨부 ──────────────────────────────────────────────
export const ATTACH_MAX = 10 * 1024 * 1024;
const ATTACH_PER_POST = 5;
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', hwpx: 'application/vnd.hancom.hwpx', pdf: 'application/pdf', txt: 'text/plain; charset=utf-8' };
const startsWith = (b, bytes) => bytes.every((x, i) => b[i] === x);
// 이름 끝 글자만 믿지 않고 첫 바이트로도 본다
function sniffOk(ext, b) {
  if (ext === 'png') return startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (ext === 'jpg' || ext === 'jpeg') return startsWith(b, [0xff, 0xd8, 0xff]);
  if (ext === 'pdf') return startsWith(b, [0x25, 0x50, 0x44, 0x46, 0x2d]);
  if (ext === 'xlsx') return startsWith(b, [0x50, 0x4b, 0x03, 0x04]) && b.includes('xl/');
  if (ext === 'hwpx') return startsWith(b, [0x50, 0x4b, 0x03, 0x04]) && b.includes('Contents/');
  if (ext === 'txt') return !b.subarray(0, 8192).includes(0);
  return false;
}
const mb = (n) => `${(n / 1048576).toFixed(1)}MB`;
const cleanName = (s) => String(s).replace(/[\\/\u0000-\u001f]/g, '_').replace(/^\.+/, '').slice(0, 120);

// 90일이 지나면 파일 바이트만 비운다(글·첨부 줄은 남는다 — 글에 「보관 기간이 지났어요」) · 글·첨부를 내릴 때도 같은 꼴로 바로 비운다(T-1786)
registerCleanup('board-attachment-90d', async (db, now) => {
  const r = await db.query(`UPDATE board_attachment SET bytes = NULL WHERE bytes IS NOT NULL AND purge_after < $1::timestamptz`, [now]);
  return r.rowCount;
});

// 오류 기록은 90일이 지나면 줄째 지운다(첨부와 같은 보관 기간 · 글에 붙은 기록 번호는 글 쪽 칸이 비워질 뿐 글은 남는다)
registerCleanup('error-report-90d', async (db, now) => {
  const r = await db.query(`DELETE FROM error_report WHERE created_at < $1::timestamptz - interval '90 days'`, [now]);
  return r.rowCount;
});

const guard0 = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (e) { next(e); } };

const words = (s) => [...new Set(String(s).toLowerCase().split(/[^0-9a-z가-힣]+/).filter((x) => x.length >= 2))];

export function boardRouter(pool) {
  const r = express.Router();
  // 오류 기록 — 로그인 전 화면 오류도 받는다(그래서 로그인 검사 앞). 같은 IP 에서 1분 20건까지
  const errLimit = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: t('board.err.errlog_limit') } });
  r.post('/errors', errLimit, guard0(async (req, res) => {
    const p = errIn.safeParse(req.body);
    if (!p.success) return fail(res, 400, 'board.err.bad_input');
    return res.status(201).json({ id: await saveErrorReport(pool, req, p.data) });
  }));
  r.use(requireLogin);
  const bad = (res) => fail(res, 400, 'board.err.bad_input');
  const missing = (res) => fail(res, 404, 'board.err.not_found');
  const guard = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (e) { next(e); } };

  // 목록 — 내가 볼 수 있는 글(거르기: stage · kind · tag · mine=1)
  r.get('/posts', guard(async (req, res) => {
    const p = z.object({
      stage: z.enum(STAGES).optional(), kind: z.enum(KINDS).optional(), tag: z.string().trim().max(30).optional(),
      mine: z.enum(['1']).optional(), limit: z.coerce.number().int().min(1).max(200).default(100),
      offset: z.coerce.number().int().min(0).max(100000).default(0), // 쪽 넘김 — 응답 next 를 그대로 다시 보낸다
    }).safeParse(req.query);
    if (!p.success) return bad(res);
    const w = who(req);
    const d = p.data;
    const { rows } = await pool.query(
      q(`SELECT {COLS} FROM board_post p JOIN org o ON o.id = p.org_id
        WHERE p.deleted_at IS NULL AND {VIS}
          AND ($5::text IS NULL OR p.stage = $5) AND ($6::text IS NULL OR p.kind = $6) AND ($7::text IS NULL OR $7 = ANY(p.tags))
          AND (NOT $8::boolean OR p.author_user_id = $1)
        ORDER BY {ORDER}, p.created_at DESC, p.id DESC LIMIT $9 OFFSET $10`),
      [...visArgs(w), d.stage ?? null, d.kind ?? null, d.tag || null, d.mine === '1', d.limit + 1, d.offset],
    );
    const more = rows.length > d.limit;
    res.json({ items: rows.slice(0, d.limit).map((x) => { const { body, context, ...head } = show(x); return head; }), next: more ? d.offset + d.limit : null });
  }));

  // 비슷한 글 — 제목 낱말이 겹치는 글(내가 볼 수 있는 글 가운데)
  r.get('/similar', guard(async (req, res) => {
    const p = z.object({ title: z.string().trim().min(1).max(200) }).safeParse(req.query);
    if (!p.success) return bad(res);
    const w = who(req);
    const mine = words(p.data.title);
    if (!mine.length) return res.json({ items: [] });
    const { rows } = await pool.query(
      q(`SELECT p.id, p.title, p.stage, p.kind, o.name AS school FROM board_post p JOIN org o ON o.id = p.org_id
        WHERE p.deleted_at IS NULL AND p.group_id IS NULL AND {VIS} ORDER BY p.created_at DESC LIMIT 300`),
      visArgs(w),
    );
    const need = mine.length === 1 ? 1 : 2;
    const items = rows
      .map((x) => ({ ...x, id: Number(x.id), overlap: words(x.title).filter((k) => mine.includes(k)).length }))
      .filter((x) => x.overlap >= need)
      .sort((a, b) => b.overlap - a.overlap)
      .slice(0, 5);
    res.json({ items });
  }));

  // 한 글 + 답글(쓴 사람은 총괄관리자/기관 관리자 구분만) + 묶인 글
  r.get('/posts/:id', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    if (!pid.success) return missing(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    const cm = await pool.query(
      // 딱지는 살아 있는 소속만 — 「기관 관리자」는 그 글의 학교 관리자일 때만(다른 학교·지운 소속 ✗)
      `SELECT c.id, c.body, c.created_at AS "createdAt", c.edited_at AS "editedAt", (c.author_user_id = $2) AS mine,
              EXISTS (SELECT 1 FROM membership m WHERE m.user_id = c.author_user_id AND m.role = $3 AND m.deleted_at IS NULL) AS "bySysadmin",
              EXISTS (SELECT 1 FROM membership m WHERE m.user_id = c.author_user_id AND m.role = $4 AND m.deleted_at IS NULL AND m.org_id = $5) AS "byAdmin"
         FROM board_comment c WHERE c.post_id = $1 AND c.deleted_at IS NULL ORDER BY c.created_at, c.id`,
      [pid.data, w.uid, SYS, ADMIN, post.orgId],
    );
    const kids = await pool.query(
      q(`SELECT p.id, p.title, p.stage FROM board_post p WHERE p.group_id = $5 AND p.deleted_at IS NULL AND {VIS} ORDER BY p.created_at`),
      [...visArgs(w), pid.data],
    );
    const att = await pool.query(
      `SELECT id, file_name AS "fileName", mime, size, (bytes IS NULL) AS purged FROM board_attachment WHERE post_id = $1 AND deleted_at IS NULL ORDER BY id`,
      [pid.data],
    );
    const { orgId, authorId, ...head } = show(post);
    res.json({
      post: { ...head, canManage: mayManage(w, post), canStage: w.sys || (mayManage(w, post) && post.visibility === BOARD_VISIBILITY.ORG_ADMINS), canReply: mayReply(w, post),
        canEdit: isAuthor(w, authorId), narrowTo: isAuthor(w, authorId) ? NARROW[post.visibility] : [], canTakeDown: mayTakeDown(w, post, authorId) },
      comments: cm.rows.map((c) => ({ ...c, id: Number(c.id), canEdit: c.mine, canTakeDown: c.mine || mayManage(w, post) })),
      grouped: kids.rows.map((k) => ({ ...k, id: Number(k.id) })),
      attachments: att.rows.map((a) => ({ ...a, id: Number(a.id) })),
    });
  }));

  // 글쓰기 — 소속 없는 계정·승인 대기 계정은 못 쓴다
  r.post('/posts', guard(async (req, res) => {
    const w = who(req);
    if (w.orgId == null || !can(req.session.role, 'board.write')) return fail(res, 403, 'board.err.no_school');
    const p = postIn.safeParse(req.body);
    if (!p.success) return bad(res);
    const d = p.data;
    const ins = await pool.query(
      `INSERT INTO board_post (org_id, author_user_id, kind, visibility, title, body, context) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [w.orgId, w.uid, d.kind, d.visibility, d.title, d.body, JSON.stringify(d.context)],
    );
    const postId = Number(ins.rows[0].id);
    // 글은 이미 들어갔다 — 뒤 단계가 실패해도 201 을 내 다시 쓰다 두 벌이 되지 않게
    await after(async () => {
      if (d.errorReportId) await pool.query(`UPDATE error_report SET board_post_id = $2 WHERE id = $1 AND user_id = $3 AND board_post_id IS NULL`, [d.errorReportId, postId, w.uid]);
      const text = t('board.notify.new_post', { 제목: d.title });
      if (d.visibility !== BOARD_VISIBILITY.ORG_ADMINS) await notify(pool, { sysadmin: true, kind: 'board.new_post', text, link: `board:${postId}` });
      if (d.visibility !== BOARD_VISIBILITY.SYSADMIN) await notify(pool, { orgId: w.orgId, kind: 'board.new_post', text, link: `board:${postId}` });
    });
    await after(() => audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.post', table: 'board_post', rowId: postId, after: { kind: d.kind, visibility: d.visibility } }));
    res.status(201).json({ id: postId });
  }));

  // 답글 — 총괄관리자 · 기관 관리자(우리 학교 글 가운데 내가 볼 수 있는 글만) · 글쓴이 본인
  r.post('/posts/:id/comments', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ body: z.string().trim().min(1).max(5000) }).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!mayReply(w, post)) return fail(res, 403, 'board.err.forbidden');
    const ins = await pool.query(`INSERT INTO board_comment (post_id, author_user_id, body) VALUES ($1,$2,$3) RETURNING id`, [pid.data, w.uid, p.data.body]);
    // 답글은 이미 들어갔다 — 뒤 단계 실패로 500 을 내 두 번 달리지 않게(글쓰기와 같은 꼴)
    await after(async () => {
      await pool.query(`UPDATE board_post SET updated_at = now() WHERE id = $1`, [pid.data]);
      if (post.authorId != null && String(post.authorId) !== String(w.uid)) {
        await notify(pool, { userId: Number(post.authorId), orgId: post.orgId, kind: 'board.reply', text: t('board.notify.reply', { 제목: post.title }), link: `board:${pid.data}` });
      } else if (post.authorId != null) {
        // 글쓴이 본인이 답했으면 공개 범위대로 관리 쪽에 알린다(새 글 알림과 같은 갈림)
        const text = t('board.notify.author_reply', { 제목: post.title });
        const link = `board:${pid.data}`;
        if (post.visibility !== BOARD_VISIBILITY.ORG_ADMINS) await notify(pool, { sysadmin: true, kind: 'board.author_reply', text, link });
        if (post.visibility !== BOARD_VISIBILITY.SYSADMIN) await notify(pool, { orgId: post.orgId, kind: 'board.author_reply', text, link });
      }
    });
    await after(() => audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.reply', table: 'board_post', rowId: pid.data }));
    res.status(201).json({ id: Number(ins.rows[0].id) });
  }));

  // 글 고치기 — 글쓴이 본인만. 제목·본문(잘못 적은 개인 정보를 지우는 길) · 공개 범위는 좁히기만(T-1786). 기록엔 글을 싣지 않는다(지운 내용이 기록에 남지 않게)
  r.patch('/posts/:id', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ title: postIn.shape.title.optional(), body: z.string().max(20000).optional(), visibility: z.enum(VISIBILITIES).optional() })
      .refine((x) => x.title !== undefined || x.body !== undefined || x.visibility !== undefined).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!isAuthor(w, post.authorId)) return fail(res, 403, 'board.err.edit_not_yours');
    const vis = p.data.visibility ?? post.visibility;
    if (vis !== post.visibility && !NARROW[post.visibility].includes(vis)) return fail(res, 409, 'board.err.widen_forbidden');
    const title = p.data.title ?? post.title;
    const body = p.data.body ?? post.body;
    await pool.query(`UPDATE board_post SET title = $2, body = $3, visibility = $4, edited_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL`, [pid.data, title, body, vis]);
    const narrowed = vis !== post.visibility ? { before: { visibility: post.visibility }, after: { visibility: vis } } : {};
    await after(() => audit(pool, { orgId: post.orgId, userId: w.uid, action: 'board.edit', table: 'board_post', rowId: pid.data, ...narrowed }));
    res.json({ ok: true });
  }));

  // 글 내리기(소프트 삭제) — 글쓴이 본인 · 총괄관리자 · 우리 학교 기관 관리자. 답글·첨부도 함께 내리고, 이 글에 묶인 글은 풀어 따로 선다
  r.delete('/posts/:id', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    if (!pid.success) return missing(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!mayTakeDown(w, post, post.authorId)) return fail(res, 403, 'board.err.take_down_forbidden');
    const out = await withTx(pool, async (c) => {
      const r1 = await c.query(`UPDATE board_post SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL`, [pid.data]);
      if (!r1.rowCount) return { error: 'board.err.not_found' };
      const cm = await c.query(`UPDATE board_comment SET deleted_at = now() WHERE post_id = $1 AND deleted_at IS NULL`, [pid.data]);
      const at = await c.query(`UPDATE board_attachment SET deleted_at = now(), bytes = NULL WHERE post_id = $1 AND deleted_at IS NULL`, [pid.data]);
      const kids = await c.query(`UPDATE board_post SET group_id = NULL, updated_at = now() WHERE group_id = $1 AND deleted_at IS NULL`, [pid.data]);
      return { comments: cm.rowCount, attachments: at.rowCount, ungrouped: kids.rowCount };
    });
    if (out.error) return fail(res, 404, out.error);
    await after(() => audit(pool, { orgId: post.orgId, userId: w.uid, action: 'board.take-down', table: 'board_post', rowId: pid.data, after: { by: isAuthor(w, post.authorId) ? 'author' : 'manager', ...out } }));
    res.json({ ok: true, ...out });
  }));

  // 답글 하나 찾기 — 글을 볼 수 있을 때만(못 보면 404)
  async function findComment(w, cid) {
    const { rows } = await pool.query(`SELECT id, post_id AS "postId", author_user_id AS "authorId" FROM board_comment WHERE id = $1 AND deleted_at IS NULL`, [cid]);
    if (!rows[0]) return null;
    const post = await findVisible(pool, w, rows[0].postId);
    return post ? { c: rows[0], post } : null;
  }

  // 답글 고치기 — 답글 쓴 본인만
  r.patch('/comments/:id', guard(async (req, res) => {
    const cid = id.safeParse(req.params.id);
    const p = z.object({ body: z.string().trim().min(1).max(5000) }).safeParse(req.body);
    if (!cid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const f = await findComment(w, cid.data);
    if (!f) return missing(res);
    if (!isAuthor(w, f.c.authorId)) return fail(res, 403, 'board.err.edit_not_yours');
    await pool.query(`UPDATE board_comment SET body = $2, edited_at = now() WHERE id = $1 AND deleted_at IS NULL`, [cid.data, p.data.body]);
    await after(() => audit(pool, { orgId: f.post.orgId, userId: w.uid, action: 'board.reply-edit', table: 'board_post', rowId: Number(f.c.postId) }));
    res.json({ ok: true });
  }));

  // 답글 내리기 — 답글 쓴 본인 · 총괄관리자 · 우리 학교 기관 관리자
  r.delete('/comments/:id', guard(async (req, res) => {
    const cid = id.safeParse(req.params.id);
    if (!cid.success) return missing(res);
    const w = who(req);
    const f = await findComment(w, cid.data);
    if (!f) return missing(res);
    if (!mayTakeDown(w, f.post, f.c.authorId)) return fail(res, 403, 'board.err.take_down_forbidden');
    await pool.query(`UPDATE board_comment SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL`, [cid.data]);
    await after(() => audit(pool, { orgId: f.post.orgId, userId: w.uid, action: 'board.reply-take-down', table: 'board_post', rowId: Number(f.c.postId), after: { by: isAuthor(w, f.c.authorId) ? 'author' : 'manager' } }));
    res.json({ ok: true });
  }));

  // 처리 상태 — 총괄관리자 · (예외) 공개 범위 「기관 관리자만」 글은 그 학교 기관 관리자
  r.patch('/posts/:id/stage', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ stage: z.enum(STAGES) }).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    const ok = w.sys || (mayManage(w, post) && post.visibility === BOARD_VISIBILITY.ORG_ADMINS && can(req.session.role, 'board.stage'));
    if (!ok) return fail(res, 403, 'board.err.stage_sysadmin');
    await pool.query(`UPDATE board_post SET stage = $2, updated_at = now() WHERE id = $1`, [pid.data, p.data.stage]);
    if (post.authorId != null && String(post.authorId) !== String(w.uid)) {
      await notify(pool, { userId: Number(post.authorId), orgId: post.orgId, kind: 'board.stage', text: t('board.notify.stage', { 제목: post.title, 상태: t(`board.notify.stage_${p.data.stage}`) }), link: `board:${pid.data}` });
    }
    await audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.stage', table: 'board_post', rowId: pid.data, before: { stage: post.stage }, after: { stage: p.data.stage } });
    res.json({ ok: true, stage: p.data.stage });
  }));

  // 글 종류 고치기 — 총괄관리자 · 기관 관리자(우리 학교 글)
  r.patch('/posts/:id/kind', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ kind: z.enum(KINDS) }).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!mayManage(w, post)) return fail(res, 403, 'board.err.own_school_only');
    await pool.query(`UPDATE board_post SET kind = $2, updated_at = now() WHERE id = $1`, [pid.data, p.data.kind]);
    await audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.kind', table: 'board_post', rowId: pid.data, before: { kind: post.kind }, after: { kind: p.data.kind } });
    res.json({ ok: true, kind: p.data.kind });
  }));

  // 태그 — 총괄관리자 · 기관 관리자(자기 학교 글끼리만)
  r.put('/posts/:id/tags', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ tags: z.array(z.string().trim().min(1).max(30)).max(10) }).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!mayManage(w, post)) return fail(res, 403, 'board.err.own_school_only');
    const tags = [...new Set(p.data.tags)];
    await pool.query(`UPDATE board_post SET tags = $2, updated_at = now() WHERE id = $1`, [pid.data, tags]);
    await audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.tags', table: 'board_post', rowId: pid.data, after: { tags } });
    res.json({ ok: true, tags });
  }));

  // 묶기 — 비슷한 글을 맨 위 글 하나에 붙인다(한 단계만). groupId 가 null 이면 풂.
  r.put('/posts/:id/group', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const p = z.object({ groupId: id.nullable() }).safeParse(req.body);
    if (!pid.success) return missing(res);
    if (!p.success) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!mayManage(w, post)) return fail(res, 403, 'board.err.own_school_only');
    const gid = p.data.groupId;
    if (gid != null) {
      if (gid === pid.data) return fail(res, 400, 'board.err.group_self');
      const head = await findVisible(pool, w, gid);
      if (!head || !mayManage(w, head)) return fail(res, 404, 'board.err.group_not_visible');
      if (head.groupId != null) return fail(res, 409, 'board.err.group_head_is_child');
      if (post.groupCount > 0) return fail(res, 409, 'board.err.group_has_children');
    }
    await pool.query(`UPDATE board_post SET group_id = $2, updated_at = now() WHERE id = $1`, [pid.data, gid]);
    await audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.group', table: 'board_post', rowId: pid.data, before: { group: post.groupId }, after: { group: gid } });
    res.json({ ok: true, groupId: gid });
  }));

  // 총괄관리자에게 올리기 — 「기관 관리자만」 글을 그 학교 기관 관리자가 「기관 관리자와 총괄관리자」로. 거꾸로는 없다.
  r.post('/posts/:id/raise', guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    if (!pid.success) return missing(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (!w.admin || !mayManage(w, post)) return fail(res, 403, 'board.err.own_school_only');
    if (post.visibility !== BOARD_VISIBILITY.ORG_ADMINS) return fail(res, 409, 'board.err.raise_only_admins');
    await pool.query(`UPDATE board_post SET visibility = $2, updated_at = now() WHERE id = $1`, [pid.data, BOARD_VISIBILITY.ORG_AND_SYSADMIN]);
    if (post.authorId != null) await notify(pool, { userId: Number(post.authorId), orgId: post.orgId, kind: 'board.raised', text: t('board.notify.raised', { 제목: post.title }), link: `board:${pid.data}` });
    await notify(pool, { sysadmin: true, kind: 'board.raised', text: t('board.notify.raised_sys', { 제목: post.title }), link: `board:${pid.data}` });
    await audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.raise', table: 'board_post', rowId: pid.data, before: { visibility: BOARD_VISIBILITY.ORG_ADMINS }, after: { visibility: BOARD_VISIBILITY.ORG_AND_SYSADMIN } });
    res.json({ ok: true, visibility: BOARD_VISIBILITY.ORG_AND_SYSADMIN });
  }));

  // 첨부 올리기 — 글쓴이 본인만 · 본문은 파일 바이트 그대로(?name=파일이름) · 크기·꼴을 바로 거른다 · DB 안에 압축해 둔다
  const rawBody = (req, res, next) => express.raw({ type: () => true, limit: '11mb' })(req, res, (e) => (e?.status === 413 ? fail(res, 413, 'board.err.attach_too_big', { 크기: '11MB' }) : next(e)));
  r.post('/posts/:id/attachments', rawBody, guard(async (req, res) => {
    const pid = id.safeParse(req.params.id);
    const nm = z.string().trim().min(1).max(200).safeParse(req.query.name);
    if (!pid.success) return missing(res);
    if (!nm.success || !Buffer.isBuffer(req.body) || req.body.length === 0) return bad(res);
    const w = who(req);
    const post = await findVisible(pool, w, pid.data);
    if (!post) return missing(res);
    if (String(post.authorId) !== String(w.uid)) return fail(res, 403, 'board.err.attach_not_yours');
    const name = cleanName(nm.data);
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (req.body.length > ATTACH_MAX) return fail(res, 413, 'board.err.attach_too_big', { 크기: mb(req.body.length) });
    if (!Object.hasOwn(TYPES, ext) || !sniffOk(ext, req.body)) return fail(res, 415, 'board.err.attach_bad_type');
    const packed = await gzip(req.body);
    // 세기와 넣기를 한 거래에서 글 줄을 잠그고 한다 — 동시에 올려도 5개를 넘지 않게
    const out = await withTx(pool, async (c) => {
      const lock = await c.query(`SELECT id FROM board_post WHERE id = $1 AND deleted_at IS NULL FOR UPDATE`, [pid.data]);
      if (!lock.rows[0]) return { error: 'gone' };
      const cnt = await c.query(`SELECT count(*)::int AS n FROM board_attachment WHERE post_id = $1 AND deleted_at IS NULL`, [pid.data]);
      if (cnt.rows[0].n >= ATTACH_PER_POST) return { error: 'many' };
      const ins = await c.query(`INSERT INTO board_attachment (post_id, file_name, mime, size, bytes) VALUES ($1,$2,$3,$4,$5) RETURNING id`, [pid.data, name, TYPES[ext], req.body.length, packed]);
      return { id: Number(ins.rows[0].id) };
    });
    if (out.error === 'gone') return missing(res);
    if (out.error) return fail(res, 409, 'board.err.attach_too_many', { 개수: ATTACH_PER_POST });
    await after(() => audit(pool, { orgId: w.orgId, userId: w.uid, action: 'board.attach', table: 'board_post', rowId: pid.data, after: { size: req.body.length, ext } }));
    return res.status(201).json({ id: out.id });
  }));

  // 첨부 내리기 — 글쓴이 본인 · 총괄관리자 · 우리 학교 기관 관리자
  r.delete('/attachments/:id', guard(async (req, res) => {
    const aid = id.safeParse(req.params.id);
    if (!aid.success) return missing(res);
    const w = who(req);
    const a = (await pool.query(`SELECT post_id FROM board_attachment WHERE id = $1 AND deleted_at IS NULL`, [aid.data])).rows[0];
    if (!a) return missing(res);
    const post = await findVisible(pool, w, a.post_id);
    if (!post) return missing(res);
    if (!mayTakeDown(w, post, post.authorId)) return fail(res, 403, 'board.err.take_down_forbidden');
    await pool.query(`UPDATE board_attachment SET deleted_at = now(), bytes = NULL WHERE id = $1 AND deleted_at IS NULL`, [aid.data]);
    await after(() => audit(pool, { orgId: post.orgId, userId: w.uid, action: 'board.attach-take-down', table: 'board_post', rowId: Number(a.post_id), after: { by: isAuthor(w, post.authorId) ? 'author' : 'manager' } }));
    return res.json({ ok: true });
  }));

  // 첨부 내려받기 — 글을 볼 수 있는 사람만. 90일이 지나 비운 것은 410
  r.get('/attachments/:id', guard(async (req, res) => {
    const aid = id.safeParse(req.params.id);
    if (!aid.success) return missing(res);
    const w = who(req);
    const { rows } = await pool.query(
      q(`SELECT a.file_name, a.mime, a.bytes FROM board_attachment a JOIN board_post p ON p.id = a.post_id
        WHERE a.id = $5 AND a.deleted_at IS NULL AND p.deleted_at IS NULL AND {VIS}`),
      [...visArgs(w), aid.data],
    );
    if (!rows[0]) return missing(res);
    if (!rows[0].bytes) return fail(res, 410, 'board.err.attach_purged');
    const body = await gunzip(rows[0].bytes);
    res.set({ 'Content-Type': rows[0].mime, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(rows[0].file_name) });
    return res.send(body);
  }));

  return r;
}
