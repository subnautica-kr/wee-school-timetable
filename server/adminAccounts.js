// 총괄관리자 화면(T-1326) — 소속 없는 계정 · 기관 관리자 없는 학교 · 의심스러운 가입 수 · 캡차 스위치 · 계정 잠금 · 연락처.
// 길목은 routes/admin.js 가 잇는다(총괄관리자 전용 — 기관 관리자는 404). 학교 안 자료는 하나도 안 본다.
import { z } from 'zod';
import { ROLE, USER_STATUS, MEMBER_STATUS_LOGIN } from '../shared/codes.js';
import { fail } from './fail.js';
import { audit, killSessions } from './audit.js';
import { inTx } from './cascade.js';
import { PENDING_DAYS } from './routes/signup.js';
import { SETTING, getSetting, setSetting, captchaOn } from './appSetting.js';

const SUSPECT_TRIES = 5; // 하루 안에 한 곳(IP 해시)에서 이만큼 시도하면 의심
const LIST_MAX = 500;
const uidParam = z.coerce.number().int().positive();
const captchaBody = z.object({ on: z.boolean() });
const idQuery = z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER); // 큰 수는 bigint 변환에서 500 이 난다(T-1783)
const listQuery = z.object({
  before: idQuery.optional(), limit: z.coerce.number().int().min(1).max(200).default(100),
  handled: z.enum(['0', '1']).optional(), // 1 이면 처리한 것도 보임(T-1788)
  screen: z.string().trim().max(200).optional(), days: z.coerce.number().int().min(1).max(3650).optional(), // 화면·기간 거름(T-1783)
});
const handledBody = z.object({ handled: z.boolean() });
const contactBody = z.object({ contact: z.string().trim().max(100) });

export function adminAccounts(pool) {
  const who = (req) => ({ userId: req.session.userId, orgId: req.session.orgId });
  const bad = (res) => fail(res, 400, 'admin.err.bad_input');
  const nf = (res) => fail(res, 404, 'admin.err.not_found');
  const wrap = (fn) => async (req, res, next) => { try { await fn(req, res); } catch (e) { next(e); } };

  return {
    unlinked: wrap(async (req, res) => {
      const { rows } = await pool.query(
        `SELECT u.id AS "userId", u.name, u.login_id AS "loginId", u.status, u.signed_up_at AS "signedUpAt",
                CASE WHEN u.first_linked_at IS NULL AND u.signed_up_at IS NOT NULL THEN u.signed_up_at + make_interval(days => $1) END AS "cleanupAt"
           FROM app_user u
          WHERE u.deleted_at IS NULL
            AND NOT EXISTS (SELECT 1 FROM membership m WHERE m.user_id = u.id AND m.deleted_at IS NULL)
          ORDER BY u.signed_up_at DESC NULLS LAST, u.id DESC LIMIT $2`,
        [PENDING_DAYS, LIST_MAX],
      );
      res.json(rows);
    }),

    // 오류 기록 읽기(T-1613 나3) — ?id= 한 건(전체 칸) · 없으면 최근 순 목록(본문 stack·recent 는 뺌 · before 커서). 내용은 저장 때 이미 가려져 있다.
    errorReports: wrap(async (req, res) => {
      if (req.query.id !== undefined) {
        const id = idQuery.safeParse(req.query.id);
        if (!id.success) return bad(res);
        const row = (await pool.query(
          `SELECT e.id, e.org_id AS "orgId", o.name AS "orgName", e.user_id AS "userId", e.message, e.stack, e.screen, e.version, e.ua, e.recent,
                  e.board_post_id AS "boardPostId", b.title AS "boardPostTitle", e.created_at AS "createdAt", e.handled_at AS "handledAt"
             FROM error_report e LEFT JOIN org o ON o.id = e.org_id LEFT JOIN board_post b ON b.id = e.board_post_id WHERE e.id = $1`, [id.data])).rows[0];
        if (!row) return nf(res);
        return res.json({ ...row, id: Number(row.id), boardPostId: row.boardPostId == null ? null : Number(row.boardPostId) });
      }
      const p = listQuery.safeParse(req.query);
      if (!p.success) return bad(res);
      const { rows } = await pool.query(
        `SELECT e.id, e.org_id AS "orgId", o.name AS "orgName", left(e.message, 120) AS message, e.screen, e.version,
                e.board_post_id AS "boardPostId", e.created_at AS "createdAt", e.handled_at AS "handledAt"
           FROM error_report e LEFT JOIN org o ON o.id = e.org_id
          WHERE ($1::bigint IS NULL OR e.id < $1)
            AND ($5::boolean OR e.handled_at IS NULL)
            AND ($3::text IS NULL OR e.screen = $3)
            AND ($4::int IS NULL OR e.created_at > now() - make_interval(days => $4))
          ORDER BY e.id DESC LIMIT $2`,
        [p.data.before ?? null, p.data.limit + 1, p.data.screen || null, p.data.days ?? null, p.data.handled === '1'],
      );
      const items = rows.slice(0, p.data.limit).map((x) => ({ ...x, id: Number(x.id), boardPostId: x.boardPostId == null ? null : Number(x.boardPostId) }));
      // 거름 고르기용 화면 이름(최근 것부터 50개) — 첫 쪽에만
      const screens = p.data.before ? undefined : (await pool.query(
        `SELECT screen FROM error_report WHERE screen IS NOT NULL AND screen <> '' GROUP BY screen ORDER BY max(id) DESC LIMIT 50`)).rows.map((x) => x.screen);
      res.json({ items, more: rows.length > p.data.limit, screens });
    }),

    // 오류 기록 「처리함」 표시(T-1788) — body {handled: bool} 로 handled_at 을 now()/NULL. 없는 번호는 404.
    setErrorHandled: wrap(async (req, res) => {
      const id = idQuery.safeParse(req.params.id);
      const b = handledBody.safeParse(req.body);
      if (!id.success || !b.success) return bad(res);
      const row = (await pool.query(
        `UPDATE error_report SET handled_at = CASE WHEN $2::boolean THEN now() END WHERE id = $1 RETURNING handled_at AS "handledAt"`,
        [id.data, b.data.handled])).rows[0];
      if (!row) return nf(res);
      await audit(pool, { ...who(req), action: 'admin.error-handled', table: 'error_report', rowId: id.data, after: { handled: b.data.handled } }); // audit 는 실패해도 던지지 않는다
      res.json({ ok: true, handledAt: row.handledAt });
    }),

    noAdminSchools: wrap(async (req, res) => {
      const { rows } = await pool.query(
        `SELECT o.id, o.name, o.status,
                (SELECT count(*) FROM membership m WHERE m.org_id = o.id AND m.deleted_at IS NULL)::int AS users
           FROM org o
          WHERE o.deleted_at IS NULL
            AND NOT EXISTS (SELECT 1 FROM membership s WHERE s.org_id = o.id AND s.role = $1 AND s.deleted_at IS NULL)
            AND NOT EXISTS (SELECT 1 FROM membership m WHERE m.org_id = o.id AND m.role = $2 AND m.user_id IS NOT NULL AND m.status = ANY($3::text[]) AND m.deleted_at IS NULL)
          ORDER BY o.name`,
        [ROLE.SYSADMIN, ROLE.ORG_ADMIN, MEMBER_STATUS_LOGIN],
      );
      res.json(rows);
    }),

    // 최근 하루 가입 시도 — 한 곳에서 SUSPECT_TRIES 번 넘게 두드린 것을 의심으로 센다. 캡차 스위치 상태도 같이.
    watch: wrap(async (req, res) => {
      const s = (await pool.query(
        `WITH a AS (SELECT ip_hash, count(*)::int AS n FROM signup_attempt WHERE org_id IS NULL AND at > now() - interval '1 day' GROUP BY ip_hash)
         SELECT COALESCE(sum(n), 0)::int AS attempts,
                COALESCE(sum(n) FILTER (WHERE n >= $1), 0)::int AS suspicious,
                (count(*) FILTER (WHERE n >= $1))::int AS sources FROM a`,
        [SUSPECT_TRIES],
      )).rows[0];
      res.json({ ...s, minTries: SUSPECT_TRIES, captcha: await captchaOn(pool) });
    }),

    setCaptcha: wrap(async (req, res) => {
      const p = captchaBody.safeParse(req.body);
      if (!p.success) return bad(res);
      const before = await captchaOn(pool);
      await setSetting(pool, SETTING.CAPTCHA, p.data.on);
      await audit(pool, { ...who(req), action: 'admin.captcha', table: 'app_setting', before: { on: before }, after: { on: p.data.on } });
      res.json({ ok: true, captcha: p.data.on });
    }),

    lock: (lock) => wrap(async (req, res) => {
      const uid = uidParam.safeParse(req.params.uid);
      if (!uid.success) return nf(res);
      const out = await inTx(pool, async (c) => {
        const u = (await c.query(`SELECT id, status FROM app_user WHERE id = $1 AND deleted_at IS NULL FOR UPDATE`, [uid.data])).rows[0];
        if (!u) return { gone: true };
        if (lock) {
          if (Number(u.id) === Number(req.session.userId)) return { code: 'admin.err.lock_self' };
          const sys = (await c.query(`SELECT 1 FROM membership WHERE user_id = $1 AND role = $2 AND deleted_at IS NULL LIMIT 1`, [u.id, ROLE.SYSADMIN])).rows[0];
          const other = (await c.query(
            `SELECT 1 FROM membership m JOIN app_user a ON a.id = m.user_id AND a.deleted_at IS NULL AND a.status = $2
              WHERE m.user_id <> $1 AND m.role = $3 AND m.status = ANY($4::text[]) AND m.deleted_at IS NULL LIMIT 1`,
            [u.id, USER_STATUS.USE, ROLE.SYSADMIN, MEMBER_STATUS_LOGIN],
          )).rows[0];
          if (sys && !other) return { code: 'admin.err.lock_last_sys' };
          await c.query(`UPDATE app_user SET status = $2 WHERE id = $1`, [u.id, USER_STATUS.LOCKED]);
          await killSessions(c, u.id);
        } else {
          await c.query(`UPDATE app_user SET status = $2, failed_count = 0, locked_until = NULL WHERE id = $1`, [u.id, USER_STATUS.USE]);
        }
        await audit(c, { ...who(req), action: lock ? 'admin.lock-user' : 'admin.unlock-user', table: 'app_user', rowId: u.id, before: { status: u.status }, after: { status: lock ? USER_STATUS.LOCKED : USER_STATUS.USE } });
        return { ok: true };
      });
      if (out.gone) return nf(res);
      if (out.code) return fail(res, 409, out.code);
      res.json({ ok: true });
    }),

    getContact: wrap(async (req, res) => {
      const v = await getSetting(pool, SETTING.CONTACT_SUPER);
      res.json({ contact: typeof v === 'string' ? v : '' });
    }),

    setContact: wrap(async (req, res) => {
      const p = contactBody.safeParse(req.body);
      if (!p.success) return bad(res);
      const before = await getSetting(pool, SETTING.CONTACT_SUPER);
      await setSetting(pool, SETTING.CONTACT_SUPER, p.data.contact || null);
      await audit(pool, { ...who(req), action: 'admin.contact', table: 'app_setting', before: { contact: before }, after: { contact: p.data.contact } });
      res.json({ ok: true, contact: p.data.contact });
    }),
  };
}
