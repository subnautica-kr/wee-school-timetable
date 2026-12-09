// T-1302b② 명단 계정 연결 화면의 순수 계산
import test from 'node:test';
import assert from 'node:assert/strict';
import { accountColumnShown, freeLineOptions, warningLines, needsConfirm, daysLeft, dateText } from '../web/src/admin/linkView.js';

test('계정 열은 연결된 계정이 둘 이상일 때만', () => {
  assert.equal(accountColumnShown([]), false);
  assert.equal(accountColumnShown([{ hasAccount: true }, { hasAccount: false }]), false);
  assert.equal(accountColumnShown([{ hasAccount: true }, { hasAccount: true }]), true);
});
test('연결할 줄은 계정 없는 줄만', () => {
  assert.deepEqual(freeLineOptions([{ id: 1, name: 'a', hasAccount: true }, { id: 2, name: 'b', hasAccount: false }]), [{ value: '2', label: 'b' }]);
});
test('경고 글과 409 판별', () => {
  assert.deepEqual(warningLines({ warnings: [{ code: 'name', text: 'x' }, { code: 'birth', text: 'y' }] }), ['x', 'y']);
  assert.deepEqual(warningLines(null), []);
  assert.equal(needsConfirm({ status: 409, body: { needConfirm: true } }), true);
  assert.equal(needsConfirm({ status: 409, body: { code: 'roster.err.line_taken' } }), false);
  assert.equal(needsConfirm({ status: 400, body: { needConfirm: true } }), false);
});
test('남은 날은 올림 · 0 아래로 안 내려감', () => {
  const now = Date.parse('2026-11-25T00:00:00Z');
  assert.equal(daysLeft('2026-12-25T00:00:00Z', now), 30);
  assert.equal(daysLeft('2026-11-25T01:00:00Z', now), 1);
  assert.equal(daysLeft('2026-11-01T00:00:00Z', now), 0);
});
test('날짜 글자', () => {
  assert.equal(dateText(new Date(2026, 11, 5, 12).toISOString()), '2026-12-05');
});

import { isLinkRequested, requestByLine, mineAskKind } from '../web/src/admin/linkView.js';
test('연결 요청 판별 · 줄별 묶기 · 본인 문구 갈래', () => {
  assert.equal(isLinkRequested({ requested: true, requestId: 1 }), true);
  assert.equal(isLinkRequested({ transferRequested: true }), false);
  assert.equal(isLinkRequested(null), false);
  assert.deepEqual(requestByLine([{ id: 1, lineId: 7 }, { id: 2, lineId: null }]), { 7: { id: 1, lineId: 7 } });
  assert.equal(mineAskKind({ kind: 'concurrent' }), 'ask_concurrent');
  assert.equal(mineAskKind({ kind: 'link', concurrentUntil: '2027-02-28' }), 'ask_concurrent');
  assert.equal(mineAskKind({ kind: 'link', concurrentUntil: null }), 'ask');
});

import { requestBadgeKeys } from '../web/src/admin/linkView.js';
test('T-1445 줄 배지 — 요청 있으면 sent(+오래되면 stale) · 없으면 빈 목록', () => {
  const reqOf = requestByLine([{ id: 1, lineId: 7, stale: false }, { id: 2, lineId: 8, stale: true }]);
  assert.deepEqual(requestBadgeKeys(reqOf, 7), ['sent']);
  assert.deepEqual(requestBadgeKeys(reqOf, 8), ['sent', 'stale']);
  assert.deepEqual(requestBadgeKeys(reqOf, 9), []);
});
