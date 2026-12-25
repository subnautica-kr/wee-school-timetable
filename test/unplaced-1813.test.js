// T-1813 못 놓은 수업 목록 — 같은 수업은 한 줄로 묶어 남은 시수를 맞게 세고 · 빈 담당 줄도 빠진다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unplacedRows } from '../web/src/grid/unplaced.js';

const classrooms = [{ id: 1 }];

test('같은 수업 두 시간 → 한 줄 · 남은 시수 2 · key 하나', () => {
  const un = [{ classroom_id: 1, subject_id: 5, membership_id: 7, hours: 1 }, { classroom_id: 1, subject_id: 5, membership_id: 7, hours: 1 }];
  const lines = [{ classroom_id: 1, subject_id: 5, membership_id: 7, weekly_hours: 2 }];
  const rows = unplacedRows(un, [], lines, classrooms);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].hours, 2);
  assert.equal(new Set(rows.map((r) => r.key)).size, rows.length);
  // 한 시간 놓으면 1 남는다(부풀지 않음)
  const one = unplacedRows(un, [{ classroom_id: 1, subject_id: 5, membership_id: 7 }], lines, classrooms);
  assert.equal(one[0].hours, 1);
});

test('담당 빈 줄: 다 놓으면 빠지고 낡음 표시도 없다', () => {
  const un = [{ classroom_id: 1, subject_id: 5, membership_id: null, hours: 1 }];
  const lines = [{ classroom_id: 1, subject_id: 5, membership_id: null, weekly_hours: 1 }];
  assert.equal(unplacedRows(un, [{ classroom_id: 1, subject_id: 5, membership_id: null }], lines, classrooms).length, 0);
  const rows = unplacedRows(un, [], lines, classrooms);
  assert.equal(rows[0].stale, false);
});
