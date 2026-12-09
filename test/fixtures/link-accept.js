// T-1440 시험 도우미 — 아이디로 연결·겸임 데려오기·일괄 연결은 이제 계정 주인에게 연결 요청을 세운다(202 requested).
// 연결을 바탕으로 까는 시험은 주인이 「내 정보」에서 승낙한 셈으로 이 함수를 부른다(승낙 길 자체는 link-request-1440 시험이 본다).
import { withTx } from '../../server/link.js';
import { acceptLinkRequest } from '../../server/linkRequest.js';

// 요청 번호 하나를 그 계정 주인으로 승낙 → { ok, orgId, membershipId, isConcurrent, concurrentUntil } | { error }
export async function acceptRequest(pool, requestId) {
  const row = (await pool.query(`SELECT user_id FROM link_request WHERE id = $1`, [requestId])).rows[0];
  if (!row?.user_id) throw new Error(`acceptRequest: 계정 없는 요청 ${requestId}`);
  return withTx(pool, (c) => acceptLinkRequest(c, { id: Number(requestId), userId: row.user_id }));
}
