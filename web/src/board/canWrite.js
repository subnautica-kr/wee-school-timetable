// 도움·요청 글쓰기 가능 여부 — 서버 길목(server/routes/board.js 「글쓰기」)과 같은 판정.
// user 가 없으면(세션을 모르는 자리) 막지 않는다 — 서버가 방어선이다.
import { can } from '../../../server/permissions.js';

export const canWriteBoard = (user) => !user || (user.orgId != null && can(user.role, 'board.write'));
