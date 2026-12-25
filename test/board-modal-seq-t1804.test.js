// T-1804 — 늦게 온 옛 응답 버리기(makeSeq)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSeq } from '../web/src/board/staleSeq.js';

test('가장 나중에 낸 요청만 최신', () => {
  const s = makeSeq();
  const a = s.next();
  assert.equal(s.isLatest(a), true);
  const b = s.next();
  assert.equal(s.isLatest(a), false, '옛 요청은 버린다');
  assert.equal(s.isLatest(b), true);
});

test('요청 번호는 서로 다르다', () => {
  const s = makeSeq();
  assert.notEqual(s.next(), s.next());
});
