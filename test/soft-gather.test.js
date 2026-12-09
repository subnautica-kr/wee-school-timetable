import test from 'node:test';
import assert from 'node:assert/strict';
import { rules, ruleScore, SOFT_RULES } from '../web/src/gen/soft.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';

// 낱개 칸: 선생님 t · 줄 load · 요일 d
const c = (t, load, d, subject = 1, single = true) => ({ classroom_id: 1, weekday: d, period: 1, teacher_id: t, subject_id: subject, room_id: null, load_id: load, single });
const st = (cells, extra = {}) => ({ classrooms: [{ id: 1, grade: 1, class_no: 1 }], teachers: [{ id: 10, tier: 2 }], cells, gatherLoads: [100, 101], ...extra });
const sum = (v) => v.reduce((a, x) => a + (x.n ?? 1), 0);

test('낱개 모으기는 19번째 규칙이다', () => {
  assert.ok(SOFT_RULES.gatherSingles);
  assert.equal(Object.keys(SOFT_RULES).length, 20);
});
test('같은 선생님 낱개 둘이 같은 요일이면 감점 0', () => {
  assert.equal(sum(rules.gatherSingles(st([c(10, 100, 2), c(10, 101, 2)]))), 0);
});
test('다른 요일이면 감점 1 · 세 요일이면 2', () => {
  assert.equal(sum(rules.gatherSingles(st([c(10, 100, 2), c(10, 101, 3)]))), 1);
  assert.equal(sum(rules.gatherSingles(st([c(10, 100, 2), c(10, 101, 3), c(10, 100, 4)]))), 2);
});
test('gather_singles 꺼진 줄과 낱개 아닌 칸은 안 센다', () => {
  assert.equal(sum(rules.gatherSingles(st([c(10, 100, 2), c(10, 999, 3)]))), 0);
  assert.equal(sum(rules.gatherSingles(st([c(10, 100, 2), c(10, 101, 3, 1, false)]))), 0);
});
test('교과별 칸을 켠 선생님은 교과마다 따로 센다', () => {
  const cells = [c(10, 100, 2, 1), c(10, 101, 3, 2)];
  assert.equal(sum(rules.gatherSingles(st(cells))), 1); // 기본: 교과 무관 → 두 요일
  assert.equal(sum(rules.gatherSingles(st(cells, { separateTeachers: [10] }))), 0); // 교과마다 한 요일씩
  assert.equal(sum(rules.gatherSingles(st([...cells, c(10, 100, 4, 1)], { separateTeachers: [10] }))), 1);
});
test('대상 줄이 없으면 감점 0 · 수위 끔도 0', () => {
  assert.equal(ruleScore('gatherSingles', st([c(10, 100, 2), c(10, 101, 3)], { gatherLoads: [] })).score, 0);
  assert.equal(ruleScore('gatherSingles', st([c(10, 100, 2), c(10, 101, 3)]), { gatherSingles: '끔' }).score, 0);
  assert.ok(ruleScore('gatherSingles', st([c(10, 100, 2), c(10, 101, 3)])).score > 0);
});
test('이음(adapter): 입력 줄의 gather_singles 와 separate_by_subject 가 점수에 실린다', () => {
  const cells = [c(10, 100, 2, 1), c(10, 101, 3, 2)].map((x) => ({ ...x, membership_id: 10 }));
  const input = { classrooms: [{ id: 1, grade: 1 }], lines: [{ id: 100, gather_singles: true }, { id: 101, gather_singles: true }], levels: Object.fromEntries(Object.keys(SOFT_RULES).filter((k) => k !== 'gatherSingles').map((k) => [k, '끔'])) };
  assert.ok(makeSoftScore(input)({ cells }) > 0);
  assert.equal(makeSoftScore({ ...input, separate_by_subject: [10] })({ cells }), 0);
  assert.equal(makeSoftScore({ ...input, lines: [] })({ cells }), 0);
});
