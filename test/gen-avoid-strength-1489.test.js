// T-1489 선생님 「피하기」 칸이 생성에서 약하게 먹던 것 — 바퀴 3 화면 판 사례를 되살린다.
// 담임 가람1(101)이 월 1교시를 피하고, 그 반엔 전담 수업이 있어 그 칸을 전담으로 채울 수 있는 학교.
// 뿌리: 6단계 앞쪽 채우기가 월 1교시 빈 교시를 그 반 끝 수업(대개 담임 수업)으로 메우며 피하기를 안 봤다.
// 학교·이름·ID 는 지어낸 것(test/fixtures/gen-schools.js 의 plain 학교 · 실명 ⛔).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { genSchool, SEEDS, GEN_OPTS } from './fixtures/gen-schools.js';

const MORE_SEEDS = [...SEEDS, 3, 5, 11, 13, 17];

// plain 학교에서 국어만 주 7 → 5시수(반마다 30칸 중 28칸) — 빈 칸이 생겨 앞쪽 채우기가 돈다
function school() {
  const s = genSchool('plain');
  return { ...s, lines: s.lines.map((l) => (l.subject_id === 1 ? { ...l, weekly_hours: 5 } : l)), avoid: { 101: [{ weekday: 1, period: 1 }] } };
}
const run = (input, seed, extra = {}) => generate(input, { ...GEN_OPTS, seed, softScore: makeSoftScore(input), ...extra });
const hit = (cells) => cells.some((c) => (c.membership_id === 101 || c.second_membership_id === 101) && c.weekday === 1 && c.period === 1);

test('담임 월 1교시 피하기: 씨앗 열에서 첫째 후보의 그 칸에 담임 수업이 안 놓인다(다 놓이고 진도·빈 교시도 그대로)', (t) => {
  const input = school();
  let bad = 0;
  let hard = 0;
  let rr = 0;
  let gaps = 0;
  for (const seed of MORE_SEEDS) {
    const top = run(input, seed).candidates[0];
    if (hit(top.cells)) bad++;
    hard += top.hard;
    rr += top.rr;
    gaps += top.gaps;
  }
  t.diagnostic(`피하기 칸 위반 ${bad}/${MORE_SEEDS.length} · hard ${hard} · rr ${rr} · gaps ${gaps}`);
  assert.equal(bad, 0, `씨앗 ${MORE_SEEDS.length}개 중 ${bad}개가 월 1교시에 피하는 선생님 수업을 놓았다`);
  assert.equal(hard, 0);
  assert.equal(rr, 0);
  assert.equal(gaps, 0);
});

test('이어 하기: 저장 자리가 피하기 칸이면 그 수업은 되살리지 않는다', () => {
  const input = school();
  const base = run(input, 1).candidates[0].cells;
  // 저장 시안을 일부러 망가뜨린다 — 반 1 의 월 1교시 칸과 담임 국어 한 칸을 맞바꿔 담임이 월 1교시에 앉게
  const c1 = base.find((c) => c.classroom_id === 1 && c.weekday === 1 && c.period === 1);
  const hr = base.find((c) => c.classroom_id === 1 && c.membership_id === 101 && c.subject_id === 1 && !(c.weekday === 1 && c.period === 1));
  const init = base.map((c) => (c === c1 ? { ...hr, weekday: 1, period: 1 } : c === hr ? { ...c1, weekday: hr.weekday, period: hr.period } : c));
  assert.ok(hit(init), '망가뜨린 저장 시안엔 위반이 있다');
  const top = run(input, 1, { k: 1, init }).candidates[0];
  assert.equal(hit(top.cells), false);
  assert.equal(top.hard, 0);
});
