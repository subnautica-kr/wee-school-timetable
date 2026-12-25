// T-1633 아2: 근태 되묻기 창은 서버가 준 사유대로 글을 고른다(마감이 아닌 사유에 「마감된 달이에요」를 쓰지 않는다).
import test from 'node:test';
import assert from 'node:assert/strict';
import { askPick } from '../web/src/attendance/askPick.js';

test('T-1633 마감된 달 사유면 마감 글 + 사유 이름', () => {
  const p = askPick({ violations: [{ rule: 'edit_closed_month', label: '라벨가' }] });
  assert.equal(p.kind, 'closed');
  assert.equal(p.title, 'attendance.closed.title');
  assert.deepEqual(p.labels, ['라벨가']);
});

test('T-1633 월 상한·허용 교과 밖 사유면 마감 글을 쓰지 않고 사유를 보인다', () => {
  const p = askPick({ violations: [{ rule: 'attendance_month_cap', label: '라벨나' }, { rule: 'attendance_subject', label: '라벨다' }] });
  assert.equal(p.kind, 'recheck');
  assert.notEqual(p.title, 'attendance.closed.title');
  assert.deepEqual(p.labels, ['라벨나', '라벨다']);
});

test('T-1633 마감과 다른 사유가 함께면 마감 글 + 사유 둘 다', () => {
  const p = askPick({ violations: [{ rule: 'edit_closed_month', label: 'A' }, { rule: 'attendance_month_cap', label: 'B' }] });
  assert.equal(p.kind, 'closed');
  assert.deepEqual(p.labels, ['A', 'B']);
});

test('T-1633 같은 날 중복 · 사유 없음', () => {
  assert.equal(askPick({ dup: { on_date: '2026-01-02', hours: 3 } }).kind, 'dup');
  assert.equal(askPick({ violations: [] }).kind, 'recheck');
  assert.equal(askPick(null).kind, 'recheck');
});
