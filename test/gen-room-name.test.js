// T-1437 방 이름이 비슷해도 묶지 않는다 — 방 하나를 적은 줄은 그 방만 · 학교가 만든 묶음은 계속 묶인다
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../web/src/gen/core.js';

const cls = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 3, class_no: i + 1 }));
const base = (n, periods, extra) => ({ classrooms: cls(n), periods: { grades: { 3: { periods, lunchAfter: 0 } } }, days: 1, pins: [], ...extra });
const run = (input) => generate(input, { k: 2, perMs: 300, seed: 1 }).candidates[0];
const lines = (n, room) => cls(n).map((c) => ({ classroom_id: c.id, membership_id: 100 + c.id, subject_id: 1, weekly_hours: 1, ...room }));

// 이름만 비슷한 두 방(번호·「제N」·끝 영문 한 글자만 다름)
const PAIRS = [['과학실1', '과학실2'], ['과학1실', '과학2실'], ['과학A실', '과학B실'], ['과학실', '제2과학실']];

test('이름만 비슷한 두 방: 한 방을 적은 줄은 그 방만 쓴다(다른 방에 0) · 자리가 모자라면 못 놓는다', () => {
  for (const [a, b] of PAIRS) {
    const rooms = [{ id: 10, name: a, capacity: 1 }, { id: 11, name: b, capacity: 1 }];
    // 칸 하나에 반 둘 · 둘 다 방 10 — 이름 묶음이면 10·11 로 둘 다 놓였다
    const one = run(base(2, 1, { rooms, lines: lines(2, { special_room_id: 10 }) }));
    assert.equal(one.cells.filter((c) => c.special_room_id === 11).length, 0, `${a}·${b}: 다른 방에 수업이 들어감`);
    assert.equal(one.cells.filter((c) => c.special_room_id === 10).length, 1, `${a}·${b}`);
    assert.equal(one.unplaced.length, 1, `${a}·${b}`);
    // 칸이 넉넉하면 둘 다 같은 방 10 에 다른 시각으로
    const two = run(base(2, 2, { rooms, lines: lines(2, { special_room_id: 10 }) }));
    assert.equal(two.unplaced.length, 0);
    assert.deepEqual(two.cells.map((c) => c.special_room_id), [10, 10]);
    assert.notEqual(two.cells[0].period, two.cells[1].period);
  }
});

test('저장된 묶음(학교가 만든 묶음)은 계속 묶인다 — 묶음 방 둘에 한 칸 두 반', () => {
  const rooms = [{ id: 10, name: '과학실1', capacity: 1 }, { id: 11, name: '과학실2', capacity: 1 }];
  const r = run(base(2, 1, { rooms, room_groups: [{ id: 20, room_ids: [10, 11] }], lines: lines(2, { room_group_id: 20 }) }));
  assert.equal(r.unplaced.length, 0);
  assert.deepEqual(r.cells.map((c) => c.special_room_id).sort(), [10, 11]);
});

test('정원 2 방은 지금처럼 한 칸에 두 반이 함께 들어간다(이름 비슷한 방이 곁에 있어도)', () => {
  const rooms = [{ id: 10, name: '강당1', capacity: 2 }, { id: 11, name: '강당2', capacity: 1 }];
  const r = run(base(2, 1, { rooms, lines: lines(2, { special_room_id: 10 }) }));
  assert.equal(r.unplaced.length, 0);
  assert.deepEqual(r.cells.map((c) => c.special_room_id), [10, 10]);
});
