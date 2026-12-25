import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { fail } from '../fail.js';
import { t, 값이름 } from '../../shared/text/index.js';
import { MEMBER_STATUS, MEMBER_STATUS_LOGIN, ROLE, DORMANT_REASON, TRANSFER_STATUS, UNLINKED_REASON } from '../../shared/codes.js';
import { moveOut } from '../accounts.js';
import { linkAccount, unlinkAccount, withTx } from '../link.js';
import { audit } from '../audit.js';
import { notify } from '../notify.js';
import { withOrgWords } from '../words.js';
import { registerCleanup } from '../cleanup.js';
import { loadConfig } from '../orgConfig.js';
import { currentTerm } from './school.js';
import { matchPerson } from '../match.js';
import { isLastAdmin, forced } from '../lastAdmin.js';
import { STALE_DAYS } from '../staleDays.js';

// 전출 요청(T-1322b①) — 받는 학교가 「아이디로 연결」에서 다른 학교 재직 계정을 고르면 그 학교(보내는 학교)에 요청이 선다.
// 보내는 학교 기관 관리자가 승인하면: 앞 학교 줄 「전출」(moveOut) → 공용 「해제」(unlinkAccount) → 받는 학교 줄에 「연결」(linkAccount).
// 계정만 옮겨 가고 앞 학교 명단 줄·시간표는 그대로 — 담임·수업은 비우지 않고 「담당 비었음」 소식으로 알린다.
// T-1442: 새 요청은 만료 없이 기다린다(expires_at 비움) — created_at 이 STALE_DAYS(7일) 넘으면 「오래됨」 표시만, 거두는 건 거절.
// 옛 요청(expires_at 이 값으로 든 것)은 그 날짜에 그대로 닫힌다: 조회는 「expires_at 이 NULL 이거나 지금보다 뒤」.
// 받는 쪽 알림은 소식 줄이 아니라 할 일 건수다(notifications.js 가 센다).
// 경로는 기관 경로 /api/orgs/:orgId/transfers — 모든 쿼리에 from_org 또는 to_org = 세션 기관.

const idParam = z.coerce.number().int().positive();
const orgName = async (db, id) => (await db.query(`SELECT name FROM org WHERE id = $1`, [id])).rows[0]?.name ?? '';
const lineName = async (db, mid) => (await db.query(`SELECT name FROM membership WHERE id = $1`, [mid])).rows[0]?.name ?? '';
const birthText = (d) => (d ? new Date(d).toLocaleDateString('sv-SE') : '');

// 이 계정의 지금 본 소속 학교(orgId 아닌 학교의 재직·휴직 본 소속 줄) — 없으면 null
export async function homeOrgOf(db, userId, orgId) {
  const row = (await db.query(
    `SELECT org_id FROM membership WHERE user_id = $1 AND org_id <> $2 AND deleted_at IS NULL
        AND status = ANY($3::text[]) AND NOT is_concurrent AND role <> $4 ORDER BY id LIMIT 1`,
    [userId, orgId, MEMBER_STATUS_LOGIN, ROLE.SYSADMIN])).rows[0];
  return row ? Number(row.org_id) : null;
}

// 보내는 학교에 있는 그 계정의 본 소속 줄
const homeLines = async (db, userId, orgId) => (await db.query(
  `SELECT id, name FROM membership WHERE user_id = $1 AND org_id = $2 AND deleted_at IS NULL
      AND status = ANY($3::text[]) AND NOT is_concurrent AND role <> $4 ORDER BY id FOR UPDATE`,
  [userId, orgId, MEMBER_STATUS_LOGIN, ROLE.SYSADMIN])).rows;

// 줄들이 맡은 담임·수업 수 — 지금 학기 것만(자료는 안 지운다 — 담당 비었음 표시용)
async function vacancy(db, orgId, mids) {
  if (!mids.length) return { homeroom: 0, classes: 0 };
  const term = await currentTerm(db, orgId);
  const h = (await db.query(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND term_id = $3 AND homeroom_membership_id = ANY($2::bigint[]) AND deleted_at IS NULL`, [orgId, mids, term.id])).rows[0].n;
  const l = (await db.query(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND term_id = $3 AND (membership_id = ANY($2::bigint[]) OR second_membership_id = ANY($2::bigint[])) AND deleted_at IS NULL`, [orgId, mids, term.id])).rows[0].n;
  return { homeroom: h, classes: l };
}

// 자동 승인을 멈출 까닭(런11-다·라 · T-1435) — 없으면 null. 자동 승인은 「이름이 맞고 경고 없는 요청」만 받는다.
//   'warn'       : 요청한 학교가 경고(이름·생년월일 다름 · 같은 사람 계정이 또 있음)를 넘기고 보냈다(warned)
//   'name'       : 받는 학교 줄의 이름이 계정 이름과 다르거나(빈 이름 포함) 생년월일이 다르다고 확인됐다 — 부른 길과 상관없이 여기서 다시 잰다
//   'last_admin' : 이분이 나가면 보내는 학교에 로그인할 수 있는 기관 관리자가 0명이 된다
// 가로채기 사슬(다른 학교 관리자가 아이디만 치고 경고를 넘겨 데려가 비번 초기화) 을 첫 고리에서 끊는다. 사람 승인은 그대로 된다.
export async function autoHold(c, { fromOrg, userId, toMembershipId, warned = false }) {
  if (warned) return 'warn';
  const ln = (await c.query(`SELECT name, birth_date FROM membership WHERE id = $1`, [toMembershipId])).rows[0];
  const m = await matchPerson(c, { name: ln?.name ?? '', birthDate: ln?.birth_date ?? null, userId });
  if (m.check?.name !== true || m.check?.birth === false) return 'name';
  if (await isLastAdmin(c, fromOrg, { userId })) return 'last_admin';
  return null;
}

// 마지막 관리자 되묻기 본문(409 needConfirm) — 화면이 「그래도 보낼까요?」를 묻고 force 로 다시 보낸다
const lastAsk = () => ({ needConfirm: true, lastAdmin: true, warnings: [{ text: t('roster.err.transfer_last_admin') }] });

// 승인(거래 안). orgId = 보내는 학교(세션 기관 또는 자동 승인 때 요청의 from_org). 반환 { ok, ... } | { error, status }
// 사람 승인(auto 아님)인데 마지막 기관 관리자를 보내게 되면 force 가 없을 때 409 needConfirm(런11-라 · 막지는 않는다)
export async function approveTransfer(c, { id, orgId, byUserId = null, auto = false, force = false }) {
  const rq = (await c.query(
    `SELECT id, from_org, to_org, user_id, to_membership_id, (expires_at IS NOT NULL AND expires_at <= now()) AS expired FROM transfer_request
      WHERE id = $1 AND from_org = $2 AND status = $3 FOR UPDATE`, [id, orgId, TRANSFER_STATUS.WAITING])).rows[0];
  if (!rq) return { error: 'roster.err.transfer_not_found', status: 404 };
  if (rq.expired) return { error: 'roster.err.transfer_expired', status: 409 };
  const ln = (await c.query(
    `SELECT id, user_id, name FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL FOR UPDATE`, [rq.to_membership_id, rq.to_org])).rows[0];
  if (!ln || ln.user_id != null) return { error: 'roster.err.transfer_line_gone', status: 409 };
  const from = await homeLines(c, rq.user_id, rq.from_org);
  if (!from.length) return { error: 'roster.err.transfer_not_found', status: 409 }; // 그사이 그 학교를 떠남
  if (!auto && !force && (await isLastAdmin(c, rq.from_org, { userId: rq.user_id }))) return { error: 'roster.err.transfer_last_admin', status: 409, extra: lastAsk() };
  const ids = from.map((x) => Number(x.id));
  const vac = await vacancy(c, rq.from_org, ids);
  // ① 앞 학교 줄 「전출」 → ② 공용 해제(권한 교직원으로·세션 끊기) → ③ 받는 학교 줄에 본 소속으로 연결
  await moveOut(c, { from, orgId: rq.from_org, membershipId: ids[0], byUserId, action: auto ? 'transfer.auto-approve' : 'transfer.approve' });
  for (const f of from) {
    const u = await unlinkAccount(c, { membershipId: f.id, byUserId, reason: DORMANT_REASON.REMOVED });
    if (u.error) return { ...u, status: 409 };
  }
  const l = await linkAccount(c, { membershipId: ln.id, userId: rq.user_id, byUserId, concurrent: false });
  if (l.error) return { ...l, status: 409 };
  await c.query(`UPDATE transfer_request SET status = $2, decided_at = now(), decided_by = $3 WHERE id = $1`, [rq.id, TRANSFER_STATUS.APPROVED, byUserId]);
  // 받는 학교에 이 줄(또는 이 계정)로 걸려 있던 가입 승인 대기 건은 이제 닫는다(T-1790) — 「다른 계정 쓰기」로 요청만 보낸 때 남겨 둔 건.
  // 거절·만료 때는 손대지 않는다 — 그 건으로 다시 승인·거절한다(T-1781).
  await c.query(
    `UPDATE unlinked_account SET resolved_at = now() WHERE org_id = $1 AND reason = $2 AND resolved_at IS NULL AND (membership_id = $3 OR user_id = $4)`,
    [rq.to_org, UNLINKED_REASON.PENDING_APPROVAL, rq.to_membership_id, rq.user_id]);
  const fromName = await orgName(c, rq.from_org);
  const toName = await orgName(c, rq.to_org);
  const 이름 = from[0].name ?? '';
  // 받는 학교로 가는 알림은 그 학교의 낱말로 만든다(T-1364)
  await withOrgWords(c, rq.to_org, () => notify(c, { orgId: rq.to_org, kind: 'transfer.approved', text: t('roster.transfer_notice.approved', { 학교: fromName, 이름: ln.name ?? '' }) }));
  if (auto) await notify(c, { orgId: rq.from_org, kind: 'transfer.auto_approved', text: t('roster.transfer_notice.auto_approved', { 학교: toName, 이름 }) });
  if (vac.homeroom + vac.classes > 0) {
    const 상태 = 값이름('membership.status', MEMBER_STATUS.TRANSFERRED);
    await notify(c, { orgId: rq.from_org, kind: 'roster_vacated', text: t('roster.notice.vacated', { 이름, 상태, 담임: vac.homeroom, 수업: vac.classes }), link: 'tab:school:vacant' });
  }
  await withOrgWords(c, rq.to_org, () => notify(c, { userId: rq.user_id, orgId: rq.to_org, kind: 'roster.approve', text: t('roster.approve_notice.in', { 학교: toName }) }));
  return { ok: true, requestId: Number(rq.id), userId: Number(rq.user_id), membershipId: Number(ln.id), moved: ids, vacant: vac };
}

// 보내기(거래 안) — 받는 학교(toOrg)의 줄 toMembershipId 에 계정 userId 를 잇고 싶다고 보내는 학교(fromOrg)에 청한다.
// 같은 계정·같은 받는 학교로 기다리는 요청이 있으면 그것을 돌려준다. 보내는 학교가 자동 승인을 켰으면 그 자리에서 승인 —
// 단 autoHold 가 까닭을 내면(경고 넘김·이름 다름·마지막 관리자) 자동 승인하지 않고 사람 승인 대기로 둔다(held).
// warned: 요청한 학교가 대조 경고를 보고도 「그래도 연결」로 넘겼는가
// 반환 { requested, requestId, expiresAt, held? } | { ok, autoApproved, ... } | { error, status }
export async function requestTransfer(c, { fromOrg, toOrg, userId, toMembershipId, byUserId, warned = false }) {
  const has = (await c.query(
    `SELECT id, expires_at FROM transfer_request WHERE user_id = $1 AND to_org = $2 AND status = $3 AND (expires_at IS NULL OR expires_at > now()) ORDER BY id DESC LIMIT 1`,
    [userId, toOrg, TRANSFER_STATUS.WAITING])).rows[0];
  if (has) return { requested: true, requestId: Number(has.id), expiresAt: has.expires_at, again: true };
  const ins = (await c.query(
    `INSERT INTO transfer_request (from_org, to_org, user_id, to_membership_id, created_by, expires_at) VALUES ($1,$2,$3,$4,$5,NULL) RETURNING id, expires_at`,
    [fromOrg, toOrg, userId, toMembershipId, byUserId])).rows[0];
  await audit(c, { orgId: toOrg, userId: byUserId, action: 'transfer.request', table: 'transfer_request', rowId: ins.id, after: { userId: Number(userId), membershipId: Number(toMembershipId) } });
  if ((await loadConfig(c, fromOrg)).transferAutoApprove) {
    const held = await autoHold(c, { fromOrg, userId, toMembershipId, warned });
    if (held) return { requested: true, requestId: Number(ins.id), expiresAt: ins.expires_at, held };
    const a = await approveTransfer(c, { id: ins.id, orgId: fromOrg, auto: true });
    return a.error ? a : { ...a, autoApproved: true };
  }
  return { requested: true, requestId: Number(ins.id), expiresAt: ins.expires_at };
}

// 옛 요청의 만료 — 값이 든(expires_at) 기다리던 요청을 그 날짜에 닫고 받는 학교에 「다음 길(초대 코드)」 소식
registerCleanup('transfer-7d', async (db, now) => {
  const due = (await db.query(
    `UPDATE transfer_request SET status = $3, decided_at = $2 WHERE status = $1 AND expires_at <= $2 RETURNING id, from_org, to_org, to_membership_id`,
    [TRANSFER_STATUS.WAITING, now, TRANSFER_STATUS.EXPIRED])).rows;
  for (const d of due) {
    const 학교 = await orgName(db, d.from_org);
    const 이름 = d.to_membership_id ? await lineName(db, d.to_membership_id) : '';
    await withOrgWords(db, d.to_org, () => notify(db, { orgId: d.to_org, kind: 'transfer.expired', text: t('roster.transfer_notice.expired', { 학교, 이름 }) }));
  }
  return due.length;
});

export function transferRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const gate = requireOrgAction('member.transfer');
  const nf = (res) => res.status(404).json({ error: t('admin.err.not_found') });
  const send = (res, out) => (out.status === 404 ? nf(res) : fail(res, out.status ?? 409, out.error, undefined, out.extra));

  // 목록 — { received:[{ id, toOrg, membershipId, name, birthDate, loginId, vacant:{homeroom,classes}, gone, createdAt, expiresAt, text }],
  //          sent:[{ id, fromOrg, membershipId, name, status, createdAt, expiresAt, decidedAt }], autoApprove }
  //   ?only=received 면 sent 를 안 읽는다(가입 승인 화면은 받은 것만 쓴다 · T-1784)
  //   gone: 우리 학교에 그 계정의 재직·휴직 본 소속 줄이 없다(그사이 지움·겸임 줄뿐) — 승인은 409 라 화면은 거절만 보인다
  r.get('/transfers', gate, async (req, res, next) => {
    try {
      // 계정 값과 줄 값은 따로 읽는다(name-source) — 계정·받는 학교 이름은 JOIN 한 번으로
      const recv = (await pool.query(
        `SELECT r.id, r.user_id, r.created_at, r.expires_at, r.created_at < now() - make_interval(days => $3) AS stale,
                o.name AS to_name, u.login_id, u.birth_date, u.name AS user_name
           FROM transfer_request r LEFT JOIN org o ON o.id = r.to_org LEFT JOIN app_user u ON u.id = r.user_id
          WHERE r.from_org = $1 AND r.status = $2 AND (r.expires_at IS NULL OR r.expires_at > now()) ORDER BY r.id`, [req.orgId, TRANSFER_STATUS.WAITING, STALE_DAYS])).rows;
      const received = [];
      for (const x of recv) {
        // 승인이 옮기는 줄과 같은 거름(homeLines) — 다르면 이름은 보이는데 승인이 409 로 떨어진다
        const ln = (await pool.query(
          `SELECT id, name FROM membership WHERE user_id = $1 AND org_id = $2 AND deleted_at IS NULL
              AND status = ANY($3::text[]) AND NOT is_concurrent AND role <> $4 ORDER BY id LIMIT 1`,
          [x.user_id, req.orgId, MEMBER_STATUS_LOGIN, ROLE.SYSADMIN])).rows[0];
        const vacant = await vacancy(pool, req.orgId, ln ? [Number(ln.id)] : []);
        const 학교 = x.to_name ?? '';
        const birthDate = birthText(x.birth_date) || null;
        const 건수 = vacant.homeroom + vacant.classes;
        const vars = { 학교, 이름: ln?.name ?? x.user_name ?? '', 생년월일: birthDate ?? t('roster.approve.birth_unknown'), 아이디: x.login_id ?? '', 건수 };
        const key = !ln ? 'roster.transfer.request_gone' : 건수 ? 'roster.transfer.request' : 'roster.transfer.request_none';
        received.push({
          id: Number(x.id), toOrg: 학교, membershipId: ln ? Number(ln.id) : null, name: ln?.name ?? null, birthDate, loginId: x.login_id ?? null,
          vacant, gone: !ln, createdAt: x.created_at, expiresAt: x.expires_at, stale: x.stale, text: t(key, vars),
        });
      }
      const autoApprove = (await loadConfig(pool, req.orgId)).transferAutoApprove === true;
      if (req.query.only === 'received') return res.json({ received, autoApprove });
      const sentRows = (await pool.query(
        `SELECT id, from_org, to_membership_id, CASE WHEN status = $2 AND expires_at IS NOT NULL AND expires_at <= now() THEN $3 ELSE status END AS status,
                created_at, expires_at, decided_at,
                (status = $2 AND (expires_at IS NULL OR expires_at > now()) AND created_at < now() - make_interval(days => $4)) AS stale
           FROM transfer_request WHERE to_org = $1 ORDER BY id DESC LIMIT 100`, [req.orgId, TRANSFER_STATUS.WAITING, TRANSFER_STATUS.EXPIRED, STALE_DAYS])).rows;
      const sent = [];
      for (const x of sentRows) {
        sent.push({
          id: Number(x.id), fromOrg: await orgName(pool, x.from_org), membershipId: x.to_membership_id ? Number(x.to_membership_id) : null,
          name: x.to_membership_id ? await lineName(pool, x.to_membership_id) : null, status: x.status,
          createdAt: x.created_at, expiresAt: x.expires_at, stale: x.stale, decidedAt: x.decided_at,
        });
      }
      res.json({ received, sent, autoApprove });
    } catch (e) {
      next(e);
    }
  });

  // 전출 승인 — 보내는 학교 기관 관리자 { force? } → { ok, requestId, userId, membershipId, moved:[앞 줄 id], vacant }
  //   이분이 우리 학교 마지막 기관 관리자면 force 없이는 409 { needConfirm, lastAdmin }(런11-라)
  r.post('/transfers/:id/approve', gate, async (req, res, next) => {
    try {
      const p = idParam.safeParse(req.params.id);
      if (!p.success) return nf(res);
      const out = await withTx(pool, (c) => approveTransfer(c, { id: p.data, orgId: req.orgId, byUserId: req.session.userId, force: forced(req) }));
      if (out.error) return send(res, out);
      res.json(out);
    } catch (e) {
      next(e);
    }
  });

  // 거절 { reason? } — 줄은 그대로 · 요청한 학교에 소식(사유가 있으면 같이) → { ok, requestId }
  //   되돌리기는 없다 — 요청한 학교가 「아이디로 연결」을 다시 하면 새 요청이 선다(requestTransfer 는 기다리는 요청만 되돌려준다)
  const rejectBody = z.object({ reason: z.string().trim().max(200).optional() }).passthrough();
  r.post('/transfers/:id/reject', gate, async (req, res, next) => {
    try {
      const p = idParam.safeParse(req.params.id);
      if (!p.success) return nf(res);
      const b = rejectBody.safeParse(req.body ?? {});
      if (!b.success) return fail(res, 400, 'roster.err.bad_input');
      const 사유 = b.data.reason || '';
      const out = await withTx(pool, async (c) => {
        const rq = (await c.query(
          `SELECT id, to_org, to_membership_id, (expires_at IS NOT NULL AND expires_at <= now()) AS expired FROM transfer_request
            WHERE id = $1 AND from_org = $2 AND status = $3 FOR UPDATE`, [p.data, req.orgId, TRANSFER_STATUS.WAITING])).rows[0];
        if (!rq) return { error: 'roster.err.transfer_not_found', status: 404 };
        if (rq.expired) return { error: 'roster.err.transfer_expired', status: 409 };
        await c.query(`UPDATE transfer_request SET status = $2, decided_at = now(), decided_by = $3 WHERE id = $1`, [rq.id, TRANSFER_STATUS.REJECTED, req.session.userId]);
        await audit(c, { orgId: req.orgId, userId: req.session.userId, action: 'transfer.reject', table: 'transfer_request', rowId: rq.id, ...(사유 ? { after: { reason: 사유 } } : {}) });
        const 학교 = await orgName(c, req.orgId);
        const 이름 = rq.to_membership_id ? await lineName(c, rq.to_membership_id) : '';
        await withOrgWords(c, rq.to_org, () => notify(c, { orgId: rq.to_org, kind: 'transfer.rejected', text: 사유 ? t('roster.transfer_notice.rejected_why', { 학교, 이름, 사유 }) : t('roster.transfer_notice.rejected', { 학교, 이름 }) }));
        return { ok: true, requestId: Number(rq.id) };
      });
      if (out.error) return send(res, out);
      res.json(out);
    } catch (e) {
      next(e);
    }
  });

  // 전출 요청 자동 승인 설정 — { on } → { autoApprove }
  r.put('/transfers/auto-approve', gate, async (req, res, next) => {
    try {
      const p = z.object({ on: z.boolean() }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'roster.err.bad_input');
      await pool.query(`UPDATE org SET config = COALESCE(config, '{}'::jsonb) || jsonb_build_object('transferAutoApprove', $2::boolean) WHERE id = $1`, [req.orgId, p.data.on]);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'transfer.auto-setting', table: 'org', rowId: req.orgId, after: { on: p.data.on } });
      res.json({ autoApprove: p.data.on });
    } catch (e) {
      next(e);
    }
  });

  return r;
}
