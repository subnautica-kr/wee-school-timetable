// T-1340b: 자동 생성 결과에서 학급의 마지막 수업 앞 빈 교시(가운데 빈 교시)가 없어야 한다. 금지 칸은 빈 교시로 치지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, solve, prepare } from '../web/src/gen/core.js';
import { rules, SOFT_RULES, BAND } from '../web/src/gen/soft.js';

const line = (c, m, s, h) => ({ classroom_id: c, membership_id: m, subject_id: s, special_room_id: null, weekly_hours: h, sync_progress: false });
const CLASS = '반'; // 문구-예외: 저장 값(고정·금지 칸 대상 종류)
const BLOCK = '금지'; // 문구-예외: 저장 값

// 작은 학교(지어낸 자료): 두 반 · 하루 6교시 · 주 26시간(30칸 중 4칸이 빈다) · 전담 둘이 두 반을 같이 맡는다
const input = () => ({
  classrooms: [{ id: 1, grade: 1 }, { id: 2, grade: 2 }],
  periods: { grades: { 1: { periods: 6, lunchAfter: 4 }, 2: { periods: 6, lunchAfter: 4 } } },
  lines: [
    line(1, 101, 1, 16), line(1, 201, 2, 4), line(1, 202, 3, 3), line(1, 101, 4, 3),
    line(2, 102, 1, 16), line(2, 201, 2, 4), line(2, 202, 3, 3), line(2, 102, 4, 3),
  ],
  pins: [{ target_kind: CLASS, target_id: 1, weekday: 3, period: 2, kind: BLOCK }],
});

// 시험 쪽에서 따로 센다 — 반·요일마다 마지막 수업 앞의 빈 교시(금지 칸 제외)
function gapsOf(cells, blocked = new Set()) {
  const by = new Map();
  for (const c of cells) {
    const k = `${c.classroom_id}|${c.weekday}`;
    if (!by.has(k)) by.set(k, new Set());
    by.get(k).add(c.period);
  }
  let n = 0;
  for (const [k, ps] of by) for (let p = 1; p < Math.max(...ps); p++) if (!ps.has(p) && !blocked.has(`${k}|${p}`)) n++;
  return n;
}

test('작은 학교 자동 생성 — 후보마다 가운데 빈 교시 0', () => {
  const blocked = new Set(['1|3|2']);
  for (const seed of [1, 2, 3, 5, 8]) {
    const r = generate(input(), { k: 4, perMs: 300, seed });
    for (const c of r.candidates) {
      assert.equal(c.hard, 0, `seed ${seed} hard`);
      assert.equal(gapsOf(c.cells, blocked), 0, `seed ${seed} 전략 ${c.strategy} 빈 교시`);
      assert.equal(c.gaps, 0, `seed ${seed} 결과 gaps`);
    }
  }
});

test('결과에 남은 빈 교시 수를 담는다 — 못 메우면 그 수', () => {
  // 한 반 · 하루 3교시 · 2교시는 아무도 못 오게(교사 금지) — 1·3교시 수업 사이 빈 칸은 못 메운다
  const inp = {
    days: 1,
    classrooms: [{ id: 1, grade: 1 }],
    periods: { grades: { 1: { periods: 3, lunchAfter: 0 } } },
    lines: [line(1, 101, 1, 2)],
    pins: [
      { target_kind: '교사', target_id: 101, weekday: 1, period: 2, kind: BLOCK }, // 문구-예외: 저장 값
      { target_kind: CLASS, target_id: 1, weekday: 1, period: 1, kind: '고정', subject_id: 1 }, // 문구-예외: 저장 값
      { target_kind: CLASS, target_id: 1, weekday: 1, period: 3, kind: '고정', subject_id: 1 }, // 문구-예외: 저장 값
    ],
  };
  const r = solve(prepare(inp), { seed: 1 });
  assert.equal(r.hard, 0);
  assert.equal(r.gaps, 1);
});

test('권장 규칙 classGap — 거의필수 · 금지 칸은 안 센다', () => {
  assert.equal(SOFT_RULES.classGap.band, BAND.MUST);
  const cell = (d, p) => ({ classroom_id: 1, weekday: d, period: p, subject_id: 1, teacher_id: 9 });
  const s = { classrooms: [{ id: 1, grade: 1 }], cells: [cell(1, 1), cell(1, 4), cell(2, 2)] };
  assert.equal(rules.classGap(s).reduce((a, v) => a + (v.n ?? 1), 0), 3);
  assert.equal(rules.classGap({ ...s, classOff: ['1|1|2'] }).reduce((a, v) => a + (v.n ?? 1), 0), 2);
});
