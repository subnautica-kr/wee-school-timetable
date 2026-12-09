// 연결 요청(T-1440) — 관리자가 아이디를 쳐서 계정을 명단 줄에 잇는 길(아이디로 연결 · 겸임 데려오기 · 일괄 연결)은
// 바로 잇지 않고 계정 주인에게 요청을 세운다. 주인이 「내 정보」에서 승낙해야 이어진다(코드 없이 가입한 사람을 아이디만으로 끌어가지 못하게).
// 없는 아이디·소속 없는 계정·겸임 요청은 똑같이 한 줄 남기고 똑같이 답한다 — 응답·목록·감사 기록으로 아이디가 있는지 갈리지 않게.
// 거절도 관리자에겐 「요청 보냄」과 같게 보인다(거절을 따로 보이면 없는 아이디와 갈린다). 오래됨(7일)은 표시만 — 만료로 닫지 않는다.
// 다른 학교 재직 계정은 이 길이 아니라 전출 요청(routes/transfer.js) 그대로다.
import { audit } from './audit.js';
import { notify } from './notify.js';
import { withOrgWords } from './words.js';
import { createAccount } from './accounts.js';
import { linkAccount, LINK_REQUEST_STATUS, SHOWN_STATUS } from './link.js';
import { homeOrgOf } from './routes/transfer.js';
import { resolveUntil, notifyConcurrent } from './concurrent.js';
import { t } from '../shared/text/index.js';

export const LINK_REQUEST_KIND = Object.freeze({ LINK: 'link', CONCURRENT: 'concurrent' });
export { LINK_REQUEST_STATUS, SHOWN_STATUS };
import { STALE_DAYS } from './staleDays.js';
export { STALE_DAYS };
// 한 학교가 한 시간에 세울 수 있는 요청 수(연결 요청 + 보낸 전출 요청) — 학교 하나를 통째로 잇는 일괄 연결도 한 번에 들어가게 넉넉히
export const HOURLY_LIMIT = 300;

const orgName = async (db, id) => (await db.query(`SELECT name FROM org WHERE id = $1`, [id])).rows[0]?.name ?? '';

// 이 학교가 지난 한 시간에 세운 요청이 한도에 닿았나
export async function overHourly(db, orgId) {
  const n = (await db.query(
    `SELECT (SELECT count(*) FROM link_request WHERE org_id = $1 AND created_at > now() - interval '1 hour')
          + (SELECT count(*) FROM transfer_request WHERE to_org = $1 AND created_at > now() - interval '1 hour') AS n`, [orgId],
  )).rows[0].n;
  return Number(n) >= HOURLY_LIMIT;
}

// 보내기(거래 안) — 친 아이디(loginId)로 계정을 찾아 요청 한 줄. 같은 줄·같은 아이디·같은 갈래로 보낸 게 아직 보이면 그것을 돌려준다.
// 반환은 아이디가 있든 없든 같은 꼴: { requested: true, requestId, loginId } · 한도면 { error, status: 429 }
export async function sendLinkRequest(c, { orgId, membershipId = null, loginId, kind, role = null, until = null, byUserId }) {
  const user = (await c.query(`SELECT id FROM app_user WHERE lower(login_id) = lower($1) AND deleted_at IS NULL`, [loginId])).rows[0];
  const has = (await c.query(
    `SELECT id FROM link_request WHERE org_id = $1 AND membership_id IS NOT DISTINCT FROM $2::bigint AND lower(login_id) = lower($3)
        AND kind = $4 AND status = ANY($5::text[]) ORDER BY id DESC LIMIT 1`,
    [orgId, membershipId, loginId, kind, SHOWN_STATUS])).rows[0];
  if (has) return { requested: true, requestId: Number(has.id), loginId };
  if (await overHourly(c, orgId)) return { error: 'roster.err.link_request_limit', status: 429 };
  const ins = (await c.query(
    `INSERT INTO link_request (org_id, membership_id, login_id, user_id, kind, role, concurrent_until, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7::date,$8) RETURNING id`,
    [orgId, membershipId, loginId, user?.id ?? null, kind, role, until, byUserId])).rows[0];
  // 감사 기록엔 친 아이디만 — 계정이 있는지는 적지 않는다(학교 감사 로그로 갈리지 않게)
  await audit(c, { orgId, userId: byUserId, action: 'link-request.send', table: 'link_request', rowId: ins.id, after: { loginId, kind, membershipId } });
  if (user) {
    const 학교 = await orgName(c, orgId);
    await notify(c, { userId: user.id, orgId, kind: 'link-request', text: t('roster.link_request.notice', { 학교 }) });
  }
  return { requested: true, requestId: Number(ins.id), loginId };
}

// 본인에게 온 열린 요청 — 학교가 살아 있고, 줄을 가리키면 그 줄이 아직 비어 있는 것만
export async function myRequests(db, userId) {
  return (await db.query(
    `SELECT lr.id, o.name AS "orgName", lr.kind, lr.role, to_char(lr.concurrent_until, 'YYYY-MM-DD') AS "concurrentUntil", lr.created_at AS since
       FROM link_request lr JOIN org o ON o.id = lr.org_id AND o.deleted_at IS NULL
       LEFT JOIN membership m ON m.id = lr.membership_id
      WHERE lr.user_id = $1 AND lr.status = $2
        AND (lr.membership_id IS NULL OR (m.deleted_at IS NULL AND m.user_id IS NULL))
      ORDER BY lr.id`, [userId, LINK_REQUEST_STATUS.OPEN])).rows.map((x) => ({ ...x, id: Number(x.id) }));
}

// 승낙(거래 안) — 본인(userId)만. 반환 { ok, orgId, membershipId, isConcurrent, concurrentUntil } | { error, status }
export async function acceptLinkRequest(c, { id, userId }) {
  const rq = (await c.query(
    `SELECT lr.* FROM link_request lr JOIN org o ON o.id = lr.org_id AND o.deleted_at IS NULL
      WHERE lr.id = $1 AND lr.user_id = $2 AND lr.status = $3 FOR UPDATE OF lr`, [id, userId, LINK_REQUEST_STATUS.OPEN])).rows[0];
  if (!rq) return { error: 'roster.err.link_request_not_found', status: 404 };
  const orgId = Number(rq.org_id);
  const home = await homeOrgOf(c, userId, orgId);
  let membershipId;
  let isConcurrent;
  if (rq.membership_id == null) {
    // 겸임 데려오기 — 승낙 때 이 학교에 줄을 새로 만든다(본 소속이 따로 있으면 겸임)
    const u = (await c.query(`SELECT login_id FROM app_user WHERE id = $1 AND deleted_at IS NULL`, [userId])).rows[0];
    if (!u) return { error: 'roster.err.link_request_not_found', status: 404 };
    const a = await createAccount(c, { orgId, name: '', loginId: u.login_id, role: rq.role, existing: 'add' });
    if (a.error) return { error: 'roster.err.account_in_org', status: 409 };
    membershipId = a.membershipId;
    isConcurrent = (await c.query(`SELECT is_concurrent FROM membership WHERE id = $1`, [membershipId])).rows[0].is_concurrent;
    await c.query(`UPDATE unlinked_account SET resolved_at = now() WHERE user_id = $1 AND resolved_at IS NULL`, [userId]);
    await audit(c, { orgId, userId, action: 'roster.concurrent-add', table: 'membership', rowId: membershipId, after: { loginId: u.login_id, role: rq.role } });
  } else {
    const l = await linkAccount(c, { membershipId: rq.membership_id, userId, byUserId: userId, concurrent: home != null });
    if (l.error) return { error: l.error, status: 409 };
    membershipId = l.membershipId;
    isConcurrent = l.isConcurrent;
  }
  let concurrentUntil = null;
  if (isConcurrent) {
    concurrentUntil = rq.concurrent_until ? new Date(rq.concurrent_until).toLocaleDateString('sv-SE') : resolveUntil(null).until;
    await c.query(`UPDATE membership SET concurrent_until = $2::date, concurrent_warned_until = NULL WHERE id = $1`, [membershipId, concurrentUntil]);
    const name = (await c.query(`SELECT name FROM membership WHERE id = $1`, [membershipId])).rows[0]?.name;
    await notifyConcurrent(c, { key: 'linked', orgId, userId, name, until: concurrentUntil });
  }
  await c.query(`UPDATE link_request SET status = $2, decided_at = now() WHERE id = $1`, [rq.id, LINK_REQUEST_STATUS.ACCEPTED]);
  await audit(c, { orgId, userId, action: 'link-request.accept', table: 'link_request', rowId: rq.id, after: { membershipId } });
  await withOrgWords(c, orgId, () => notify(c, { orgId, kind: 'link-request.accepted', text: t('roster.link_request.accepted', { 아이디: rq.login_id }) }));
  return { ok: true, orgId, membershipId: Number(membershipId), isConcurrent: !!isConcurrent, concurrentUntil };
}

// 거절(거래 안) — 본인만. 학교엔 알리지 않고 학교 감사 로그에도 안 남긴다(「요청 보냄」과 같게 보이도록)
export async function declineLinkRequest(c, { id, userId }) {
  const rq = (await c.query(
    `UPDATE link_request SET status = $3, decided_at = now() WHERE id = $1 AND user_id = $2 AND status = $4 RETURNING id`,
    [id, userId, LINK_REQUEST_STATUS.DECLINED, LINK_REQUEST_STATUS.OPEN])).rows[0];
  if (!rq) return { error: 'roster.err.link_request_not_found', status: 404 };
  await audit(c, { userId, action: 'link-request.decline', table: 'link_request', rowId: rq.id });
  return { ok: true };
}

// 학교가 보낸 요청 목록(관리자) — 열림·거절을 똑같이 「요청 보냄」으로. 계정이 있는지·이름은 안 준다.
export async function orgRequests(db, orgId) {
  return (await db.query(
    `SELECT lr.id, lr.login_id AS "loginId", lr.kind, lr.role, lr.membership_id AS "lineId", m.name AS "lineName",
            lr.created_at AS since, lr.created_at < now() - make_interval(days => $3) AS stale
       FROM link_request lr LEFT JOIN membership m ON m.id = lr.membership_id
      WHERE lr.org_id = $1 AND lr.status = ANY($2::text[]) AND (lr.membership_id IS NULL OR m.deleted_at IS NULL)
      ORDER BY lr.id DESC LIMIT 500`, [orgId, SHOWN_STATUS, STALE_DAYS],
  )).rows.map((x) => ({ ...x, id: Number(x.id), lineId: x.lineId == null ? null : Number(x.lineId) }));
}

// 거두기(관리자) — 열림·거절 둘 다 같은 답
export async function withdrawLinkRequest(c, { id, orgId, byUserId }) {
  const rq = (await c.query(
    `UPDATE link_request SET status = $3, decided_at = now() WHERE id = $1 AND org_id = $2 AND status = ANY($4::text[]) RETURNING id`,
    [id, orgId, LINK_REQUEST_STATUS.WITHDRAWN, SHOWN_STATUS])).rows[0];
  if (!rq) return { error: 'roster.err.link_request_not_found', status: 404 };
  await audit(c, { orgId, userId: byUserId, action: 'link-request.withdraw', table: 'link_request', rowId: rq.id });
  return { ok: true };
}
