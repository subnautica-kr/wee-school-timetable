// T-1470 배치 다듬기 「특별실 날·교실 날」 — 규칙(roomDaySplit)을 켠 학교만 도는 탐욕 끌림 + 끝 다듬기
// (가) 한 방을 나눠 쓰는 전담 두 분 → 켜면 섞인 날·방 나눠 쓴 날이 다듬기 전보다 준다(씨앗 다섯 합)
// (나) 꺼짐(옵션 없음·false·수위 끔) = 결과 동일 · 다듬기 재료(prep.roomDay)가 없다(난수 쓰는 자리 0)
// (다) 필수(겹침·못 놓음)·진도·빈 교시가 안 나빠진다 · 낱개 모으기와 맴돌지 않는다
// 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { solve, prepare, clockOf } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';

const SEEDS = [1, 7, 42, 1234, 98765];
const LUNCH = 4;
// 반 넷(1학년) · 주 30시수(5일 × 6교시 꽉 참) · 방 11(정원 1)을 전담 201(과학 7 · 3시수)과 202(음악 6 · 2시수)가 나눠 쓴다.
// 두 분은 교실 수업도 맡는다(201 실과 8 · 202 미술 9 · 각 2시수). gather: 담임 국어(연강 2 · 주 3)를 낱개 모으기로
const school = ({ options, levels, gather = false } = {}) => {
  const classrooms = [1, 2, 3, 4].map((i) => ({ id: i, grade: 1, class_no: i, homeroom_membership_id: 100 + i }));
  const lines = [];
  let id = 900;
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 1, weekly_hours: gather ? 3 : 7, ...(gather ? { block: 2, gather_singles: true } : {}) });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 2, weekly_hours: 6, sync_progress: true });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 3, weekly_hours: gather ? 8 : 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: h, subject_id: 4, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 7, weekly_hours: 3, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 201, subject_id: 8, weekly_hours: 2 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 6, weekly_hours: 2, special_room_id: 11 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 202, subject_id: 9, weekly_hours: 2 });
  }
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [],
    periods: { grades: { 1: { periods: 6, lunchAfter: LUNCH } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }],
    ...(options ? { options } : {}),
    ...(levels ? { levels } : {}),
  };
};
const ON = { roomDaySplit: true };
const run = (inp, seed) => solve(prepare(inp), { seed, strategy: 0, deadline: Date.now() + 60000 });
const kinds = (cells) => makeSoftScore(school({ options: ON })).kindCounts({ cells });
const hashOf = (cells) => createHash('sha1').update(cells.map((c) => [c.classroom_id, c.weekday, c.period, c.subject_id, c.membership_id, c.special_room_id ?? ''].join(':')).sort().join('|')).digest('hex');
// 필수 겹침 — 반·선생님·방이 같은 시각 칸에 둘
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
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

test('(가) 켜면 섞인 날·방 나눠 쓴 날이 다듬기 전보다 준다 — 씨앗 다섯 합', () => {
  const off = SEEDS.map((s) => run(school(), s));
  const on = SEEDS.map((s) => run(school({ options: ON }), s));
  const kOff = off.map((r) => kinds(r.cells));
  const kOn = on.map((r) => kinds(r.cells));
  const before = { mixed: sum(kOff, (k) => k.mixedDays), shared: sum(kOff, (k) => k.sharedRoomDays) };
  const after = { mixed: sum(kOn, (k) => k.mixedDays), shared: sum(kOn, (k) => k.sharedRoomDays) };
  console.log(`# 씨앗 다섯 합 — 끔: 섞인 날 ${before.mixed} · 나눠 쓴 날 ${before.shared} / 켬: 섞인 날 ${after.mixed} · 나눠 쓴 날 ${after.shared}`);
  // 다듬기 단계 하나만의 전·후(같은 탐욕 배치에서) — 첫째 목표(섞인 날 + 나눠 쓴 날) = 갈래별 수와 같아야 한다
  const pb = sum(on, (r) => Math.floor(r.roomDayPolish.before / 1e6));
  const pa = sum(on, (r) => Math.floor(r.roomDayPolish.after / 1e6));
  console.log(`# 다듬기 단계 전·후(켬) — ${pb} → ${pa} · 옮김 ${sum(on, (r) => r.roomDayPolish.moves)} · 돌기 ${on.map((r) => r.roomDayPolish.passes).join(',')}`);
  assert.equal(pa, after.mixed + after.shared, '다듬기 목표 셈 = soft 갈래별 수');
  assert.ok(pa <= pb, '다듬기가 목표를 늘리지 않음');
  for (const r of on) assert.ok(r.roomDayPolish.after <= r.roomDayPolish.before);
  assert.ok(after.mixed + after.shared < before.mixed + before.shared, '켜면 섞인 날 + 나눠 쓴 날이 준다');
  assert.ok(after.shared < before.shared || after.shared === 0, '방을 나눠 쓴 날이 줄거나 0');
  // 설계 7번 통과 조건 — 전담 두 분이 한 방을 나눠 쓰는 이 사례는 완전히 나뉘어야 한다(섞인 날 0 · 방 요일마다 선생님 한 분)
  assert.equal(after.mixed + after.shared, 0, '이 사례는 완전히 나뉜다');
  // 받아들인 옮김마다 목표가 줄면 상한(6) 전에 멈춘다 — 상한까지 돌았으면 받아들이는 조건이 헐거워 제자리를 맴돈 것
  for (const r of on) assert.ok(r.roomDayPolish.passes < 6, `돌기 ${r.roomDayPolish.passes}`);
});

test('(나) 꺼짐 = 결과 동일 · 다듬기 재료 없음(난수 쓰는 자리 0)', () => {
  const variants = [school(), school({ options: {} }), school({ options: { roomDaySplit: false } }), school({ options: ON, levels: { roomDaySplit: '끔' } })];
  for (const v of variants) {
    assert.equal(prepare(v).roomDay, null);
    for (const L of prepare(v).lessons) assert.equal('rdR' in L, false);
  }
  for (const s of SEEDS) {
    const base = run(variants[0], s);
    assert.equal('roomDayPolish' in base, false);
    for (const v of variants.slice(1)) {
      const r = run(v, s);
      assert.equal(hashOf(r.cells), hashOf(base.cells));
      assert.equal(r.iter, base.iter); // 고치기 돌기 수까지 같음 — 난수 순서가 같다는 뜻
      assert.equal(r.gaps, base.gaps);
    }
  }
  assert.ok(prepare(school({ options: ON })).roomDay); // 켜면 재료가 있다
  assert.ok(prepare({ ...school(), weights: { options: ON } }).roomDay); // 기관 저장값(weights.options)도 켠다 — soft-adapter 와 같은 차례
});

test('(다) 필수·진도·빈 교시가 안 나빠진다', () => {
  const off = SEEDS.map((s) => run(school(), s));
  const on = SEEDS.map((s) => run(school({ options: ON }), s));
  for (const r of on) {
    assert.equal(r.hard, 0);
    assert.equal(clashes(r.cells), 0);
    assert.equal(r.cells.length, 4 * 30);
  }
  assert.ok(sum(on, (r) => r.rr) <= sum(off, (r) => r.rr), `진도 ${sum(off, (r) => r.rr)} → ${sum(on, (r) => r.rr)}`);
  assert.ok(sum(on, (r) => r.gaps) <= sum(off, (r) => r.gaps), `빈 교시 ${sum(off, (r) => r.gaps)} → ${sum(on, (r) => r.gaps)}`);
});

test('(라) 낱개 모으기와 같이 켜도 맴돌지 않는다 — 모은 요일 수가 다듬기에서 안 늘고 돌기 상한 안에서 끝남', () => {
  for (const s of SEEDS) {
    const inp = school({ options: ON, gather: true });
    const r = run(inp, s);
    const p = r.roomDayPolish;
    assert.ok(p, '켠 학교는 다듬기가 돈다');
    assert.ok(p.gatherAfter <= p.gatherBefore, `씨앗 ${s} 낱개 요일 ${p.gatherBefore} → ${p.gatherAfter}`);
    assert.ok(p.after <= p.before);
    assert.ok(p.passes < 6, `씨앗 ${s} 돌기 ${p.passes}`);
    assert.equal(r.hard, 0);
    assert.equal(clashes(r.cells), 0);
    // 다시 돌려도 같은 결과(결정적 — 난수 안 쓰는 단계)
    assert.equal(hashOf(run(inp, s).cells), hashOf(r.cells));
  }
});
