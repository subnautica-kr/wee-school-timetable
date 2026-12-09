// T-1472 「특별실 날·교실 날」(roomDaySplit) 켜기 전·후 재기 — 코드는 안 고치고 재기만 한다(T-1468 규칙 · T-1470 다듬기)
// 사례 1: 한 특별실을 나눠 쓰는 전담 두 분 → 켜면 방 나눠 쓴 날·섞인 날이 끈 때보다 줄거나 같다(0 목표)
// 사례 2: 수업 많은 선생님(주 25시수 · 특별실+교실 섞임) → 켜도 끝까지 배치 · 섞인 날이 안 늘어난다
// 끈 학교 불변: 기존 지문 시험(gen-fingerprint)이 근거 — 지문 학교 입력에서 prepare.roomDay 가 null 인지만 여기서 이어 본다
// 생성 시간: 켬/끔 2배 이하만 단언(잡음) · 낱개 모으기 지표 · 다듬기 돌기 상한(6) 맴돎 없음
// 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, prepare, generate, clockOf } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { GEN_SCHOOLS, genSchool } from './fixtures/gen-schools.js';

const SEEDS = [1, 7, 42, 1234, 98765];
const LUNCH = 4;
const ON = { roomDaySplit: true };
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// 반 n개(1학년) · 방 11(정원 1) 을 전담 201(과학) · 202(음악)가 나눠 쓴다. 두 분은 교실 수업도 맡는다.
// sciH/clsH = 전담 201 의 특별실·교실 수업 시수(반마다), gather = 담임 국어 낱개 모으기
const school = ({ n = 4, sciH = 3, clsH = 2, options, gather = false } = {}) => {
  const classrooms = Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 1, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 900;
  const rest = 30 - sciH - clsH - 4 - 14; // 반 총 30칸 − 201 − 202(2+2) − 담임 수학 6·사회 4·과목4 4
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 1, weekly_hours: gather ? 3 : rest, ...(gather ? { block: 2, gather_singles: true } : {}) });
    if (gather) lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 5, weekly_hours: rest - 3 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 2, weekly_hours: 6, sync_progress: true });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 3, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 4, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 7, weekly_hours: sciH, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 8, weekly_hours: clsH });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 6, weekly_hours: 2, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 9, weekly_hours: 2 });
  }
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [],
    periods: { grades: { 1: { periods: 6, lunchAfter: LUNCH } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }],
    ...(options ? { options } : {}),
  };
};
const run = (inp, seed) => solve(prepare(inp), { seed, strategy: 0, deadline: Date.now() + 60000 });
const counter = (inp) => makeSoftScore({ ...inp, options: ON });
const clashes = (cells) => {
  const seen = new Set();
  let n = 0;
  for (const c of cells) {
    const clock = clockOf(LUNCH, c.period);
    for (const k of [`c${c.classroom_id}|${c.weekday}|${c.period}`, c.membership_id != null && `t${c.membership_id}|${c.weekday}|${clock}`, c.special_room_id != null && `r${c.special_room_id}|${c.weekday}|${clock}`]) {
      if (!k) continue;
      if (seen.has(k)) n++;
      seen.add(k);
    }
  }
  return n;
};
const hours = (inp, mid) => sum(inp.lines.filter((l) => l.membership_id === mid), (l) => l.weekly_hours);

test('사례 1: 방 하나를 나눠 쓰는 전담 두 분 — 켜면 나눠 쓴 날·섞인 날이 끈 때보다 줄거나 같고 0 을 목표로', () => {
  const k = (inp) => SEEDS.map((s) => counter(inp).kindCounts({ cells: run(inp, s).cells }));
  const off = k(school());
  const on = k(school({ options: ON }));
  const f = (ks) => ({ mixed: sum(ks, (x) => x.mixedDays), shared: sum(ks, (x) => x.sharedRoomDays) });
  const a = f(off), b = f(on);
  console.log(`# 사례1 씨앗 다섯 합 — 끔: 섞인 ${a.mixed} · 나눠씀 ${a.shared} / 켬: 섞인 ${b.mixed} · 나눠씀 ${b.shared}`);
  assert.ok(b.shared <= a.shared, '나눠 쓴 날이 안 늘어난다');
  assert.ok(b.mixed <= a.mixed, '섞인 날이 안 늘어난다');
  assert.equal(b.shared + b.mixed, 0, '목표 0 — 이 사례는 완전히 나뉜다');
});

test('사례 2: 주 25시수 선생님(특별실+교실 섞임) — 켜도 끝까지 배치되고 섞인 날이 안 는다', () => {
  const base = school({ n: 5 });
  assert.ok(hours(base, 201) >= 20, `201 시수 ${hours(base, 201)}`);
  const offK = [], onK = [];
  for (const s of SEEDS) {
    const r0 = run(base, s);
    const r1 = run(school({ n: 5, options: ON }), s);
    for (const r of [r0, r1]) {
      assert.equal(r.hard, 0, `씨앗 ${s} 못 놓음 ${r.hard}`);
      assert.equal(r.unplaced.length, 0);
      assert.equal(clashes(r.cells), 0);
      assert.equal(r.cells.length, 5 * 30, '빈 칸 없음');
    }
    offK.push(counter(base).kindCounts({ cells: r0.cells }));
    onK.push(counter(base).kindCounts({ cells: r1.cells }));
    assert.ok(r1.roomDayPolish.passes < 6, `돌기 ${r1.roomDayPolish.passes}`);
  }
  const a = sum(offK, (x) => x.mixedDays), b = sum(onK, (x) => x.mixedDays);
  console.log(`# 사례2 섞인 날 합 — 끔 ${a} → 켬 ${b} · 나눠씀 ${sum(offK, (x) => x.sharedRoomDays)} → ${sum(onK, (x) => x.sharedRoomDays)}`);
  assert.ok(b <= a, '섞인 날이 늘지 않는다');
});

test('끈 학교: 지문 학교 입력은 옵션 없음·false 모두 다듬기 재료가 없다(결과 불변은 gen-fingerprint 가 근거)', () => {
  for (const name of Object.keys(GEN_SCHOOLS)) {
    const inp = genSchool(name);
    assert.equal(prepare(inp).roomDay, null, name);
    assert.equal(prepare({ ...inp, options: { ...(inp.options ?? {}), roomDaySplit: false } }).roomDay, null, name);
  }
});

test('생성 시간: 켬이 끔의 2배 이하(잡음 감안)', () => {
  const time = (inp) => SEEDS.map((seed) => { const t0 = performance.now(); generate(inp, { k: 4, perMs: 600000, seed, softScore: makeSoftScore(inp) }); return performance.now() - t0; });
  const off = school({ n: 6 }), on = school({ n: 6, options: ON });
  time(off); // 데우기
  const mOff = median(time(off)), mOn = median(time(on));
  console.log(`# 생성 시간 중앙값(반6 · 씨앗5) — 끔 ${mOff.toFixed(0)}ms · 켬 ${mOn.toFixed(0)}ms · ${((mOn / mOff - 1) * 100).toFixed(0)}%`);
  assert.ok(mOn <= mOff * 2 + 50, `켬 ${mOn} / 끔 ${mOff}`);
});

test('낱개 모으기: 켜도 모은 요일 수가 안 늘고 돌기가 상한(6)에 안 닿는다', () => {
  let worst = 0;
  const rows = [];
  for (const n of [4, 5, 6]) for (const s of SEEDS) {
    const r = run(school({ n, options: ON, gather: true }), s);
    const p = r.roomDayPolish;
    assert.ok(p, '켠 학교는 다듬기가 돈다');
    assert.ok(p.gatherAfter <= p.gatherBefore, `반${n} 씨앗 ${s} 낱개 요일 ${p.gatherBefore} → ${p.gatherAfter}`);
    assert.ok(p.passes < 6, `반${n} 씨앗 ${s} 돌기 ${p.passes}`);
    assert.equal(r.hard, 0);
    worst = Math.max(worst, p.passes);
    rows.push(`${p.gatherBefore}→${p.gatherAfter}`);
  }
  console.log(`# 낱개 요일 전→후(반 4·5·6 × 씨앗 5): ${rows.join(' ')} · 최대 돌기 ${worst}`);
});
