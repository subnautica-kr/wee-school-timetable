// T-1496 특별실 날·교실 날 다듬기가 하한(바닥)에 닿게 — 두 칸 돌리기(전담이 꽉 찬 학교) · 피하기 고치기(피하기 칸 넣은 학교).
// 반 여섯 꼴은 전담 바다(201)가 주 30시간 꽉 차 한 칸 옮김이 다 막힌다(main 6dc16e9 씨앗 42 의 1순위 4/3) — 돌리기로 하한 0/0 에 닿는다.
// 좁힌 학교(3일 × 4교시)는 하한 1/1(손 배치로 닿음) — 생성기도 1/1 에 닿는다.
// 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, solve, prepare } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { roomDayFloor, roomDayFloorFor } from '../web/src/gen/roomDayFloor.js';
import { roomDayFloorText } from '../web/src/generate/genNotes.js';

const SEEDS = [1, 7, 42, 1234, 98765];
const ON = { roomDaySplit: true };

const shared = (n, extra = {}) => {
  const classrooms = Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 1, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 900;
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    for (const [m, s, w, more] of [[h, 1, 7], [h, 2, 6, { sync_progress: true }], [h, 3, 4], [h, 4, 4], [201, 7, 3, { special_room_id: 11 }], [201, 8, 2], [202, 6, 2, { special_room_id: 11 }], [202, 9, 2]]) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: m, subject_id: s, weekly_hours: w, ...(more ?? {}) });
    }
  }
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [], options: ON,
    periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }],
    ...extra,
  };
};
const narrow = () => {
  const classrooms = [1, 2].map((i) => ({ id: i, grade: 1, class_no: i, homeroom_membership_id: 100 + i }));
  const lines = [];
  let id = 700;
  for (const c of classrooms) {
    for (const [m, s, w, more] of [[c.homeroom_membership_id, 1, 3], [201, 7, 3, { special_room_id: 11 }], [201, 8, 3], [202, 6, 3, { special_room_id: 11 }]]) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: m, subject_id: s, weekly_hours: w, ...(more ?? {}) });
    }
  }
  return {
    classrooms, lines, pins: [], days: 3, small: {}, room_groups: [], options: ON,
    periods: { grades: { 1: { periods: 4, lunchAfter: 2 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [{ id: 101, name: '하늘1' }, { id: 102, name: '하늘2' }, { id: 201, name: '바다' }, { id: 202, name: '구름' }],
  };
};
const AVOID = Object.fromEntries([201, 202].map((t) => [t, [2, 4].flatMap((w) => [1, 2, 3, 4].map((p) => ({ weekday: w, period: p })))]));
const best = (inp, seed) => generate(inp, { k: 8, perMs: 600000, seed, softScore: makeSoftScore(inp) }).candidates[0];
const kinds = (c) => [c.roomDayKinds.mixedDays, c.roomDayKinds.sharedRoomDays];
// 겹침 단언(T-1499) — 같은 (반·요일·교시) · (교사·요일·교시) · (방·요일·교시) 가 둘이면 안 된다
const noClash = (cells, tag) => {
  const seen = new Set();
  for (const c of cells) {
    for (const k of [`반${c.classroom_id}`, c.membership_id != null ? `교사${c.membership_id}` : null, c.special_room_id != null ? `방${c.special_room_id}` : null]) {
      if (!k) continue;
      const kk = `${k}@${c.weekday}-${c.period}`;
      assert.ok(!seen.has(kk), `${tag} 겹침 ${kk}`);
      seen.add(kk);
    }
  }
};

test('반 여섯(전담 꽉 참): 씨앗 다섯 모두 1순위가 하한 0/0 에 닿는다 — 씨앗 42 는 고치기 전 4/3', () => {
  const inp = shared(6);
  const f = roomDayFloor(inp);
  assert.deepEqual([f.mixedDays, f.sharedRoomDays], [0, 0]);
  for (const s of SEEDS) {
    const c = best(inp, s);
    assert.equal(c.hard, 0);
    noClash(c.cells, `씨앗 ${s}`);
    assert.deepEqual(kinds(c), [0, 0], `씨앗 ${s}`);
  }
});

test('반 여섯 씨앗 42 의 그 후보(전략 1): 다듬기가 돌리기로 옮긴다(고치기 전 0칸)', () => {
  const r = solve(prepare(shared(6)), { seed: 42 + 7919, strategy: 1, deadline: Date.now() + 600000 });
  noClash(r.cells, '씨앗 42 전략 1');
  assert.ok(r.roomDayPolish.moves > 0);
  assert.equal(Math.floor(r.roomDayPolish.after / 1e6), 0, '섞인 날 + 나눠 쓴 날 = 0');
});

test('좁힌 학교: 씨앗 다섯 모두 1순위가 하한 1/1 에 닿고 화면 문구가 나온다', () => {
  const inp = narrow();
  const floor = roomDayFloorFor(inp, [{ roomDayKinds: {} }]);
  assert.deepEqual(floor, { mixedDays: 1, sharedRoomDays: 1 });
  for (const s of SEEDS) {
    const c = best(inp, s);
    noClash(c.cells, `좁힌 씨앗 ${s}`);
    assert.deepEqual(kinds(c), [1, 1], `씨앗 ${s}`);
    assert.notEqual(roomDayFloorText(c, floor), '');
  }
});

test('피하기 칸 + 규칙 켬(반 4·5 × 씨앗 다섯, 전략 0): 피하기 위반이 다듬기 전보다 안 늘고 합이 59 이하 · 섞인+나눠 쓴 날 합 27 미만', (t) => {
  let av = 0, days = 0;
  for (const n of [4, 5]) for (const s of SEEDS) {
    const inp = shared(n, { avoid: AVOID });
    const r = solve(prepare(inp), { seed: s, strategy: 0, deadline: Date.now() + 60000 });
    const p = r.roomDayPolish;
    assert.equal(r.hard, 0);
    noClash(r.cells, `반${n} 씨앗 ${s}`);
    assert.ok(p.avoidAfter <= p.avoidBefore, `반${n} 씨앗 ${s} 피하기 ${p.avoidBefore}→${p.avoidAfter}`);
    av += p.avoidAfter;
    const k = makeSoftScore(inp).kindCounts({ cells: r.cells });
    days += k.mixedDays + k.sharedRoomDays;
  }
  t.diagnostic(`피하기 위반 합 ${av} · 섞인+나눠 쓴 날 합 ${days}`);
  assert.ok(av <= 59, `피하기 위반 합 ${av}`); // 고치기 전(main 6dc16e9) 59
  assert.ok(days < 27, `날 합 ${days}`); // 고치기 전 15 + 12
});

test('규칙 끈 학교: 하한을 안 셈(null) — 워커가 roomDayFloor 를 안 싣는다', () => {
  const inp = shared(4, { options: {} });
  const g = generate(inp, { k: 1, perMs: 60000, seed: 1, softScore: makeSoftScore(inp) });
  assert.equal(roomDayFloorFor(inp, g.candidates), null);
});
