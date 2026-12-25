import express from 'express';
import { z } from 'zod';
import { requireSystemAction } from '../guard.js';
import { NEW_ORG_FEATURES } from '../orgConfig.js';
import { createAccount, resetPassword, ID_RE } from '../accounts.js';
import { auditPage } from './audit-log.js';
import { audit, killSessions, killOrgSessions } from '../audit.js';
import { inTx, httpError } from '../cascade.js';
import { adminAccounts } from '../adminAccounts.js';
import { isLastAdmin, forced } from '../lastAdmin.js';
import { t } from '../../shared/text/index.js';
import { notify } from '../notify.js';
import { withOrgWords } from '../words.js';
import { fail } from '../fail.js';
import { ROLE, ORG_STATUS, ORG_KIND, MEMBER_STATUS, DELETED_LOGIN_MARK, TRANSFER_STATUS } from '../../shared/codes.js';
import { LINK_REQUEST_STATUS } from '../link.js';

// 시스템 관리자(상위 기관) — 기관 관리 넷뿐: 기관 등록 · 기관 상태 · 첫 관리자 만들기 · 관리자 비밀번호 초기화.
// 기관 안 데이터(시간표·보결·근태·명단)는 못 본다. 명단·시간표 경로는 하나도 없고,
// 관리자 목록도 「이름·ID·상태」만 낸다(이 기관 관리자 비밀번호 초기화를 고르는 데 필요한 만큼).
const idParam = z.coerce.number().int().positive();
const orgBody = z.object({
  name: z.string().trim().min(1).max(100),
  ilgoaName: z.string().trim().max(100).optional().nullable(),
  orgCode: z.string().trim().max(50).optional().nullable(),
  kind: z.string().trim().min(1).max(20).refine((k) => k !== ORG_KIND.TOP), // 글자 자유(초·중·고·특수…) — 막는 건 상위 기관 이름뿐(보안: 시스템 관리자 기관은 새로 못 만든다)
});
const firstAdminBody = z.object({ name: z.string().trim().min(1).max(50), loginId: z.string().trim().regex(ID_RE), confirm: z.boolean().optional() });

const concurrentBody = z.object({ loginId: z.string().trim().regex(ID_RE), role: z.enum([ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER]) });

// 기관 삭제가 표시 삭제(deleted_at)하는 기관 자료 표 — 감사 기록(audit_log)·지운 묶음은 일부러 뺀다. 이 목록은 코드 상수다.
const ORG_DATA = ['cell', 'timetable', 'pin', 'teaching_load', 'substitute', 'booking', 'room_lock', 'attendance_allowed', 'attendance', 'month_close', 'classroom', 'term', 'special_room_rule', 'subject', 'special_room_group', 'special_room'];
const confirmBody = z.object({ confirm: z.string() });
// 지우는 기관에만 속한 계정(다른 살아 있는 기관 소속이 없는 사람). 나머지는 겸임 계정
const SOLE_USERS = `SELECT m.user_id FROM membership m WHERE m.org_id = $1 AND m.deleted_at IS NULL
   AND NOT EXISTS (SELECT 1 FROM membership o JOIN org oo ON oo.id = o.org_id AND oo.deleted_at IS NULL WHERE o.user_id = m.user_id AND o.org_id <> $1 AND o.deleted_at IS NULL)`;

// T-1682 지운 기관의 열린 건을 같은 거래 안에서 닫는다 — 초대 코드(revoked_at) · 연결 안 된 계정(resolved_at, 승인 대기·연결 해제 둘 다)
// · 전출 요청(보내는·받는 쪽 어느 쪽이든 expired) · 연결 요청(void). 표마다 닫는 칸이 다르다. 기관을 되살려도(T-1772 restore) 다시 열지 않는다.
async function closeOrgOpenItems(c, orgId) {
  await c.query(`UPDATE invite_code SET revoked_at = now() WHERE org_id = $1 AND used_at IS NULL AND revoked_at IS NULL`, [orgId]);
  await c.query(`UPDATE unlinked_account SET resolved_at = now() WHERE org_id = $1 AND resolved_at IS NULL`, [orgId]);
  await c.query(`UPDATE transfer_request SET status = $2, decided_at = now() WHERE (from_org = $1 OR to_org = $1) AND status = $3`, [orgId, TRANSFER_STATUS.EXPIRED, TRANSFER_STATUS.WAITING]);
  await c.query(`UPDATE link_request SET status = $2, decided_at = now() WHERE org_id = $1 AND status = $3`, [orgId, LINK_REQUEST_STATUS.VOID, LINK_REQUEST_STATUS.OPEN]);
}

// 계정 표시 삭제 — 로그인 ID 는 다시 쓸 수 있게 뒤에 번호를 붙여 비킨다. 소속·세션도 같이 정리.
async function dropUsers(c, ids) {
  if (!ids.length) return;
  await c.query(`UPDATE membership SET deleted_at = now() WHERE user_id = ANY($1::bigint[]) AND deleted_at IS NULL`, [ids]);
  await c.query(`UPDATE app_user SET deleted_at = now(), login_id = login_id || '${DELETED_LOGIN_MARK}' || id WHERE id = ANY($1::bigint[]) AND deleted_at IS NULL`, [ids]);
  for (const id of ids) await killSessions(c, id);
}

export function adminRouter(pool) {
  const r = express.Router();
  r.use(requireSystemAction('org.manage'));
  const who = (req) => ({ userId: req.session.userId, orgId: req.session.orgId });
  const nf = (res) => fail(res, 404, 'admin.err.not_found');
  const acc = adminAccounts(pool); // T-1326 총괄관리자 계정 화면

  // 감사 로그 — 기관을 골라서(audit-log.js 와 같은 조회)
  r.get('/orgs/:id/audit', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      if (!id.success) return nf(res);
      const out = await auditPage(pool, id.data, req.query);
      // 시스템 관리자는 기관 안 데이터를 못 본다(설계) — 상세 값은 비우고 누가·언제·무엇만
      if (out.items) out.items = out.items.map((it) => ({ ...it, before: null, after: null }));
      res.status(out.error ? 400 : 200).json(out);
    } catch (e) { next(e); }
  });

  r.get('/orgs', async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT o.id, o.name, o.ilgoa_name AS "ilgoaName", o.org_code AS "orgCode", o.kind, o.status,
                (SELECT count(*) FROM membership m WHERE m.org_id = o.id AND m.role = '${ROLE.ORG_ADMIN}' AND m.deleted_at IS NULL)::int AS admins,
                (SELECT count(*) FROM membership m WHERE m.org_id = o.id AND m.deleted_at IS NULL)::int AS users,
                (SELECT max(u.last_login_at) FROM membership m JOIN app_user u ON u.id = m.user_id WHERE m.org_id = o.id AND m.deleted_at IS NULL) AS "lastActive"
           FROM org o WHERE o.deleted_at IS NULL ORDER BY (o.kind = '${ORG_KIND.TOP}') DESC, o.id`,
      );
      res.json(rows);
    } catch (e) {
      next(e);
    }
  });

  // 기관 등록
  r.post('/orgs', async (req, res, next) => {
    try {
      const p = orgBody.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'admin.err.bad_input');
      const d = p.data;
      const dup = await pool.query(`SELECT 1 FROM org WHERE name = $1 AND deleted_at IS NULL`, [d.name]);
      if (dup.rows[0]) return fail(res, 409, 'admin.err.org_dup');
      const { rows } = await pool.query(`INSERT INTO org (name, ilgoa_name, org_code, kind, config) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, kind, status`, [d.name, d.ilgoaName || null, d.orgCode || null, d.kind, JSON.stringify({ features: NEW_ORG_FEATURES })]);
      await audit(pool, { ...who(req), action: 'org.create', table: 'org', rowId: rows[0].id, after: rows[0] });
      res.status(201).json(rows[0]);
    } catch (e) {
      next(e);
    }
  });

  // 기관 상태(사용/중지) · 이름·표기·코드 고치기. 상위 기관 자기 자신은 못 멈춘다.
  r.patch('/orgs/:id', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const p = orgBody.partial().extend({ status: z.enum(Object.values(ORG_STATUS)).optional() }).safeParse(req.body);
      if (!id.success || !p.success) return fail(res, 400, 'admin.err.bad_input');
      const org = (await pool.query(`SELECT id, kind, status FROM org WHERE id = $1 AND deleted_at IS NULL`, [id.data])).rows[0];
      if (!org) return nf(res);
      const d = p.data;
      if (org.kind === ORG_KIND.TOP && (d.status === ORG_STATUS.STOPPED || d.kind)) return fail(res, 400, 'admin.err.top_org_fixed');
      if (d.name) {
        const dup = await pool.query(`SELECT 1 FROM org WHERE name = $1 AND id <> $2 AND deleted_at IS NULL`, [d.name, id.data]);
        if (dup.rows[0]) return fail(res, 409, 'admin.err.org_dup');
      }
      await pool.query(
        `UPDATE org SET name = COALESCE($2, name), ilgoa_name = CASE WHEN $3::boolean THEN $4 ELSE ilgoa_name END,
                org_code = CASE WHEN $5::boolean THEN $6 ELSE org_code END, kind = COALESCE($7, kind), status = COALESCE($8, status)
          WHERE id = $1`,
        [id.data, d.name ?? null, 'ilgoaName' in d, d.ilgoaName || null, 'orgCode' in d, d.orgCode || null, d.kind ?? null, d.status ?? null],
      );
      if (d.status === ORG_STATUS.STOPPED) await killOrgSessions(pool, id.data);
      await audit(pool, { ...who(req), action: 'org.update', table: 'org', rowId: id.data, before: { status: org.status }, after: d });
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  });

  // 기관 관리자 목록(이름·ID·상태만) — 비밀번호 초기화 대상을 고르는 용도
  r.get('/orgs/:id/admins', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      if (!id.success) return nf(res);
      const { rows } = await pool.query(
        `SELECT u.id AS "userId", m.name, u.login_id AS "loginId", u.status, u.must_change_password AS "mustChange"
           FROM membership m LEFT JOIN app_user u ON u.id = m.user_id AND u.deleted_at IS NULL
          WHERE m.org_id = $1 AND m.role = '${ROLE.ORG_ADMIN}' AND m.deleted_at IS NULL AND (m.user_id IS NULL OR u.id IS NOT NULL) ORDER BY u.id NULLS LAST, m.id`,
        [id.data],
      );
      res.json(rows);
    } catch (e) {
      next(e);
    }
  });

  // 첫 관리자 만들기(이미 있는 ID 면 그 사람에게 소속만 더한다 — 겸임)
  r.post('/orgs/:id/first-admin', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const p = firstAdminBody.safeParse(req.body);
      if (!id.success || !p.success) return fail(res, 400, 'admin.err.bad_input_id');
      const org = (await pool.query(`SELECT id, kind, name FROM org WHERE id = $1 AND deleted_at IS NULL`, [id.data])).rows[0];
      if (!org || org.kind === ORG_KIND.TOP) return nf(res);
      // T-1772 이미 있는 계정이면 누구 계정인지 보여 주고 되묻는다(409 needConfirm) — confirm: true 일 때만 붙인다.
      // 한 계정이 여러 기관에 드는 것(겸임)은 설계상 정상이라 다른 기관 소속이어도 막지 않고 되묻기만 한다.
      const ex = (await pool.query(`SELECT id, name, login_id FROM app_user WHERE lower(login_id) = lower($1) AND deleted_at IS NULL`, [p.data.loginId])).rows[0];
      if (ex && p.data.confirm !== true) {
        const orgs = (await pool.query(`SELECT o.name FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL WHERE m.user_id = $1 AND m.deleted_at IS NULL ORDER BY o.id`, [ex.id])).rows.map((x) => x.name);
        const orgList = orgs.length ? orgs.join(', ') : t('admin.err.no_org_yet');
        const text = t('admin.err.first_admin_existing', { 아이디: ex.login_id, 이름: ex.name, 소속: orgList, 학교: org.name });
        return res.status(409).json({ error: text, needConfirm: true, existing: { name: ex.name, loginId: ex.login_id, orgs } });
      }
      const a = await createAccount(pool, { orgId: id.data, name: p.data.name, loginId: p.data.loginId, role: ROLE.ORG_ADMIN, existing: 'add' });
      if (a.error) return res.status(409).json({ error: a.error });
      await audit(pool, { ...who(req), action: 'org.first-admin', table: 'membership', rowId: a.membershipId, after: { orgId: id.data, loginId: p.data.loginId } });
      res.status(201).json({ userId: a.userId, loginId: p.data.loginId, temp: a.temp, existing: a.temp === null });
    } catch (e) {
      next(e);
    }
  });

  // 겸임 소속 추가 — 이미 있는 계정(로그인 ID)에 이 기관 소속을 더한다. 역할을 고른다.
  // 계정 ID·기관·역할만 다룬다(이름·비밀번호는 안 낸다 — 기존 계정은 비밀번호 그대로).
  r.post('/orgs/:id/members', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const p = concurrentBody.safeParse(req.body);
      if (!id.success || !p.success) return fail(res, 400, 'admin.err.bad_input');
      const org = (await pool.query(`SELECT id, kind FROM org WHERE id = $1 AND deleted_at IS NULL`, [id.data])).rows[0];
      if (!org || org.kind === ORG_KIND.TOP) return nf(res);
      const u = (await pool.query(`SELECT id, login_id FROM app_user WHERE lower(login_id) = lower($1) AND deleted_at IS NULL`, [p.data.loginId])).rows[0];
      if (!u) return fail(res, 404, 'admin.err.no_account');
      const a = await createAccount(pool, { orgId: id.data, name: '', loginId: u.login_id, role: p.data.role, existing: 'add' });
      if (a.error) return res.status(409).json({ error: a.error });
      await audit(pool, { ...who(req), action: 'org.concurrent-add', table: 'membership', rowId: a.membershipId, after: { orgId: id.data, loginId: u.login_id, role: p.data.role } });
      res.status(201).json({ userId: a.userId, loginId: u.login_id, role: p.data.role });
    } catch (e) {
      next(e);
    }
  });

  // 비밀번호 초기화(비상문, 겸임 계정 포함) — 임시 비밀번호가 한 번 보인다
  r.post('/orgs/:id/reset-password', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const uid = idParam.safeParse(req.body?.userId);
      if (!id.success || !uid.success) return fail(res, 400, 'admin.err.bad_input');
      // 겸임 계정도 푼다(시스템 관리자 비상문). 시스템 관리자 계정 자체는 제외 — 감사 기록에 겸임 여부를 남긴다.
      const m = (await pool.query(`SELECT 1 FROM membership WHERE org_id = $1 AND user_id = $2 AND role <> '${ROLE.SYSADMIN}' AND deleted_at IS NULL`, [id.data, uid.data])).rows[0];
      if (!m) return nf(res);
      if ((await pool.query(`SELECT 1 FROM membership WHERE user_id = $1 AND role = '${ROLE.SYSADMIN}' AND deleted_at IS NULL LIMIT 1`, [uid.data])).rows[0]) return nf(res);
      const shared = !!(await pool.query(`SELECT 1 FROM membership WHERE user_id = $1 AND org_id <> $2 AND deleted_at IS NULL LIMIT 1`, [uid.data, id.data])).rows[0];
      const temp = await resetPassword(pool, uid.data);
      await killSessions(pool, uid.data);
      await audit(pool, { ...who(req), action: 'admin.reset-password', table: 'app_user', rowId: uid.data, after: { orgId: id.data, shared } });
      res.json({ temp });
    } catch (e) {
      next(e);
    }
  });

  // ── 지우기(T-1213) ──
  const failTx = (res, next, e) => (e.expose ? res.status(e.status).json({ error: e.message, ...e.extra }) : next(e)); // httpError 의 한국어 이유를 그대로 낸다
  // 마지막 기관 관리자 경고(409 needConfirm · force 로 진행) — 계정 번호로 가리키는 길
  const lastWarn = (orgName) => {
    const text = t('admin.err.last_admin_warn', { 학교: orgName });
    return Object.assign(httpError(409, text), { extra: { needConfirm: true, lastAdmin: true, warnings: [{ text }] } });
  };

  // 기관 삭제 미리보기 — 영향 수만(내용은 안 냄)
  r.get('/orgs/:id/delete-preview', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const org = id.success && (await pool.query(`SELECT id, name, kind, status FROM org WHERE id = $1 AND deleted_at IS NULL`, [id.data])).rows[0];
      if (!org || org.kind === ORG_KIND.TOP) return nf(res);
      const cnt = async (table) => (await pool.query(`SELECT count(*)::int AS n FROM ${table} WHERE org_id = $1 AND deleted_at IS NULL`, [org.id])).rows[0].n;
      const sole = (await pool.query(SOLE_USERS, [org.id])).rows.length;
      const members = await cnt('membership');
      res.json({
        target: { id: Number(org.id), name: org.name, status: org.status }, confirmText: org.name,
        canDelete: org.status === ORG_STATUS.STOPPED,
        warnings: org.status === ORG_STATUS.STOPPED ? [] : [t('admin.err.suspend_first')],
        counts: { accounts: sole, concurrentKept: members - sole, classrooms: await cnt('classroom'), terms: await cnt('term'), timetables: await cnt('timetable'), subjects: await cnt('subject'), specialRooms: await cnt('special_room') },
      });
    } catch (e) { failTx(res, next, e); }
  });

  // 기관 삭제 — 중지된 기관만 · 확인 글자 = 기관 이름. 표시 삭제(deleted_at)라 감사 기록은 그대로 남고 기관 줄도 남는다(되살리기는 아래 restore).
  r.delete('/orgs/:id', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const p = confirmBody.safeParse(req.body);
      if (!id.success || !p.success) return fail(res, 400, 'admin.err.bad_input');
      const out = await inTx(pool, async (c) => {
        const org = (await c.query(`SELECT id, name, kind, status FROM org WHERE id = $1 AND deleted_at IS NULL FOR UPDATE`, [id.data])).rows[0];
        if (!org || org.kind === ORG_KIND.TOP) return null;
        if (org.status !== ORG_STATUS.STOPPED) throw httpError(409, t('admin.err.active_org'));
        if (p.data.confirm !== org.name) throw httpError(400, t('admin.cascade_err.confirm_mismatch', { 이름: org.name }));
        const sole = (await c.query(SOLE_USERS, [org.id])).rows.map((x) => x.user_id);
        await dropUsers(c, sole);
        await c.query(`UPDATE membership SET deleted_at = now() WHERE org_id = $1 AND deleted_at IS NULL`, [org.id]); // 겸임 계정은 소속만
        for (const table of ORG_DATA) await c.query(`UPDATE ${table} SET deleted_at = now() WHERE org_id = $1 AND deleted_at IS NULL`, [org.id]);
        await closeOrgOpenItems(c, org.id);
        await c.query(`UPDATE org SET deleted_at = now() WHERE id = $1`, [org.id]);
        await killOrgSessions(c, org.id);
        await audit(c, { ...who(req), action: 'org.delete', table: 'org', rowId: org.id, before: { name: org.name, status: org.status }, after: { accounts: sole.length } });
        return { name: org.name, accounts: sole.length };
      });
      if (!out) return nf(res);
      res.json({ ok: true, ...out });
    } catch (e) { failTx(res, next, e); }
  });

  // T-1772 지운 기관 — 기관 삭제는 표시 삭제(한 거래 = 같은 deleted_at)라, 그 시각에 같이 지운 것만 되돌린다.
  // 같이 지운 계정 = 그 시각에 지워졌고 이 기관 소속도 그 시각에 지워진 계정(SOLE_USERS 였던 사람).
  // 시각은 글자(::text)로 받아 되넘긴다 — JS Date 로 바꾸면 마이크로초가 잘려 같은 시각을 못 맞춘다.
  const origLogin = (u) => u.login_id.replace(new RegExp(`${DELETED_LOGIN_MARK}${u.id}$`), '');

  r.get('/orgs-deleted', async (req, res, next) => {
    try {
      const rows = (await pool.query(
        `SELECT o.id, o.name, o.kind, o.deleted_at AS "deletedAt",
                (SELECT count(*) FROM app_user u WHERE u.deleted_at = o.deleted_at
                    AND EXISTS (SELECT 1 FROM membership m WHERE m.user_id = u.id AND m.org_id = o.id AND m.deleted_at = o.deleted_at))::int AS accounts
           FROM org o WHERE o.deleted_at IS NOT NULL AND o.kind <> '${ORG_KIND.TOP}' ORDER BY o.deleted_at DESC LIMIT 500`,
      )).rows;
      res.json(rows.map((o) => ({ ...o, id: Number(o.id) })));
    } catch (e) { next(e); }
  });

  // 되살리기 — 기관은 「중지」로 돌아온다(지울 때 중지였다). 닫은 초대 코드·요청은 다시 열지 않는다.
  r.post('/orgs/:id/restore', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      if (!id.success) return fail(res, 400, 'admin.err.bad_input');
      const out = await inTx(pool, async (c) => {
        const org = (await c.query(`SELECT id, name, kind, deleted_at::text AS ts FROM org WHERE id = $1 AND deleted_at IS NOT NULL FOR UPDATE`, [id.data])).rows[0];
        if (!org || org.kind === ORG_KIND.TOP) return null;
        if ((await c.query(`SELECT 1 FROM org WHERE name = $1 AND deleted_at IS NULL`, [org.name])).rows[0]) throw httpError(409, t('admin.err.restore_name_taken'));
        const users = (await c.query(`SELECT u.id, u.login_id FROM app_user u WHERE u.deleted_at = $2::timestamptz
           AND EXISTS (SELECT 1 FROM membership m WHERE m.user_id = u.id AND m.org_id = $1 AND m.deleted_at = $2::timestamptz) FOR UPDATE OF u`, [org.id, org.ts])).rows;
        const taken = [];
        for (const u of users) {
          if ((await c.query(`SELECT 1 FROM app_user WHERE lower(login_id) = lower($1) AND deleted_at IS NULL`, [origLogin(u)])).rows[0]) taken.push(origLogin(u));
        }
        const takenIds = taken.join(', ');
        if (taken.length) throw httpError(409, t('admin.err.restore_login_taken', { 아이디: takenIds }));
        for (const u of users) await c.query(`UPDATE app_user SET deleted_at = NULL, login_id = $2 WHERE id = $1`, [u.id, origLogin(u)]);
        // 소속: 그 시각에 지운 이 기관 소속 중 계정이 살아 있는 것만(겸임 계정이 그 뒤 따로 지워졌으면 그대로 둔다)
        await c.query(`UPDATE membership m SET deleted_at = NULL WHERE m.org_id = $1 AND m.deleted_at = $2::timestamptz
                          AND (m.user_id IS NULL OR EXISTS (SELECT 1 FROM app_user u WHERE u.id = m.user_id AND u.deleted_at IS NULL))`, [org.id, org.ts]);
        for (const table of ORG_DATA) await c.query(`UPDATE ${table} SET deleted_at = NULL WHERE org_id = $1 AND deleted_at = $2::timestamptz`, [org.id, org.ts]);
        await c.query(`UPDATE org SET deleted_at = NULL, status = '${ORG_STATUS.STOPPED}' WHERE id = $1`, [org.id]);
        await audit(c, { ...who(req), action: 'org.restore', table: 'org', rowId: org.id, after: { name: org.name, accounts: users.length } });
        return { name: org.name, accounts: users.length };
      });
      if (!out) return nf(res);
      res.json({ ok: true, ...out });
    } catch (e) { failTx(res, next, e); }
  });

  // 계정 삭제 미리보기(런11-마) — 지우면 사라지는 것의 수만(내용은 안 냄): 소속 학교 · 담임 반 · 수업 줄
  r.get('/users/:uid/delete-preview', async (req, res, next) => {
    try {
      const uid = idParam.safeParse(req.params.uid);
      const u = uid.success && (await pool.query(`SELECT id, login_id FROM app_user WHERE id = $1 AND deleted_at IS NULL`, [uid.data])).rows[0];
      if (!u) return nf(res);
      const n = async (sql) => (await pool.query(sql, [u.id])).rows[0].n;
      res.json({
        confirmText: u.login_id, canDelete: true, warnings: [],
        effects: [
          { label: t('admin.user_delete.effect_orgs'), count: await n(`SELECT count(DISTINCT m.org_id)::int AS n FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.kind <> '${ORG_KIND.TOP}' WHERE m.user_id = $1 AND m.deleted_at IS NULL`) },
          { label: t('admin.user_delete.effect_homeroom'), count: await n(`SELECT count(*)::int AS n FROM classroom c JOIN membership m ON m.id = c.homeroom_membership_id WHERE m.user_id = $1 AND m.deleted_at IS NULL AND c.deleted_at IS NULL`) },
          { label: t('admin.user_delete.effect_loads'), count: await n(`SELECT count(*)::int AS n FROM teaching_load l JOIN membership m ON m.id = l.membership_id WHERE m.user_id = $1 AND m.deleted_at IS NULL AND l.deleted_at IS NULL`) },
        ],
      });
    } catch (e) { failTx(res, next, e); }
  });

  // 계정 삭제 — 확인 글자 = 로그인 ID. 자기 자신·마지막 시스템 관리자·어느 기관의 마지막 관리자는 409 needConfirm(force 로 진행).
  r.delete('/users/:uid', async (req, res, next) => {
    try {
      const uid = idParam.safeParse(req.params.uid);
      const p = confirmBody.safeParse(req.body);
      if (!uid.success || !p.success) return fail(res, 400, 'admin.err.bad_input');
      const out = await inTx(pool, async (c) => {
        const u = (await c.query(`SELECT id, login_id, name FROM app_user WHERE id = $1 AND deleted_at IS NULL FOR UPDATE`, [uid.data])).rows[0];
        if (!u) return null;
        if (Number(u.id) === Number(req.session.userId)) throw httpError(409, t('admin.err.delete_self'));
        const isSys = (await c.query(`SELECT 1 FROM membership WHERE user_id = $1 AND role = '${ROLE.SYSADMIN}' AND deleted_at IS NULL LIMIT 1`, [u.id])).rows[0];
        if (isSys && !(await c.query(`SELECT 1 FROM membership WHERE user_id <> $1 AND role = '${ROLE.SYSADMIN}' AND status = '${MEMBER_STATUS.ACTIVE}' AND deleted_at IS NULL LIMIT 1`, [u.id])).rows[0]) throw httpError(409, t('admin.err.delete_last_sys'));
        const mine = (await c.query(`SELECT o.id, o.name FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL WHERE m.user_id = $1 AND m.role = '${ROLE.ORG_ADMIN}' AND m.deleted_at IS NULL`, [u.id])).rows;
        if (!forced(req)) for (const o of mine) if (await isLastAdmin(c, o.id, { userId: u.id })) throw lastWarn(o.name);
        if (p.data.confirm !== u.login_id) throw httpError(400, t('admin.err.confirm_login', { 아이디: u.login_id }));
        // 지우기 전에 학교마다 담임·수업 수를 세 둔다 — 지운 뒤 각 학교 관리자에게 소식(런11-마)
        const homes = (await c.query(
          `SELECT m.org_id, count(DISTINCT c.id)::int AS hr, (SELECT count(*) FROM teaching_load l WHERE l.membership_id = m.id AND l.deleted_at IS NULL)::int AS ld
             FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL AND o.kind <> '${ORG_KIND.TOP}'
             LEFT JOIN classroom c ON c.homeroom_membership_id = m.id AND c.deleted_at IS NULL
            WHERE m.user_id = $1 AND m.deleted_at IS NULL GROUP BY m.org_id, m.id`, [u.id])).rows;
        await dropUsers(c, [u.id]);
        for (const h of homes) await withOrgWords(c, h.org_id, () => notify(c, { orgId: h.org_id, kind: 'admin_user_deleted', text: t('admin.user_delete.notice', { 이름: u.name ?? '', 담임: h.hr, 수업: h.ld }) }));
        await audit(c, { ...who(req), action: 'admin.delete-user', table: 'app_user', rowId: u.id, before: { loginId: u.login_id } });
        return { loginId: u.login_id };
      });
      if (!out) return nf(res);
      res.json({ ok: true, ...out });
    } catch (e) { failTx(res, next, e); }
  });

  // 기관 관리자 떼기 — 계정·소속은 남기고 역할만 교직원으로. 마지막 관리자면 409 needConfirm(force 로 진행).
  r.post('/orgs/:id/admins/:uid/demote', async (req, res, next) => {
    try {
      const id = idParam.safeParse(req.params.id);
      const uid = idParam.safeParse(req.params.uid);
      if (!id.success || !uid.success) return nf(res);
      const ok = await inTx(pool, async (c) => {
        const m = (await c.query(`SELECT m.id, o.name AS org_name FROM membership m JOIN org o ON o.id = m.org_id AND o.deleted_at IS NULL WHERE m.org_id = $1 AND m.user_id = $2 AND m.role = '${ROLE.ORG_ADMIN}' AND m.deleted_at IS NULL FOR UPDATE OF m`, [id.data, uid.data])).rows[0];
        if (!m) return false;
        if (!forced(req) && (await isLastAdmin(c, id.data, { userId: uid.data }))) throw lastWarn(m.org_name);
        await c.query(`UPDATE membership SET role = '${ROLE.STAFF}' WHERE id = $1`, [m.id]);
        await killSessions(c, uid.data);
        await audit(c, { ...who(req), action: 'admin.demote', table: 'membership', rowId: m.id, before: { role: ROLE.ORG_ADMIN }, after: { orgId: id.data, role: ROLE.STAFF } });
        return true;
      });
      if (!ok) return nf(res);
      res.json({ ok: true });
    } catch (e) { failTx(res, next, e); }
  });
  // 총괄관리자 계정 화면(T-1326) — 소속 없는 계정 · 기관 관리자 없는 학교 · 가입 감시와 캡차 스위치 · 계정 잠금 · 연락처
  r.get('/accounts/unlinked', acc.unlinked);
  r.get('/schools/no-admin', acc.noAdminSchools);
  r.get('/signup-watch', acc.watch);
  r.put('/signup-captcha', acc.setCaptcha);
  r.post('/users/:uid/lock', acc.lock(true));
  r.post('/users/:uid/unlock', acc.lock(false));
  r.get('/error-reports', acc.errorReports);
  r.post('/error-reports/:id/handled', acc.setErrorHandled);
  r.get('/contact', acc.getContact);
  r.put('/contact', acc.setContact);
  return r;
}
