// T-1824: 격자 선생님별·특별실별 보기의 순수 몫 — 칸 글자(ownerCell)·대상 목록(ownersOf)·한 주 모음(ownerWeek)
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSheets, ownerCell, index, SHEET_DEFAULTS as st } from '../shared/sheetCalc.js';
import { ownerWeek, roomWeek } from '../shared/ttDrag.js';
import { ownersOf, viewsOf, pickOwner } from '../web/src/grid/owners.js';

const base = {
  classrooms: [{ id: 1, grade: 3, class_no: 1 }, { id: 2, grade: 3, class_no: 2 }],
  subjects: [{ id: 2, name: '과학', short_name: '과' }, { id: 3, name: '체육', short_name: '체' }],
  teachers: [{ id: 1, name: '하담임', duty: '담임' }, { id: 2, name: '가전담', duty: '전담' }, { id: 3, name: '나쉼', duty: '담임' }],
  rooms: [{ id: 1, name: '체육관' }, { id: 2, name: '과학실' }, { id: 3, name: '빈방' }],
  periodConfig: { grades: { 3: { periods: 4 } } },
};
const cellsA = [
  { classroom_id: 1, weekday: 1, period: 2, subject_id: 2, membership_id: 2, special_room_id: 2 },
  { classroom_id: 2, weekday: 3, period: 1, subject_id: 2, membership_id: 2, special_room_id: 2 },
  { classroom_id: 2, weekday: 2, period: 1, subject_id: 3, membership_id: 1, special_room_id: 1 },
];
// 손으로 올린 시안: 칸 저장만 거친 꼴(id 가 문자열 · 필요한 칸만)
const cellsB = [
  { classroom_id: '1', weekday: 1, period: 1, subject_id: '3', membership_id: '1', special_room_id: null },
  { classroom_id: '2', weekday: 4, period: 3, subject_id: '2', membership_id: '2', special_room_id: '2' },
];

function sameAsSheet(d) {
  const ix = index(d);
  for (const view of ['teacher', 'room']) {
    for (const o of ownersOf(view, d)) {
      const sheet = buildSheets(d, st, { view, id: o.id })[0];
      const wk = ownerWeek(d.cells, view, o.id);
      let seen = 0;
      sheet.rows.forEach((row, ri) => row.slice(1).forEach((cell, di) => {
        const list = wk.get(`${di + 1}:${ri + 1}`);
        if (!list) return assert.equal(cell.text, '');
        seen++;
        assert.deepEqual(cell, ownerCell(list[0], ix, st, view));
      }));
      assert.equal(seen, wk.size, `${view} ${o.name}: 모은 칸이 시트에 다 있다`);
    }
  }
}

test('1 선생님·특별실 칸 글자가 결과 화면(buildSheets)과 글자째 같다', () => {
  const d = { ...base, cells: cellsA };
  sameAsSheet(d);
  const ix = index(d);
  assert.equal(ownerCell(cellsA[0], ix, st, 'teacher').text, '과학\n3학년 1반\n과학실');
  assert.equal(ownerCell(cellsA[0], ix, st, 'room').text, '과학\n3학년 1반\n가전담');
});

test('2 손으로 올린 시안(문자열 id)에서도 똑같이 보인다', () => {
  const d = { ...base, cells: cellsB };
  sameAsSheet(d);
  assert.equal(ownerCell(cellsB[0], index(d), st, 'teacher').text, '체육\n3학년 1반\n체육관'.replace('체육관', '교실'));
});

test('3 같은 시각 두 반에 걸린 선생님은 한 자리에 칸이 둘 쌓인다(빨강 판정은 화면 몫)', () => {
  const cells = [...cellsA, { classroom_id: 1, weekday: 3, period: 1, subject_id: 2, membership_id: 2, special_room_id: null }];
  const wk = ownerWeek(cells, 'teacher', 2);
  assert.equal(wk.get('3:1').length, 2);
  assert.deepEqual(wk.get('3:1').map((c) => c.classroom_id), [2, 1]);
  assert.equal(wk.size, 2);
  // 둘째 교사로 든 칸도 모은다
  assert.equal(ownerWeek([{ classroom_id: 1, weekday: 1, period: 1, membership_id: 1, second_membership_id: 3 }], 'teacher', 3).size, 1);
  // 방은 지금 roomWeek 와 같다
  assert.deepEqual([...ownerWeek(cells, 'room', 2)], [...roomWeek(cells, 2)]);
});

test('4 보기 목록: 특별실 자료가 없으면 특별실별이 없다', () => {
  assert.deepEqual(viewsOf({ ...base }), ['class', 'teacher', 'room']);
  assert.deepEqual(viewsOf({ ...base, rooms: [] }), ['class', 'teacher']);
});

test('5 대상 목록과 차례가 결과 화면 시트와 같다', () => {
  const d = { ...base, cells: cellsA };
  assert.deepEqual(ownersOf('teacher', d).map((x) => x.name), ['가전담', '하담임']); // 칸 없는 「나쉼」 빠짐 · 가나다
  assert.deepEqual(ownersOf('room', d).map((x) => x.name), ['과학실', '체육관']); // 빈방 빠짐
  assert.deepEqual(ownersOf('class', d).map((x) => x.id), [1, 2]);
  for (const view of ['teacher', 'room', 'class']) {
    const titles = buildSheets(d, st, { view }).map((s) => s.title);
    assert.equal(titles.length, ownersOf(view, d).length, view);
    if (view !== 'class') ownersOf(view, d).forEach((o, i) => assert.ok(titles[i].includes(o.name), `${view} ${o.name}`));
  }
  assert.equal(pickOwner(ownersOf('teacher', d), '1').name, '하담임');
  assert.equal(pickOwner(ownersOf('teacher', d), '99').name, '가전담');
  assert.equal(pickOwner([], 1), null);
});
