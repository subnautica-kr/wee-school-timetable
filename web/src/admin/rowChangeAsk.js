// 순수: 명단 줄 고르개(재직 상태·권한)로 바꿀 때 저장 전에 되물어야 하나(T-1803).
// 되묻는 것: 계정 있는 줄을 퇴직(계정 연결 끊김)·전출(로그인 풀림)로, 권한을 내릴 때(로그인 풀림).
// 돌려줌: null(그냥 저장) 또는 문구 열쇠 끝말 'retired'|'transferred'|'demote' (+ 자기 줄이면 '_self' 를 붙인 것).
import { MEMBER_STATUS, ROLE } from '../../../shared/codes.js';

const RANK = { [ROLE.ORG_ADMIN]: 3, [ROLE.STAFF]: 2, [ROLE.VIEWER]: 1 };

export function changeAskKey(m, body, isSelf = false) {
  if (!m?.hasAccount) return null; // 연결된 계정이 없으면 끊길 것도 없다
  let k = null;
  if (body.status === MEMBER_STATUS.RETIRED && m.listStatus !== MEMBER_STATUS.RETIRED) k = 'retired';
  else if (body.status === MEMBER_STATUS.TRANSFERRED && m.listStatus !== MEMBER_STATUS.TRANSFERRED) k = 'transferred';
  else if (body.role != null && (RANK[body.role] ?? 0) < (RANK[m.role] ?? 0)) k = 'demote';
  return k && isSelf ? `${k}_self` : k;
}

// 본인 줄인가 — 줄의 연결 계정 번호와 세션 사용자 번호를 맞춘다(이름은 동명이인이 있어 안 쓴다).
export const isSelfLine = (m, selfId) => m?.userId != null && selfId != null && Number(m.userId) === Number(selfId);
