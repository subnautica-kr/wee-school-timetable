// 도움·요청 글쓰기 가능 여부 — 서버 길목(server/routes/board.js 「글쓰기」)과 같은 판정.
// user 가 없으면(세션을 모르는 자리) 막지 않는다 — 서버가 방어선이다.
import { can } from '../../../shared/permissions.js';
import { ROLE } from '../../../shared/codes.js';

// 왜 못 쓰나 — null(쓸 수 있다) · 'sysadmin'(총괄관리자: 글 대신 답을 단다) · 'no_school'(소속 없음·권한 없음)
export function boardWriteBlock(user) {
  if (!user) return null;
  if (user.role === ROLE.SYSADMIN) return 'sysadmin';
  if (user.orgId == null || !can(user.role, 'board.write')) return 'no_school';
  return null;
}

export const canWriteBoard = (user) => boardWriteBlock(user) === null;
