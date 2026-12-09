// T-1500 — 도움·요청 창 글쓰기 칸을 보일지(화면 판정 순수 함수). 서버 길목과 같은 답이어야 한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { canWriteBoard } from '../web/src/board/canWrite.js';
import { ROLE } from '../shared/codes.js';

test('소속 없는 계정은 글쓰기 칸이 없다', () => {
  assert.equal(canWriteBoard({ role: ROLE.SYSADMIN, orgId: null }), false);
  assert.equal(canWriteBoard({ role: ROLE.ORG_ADMIN, orgId: null }), false);
});
test('총괄관리자는 소속이 있어도 글쓰기 권한이 없다', () => {
  assert.equal(canWriteBoard({ role: ROLE.SYSADMIN, orgId: 3 }), false);
});
test('학교 소속 관리자·선생님·보기만은 쓴다', () => {
  for (const role of [ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER]) assert.equal(canWriteBoard({ role, orgId: 3 }), true, role);
});
test('세션을 모르는 자리(user 없음)는 막지 않는다 — 서버가 방어선', () => {
  assert.equal(canWriteBoard(undefined), true);
});
