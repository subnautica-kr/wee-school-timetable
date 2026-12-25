// T-1745 ④ 피하기 칸이 12교시에서 안 잘린다(PERIOD_CEIL 까지)
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAvoid } from '../web/src/gen/resolve.js';
import { PERIOD_CEIL } from '../shared/periods.js';

test('피하기 칸: 13·14교시도 읽히고 상한 밖은 버린다', () => {
  const out = resolveAvoid({ 7: [{ weekday: 1, period: 13 }, { weekday: 2, period: 14 }, { weekday: 3, period: PERIOD_CEIL + 1 }] });
  assert.deepEqual(out[7], [{ weekday: 1, period: 13 }, { weekday: 2, period: 14 }]);
});
