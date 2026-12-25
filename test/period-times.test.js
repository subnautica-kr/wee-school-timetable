import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTimes } from '../web/src/school/periodTimes.js';
test('앞 교시 끝보다 일찍 시작하면 오류(T-1793)', () => {
  assert.equal(buildTimes([{ start: '09:00', end: '09:40' }, { start: '09:30', end: '10:10' }]).ok, false);
  assert.equal(buildTimes([{ start: '09:00', end: '09:40' }, { start: '09:40', end: '10:20' }]).ok, true);
});
