import crypto from 'node:crypto';
import express from 'express';
import argon2 from 'argon2';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireLogin } from '../guard.js';
import { passwordProblem } from '../passwords.js';
import { audit, killSessions } from '../audit.js';
import { ARGON } from '../accounts.js';
import { MEMBER_STATUS_LOGIN, ORG_STATUS, USER_STATUS, ORG_KIND } from '../../shared/codes.js';
import { fail } from '../fail.js';
import { FAIL_SQL, lockNotice } from '../loginLock.js';
import { t } from '../../shared/text/index.js';

const MAX_FAILS = 10;
const LOCK_MINUTES = 15;
const SAME_FAIL = 'common.err.login_failed'; // ID 없음 / 비밀번호 틀림을 같은 말로

const loginBody = z.object({
  orgId: z.coerce.number().int().positive().optional(), // 없으면 아이디·비번 먼저 — 소속이 여럿이면 로그인 뒤 고른다
  loginId: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional(),
});

let dummyHashPromise;
const dummyHash = () => (dummyHashPromise ??= argon2.hash(crypto.randomBytes(8).toString('hex'), ARGON));

// 잠김 = 관리자가 잠갔거나 실패 횟수로 잠시 잠김 — 로그인과 학교 고르기가 같은 잣대를 쓴다
const isLocked = (u) => u.status === USER_STATUS.LOCKED || (u.locked_until && new Date(u.locked_until) > new Date());

// 로그인 성공 때 세션 ID 새로 발급하고 사람·기관을 박는다
export async function startSession(req, who, orgId, role, extra = {}) {
  await new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
  req.session.csrf = crypto.randomBytes(24).toString('hex');
  req.session.userId = who.id;
  req.session.name = who.name;
  req.session.orgId = orgId;
  req.session.role = role;
  req.session.mustChange = who.mustChange;
  req.session.cookie.maxAge = who.remember ? 30 * 24 * 3600 * 1000 : null; // 아니면 브라우저 닫으면 끝
  if (extra.noOrg) req.session.noOrg = extra.noOrg; // 학교 없는 세션의 갈래(승인 대기 화면이 내용을 가른다)
  await new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())));
}
export const sessionBody = (req) => ({
  user: { id: req.session.userId, name: req.session.name, orgId: req.session.orgId, role: req.session.role, mustChange: req.session.mustChange },
  ...(req.session.noOrg ? { noOrg: req.session.noOrg } : {}),
  csrf: req.session.csrf,
});
// 학교 없는 세션의 갈래 — pending_approval(코드로 왔다 승인 대기) · dormant(휴면) · unlinked(연결 해제) · none(코드 없이 가입)
export async function noOrgKind(pool, u) {
  const { rows } = await pool.query(
    `SELECT x.reason FROM unlinked_account x JOIN org o ON o.id = x.org_id AND o.deleted_at IS NULL
      WHERE x.user_id = $1 AND x.resolved_at IS NULL AND x.expires_at > now()`, // 지워진 학교 줄은 없는 셈(T-1707)
    [u.id],
  );
  if (rows.some((x) => x.reason === 'pending_approval')) return 'pending_approval';
  if (u.dormant_at) return 'dormant';
  if (rows.some((x) => x.reason === 'unlinked')) return 'unlinked';
  return 'none';
}

export function authRouter(pool, opts = {}) {
  const r = express.Router();
  // 실패한 로그인만 센다 — 공유기 IP 하나인 학교에서 성공 로그인이 한도를 먹지 않게
  const loginLimit = rateLimit({ windowMs: 15 * 60_000, limit: opts.loginLimit ?? 30, standardHeaders: true, legacyHeaders: false, skipSuccessfulRequests: true, message: { error: t('common.api.too_many') } });

  // 로그인 화면의 기관 고르기 목록 — 이름만(사용 중인 기관)
  r.get('/orgs', async (req, res, next) => {
    try {
      const { rows } = await pool.query(`SELECT id, name FROM org WHERE status = '${ORG_STATUS.USE}' AND deleted_at IS NULL ORDER BY (kind = '${ORG_KIND.TOP}'), name`);
      res.json(rows);
    } catch (e) {
      next(e);
    }
  });

  // 지금 세션(+CSRF 토큰) — 화면이 처음 열릴 때
  r.get('/session', async (req, res, next) => {
    try {
      if (!req.session.userId) return res.json({ user: null, csrf: req.session.csrf });
      res.json({
        user: { id: req.session.userId, name: req.session.name, orgId: req.session.orgId, role: req.session.role, mustChange: !!req.session.mustChange },
        ...(req.session.noOrg ? { noOrg: req.session.noOrg } : {}),
        csrf: req.session.csrf,
      });
    } catch (e) {
      next(e);
    }
  });

  r.post('/login', loginLimit, async (req, res, next) => {
    try {
      const p = loginBody.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const { orgId, loginId, password, remember } = p.data;

      // 로그인 분기 넷(설계 「가입 화면」 절): ① 계정 없음 → 가짜 검증 뒤 401 ② 잠김 → 401
      // ③ 로그인 되는 줄 0 → 비밀번호가 맞으면 학교 없는 세션(계정만 · 기관·권한 없음) ④ 고른 학교에 소속 없음 → 401
      const u = (await pool.query(
        `SELECT id, name, password_hash, must_change_password, status, locked_until, dormant_at
           FROM app_user WHERE lower(login_id) = lower($1) AND deleted_at IS NULL`,
        [loginId],
      )).rows[0];
      if (!u) {
        await argon2.verify(await dummyHash(), password).catch(() => {});
        return fail(res, 401, SAME_FAIL);
      }
      // 로그인 되는 줄 = 재직·휴직 · 기관이 사용 중(옛 숨김 줄만 가진 계정은 0 으로 센다)
      const { rows: cands } = await pool.query(
        `SELECT m.role, m.org_id, o.name AS org_name
           FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.status = '${ORG_STATUS.USE}'
          WHERE m.user_id = $1 AND m.deleted_at IS NULL AND m.status = ANY($2::text[])
          ORDER BY (o.kind = '${ORG_KIND.TOP}'), o.name`,
        [u.id, MEMBER_STATUS_LOGIN],
      );
      const picked = orgId ? cands.find((x) => Number(x.org_id) === Number(orgId)) : null;
      const locked = isLocked(u);
      const ok = await argon2.verify(u.password_hash, password).catch(() => false);
      if (locked) {
        // 잠긴 동안엔 비밀번호가 맞았을 때만 잠겼다고 알린다(틀리면 계정이 있는지·잠겼는지 안 샌다). 맞아도 로그인은 안 된다.
        const n = lockNotice(u, ok);
        return n ? fail(res, 401, n.code, n.vars) : fail(res, 401, SAME_FAIL);
      }
      if (orgId && !picked) return fail(res, 401, SAME_FAIL);
      if (!ok) {
        await pool.query(FAIL_SQL, [u.id, MAX_FAILS, LOCK_MINUTES]);
        return fail(res, 401, SAME_FAIL);
      }
      await pool.query(`UPDATE app_user SET failed_count = 0, locked_until = NULL, last_login_at = now() WHERE id = $1`, [u.id]);

      const who = { id: Number(u.id), name: u.name, mustChange: u.must_change_password, remember };
      if (!cands.length) {
        // ③ 학교 없는 세션 — orgId·role 은 비운다(학교 길목은 가드가 404). 화면은 승인 대기 화면.
        await startSession(req, who, null, null, { noOrg: await noOrgKind(pool, u) });
        return res.json(sessionBody(req));
      }
      if (!orgId && cands.length > 1) {
        // 소속이 여럿 — 비밀번호는 맞았다. 세션엔 「고르는 중」만 두고 pick-org 로 마친다(userId 는 아직 안 박는다)
        await new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
        req.session.csrf = crypto.randomBytes(24).toString('hex');
        req.session.pending = { ...who, orgs: cands.map((x) => ({ orgId: Number(x.org_id), name: x.org_name, role: x.role })) };
        await new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())));
        return res.json({ choose: req.session.pending.orgs, csrf: req.session.csrf });
      }
      const line = picked ?? cands[0];
      await startSession(req, who, Number(line.org_id), line.role);
      res.json(sessionBody(req));
    } catch (e) {
      next(e);
    }
  });

  // 로그인 뒤 소속 고르기 — 비밀번호가 맞은 세션(pending)만, 그 목록 안의 기관만
  r.post('/pick-org', async (req, res, next) => {
    try {
      const pend = req.session.pending;
      const p = z.object({ orgId: z.coerce.number().int().positive() }).safeParse(req.body);
      if (!pend || !p.success) return fail(res, 400, 'common.err.bad_input');
      const o = pend.orgs.find((x) => x.orgId === p.data.orgId);
      if (!o) return fail(res, 404, 'common.err.not_found');
      // T-1433 고르는 순간 DB 를 다시 읽는다 — 로그인 뒤 고르기 전 사이의 역할 내림·전출·숨김·잠금·계정 지우기를
      // 세션에 찍어 둔 옛 값(pend)으로 넘기지 않는다. 세션엔 지금 값만 박는다.
      const u = (await pool.query(
        `SELECT name, must_change_password, status, locked_until FROM app_user WHERE id = $1 AND deleted_at IS NULL`,
        [pend.id],
      )).rows[0];
      if (!u || isLocked(u)) {
        // 계정이 막혔다 — 고르는 중 세션을 버린다(다른 학교도 못 고른다 · 로그인부터 다시)
        delete req.session.pending;
        await new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())));
        return fail(res, 401, SAME_FAIL);
      }
      const { rows } = await pool.query(
        `SELECT m.role FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.status = '${ORG_STATUS.USE}'
          WHERE m.user_id = $1 AND m.org_id = $2 AND m.deleted_at IS NULL AND m.status = ANY($3::text[])`,
        [pend.id, o.orgId, MEMBER_STATUS_LOGIN],
      );
      // 그 학교 소속만 없어졌다 — 그 학교만 거절(다른 학교는 그대로 고를 수 있다)
      if (!rows[0]) return fail(res, 404, 'common.err.pick_gone');
      await startSession(req, { ...pend, name: u.name, mustChange: u.must_change_password }, o.orgId, rows[0].role);
      res.json(sessionBody(req));
    } catch (e) {
      next(e);
    }
  });

  // 내 소속 목록 — 겸임이면 둘 이상. 시스템 관리자 소속(상위 기관)도 내 소속이면 보인다.
  r.get('/memberships', requireLogin, async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT o.id AS "orgId", o.name, m.role FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.status = '${ORG_STATUS.USE}'
          WHERE m.user_id = $1 AND m.deleted_at IS NULL AND m.status = ANY($2::text[]) ORDER BY (o.kind = '${ORG_KIND.TOP}'), o.name`,
        [req.session.userId, MEMBER_STATUS_LOGIN],
      );
      res.json({ current: req.session.orgId, items: rows.map((x) => ({ ...x, orgId: Number(x.orgId) })) });
    } catch (e) {
      next(e);
    }
  });

  // 현재 기관 바꾸기 — 내 소속인 기관만(아니면 404, 남의 기관 존재를 안 알림). 세션 ID 는 로그인처럼 새로 발급.
  r.post('/switch-org', requireLogin, async (req, res, next) => {
    try {
      const p = z.object({ orgId: z.coerce.number().int().positive() }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const { rows } = await pool.query(
        `SELECT m.role FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.status = '${ORG_STATUS.USE}'
          WHERE m.user_id = $1 AND m.org_id = $2 AND m.deleted_at IS NULL AND m.status = ANY($3::text[])`,
        [req.session.userId, p.data.orgId, MEMBER_STATUS_LOGIN],
      );
      if (!rows[0]) return fail(res, 404, 'common.err.not_found');
      const keep = { userId: req.session.userId, name: req.session.name, mustChange: req.session.mustChange, maxAge: req.session.cookie.maxAge };
      await new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
      req.session.csrf = crypto.randomBytes(24).toString('hex');
      req.session.userId = keep.userId;
      req.session.name = keep.name;
      req.session.orgId = p.data.orgId;
      req.session.role = rows[0].role;
      req.session.mustChange = keep.mustChange;
      req.session.cookie.maxAge = keep.maxAge;
      await new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())));
      await audit(pool, { orgId: req.session.orgId, userId: req.session.userId, action: 'org.switch', table: 'membership', rowId: req.session.userId });
      res.json({ user: { id: req.session.userId, name: req.session.name, orgId: req.session.orgId, role: req.session.role, mustChange: !!req.session.mustChange }, csrf: req.session.csrf });
    } catch (e) {
      next(e);
    }
  });

  r.post('/logout', (req, res, next) => {
    req.session.destroy((e) => (e ? next(e) : res.clearCookie('sid').json({ ok: true })));
  });

  // 비밀번호 바꾸기 — 첫 로그인 강제 변경도 이 길. 성공하면 내 다른 세션은 전부 끊는다.
  const pwLimit = rateLimit({ skipSuccessfulRequests: true, windowMs: 15 * 60_000, limit: opts.loginLimit ?? 30, standardHeaders: true, legacyHeaders: false, message: { error: t('common.api.too_many') } });
  r.post('/password', pwLimit, requireLogin, async (req, res, next) => {
    try {
      const p = z.object({ current: z.string().min(1).max(200), next: z.string().max(200) }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const { rows } = await pool.query(`SELECT login_id, password_hash FROM app_user WHERE id = $1 AND deleted_at IS NULL AND status = '${USER_STATUS.USE}'`, [req.session.userId]);
      const u = rows[0];
      if (!u || !(await argon2.verify(u.password_hash, p.data.current).catch(() => false))) {
        return fail(res, 400, 'common.err.pw_current_wrong');
      }
      if (p.data.next === p.data.current) return fail(res, 400, 'common.err.pw_same');
      const problem = passwordProblem(p.data.next, u.login_id);
      if (problem) return res.status(400).json({ error: problem });
      await pool.query(`UPDATE app_user SET password_hash = $2, must_change_password = FALSE, failed_count = 0, locked_until = NULL WHERE id = $1`, [req.session.userId, await argon2.hash(p.data.next, ARGON)]);
      await killSessions(pool, req.session.userId, req.sessionID);
      req.session.mustChange = false;
      await audit(pool, { orgId: req.session.orgId, userId: req.session.userId, action: 'password.change', table: 'app_user', rowId: req.session.userId });
      res.json({ ok: true, user: { id: req.session.userId, name: req.session.name, orgId: req.session.orgId, role: req.session.role, mustChange: false } });
    } catch (e) {
      next(e);
    }
  });

  // 로그인된 다른 기기 끊기
  r.post('/logout-others', requireLogin, async (req, res, next) => {
    try {
      await killSessions(pool, req.session.userId, req.sessionID);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  });

  return r;
}
