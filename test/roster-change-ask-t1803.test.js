// T-1803 명단 줄 고르개 — 퇴직·전출·권한 내리기만 저장 전에 되묻는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { changeAskKey, isSelfLine } from '../web/src/admin/rowChangeAsk.js';
import { MEMBER_STATUS, ROLE } from '../shared/codes.js';

const m = (o = {}) => ({ hasAccount: true, listStatus: MEMBER_STATUS.ACTIVE, role: ROLE.STAFF, ...o });

test('퇴직·전출은 되묻는다', () => {
  assert.equal(changeAskKey(m(), { status: MEMBER_STATUS.RETIRED }), 'retired');
  assert.equal(changeAskKey(m(), { status: MEMBER_STATUS.TRANSFERRED }), 'transferred');
});
test('재직·휴직으로 바꾸는 건 안 묻는다', () => {
  assert.equal(changeAskKey(m({ listStatus: MEMBER_STATUS.RETIRED }), { status: MEMBER_STATUS.ACTIVE }), null);
  assert.equal(changeAskKey(m(), { status: MEMBER_STATUS.LEAVE }), null);
});
test('권한은 내릴 때만 묻는다', () => {
  assert.equal(changeAskKey(m({ role: ROLE.ORG_ADMIN }), { role: ROLE.STAFF }), 'demote');
  assert.equal(changeAskKey(m(), { role: ROLE.VIEWER }), 'demote');
  assert.equal(changeAskKey(m(), { role: ROLE.ORG_ADMIN }), null);
});
test('계정 없는 줄은 안 묻는다', () => {
  assert.equal(changeAskKey(m({ hasAccount: false }), { status: MEMBER_STATUS.RETIRED }), null);
});
test('본인 줄이면 _self 열쇠', () => {
  assert.equal(changeAskKey(m({ role: ROLE.ORG_ADMIN }), { role: ROLE.VIEWER }, true), 'demote_self');
});
test('본인 줄은 사용자 번호로 가른다 — 동명이인은 본인이 아니다', () => {
  assert.equal(isSelfLine(m({ userId: 7, name: '김' }), 7), true);
  assert.equal(isSelfLine(m({ userId: '7' }), 7), true);
  assert.equal(isSelfLine(m({ userId: 8, name: '김' }), 7), false);
  assert.equal(isSelfLine(m({ userId: null }), 7), false);
  assert.equal(isSelfLine(m({ userId: 7 }), null), false);
});
