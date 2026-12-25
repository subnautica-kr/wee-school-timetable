// T-1756 1번 — 새로 만드는 학기의 학년도·학기는 한국 날짜를 따른다(서버 시계 시간대와 무관)
import test from 'node:test';
import assert from 'node:assert/strict';
import { termKeyOf } from '../server/routes/school.js';

const cfg = { semesterStarts: [3, 9] };
const at = (iso) => termKeyOf(cfg, new Date(iso));

test('UTC 3월 1일 00:30 = 한국 09:30 3월 1일 → 새 학년도 1학기', () => {
  assert.deepEqual(at('2027-03-01T00:30:00Z'), { year: 2027, semester: 1 });
});
test('UTC 2월 28일 16:00 = 한국 3월 1일 01:00 → 새 학년도 1학기(UTC 달력으론 2월)', () => {
  assert.deepEqual(at('2027-02-28T16:00:00Z'), { year: 2027, semester: 1 });
});
test('UTC 2월 28일 14:59 = 한국 2월 28일 23:59 → 지난 학년도 2학기', () => {
  assert.deepEqual(at('2027-02-28T14:59:00Z'), { year: 2026, semester: 2 });
});
test('UTC 8월 31일 16:00 = 한국 9월 1일 01:00 → 2학기', () => {
  assert.deepEqual(at('2026-08-31T16:00:00Z'), { year: 2026, semester: 2 });
});
test('UTC 12월 31일 20:00 = 한국 1월 1일 → 지난 학년도 2학기', () => {
  assert.deepEqual(at('2026-12-31T20:00:00Z'), { year: 2026, semester: 2 });
});
