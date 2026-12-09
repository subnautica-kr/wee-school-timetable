// T-1491 특별실 날·교실 날 다듬기(생성 8단계)가 권장 점수를 나쁘게 만드는 옮김은 안 받는다.
// 피하기 칸을 넣은 학교 + 규칙 켬 → 다듬기 뒤 피하기 칸 위반이 다듬기 전보다 늘지 않는다(씨앗마다).
// 권장 규칙이 하나도 없는 학교는 새 비교가 결과를 안 바꾼다 — 지문 시험(gen-fingerprint)이 근거 · 여기선 다듬기 재기값에 피하기 셈이 0 인지만 본다.
// 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, prepare, generate } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';

const SEEDS = [1, 7, 42, 1234, 98765];
const ON = { roomDaySplit: true };
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

// 반 n개(1학년) · 방 11(정원 1) 을 전담 201(과학) · 202(음악)가 나눠 쓴다 — T-1472 재기 학교와 같은 꼴에 피하기 칸만 더한다
const school = ({ n = 4, avoid, options = ON } = {}) => {
  const classrooms = Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 1, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 900;
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 1, weekly_hours: 7 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 2, weekly_hours: 6, sync_progress: true });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 3, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 4, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 7, weekly_hours: 3, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 8, weekly_hours: 2 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 6, weekly_hours: 2, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 9, weekly_hours: 2 });
  }
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [],
    periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }],
    ...(avoid ? { avoid } : {}),
    ...(options ? { options } : {}),
  };
};
const run = (inp, seed) => solve(prepare(inp), { seed, strategy: 0, deadline: Date.now() + 60000 });
// 전담 두 분이 화·목 오전을 피한다
const AVOID = Object.fromEntries([201, 202].map((t) => [t, [2, 4].flatMap((w) => [1, 2, 3, 4].map((p) => ({ weekday: w, period: p })))]));

test('피하기 칸 + 규칙 켬: 다듬기 뒤 피하기 칸 위반이 다듬기 전보다 안 는다(씨앗마다 · 반 4·5)', (t) => {
  const rows = [];
  for (const n of [4, 5]) for (const seed of SEEDS) {
    const r = run(school({ n, avoid: AVOID }), seed);
    const p = r.roomDayPolish;
    assert.ok(p, '켠 학교는 다듬기가 돈다');
    assert.equal(r.hard, 0);
    rows.push(`${p.avoidBefore}→${p.avoidAfter}(옮김 ${p.moves})`);
    assert.ok(p.avoidAfter <= p.avoidBefore, `반${n} 씨앗 ${seed} 피하기 위반 ${p.avoidBefore} → ${p.avoidAfter}`);
    assert.ok(p.after <= p.before, '다듬기 목표는 안 나빠진다');
  }
  t.diagnostic(`피하기 위반 전→후: ${rows.join(' ')}`);
});

test('피하기 칸 + 규칙 켬: 섞인 날·나눠 쓴 날 — 다듬기가 여전히 줄인다(씨앗 다섯 합)', (t) => {
  const on = SEEDS.map((s) => run(school({ avoid: AVOID }), s));
  const b = sum(on, (r) => Math.floor(r.roomDayPolish.before / 1e6)), a = sum(on, (r) => Math.floor(r.roomDayPolish.after / 1e6));
  t.diagnostic(`다듬기 첫째 목표 합 ${b} → ${a}`);
  assert.ok(a <= b);
});

test('권장 규칙 없는 학교: 다듬기 재기값의 피하기 셈은 0 · generate 응답엔 다듬기 값이 안 실린다', () => {
  const inp = school();
  assert.equal(prepare(inp).placePrefs, null);
  const r = run(inp, 1);
  assert.equal(r.roomDayPolish.avoidBefore, 0);
  assert.equal(r.roomDayPolish.avoidAfter, 0);
  const g = generate(inp, { k: 2, perMs: 60000, seed: 1, softScore: makeSoftScore(inp) });
  for (const c of g.candidates) assert.equal('roomDayPolish' in c, false);
});
