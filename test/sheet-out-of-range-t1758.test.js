// T-1758: 교시 수·요일을 줄인 뒤에도 있는 칸(7교시·토요일)이 출력 표에서 말없이 사라지지 않는다 · 4교시 학교의 고정 격자는 4줄.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSheets, SHEET_DEFAULTS } from '../shared/sheetCalc.js';
import { gridShape, PIN_KIND } from '../web/src/school/pinGrid.js';

const d = {
  classrooms: [{ id: 1, grade: 3, class_no: 1 }],
  subjects: [{ id: 2, name: '과학', short_name: '과' }, { id: 3, name: '체육', short_name: '체' }],
  teachers: [{ id: 1, name: '김담임', duty: '담임' }],
  rooms: [],
  weekdays: ['월', '화', '수', '목', '금'], // 토요일을 뺀 뒤
  periodConfig: { grades: { 3: { periods: 5 } } }, // 7교시에서 5교시로 줄인 뒤
  cells: [
    { classroom_id: 1, weekday: 1, period: 7, subject_id: 2, membership_id: 1 },
    { classroom_id: 1, weekday: 6, period: 2, subject_id: 3, membership_id: 1 },
  ],
};
const find = (sh, text) => sh.rows.flatMap((r, ri) => r.map((c, ci) => (c.text.startsWith(text) ? [ri + 1, ci] : null))).filter(Boolean);

for (const view of ['class', 'teacher']) {
  test(`${view} 시트 — 7교시·토요일 칸이 남는다`, () => {
    const [sh] = buildSheets(d, SHEET_DEFAULTS, { view });
    assert.equal(sh.rows.length, 7);
    assert.deepEqual(sh.header.map((h) => h.text), ['', '월', '화', '수', '목', '금', '토']);
    assert.deepEqual(find(sh, '과'), [[7, 1]]);
    assert.deepEqual(find(sh, '체'), [[2, 6]]);
  });
}

test('칸이 범위 안이면 표는 설정 크기 그대로', () => {
  const [sh] = buildSheets({ ...d, cells: [{ classroom_id: 1, weekday: 2, period: 3, subject_id: 2, membership_id: 1 }] }, SHEET_DEFAULTS, { view: 'class' });
  assert.equal(sh.rows.length, 5);
  assert.equal(sh.header.length, 6);
});

test('교사 시트 제목은 문구 키', () => {
  const [sh] = buildSheets(d, SHEET_DEFAULTS, { view: 'teacher' });
  assert.equal(sh.title, '김담임 선생님');
});

test('4교시 학교 — 선생님 고정 격자는 4줄', () => {
  const cfg = { grades: { 1: { periods: 4 }, 2: { periods: 4, byDay: { 3: 3 } } } };
  const shape = gridShape(cfg, PIN_KIND.TEACHER, null, 5);
  assert.equal(shape.rows, 4);
  assert.deepEqual(shape.per, [4, 4, 4, 4, 4]);
  assert.equal(gridShape({}, PIN_KIND.TEACHER, null, 5).rows, 5); // 학년이 없으면 기본값
});
