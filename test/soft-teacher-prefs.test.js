// T-1462 권장 규칙이 선생님 세부값을 읽는다 — 「그 선생님 값 → 학교 값 → 기본」 차례 · 학교 끔+선생님 켬 · 학교 켬+선생님 끔 · 값 없음 = 지문 같음.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ruleScore } from '../web/src/gen/soft.js';
import { makeSoftScore, resolveTeacherPrefs } from '../web/src/gen/soft-adapter.js';
import { genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';

const classrooms = [{ id: 1, grade: 1, class_no: 1 }, { id: 2, grade: 2, class_no: 1 }];
const cell = (classroom_id, weekday, period, membership_id, subject_id = 1) => ({ classroom_id, weekday, period, membership_id, subject_id });
// 선생님 10·11 이 똑같이 월요일 1~4교시 연속(반 1·2 를 번갈아 · 교과도 다르게)
const SAME = [10, 11].flatMap((t, i) => [1, 2, 3, 4].map((p) => cell(p % 2 ? 1 : 2, 1 + i, p, t, p % 2 ? 1 : 2)));
// 규칙 하나·선생님별 위반 수(재료 해석은 makeSoftScore 와 같은 resolveTeacherPrefs)
function byTeacher(input, code, cells = SAME) {
  const teacherPrefs = resolveTeacherPrefs(input.teachers);
  const state = {
    classrooms,
    lunchAfter: { 1: 4, 2: 4 },
    teachers: [{ id: 10, tier: 2 }, { id: 11, tier: 2 }],
    cells: cells.map((c) => ({ ...c, teacher_id: c.membership_id, room_id: null })),
    params: input.params || {},
    options: input.options || {},
    teacherPrefs,
  };
  const out = {};
  for (const v of ruleScore(code, state, input.levels || {}).violations) out[v.teacher_id] = (out[v.teacher_id] || 0) + (v.n ?? 1);
  return out;
}

test('재료 풀기: 값 있는 칸만 · 틀린 값은 버림 · false 는 남음 · 값 없는 선생님은 안 실림', () => {
  const p = resolveTeacherPrefs([
    { id: 10, gen_max_consec: 2, gen_max_per_day: 40, gen_day_mode: '몰기', gen_one_subject_day: false },
    { id: 11, name: '가나' },
    { id: 12, gen_max_consec: '3', gen_day_mode: '아무거나' },
  ]);
  assert.deepEqual(p, { 10: { maxConsec: 2, teacherDayMode: '몰기', oneSubjectDay: false } });
  assert.deepEqual(resolveTeacherPrefs(undefined), {});
});

test('연속수업 한도: 선생님 값 > 학교 값 > 기본', () => {
  // 기본 6 — 4연속은 위반 없음
  assert.deepEqual(byTeacher({}, 'consecutive'), {});
  // 학교 3 — 둘 다 1씩
  assert.deepEqual(byTeacher({ params: { maxConsec: 3 } }, 'consecutive'), { 10: 1, 11: 1 });
  // 학교 3 · 선생님 10 만 2 → 10 은 2, 11 은 학교 값 1
  assert.deepEqual(byTeacher({ params: { maxConsec: 3 }, teachers: [{ id: 10, gen_max_consec: 2 }] }, 'consecutive'), { 10: 2, 11: 1 });
  // 학교 값 없음 · 선생님 10 만 2 → 11 은 기본 6
  assert.deepEqual(byTeacher({ teachers: [{ id: 10, gen_max_consec: 2 }] }, 'consecutive'), { 10: 2 });
  // 선생님이 학교보다 느슨하게(10) → 10 은 위반 없음
  assert.deepEqual(byTeacher({ params: { maxConsec: 3 }, teachers: [{ id: 10, gen_max_consec: 10 }] }, 'consecutive'), { 11: 1 });
});

test('하루 한 학년·교과: 학교 끔 + 한 선생님 켬 = 그 선생님만 벌점', () => {
  assert.deepEqual(byTeacher({}, 'oneSubjectDay'), {}, '학교 끔 · 선생님 값 없음 = 통째 0');
  assert.deepEqual(byTeacher({ teachers: [{ id: 11, gen_one_subject_day: true }] }, 'oneSubjectDay'), { 11: 1 });
});

test('하루 한 학년·교과: 학교 켬 + 선생님 false = 그 선생님만 빠짐', () => {
  assert.deepEqual(byTeacher({ options: { oneSubjectDay: true } }, 'oneSubjectDay'), { 10: 1, 11: 1 });
  assert.deepEqual(byTeacher({ options: { oneSubjectDay: true }, teachers: [{ id: 10, gen_one_subject_day: false }] }, 'oneSubjectDay'), { 11: 1 });
});

test('규칙 수위 「끔」(이번만 권장 규칙 끔 포함)은 선생님 값이 못 넘는다', () => {
  const teachers = [{ id: 10, gen_one_subject_day: true, gen_max_consec: 1 }];
  assert.deepEqual(byTeacher({ teachers, levels: { oneSubjectDay: '끔' } }, 'oneSubjectDay'), {});
  assert.deepEqual(byTeacher({ teachers, levels: { consecutive: '끔' } }, 'consecutive'), {});
});

// 요일 배치용 — 선생님 10·11 이 똑같이 4시간을 월·화에 2시간씩
const TWO = [10, 11].flatMap((t) => [1, 2].flatMap((d) => [1, 2].map((p) => cell(t === 10 ? 1 : 2, d, p, t))));
test('요일 배치: 선생님 값 > 학교 값 > 기본(분산)', () => {
  assert.deepEqual(byTeacher({}, 'teacherDayCompact', TWO), { 10: 2, 11: 2 }, '기본 분산: 4시간을 2요일에 → 2');
  // 학교 몰기(상한 기본 6) → 1요일이면 됨 → 1씩
  assert.deepEqual(byTeacher({ params: { teacherDayMode: '몰기' } }, 'teacherDayCompact', TWO), { 10: 1, 11: 1 });
  // 학교 몰기 · 선생님 10 만 분산
  assert.deepEqual(byTeacher({ params: { teacherDayMode: '몰기' }, teachers: [{ id: 10, gen_day_mode: '분산' }] }, 'teacherDayCompact', TWO), { 10: 2, 11: 1 });
  // 학교 분산 · 선생님 11 만 몰기
  assert.deepEqual(byTeacher({ teachers: [{ id: 11, gen_day_mode: '몰기' }] }, 'teacherDayCompact', TWO), { 10: 2, 11: 1 });
});

test('하루 수업 상한은 「몰기」일 때만 읽힌다 · 선생님 값 > 학교 값', () => {
  // 분산 선생님에게 상한 1 을 줘도 그대로
  assert.deepEqual(byTeacher({ teachers: [{ id: 10, gen_max_per_day: 1 }] }, 'teacherDayCompact', TWO), { 10: 2, 11: 2 });
  // 몰기 · 학교 상한 4 → 1요일이면 됨 → 1 · 선생님 10 만 상한 2 → 2요일이 최소라 0
  assert.deepEqual(byTeacher({ params: { teacherDayMode: '몰기', maxPerDay: 4 }, teachers: [{ id: 10, gen_max_per_day: 2 }] }, 'teacherDayCompact', TWO), { 11: 1 });
  // 몰기는 선생님 값 · 상한도 선생님 값(학교는 분산)
  assert.deepEqual(byTeacher({ params: { maxPerDay: 4 }, teachers: [{ id: 10, gen_day_mode: '몰기', gen_max_per_day: 2 }, { id: 11, gen_day_mode: '몰기' }] }, 'teacherDayCompact', TWO), { 11: 1 });
});

test('이음(makeSoftScore): 선생님 값이 점수에 걸리고, 값 없는 선생님 줄은 점수를 안 바꾼다', () => {
  const base = { classrooms, params: { maxConsec: 3 } };
  const s0 = makeSoftScore(base)({ cells: SAME });
  const s1 = makeSoftScore({ ...base, teachers: [{ id: 10, name: '가나' }, { id: 11, gather_by_subject: false }] })({ cells: SAME });
  const s2 = makeSoftScore({ ...base, teachers: [{ id: 10, gen_max_consec: 2 }] })({ cells: SAME });
  assert.equal(s1, s0);
  assert.ok(s2 > s0, `${s2} > ${s0}`);
});

test('값 없음 = 지문 같음: 선생님 줄에 세부값 키가 없으면 찍어 둔 지문과 글자째 같다', () => {
  const saved = JSON.parse(readFileSync(new URL('./fixtures/gen-fingerprint.json', import.meta.url), 'utf8'));
  for (const name of ['plain', 'avoid']) {
    const r = runGen(genSchool(name), 1);
    assert.equal(fingerprintOf(r), saved.schools[name]['1'].hash, name);
  }
});

test('지문 대조: 선생님 값을 넣으면 생성 결과(권장 점수)가 달라진다 — 위 시험이 헛돌지 않음', () => {
  const input = genSchool('plain');
  input.teachers = input.teachers.map((m) => ({ ...m, gen_max_consec: 1, gen_one_subject_day: true }));
  const saved = JSON.parse(readFileSync(new URL('./fixtures/gen-fingerprint.json', import.meta.url), 'utf8'));
  assert.notEqual(fingerprintOf(runGen(input, 1)), saved.schools.plain['1'].hash);
});
