// T-1396w 낱개 표시 — 생성 결과 칸의 load_id(어느 시수표 줄의 조각인가) · single(연강 줄의 길이 1 조각인가)
// 배치는 한 칸도 바뀌지 않는다: 이 판 앞 core.js 로 잰 씨앗별 배치 지문(GOLDEN)과 대조한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { solve, prepare, generate } from '../web/src/gen/core.js';

// 반 셋 · 반마다 줄 다섯(주 3·연강 2 / 연강 없음 4 / 연강 2+특별실 / 연강 1 / 연강 2+둘째 교사)
const school = () => {
  const classrooms = [1, 2, 3].map((i) => ({ id: i, grade: 1, class_no: i }));
  let id = 500;
  const lines = [];
  for (const c of classrooms) {
    lines.push({ id: id++, classroom_id: c.id, membership_id: 11, subject_id: 1, weekly_hours: 3, block: 2 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 12, subject_id: 2, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 13, subject_id: 3, weekly_hours: 3, block: 2, special_room_id: 10, room_hours: 2 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 14, subject_id: 4, weekly_hours: 2, block: 1 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 15, subject_id: 5, weekly_hours: 3, block: 2, second_membership_id: 16, second_hours: 2 });
  }
  return { classrooms, periods: { grades: { 1: { periods: 6, lunchAfter: 3 } } }, days: 5, rooms: [{ id: 10, name: '과학실', capacity: 2 }], lines, pins: [] };
};
const run = (seed, strategy) => solve(prepare(school()), { seed, strategy, deadline: Date.now() + 60000 });
// 배치 지문: 요일·교시·반·교과·선생님(둘째 포함)·방
const placeKey = (cells) => cells.map((c) => [c.classroom_id, c.weekday, c.period, c.subject_id, c.membership_id, c.second_membership_id ?? '', c.special_room_id ?? ''].join(':')).sort().join('|');
const print = (r) => `${createHash('sha1').update(placeKey(r.cells)).digest('hex').slice(0, 16)} n=${r.cells.length} un=${r.unplaced.length}`;

// 이 판 앞(08d2be3) core.js 로 잰 값
const GOLDEN = {
  '1/0': 'b30323841d71b152 n=45 un=0',
  '1/1': 'c32aa4df26e462d5 n=45 un=0',
  '1/2': '8150564e7eea8807 n=45 un=0',
  '7/0': '07cb9afc1aee25aa n=45 un=0',
  '7/1': '00d4751576ee1102 n=45 un=0',
  '7/2': 'c95a24fbf9bbf24b n=45 un=0',
  '42/0': 'a01207ddf1421c4c n=45 un=0',
  '42/1': '0366d349634a1192 n=45 un=0',
  '42/2': '8b884d3e5708ee6c n=45 un=0',
};

test('같은 씨앗이면 표시를 더하기 전과 배치가 같다', () => {
  for (const k of Object.keys(GOLDEN)) {
    const [seed, strategy] = k.split('/').map(Number);
    assert.equal(print(run(seed, strategy)), GOLDEN[k], `씨앗 ${k}`);
  }
});

test('주 3·연강 2 줄: 칸 셋 중 하나만 single · 연강 없는 줄은 single 0 · 모든 칸에 load_id', () => {
  const inp = school();
  const byId = new Map(inp.lines.map((l) => [l.id, l]));
  for (const seed of [1, 7, 42]) {
    const r = run(seed, 0);
    assert.equal(r.unplaced.length, 0);
    for (const c of r.cells) {
      assert.ok(byId.has(c.load_id), `load_id 없음/엉뚱함: ${JSON.stringify(c)}`);
      const l = byId.get(c.load_id);
      assert.equal(l.classroom_id, c.classroom_id);
      assert.equal(l.subject_id, c.subject_id);
      assert.equal(typeof c.single, 'boolean');
    }
    for (const l of inp.lines) {
      const mine = r.cells.filter((c) => c.load_id === l.id);
      assert.equal(mine.length, l.weekly_hours, `줄 ${l.id} 칸 수`);
      const singles = mine.filter((c) => c.single).length;
      if ((l.block || 1) > 1 && l.weekly_hours === 3) assert.equal(singles, 1, `줄 ${l.id}: 주 3·연강 2 → 낱개 하나`);
      else if (!((l.block || 1) > 1)) assert.equal(singles, 0, `줄 ${l.id}: 연강 없는 줄은 낱개 0`);
    }
  }
});

test('연강 2·주 4 줄은 낱개가 없고, generate 후보 칸에도 표시가 실린다', () => {
  const inp = { classrooms: [{ id: 1, grade: 1 }], periods: { grades: { 1: { periods: 6, lunchAfter: 3 } } }, days: 5, pins: [],
    lines: [{ id: 9, classroom_id: 1, membership_id: 'T', subject_id: 'S', weekly_hours: 4, block: 2 }, { id: 8, classroom_id: 1, membership_id: 'U', subject_id: 'K', weekly_hours: 5, block: 2 }] };
  const r = generate(inp, { k: 1, perMs: 300 }).candidates[0];
  assert.equal(r.cells.filter((c) => c.load_id === 9 && c.single).length, 0);
  assert.equal(r.cells.filter((c) => c.load_id === 8 && c.single).length, 1); // 5 = 2+2+1
  assert.ok(r.cells.every((c) => c.load_id === 9 || c.load_id === 8));
});
