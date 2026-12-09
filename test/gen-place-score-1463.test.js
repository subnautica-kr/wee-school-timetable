// T-1463 배치 점수 항 셋 — 피하기 칸 · 선생님 연속 한도 · 선생님 요일 배치가 놓는 점수에 걸린다.
// 「전」은 옛 생성기와 같은 부르기다: 옛 core.js 는 avoid·teachers[].gen_* 를 안 읽었으니, 그 값을 걷은 재료로 돌리고 권장 점수만 온전한 재료로 매긴다.
// 학교·이름·ID 는 지어낸 것(test/fixtures/gen-schools.js 의 plain 학교 · 실명 ⛔).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { LEVEL_OFF } from '../shared/codes.js';
import { genSchool, SEEDS, GEN_OPTS, fingerprintOf } from './fixtures/gen-schools.js';

// 피하기: 나래(201) 월요일 전부 · 라온(203) 금요일 1~3교시
const AVOID = {
  201: [1, 2, 3, 4, 5, 6].map((period) => ({ weekday: 1, period })),
  203: [1, 2, 3].map((period) => ({ weekday: 5, period })),
};
const PREFS = {
  201: { gen_max_consec: 2 },
  202: { gen_max_consec: 2 },
  203: { gen_day_mode: '분산' },
  204: { gen_day_mode: '분산' },
};
const CONSEC = [201, 202];
const SPREAD = [203, 204];

// plain 학교에서 국어만 주 7 → 5시수(반마다 30칸 중 28칸) — 꽉 찬 학교는 놓을 자리가 거의 하나뿐이라 배치 점수가 고를 것이 없다
const roomy = () => {
  const s = genSchool('plain');
  return { ...s, lines: s.lines.map((l) => (l.subject_id === 1 ? { ...l, weekly_hours: 5 } : l)) };
};
function school(extra = {}) {
  const s = roomy();
  return { ...s, avoid: AVOID, teachers: s.teachers.map((m) => ({ ...m, ...(PREFS[m.id] || {}) })), ...extra };
}
// 옛 생성기가 보던 재료 — 생성기에선 값을 걷고, 권장 점수는 온전한 재료로
const strip = (input) => ({ ...input, avoid: {}, teachers: input.teachers.map(({ gen_max_consec, gen_max_per_day, gen_day_mode, gen_one_subject_day, ...m }) => m) });
const after = (input, seed) => generate(input, { ...GEN_OPTS, seed, softScore: makeSoftScore(input) });
const before = (input, seed) => generate(strip(input), { ...GEN_OPTS, seed, softScore: makeSoftScore(input) });

// 첫째 후보의 칸 → 선생님·요일별 교시
function byTeacherDay(cells) {
  const m = new Map();
  for (const c of cells) for (const t of [c.membership_id, c.second_membership_id]) {
    if (t == null) continue;
    const k = `${t}|${c.weekday}`;
    (m.get(k) ?? m.set(k, new Set()).get(k)).add(c.period);
  }
  return m;
}
function measure(r) {
  const cells = r.candidates[0].cells;
  const td = byTeacherDay(cells);
  // (가) 피하기 칸 위반
  let avoid = 0;
  for (const [t, list] of Object.entries(AVOID)) for (const a of list) if (td.get(`${t}|${a.weekday}`)?.has(a.period)) avoid++;
  // (나) 연속 한도 넘음(넘은 교시 수 — soft consecutive 와 같은 셈)
  let consec = 0;
  for (const t of CONSEC) {
    const max = PREFS[t].gen_max_consec;
    for (let d = 1; d <= 5; d++) {
      const ps = [...(td.get(`${t}|${d}`) || [])].sort((a, b) => a - b);
      let len = 0;
      ps.forEach((p, i) => {
        len = i > 0 && p === ps[i - 1] + 1 ? len + 1 : 1;
        if ((i === ps.length - 1 || ps[i + 1] !== p + 1) && len > max) consec += len - max;
      });
    }
  }
  // (다) 분산 선생님의 요일 최대 수업 수
  let spread = 0;
  for (const t of SPREAD) spread += Math.max(...[1, 2, 3, 4, 5].map((d) => td.get(`${t}|${d}`)?.size ?? 0));
  return { avoid, consec, spread, hard: r.candidates[0].hard };
}
const sum = (rs) => rs.reduce((a, x) => ({ avoid: a.avoid + x.avoid, consec: a.consec + x.consec, spread: a.spread + x.spread, hard: a.hard + x.hard }), { avoid: 0, consec: 0, spread: 0, hard: 0 });

test('씨앗 다섯 전·후: 피하기 위반 · 연속 한도 넘음 · 분산 선생님 요일 최대가 모두 준다(성립은 그대로)', (t) => {
  const input = school();
  const b = sum(SEEDS.map((s) => measure(before(input, s))));
  const a = sum(SEEDS.map((s) => measure(after(input, s))));
  t.diagnostic(`전 ${JSON.stringify(b)} · 후 ${JSON.stringify(a)}`);
  assert.equal(a.hard, 0, '후에도 다 놓인다');
  assert.equal(b.hard, 0);
  assert.ok(a.avoid < b.avoid, `피하기 위반 ${b.avoid} → ${a.avoid}`);
  assert.ok(a.consec < b.consec, `연속 넘음 ${b.consec} → ${a.consec}`);
  assert.ok(a.spread < b.spread, `분산 요일 최대 ${b.spread} → ${a.spread}`);
});

test('값이 없으면 항은 0 — 배치 항과 무관한 값(하루 한 학년·교과)만 든 선생님은 옛 결과와 같다', () => {
  const s = genSchool('plain');
  const input = { ...s, teachers: s.teachers.map((m) => (m.id === 201 ? { ...m, gen_one_subject_day: true } : m)) };
  for (const seed of SEEDS.slice(0, 2)) assert.equal(fingerprintOf(after(input, seed)), fingerprintOf(before(input, seed)));
});

test('하루 상한은 몰기일 때만 — 학교 분산 · 선생님 상한만 있으면 항이 안 걸린다(옛 결과와 같다)', () => {
  const s = genSchool('plain');
  const input = { ...s, teachers: s.teachers.map((m) => (m.id === 203 ? { ...m, gen_max_per_day: 2 } : m)) };
  for (const seed of SEEDS.slice(0, 2)) assert.equal(fingerprintOf(after(input, seed)), fingerprintOf(before(input, seed)));
  // 학교가 몰기면 같은 값이 걸린다(결과가 바뀐다)
  const packed = { ...input, params: { teacherDayMode: '몰기' } };
  assert.notEqual(fingerprintOf(after(packed, 1)), fingerprintOf(before(packed, 1)));
});

test('규칙 수위 끔(이번만 권장 규칙 끔 포함)이면 세 항이 다 꺼진다', () => {
  const input = school({ levels: { avoidance: LEVEL_OFF, consecutive: LEVEL_OFF, teacherDayCompact: LEVEL_OFF } });
  for (const seed of SEEDS.slice(0, 2)) assert.equal(fingerprintOf(after(input, seed)), fingerprintOf(before(input, seed)));
});

test('몰기 선생님은 하루 상한까지 모은다 — 씨앗 다섯 합으로 쓴 요일 수가 준다', () => {
  const s = genSchool('plain');
  const input = { ...s, teachers: s.teachers.map((m) => (m.id === 203 ? { ...m, gen_day_mode: '몰기', gen_max_per_day: 5 } : m)) };
  const days = (r) => new Set(r.candidates[0].cells.filter((c) => c.membership_id === 203).map((c) => c.weekday)).size;
  const b = SEEDS.reduce((n, sd) => n + days(before(input, sd)), 0);
  const a = SEEDS.reduce((n, sd) => n + days(after(input, sd)), 0);
  assert.ok(a < b, `몰기 선생님 쓴 요일 ${b} → ${a}`);
});
