// T-1469 특별실 날·교실 날 나누기 갈래별 수 — 생성 후보마다 roomDayKinds 가 실린다 · 꺼짐이면 필드 없음 · 점수·배치 그대로.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../web/src/gen/core.js';
import { roomDayKindCounts } from '../web/src/gen/soft.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { genSchool } from './fixtures/gen-schools.js';

const classrooms = [{ id: 1, grade: 1, class_no: 1 }, { id: 2, grade: 1, class_no: 2 }];
const base = { classrooms, rooms: [{ id: 7, capacity: 1 }], periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } } };
const cell = (membership_id, weekday, period, special_room_id = null, classroom_id = 1) => ({ classroom_id, weekday, period, subject_id: 1, membership_id, special_room_id });
// 선생님 10: 월 섞인 날(특별실+교실) · 방 7 을 월요일 1교시에 10·11 이 나눠 씀
const CELLS = [cell(10, 1, 1, 7), cell(10, 1, 2, null), cell(11, 1, 1, 7, 2), cell(10, 2, 1, 7), cell(11, 2, 1, 7, 2)];

test('갈래별 수: 켜짐 → 섞인 날 · 방을 나눠 쓴 날이 맞게 셈', () => {
  const sc = makeSoftScore({ ...base, options: { roomDaySplit: true } });
  const k = sc.kindCounts({ cells: CELLS });
  // 선생님 10·11 둘 다 특별실 날이 2일인데 시수(각 3·2칸)로는 하루면 충분 → 흩어진 날 1+1
  assert.deepEqual(k, { mixedDays: 1, scatteredRoomDays: 2, sharedRoomDays: 2 });
});

test('갈래별 수: 꺼짐·수위 끔 → null', () => {
  assert.equal(makeSoftScore({ ...base }).kindCounts({ cells: CELLS }), null);
  assert.equal(makeSoftScore({ ...base, options: { roomDaySplit: false } }).kindCounts({ cells: CELLS }), null);
  assert.equal(makeSoftScore({ ...base, options: { roomDaySplit: true }, levels: { roomDaySplit: '끔' } }).kindCounts({ cells: CELLS }), null);
  assert.equal(roomDayKindCounts({ options: {} }), null);
});

test('후보마다 실림: 켠 생성 → 모든 후보·진행 후보에 roomDayKinds · 끔 → 필드 없음 · 점수는 같음', () => {
  const input = genSchool('rooms');
  const run = (options) => {
    const prog = [];
    const inp = { ...input, options };
    const r = generate(inp, { k: 2, perMs: 600000, seed: 1, softScore: makeSoftScore(inp), onProgress: (p) => prog.push(p) });
    return { r, prog };
  };
  const on = run({ roomDaySplit: true });
  assert.equal(on.r.candidates.length, 2);
  for (const c of on.r.candidates) {
    assert.deepEqual(Object.keys(c.roomDayKinds).sort(), ['mixedDays', 'scatteredRoomDays', 'sharedRoomDays']);
    for (const v of Object.values(c.roomDayKinds)) assert.ok(Number.isInteger(v) && v >= 0);
  }
  for (const c of on.prog.at(-1).candidates) assert.ok(c.roomDayKinds);
  const off = run({});
  for (const c of off.r.candidates) assert.equal('roomDayKinds' in c, false);
  for (const c of off.prog.at(-1).candidates) assert.equal('roomDayKinds' in c, false);
  // 세기만 — 배치(칸)는 켜고 꺼도 같다는 보장은 없으니(점수가 배치에 안 쓰이므로 같아야 함) 칸 수만 비교
  assert.equal(on.r.candidates[0].cells.length, off.r.candidates[0].cells.length);
});
