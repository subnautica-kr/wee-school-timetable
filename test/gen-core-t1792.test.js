// T-1792 생성기 안쪽(판정 T-1791 11·12·13·14·16)
// 11 복식 묶음 수업도 홑 줄처럼 방 묶음·방 사용 시수를 탄다 · 12 빈 방 묶음 알림 · 13 권장 점수 실패는 가장 나쁜 점수 + 깃발
// 14 건너뛴 줄 목록(skippedLines) · 16 못 지킨 반 고정 칸 알림
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../web/src/gen/core.js';

const cls = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 3, class_no: i + 1 }));
const base = (n, periods, extra) => ({ classrooms: cls(n), periods: { grades: { 3: { periods, lunchAfter: 0 } } }, days: 1, pins: [], ...extra });
const run = (input, o = {}) => generate(input, { k: 2, perMs: 300, ...o });
const small = { enabled: true, combined: [{ classroom_ids: [1, 2] }] };

test('11 복식 묶음: 방 묶음을 적은 줄은 묶음 방 중 하나에 들어가고, 같은 방 홑 수업과 안 겹친다', () => {
  const rooms = [{ id: 20, name: '과학실', capacity: 1 }];
  const room_groups = [{ id: 5, room_ids: [20] }];
  // 1·2반 복식(교사 100, 묶음 5) + 3반 홑(교사 200, 방 20) · 칸 하나뿐 → 둘 중 하나는 못 놓아야 한다
  const lines = [
    { id: 1, classroom_id: 1, membership_id: 100, subject_id: 2, room_group_id: 5, weekly_hours: 1 },
    { id: 2, classroom_id: 2, membership_id: 100, subject_id: 2, room_group_id: 5, weekly_hours: 1 },
    { id: 3, classroom_id: 3, membership_id: 200, subject_id: 2, special_room_id: 20, weekly_hours: 1 },
  ];
  const c = run(base(3, 1, { rooms, room_groups, lines, small })).candidates[0];
  const joint = c.cells.filter((x) => x.classroom_id !== 3);
  if (joint.length) assert.ok(joint.every((x) => x.special_room_id === 20), '복식 칸에 묶음 방이 실린다');
  const at = c.cells.filter((x) => x.special_room_id === 20).map((x) => x.classroom_id);
  assert.ok(!(at.includes(3) && at.includes(1)), '같은 방에 복식·홑이 한 시각에 겹치지 않는다');
  assert.ok(c.unplaced.length > 0);
});

test('11 복식 묶음: 묶음 안 방 여럿이면 빈 방을 고른다', () => {
  const rooms = [{ id: 20, name: '과학실1' }, { id: 21, name: '과학실2' }];
  const room_groups = [{ id: 5, room_ids: [20, 21] }];
  const lines = [
    { id: 1, classroom_id: 1, membership_id: 100, subject_id: 2, room_group_id: 5, weekly_hours: 1 },
    { id: 2, classroom_id: 2, membership_id: 100, subject_id: 2, room_group_id: 5, weekly_hours: 1 },
    { id: 3, classroom_id: 3, membership_id: 200, subject_id: 2, special_room_id: 20, weekly_hours: 1 },
  ];
  const c = run(base(3, 1, { rooms, room_groups, lines, small })).candidates[0];
  assert.equal(c.unplaced.length, 0);
  assert.ok(c.cells.filter((x) => x.classroom_id !== 3).every((x) => x.special_room_id === 21));
});

test('11 복식 묶음: 방 사용 시수(room_hours)만큼만 방을 쓴다', () => {
  const rooms = [{ id: 30, name: '과학실' }];
  const lines = [1, 2].map((ci) => ({ id: ci, classroom_id: ci, membership_id: 100, subject_id: 3, special_room_id: 30, room_hours: 1, weekly_hours: 3 }));
  const c = run(base(2, 5, { rooms, lines, small })).candidates[0];
  assert.equal(c.cells.length, 6);
  assert.equal(c.cells.filter((x) => x.classroom_id === 1 && x.special_room_id === 30).length, 1);
});

test('12 방 묶음에 살아 있는 방이 없으면 알림', () => {
  const rooms = [{ id: 20, name: '과학실' }];
  const c = run(base(1, 1, { rooms, room_groups: [{ id: 6, room_ids: [99] }], lines: [{ classroom_id: 1, membership_id: 1, subject_id: 2, room_group_id: 6, weekly_hours: 1 }] })).candidates[0];
  assert.equal(c.cells[0].special_room_id, null);
  assert.ok(c.warnings.some((w) => w.rule === 'room_group_empty' && w.room_group_id === 6));
});

test('13 권장 점수 계산이 터지면 가장 나쁜 점수 + 깃발 + 알림', () => {
  const input = base(1, 2, { lines: [{ classroom_id: 1, membership_id: 1, subject_id: 1, weekly_hours: 1 }] });
  let n = 0;
  const r = run(input, { softScore: () => { if (n++ === 0) throw new Error('x'); return 5; } });
  const bad = r.candidates.find((c) => c.softFailed);
  assert.ok(bad);
  assert.equal(r.candidates.at(-1), bad, '실패 후보는 맨 뒤');
  assert.ok(bad.soft > 5);
  assert.ok(bad.warnings.some((w) => w.rule === 'soft_failed'));
});

test('14 건너뛴 줄은 개수와 함께 줄 목록(반·교과·까닭)', () => {
  const lines = [
    { id: 7, classroom_id: 99, membership_id: 1, subject_id: 1, weekly_hours: 1 },
    { id: 8, classroom_id: 1, membership_id: 1, subject_id: null, weekly_hours: 1 },
    { id: 9, classroom_id: 1, membership_id: 1, subject_id: 1, weekly_hours: 0 },
  ];
  const r = run(base(1, 2, { lines }));
  assert.equal(r.skipped, 3);
  assert.deepEqual(r.skippedLines.map((s) => [s.load_id, s.reason]), [[7, 'no_class'], [8, 'no_subject'], [9, 'no_hours']]);
});

test('16 반 고정 칸을 못 지키면 알림(교시 밖 · 놓을 수 없음)', () => {
  const lines = [{ classroom_id: 1, membership_id: 1, subject_id: 1, weekly_hours: 2 }];
  const pins = [
    { target_kind: '반', target_id: 1, weekday: 1, period: 4, kind: '고정', subject_id: 1 }, // 3교시까지
    { target_kind: '반', target_id: 1, weekday: 1, period: 2, kind: '고정', subject_id: 1 },
    { target_kind: '교사', target_id: 1, weekday: 1, period: 2, kind: '금지' },
  ];
  const c = run(base(1, 3, { lines, pins })).candidates[0];
  const ws = c.warnings.filter((w) => w.rule === 'pin_fixed_skipped');
  assert.deepEqual(ws.map((w) => [w.period, w.reason]).sort(), [[2, 'blocked'], [4, 'out_of_periods']]);
});
