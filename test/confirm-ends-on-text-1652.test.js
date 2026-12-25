import { test } from 'node:test';
import assert from 'node:assert/strict';
import { confirmText } from '../shared/ttConfirm.js';

test('끝나는 날이 있으면 글에 두 날짜가 나온다', () => {
  const s = confirmText('가시간표', '2026-03-02', 0, 0, 0, '2026-07-17');
  assert.match(s, /2026-03-02부터 2026-07-17까지/);
  assert.match(s, /확정하면 선생님 화면에 떠요/);
});
test('끝나는 날이 없으면 예전 글과 같다', () => {
  const old = '「가시간표」를 2026-03-02부터 확정해요. 확정하면 선생님 화면에 떠요.';
  assert.equal(confirmText('가시간표', '2026-03-02', 0, 0), old);
  assert.equal(confirmText('가시간표', '2026-03-02', 0, 0, 0, ''), old);
});
test('끝나는 날과 남은 것이 함께 나온다', () => {
  const s = confirmText('가시간표', '2026-03-02', 2, 5, 1, '2026-07-17');
  assert.match(s, /까지 확정해요/);
  assert.match(s, /빈칸 5칸/);
});
