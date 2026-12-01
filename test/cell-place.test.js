// 칸 장소 글자(T-1408w) — shared/sheetCalc.js 의 placeView·anyRoom·classSheet 가 네 화면의 한 곳.
// 특별실 0개 = 장소 없음 · 특별실 칸 = 방 이름(@ 없이)+special · 교실 칸 = 「교실」 · 기능 꺼짐은 이 함수와 무관(방 자료만 본다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeView, anyRoom, classSheet, teacherSheet, SHEET_DEFAULTS } from '../shared/sheetCalc.js';
import { t } from '../shared/text/index.js';

const CLASSROOM = t('grid.cell.classroom');
const base = (rooms) => ({
  classrooms: [{ id: 1, grade: 3, class_no: 1 }],
  subjects: [{ id: 1, name: '과학' }, { id: 2, name: '국어' }],
  teachers: [{ id: 7, name: '김선생' }],
  rooms,
  cells: [
    { classroom_id: 1, weekday: 1, period: 1, subject_id: 1, membership_id: 7, special_room_id: rooms.length ? 5 : null },
    { classroom_id: 1, weekday: 1, period: 2, subject_id: 2, membership_id: 7, special_room_id: null },
  ],
  periodConfig: null,
});

test('특별실이 하나도 없는 학교 — 장소 없음', () => {
  assert.equal(anyRoom([]), false);
  assert.equal(anyRoom(undefined), false);
  assert.equal(placeView('', anyRoom([])), null);
  const sh = classSheet(base([]), SHEET_DEFAULTS, base([]).classrooms[0]);
  assert.equal(sh.rows[1][1].text, '국어\n김선생'); // 「교실」 줄이 없다
  assert.equal(sh.rows[0][1].special, false);
});

test('특별실 칸 — 방 이름(@ 없이)과 특별실 표시', () => {
  const p = placeView('과학실', true);
  assert.deepEqual(p, { text: '과학실', special: true });
  const d = base([{ id: 5, name: '과학실' }]);
  const c = classSheet(d, SHEET_DEFAULTS, d.classrooms[0]).rows[0][1];
  assert.equal(c.text, '과학\n김선생\n과학실');
  assert.equal(c.special, true);
  assert.ok(!c.text.includes('@'));
});

test('교실 칸 — 특별실이 있는 학교에서만 「교실」', () => {
  assert.deepEqual(placeView('', true), { text: CLASSROOM, special: false });
  const d = base([{ id: 5, name: '과학실' }]);
  const c = classSheet(d, SHEET_DEFAULTS, d.classrooms[0]).rows[1][1];
  assert.equal(c.text, `국어\n김선생\n${CLASSROOM}`);
  assert.equal(c.special, false);
  const ts = teacherSheet(d, SHEET_DEFAULTS, d.teachers[0]).rows[1][1];
  assert.ok(ts.text.endsWith(CLASSROOM)); // 교사별 시트도 같은 함수
});

test('기능이 꺼져도 방 자료가 있으면 장소가 나온다 — 함수는 기능 스위치를 보지 않는다', () => {
  // 스위치는 화면(Grid.jsx roomsOn = 기능 || anyRoom(방))이 정한다. 여기선 방 자료만 본다.
  const rooms = [{ id: 5, name: '음악실' }];
  assert.equal(anyRoom(rooms), true);
  assert.deepEqual(placeView('음악실', anyRoom(rooms)), { text: '음악실', special: true });
});
