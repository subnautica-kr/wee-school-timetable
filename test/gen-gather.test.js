// T-1402w 바퀴 4 칸3 — 낱개 모으기 배치 손질(탐욕 배치 가산점 + 끝 다듬기) · teachers[].gather_by_subject 를 권장 규칙과 같은 단위로 잇기
// ① 스위치를 다 끈 학교는 이 판 앞(main 2b2019a) core.js 로 잰 배치 지문(GOLDEN)과 같다
// ② 켠 줄의 낱개가 선생님별로 모인 요일 수가 켜기 전보다 적다(씨앗 여러 개 평균)
// ③ 「교과별로 따로」 켠 선생님은 교과마다 따로 모이고, 끈 선생님은 선생님 단위 그대로
// ④ 하드 규칙 위반 0
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { solve, prepare, clockOf, separateTeachers } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { rules, SOFT_RULES } from '../web/src/gen/soft.js';

// 반 여섯(1~3 은 1학년 · 4~6 은 2학년). 선생님 11 은 1학년 교과 1 · 2학년 교과 2(교과 둘), 12·13 은 교과 하나 — 셋 다 주 3·연강 2 라 반마다 낱개 하나
// on: gather_singles · sep: gather_by_subject 켠 선생님 id 들
const LUNCH = 4;
const school = (on = false, sep = []) => {
  const classrooms = [1, 2, 3, 4, 5, 6].map((i) => ({ id: i, grade: i <= 3 ? 1 : 2, class_no: i }));
  let id = 700;
  const lines = [];
  for (const c of classrooms) {
    const g1 = c.id <= 3;
    lines.push({ id: id++, classroom_id: c.id, membership_id: 11, subject_id: g1 ? 1 : 2, weekly_hours: 3, block: 2, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 12, subject_id: 3, weekly_hours: 3, block: 2, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 13, subject_id: 4, weekly_hours: 3, block: 2, special_room_id: 10, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 20 + c.id, subject_id: 5, weekly_hours: 5 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 30 + c.id, subject_id: 6, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 40 + (c.id % 3), subject_id: 7, weekly_hours: 2, block: 2 });
  }
  return { classrooms, periods: { grades: { 1: { periods: 6, lunchAfter: LUNCH }, 2: { periods: 6, lunchAfter: LUNCH } } }, days: 5, rooms: [{ id: 10, name: '과학실', capacity: 1 }], lines, pins: [], teachers: [11, 12, 13].map((t) => ({ id: t, gather_by_subject: sep.includes(t) })) };
};
const run = (inp, seed, strategy) => solve(prepare(inp), { seed, strategy, deadline: Date.now() + 60000 });
const SEEDS = [1, 7, 42, 99];
const STRATS = [0, 1, 2, 3];

const placeKey = (cells) => cells.map((c) => [c.classroom_id, c.weekday, c.period, c.subject_id, c.membership_id, c.special_room_id ?? ''].join(':')).sort().join('|');
const print = (r) => `${createHash('sha1').update(placeKey(r.cells)).digest('hex').slice(0, 16)} n=${r.cells.length} un=${r.unplaced.length} gaps=${r.gaps}`;

// 이 판 앞(main 2b2019a) core.js 로 같은 학교(스위치 끔)를 잰 값 — 손질 코드는 켠 줄이 없으면 아예 안 돌고 난수 순서도 그대로여야 한다
const GOLDEN = {
  '1/0': 'c5dcdcf5bbead763 n=120 un=0 gaps=0',
  '1/1': '550232e9b02a3e84 n=120 un=0 gaps=2',
  '1/2': 'c6a08cf5133a83a6 n=120 un=0 gaps=0',
  '1/3': '86262a5a357644e9 n=120 un=0 gaps=1',
  '7/0': 'c107ea50a8fee40c n=120 un=0 gaps=1',
  '7/1': '8deff56743f97e9a n=120 un=0 gaps=0',
  '7/2': '729db94dff5c360a n=120 un=0 gaps=3',
  '7/3': '23f5304e557ed111 n=120 un=0 gaps=1',
  '42/0': '854e81ba0c2dd5fa n=120 un=0 gaps=1',
  '42/1': '13ec420f60bd46d1 n=120 un=0 gaps=0',
  '42/2': '84e672b97f6863e2 n=120 un=0 gaps=1',
  '42/3': 'afc3f73cfe61f88a n=120 un=0 gaps=0',
  '99/0': '63a27d090f393d08 n=120 un=0 gaps=0',
  '99/1': '91185e86c950fdab n=120 un=0 gaps=1',
  '99/2': 'd29c9e7bc86ec934 n=120 un=0 gaps=1',
  '99/3': '1be553f420278e09 n=120 un=0 gaps=0',
};

// 단위별 낱개가 놓인 서로 다른 요일 수 — unitOf(cell) 로 묶는다
const singleDays = (cells, unitOf, only = () => true) => {
  const m = new Map();
  for (const c of cells) {
    if (!c.single || !only(c)) continue;
    const k = unitOf(c);
    (m.get(k) ?? m.set(k, new Set()).get(k)).add(c.weekday);
  }
  return [...m.values()].reduce((a, s) => a + s.size, 0);
};
const byTeacher = (c) => `${c.membership_id}`;
const byTeacherSubject = (c) => `${c.membership_id}|${c.subject_id}`;
const avg = (inp, f) => {
  let s = 0, n = 0;
  for (const seed of SEEDS) for (const st of STRATS) { s += f(run(inp, seed, st)); n++; }
  return s / n;
};

// 하드 규칙: 반·선생님·특별실 같은 시각 겹침 0 · 교시 범위 · 줄 시수 다 놓임 · 연강은 같은 날 붙어서 점심을 안 넘음
const hardViolations = (inp, r) => {
  const out = [];
  if (r.unplaced.length) out.push(`못 놓음 ${r.unplaced.length}`);
  const seen = new Map();
  const hit = (k, c) => { if (seen.has(k)) out.push(`겹침 ${k}`); seen.set(k, c); };
  for (const c of r.cells) {
    if (c.period < 1 || c.period > 6) out.push(`교시 밖 ${JSON.stringify(c)}`);
    const clk = clockOf(LUNCH, c.period);
    hit(`반 ${c.classroom_id}:${c.weekday}:${c.period}`, c);
    if (c.membership_id != null) hit(`교사 ${c.membership_id}:${c.weekday}:${clk}`, c);
    if (c.special_room_id != null) hit(`방 ${c.special_room_id}:${c.weekday}:${clk}`, c);
  }
  for (const l of inp.lines) {
    const mine = r.cells.filter((c) => c.load_id === l.id);
    if (mine.length !== l.weekly_hours) out.push(`시수 ${l.id} ${mine.length}/${l.weekly_hours}`);
    if (l.block > 1) {
      const blocks = mine.filter((c) => !c.single);
      const byDay = new Map();
      for (const c of blocks) (byDay.get(c.weekday) ?? byDay.set(c.weekday, []).get(c.weekday)).push(c.period);
      for (const ps of byDay.values()) {
        ps.sort((a, b) => a - b);
        for (let i = 0; i + 1 < ps.length; i += 2) {
          if (ps[i + 1] !== ps[i] + 1) out.push(`연강 떨어짐 ${l.id}`);
          if (ps[i] <= LUNCH && ps[i + 1] > LUNCH) out.push(`연강 점심 넘음 ${l.id}`);
        }
      }
    }
  }
  return out;
};

test('① 스위치 다 끈 학교: 이 판 앞 배치 지문과 같다(씨앗 4 × 전략 4)', () => {
  const off = school(false);
  assert.equal(prepare(off).gatherUnits.size, 0);
  for (const k of Object.keys(GOLDEN)) {
    const [seed, strategy] = k.split('/').map(Number);
    assert.equal(print(run(off, seed, strategy)), GOLDEN[k], `씨앗 ${k}`);
  }
  // 「교과별로 따로」만 켜고 낱개 모으기 줄은 다 끈 학교도 그대로(단위는 켠 줄이 있어야 생긴다)
  const sepOnly = school(false, [11, 12]);
  for (const k of ['1/0', '42/3']) {
    const [seed, strategy] = k.split('/').map(Number);
    assert.equal(print(run(sepOnly, seed, strategy)), GOLDEN[k], `씨앗 ${k}(교과별만 켬)`);
  }
});

test('② 켠 줄의 낱개는 선생님별로 모인다 — 서로 다른 요일 수 합(평균)이 켜기 전보다 작다', () => {
  const before = avg(school(false), (r) => singleDays(r.cells, byTeacher));
  const after = avg(school(true), (r) => singleDays(r.cells, byTeacher));
  // 선생님 셋 × 낱개 여섯 — 다 모이면 3, 다 흩어지면 15
  assert.ok(after < before, `켜기 전 ${before} · 켠 뒤 ${after}`);
  assert.ok(after <= 3 + (before - 3) / 2, `절반 이상 줄어야 한다: 켜기 전 ${before} · 켠 뒤 ${after}`);
});

test('③ 「교과별로 따로」: 켠 선생님은 교과마다 따로, 끈 선생님은 선생님 단위 그대로', () => {
  // 배치 본체의 단위 — 11 은 선생님+교과, 12·13 은 선생님
  const units = [...prepare(school(true, [11])).gatherUnits.keys()].sort();
  assert.deepEqual(units, ['11|1', '11|2', '12', '13']);
  assert.deepEqual([...prepare(school(true, [])).gatherUnits.keys()].sort(), ['11', '12', '13']);
  // 권장 규칙(soft-adapter)도 같은 단위 — 서버 재료 teachers[].gather_by_subject 를 읽는다
  assert.deepEqual(separateTeachers(school(true, [11])), ['11']);
  assert.deepEqual(separateTeachers({ ...school(true, [11]), separate_by_subject: { 12: true } }).sort(), ['11', '12']);
  const onlyGather = Object.fromEntries(Object.keys(SOFT_RULES).filter((k) => k !== 'gatherSingles').map((k) => [k, '끔']));
  const t11 = (c) => c.membership_id === 11;
  // 11 의 교과별 요일 수 합(교과 둘 × 낱개 셋 — 다 모이면 2): 교과별 켠 쪽이 선생님 단위로 둔 쪽·다 끈 쪽보다 작다(평균)
  const perSubj = (inp) => avg(inp, (r) => singleDays(r.cells, byTeacherSubject, t11));
  const sepOnSubj = perSubj(school(true, [11]));
  const unitSubj = perSubj(school(true, []));
  const offSubj = perSubj(school(false, [11]));
  assert.ok(sepOnSubj < unitSubj && sepOnSubj < offSubj, `11 교과별 요일 합: 교과별 켬 ${sepOnSubj} · 선생님 단위 ${unitSubj} · 다 끔 ${offSubj}`);
  for (const seed of SEEDS) {
    const inp = school(true, [11]);
    const r = run(inp, seed, 0);
    // 권장 점수: 단위가 맞으면 배치 본체가 모은 만큼 감점이 0 에 가깝다 — 본체 단위로 센 값과 같다
    const expect = [...prepare(inp).gatherUnits.keys()].length;
    const daysByUnit = singleDays(r.cells, (c) => (c.membership_id === 11 ? byTeacherSubject(c) : byTeacher(c)));
    const st = { classrooms: inp.classrooms, teachers: [], gatherLoads: inp.lines.map((l) => l.id), separateTeachers: separateTeachers(inp), cells: r.cells.map((c) => ({ ...c, teacher_id: c.membership_id })) };
    const pen = rules.gatherSingles(st).reduce((a, x) => a + x.n, 0);
    assert.equal(pen, daysByUnit - expect, `씨앗 ${seed}: 권장 규칙 감점 = 단위별 (요일 수 − 1) 합`);
    assert.ok(makeSoftScore({ ...inp, levels: onlyGather })({ cells: r.cells }) >= 0);
  }
  // 끈 선생님(12·13): 11 의 스위치와 무관하게 선생님 단위로 모인다(평균이 11 끈 학교와 같은 수준)
  const other = (c) => c.membership_id !== 11;
  const sepOn = avg(school(true, [11]), (r) => singleDays(r.cells, byTeacher, other));
  const sepOff = avg(school(true, []), (r) => singleDays(r.cells, byTeacher, other));
  assert.ok(sepOn <= sepOff + 0.5, `12·13 요일 합: 11 교과별 켬 ${sepOn} · 끔 ${sepOff}`);
  // 11 을 선생님 단위로 둔 학교에선 11 의 낱개가 교과를 넘어 한데 모인다(스위치 끈 학교보다 선생님 단위 요일 수가 적다)
  const t11Unit = avg(school(true, []), (r) => singleDays(r.cells, byTeacher, t11));
  const t11None = avg(school(false), (r) => singleDays(r.cells, byTeacher, t11));
  assert.ok(t11Unit < t11None, `11 선생님 단위 요일 수 평균: 켬 ${t11Unit} · 끔 ${t11None}`);
});

test('④ 하드 규칙 위반 0(켬·끔·교과별 켬)', () => {
  for (const inp of [school(false), school(true), school(true, [11, 13])]) {
    for (const seed of SEEDS) for (const st of STRATS) {
      const r = run(inp, seed, st);
      assert.deepEqual(hardViolations(inp, r), [], `씨앗 ${seed}/${st}`);
    }
  }
});
