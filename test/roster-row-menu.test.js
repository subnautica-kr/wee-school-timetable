// 명단 줄 「…」 메뉴 항목 고르기(T-1410w)
import test from 'node:test';
import assert from 'node:assert/strict';
import { rowMenuItems } from '../web/src/admin/rowMenu.js';

const keys = (m) => rowMenuItems(m).map((x) => x.key);

test('계정 없는 줄 — 연결·지우기', () => {
  assert.deepEqual(keys({ hasAccount: false }), ['link', 'delete']);
});
test('계정 있는 줄 — 연결 풀기·비밀번호 초기화·지우기', () => {
  assert.deepEqual(keys({ hasAccount: true }), ['unlink', 'reset', 'delete']);
});
test('겸임 줄 — 겸임 고치기가 끼고, 지우기는 늘 맨 아래·위험', () => {
  const it = rowMenuItems({ hasAccount: true, isConcurrent: true });
  assert.deepEqual(it.map((x) => x.key), ['unlink', 'concurrent', 'reset', 'delete']);
  assert.equal(it.at(-1).danger, true);
  assert.equal(it.filter((x) => x.danger).length, 1);
});
