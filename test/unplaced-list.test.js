// 격자 못 놓은 수업 목록 · 시수 초과 → 시수표 단추 대상 · 시수표 반 거르기 — 순수 함수 (T-1356b)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generate } from '../web/src/gen/core.js';
import { overHours } from '../shared/periods.js';
import { unplacedRows, overTargets, loadsOfClass, neededHours, placedNow } from '../web/src/grid/unplaced.js';
import { parseRoute, routeHash } from '../web/src/tabRoute.js';

const cls = [{ id: 31, grade: 3, class_no: 1 }, { id: 11, grade: 1, class_no: 1 }, { id: 12, grade: 1, class_no: 2 }];
const line = (c, m, s, h) => ({ classroom_id: c, membership_id: m, subject_id: s, special_room_id: null, weekly_hours: h, sync_progress: false });
const lines = [line(31, 21, 2, 4), line(11, 22, 1, 30), line(12, 22, 1, 3)];

test('못 놓은 수업: 격자에 아무것도 없으면 저장된 시수 그대로, 반 순서로', () => {
  const un = [{ classroom_id: 12, subject_id: 1, membership_id: 22, hours: 2 }, { classroom_id: 31, subject_id: 2, membership_id: 21, hours: 1 }];
  const rows = unplacedRows(un, [], lines, cls);
  assert.deepEqual(rows.map((r) => [r.classroom_id, r.hours, r.stale]), [[31, 1, false], [12, 2, false]]);
});
test('손으로 놓은 만큼 줄고, 다 놓으면 줄이 사라진다', () => {
  const un = [{ classroom_id: 12, subject_id: 1, membership_id: 22, hours: 2 }];
  const cell = (n) => Array.from({ length: n }, (_, i) => ({ classroom_id: 12, weekday: 1, period: i + 1, subject_id: 1, membership_id: 22 }));
  assert.equal(unplacedRows(un, cell(1), lines, cls)[0].hours, 2); // 주 3시간 중 1칸 → 2 남음
  assert.equal(unplacedRows(un, cell(2), lines, cls)[0].hours, 1);
  assert.deepEqual(unplacedRows(un, cell(3), lines, cls), []);
  assert.equal(placedNow(cell(2), un[0]), 2);
  assert.equal(neededHours(lines, un[0]), 3);
});
test('시수표 줄을 못 찾거나 읽지 못하면 저장 값 그대로(낡음 표시)', () => {
  const un = [{ classroom_id: 11, subject_id: 9, membership_id: 5, hours: 2 }];
  assert.deepEqual(unplacedRows(un, [], lines, cls).map((r) => [r.hours, r.stale]), [[2, true]]);
  assert.deepEqual(unplacedRows(un, [], null, cls).map((r) => [r.hours, r.stale]), [[2, true]]);
  assert.deepEqual(unplacedRows(null, [], lines, cls), []);
  assert.deepEqual(unplacedRows([{ classroom_id: 99, subject_id: 1, hours: 1 }], [], lines, cls), []); // 모르는 반은 뺀다
});
test('실제 생성 결과(JSON 왕복)로 줄이 나오고 문자열 id 도 맞는다', () => {
  const inp = { classrooms: [{ id: 31, grade: 3, class_no: 1 }, { id: 11, grade: 1, class_no: 1 }], periods: { grades: { 1: { periods: 5, lunchAfter: 0 }, 3: { periods: 5, lunchAfter: 0 } } }, lines: [line(31, 21, 2, 20), line(11, 22, 1, 30)] };
  const cand = generate(inp, { k: 1, perMs: 300 }).candidates[0];
  const un = JSON.parse(JSON.stringify(cand.unplaced));
  const rows = unplacedRows(un, cand.cells.map((c) => ({ ...c, classroom_id: String(c.classroom_id) })), inp.lines, inp.classrooms);
  assert.ok(rows.length > 0, '못 놓은 줄');
  assert.ok(rows.every((r) => r.hours > 0));
});
test('시수 초과 → 단추 대상 반(반 순서)과 시수표 주소', () => {
  const inp = { classrooms: cls, periods: { grades: { 1: { periods: 5, lunchAfter: 0 }, 3: { periods: 5, lunchAfter: 0 } } }, lines };
  const over = overHours(cls, lines, inp.periods, 5);
  assert.deepEqual(overTargets(over, cls).map((c) => c.id), [11]);
  assert.deepEqual(overTargets([], cls), []);
  assert.equal(routeHash(['school', 'loads', String(11)]), '#/school/loads/11');
  assert.deepEqual(parseRoute('#/school/loads/11'), ['school', 'loads', '11']);
});
test('시수표 반 거르기: 고른 반 줄만, 없으면 전부', () => {
  assert.equal(loadsOfClass(lines, '11').length, 1);
  assert.equal(loadsOfClass(lines, null).length, 3);
  assert.equal(loadsOfClass(lines, 12)[0].classroom_id, 12);
});
test('화면이 이 함수들을 쓴다', () => {
  const rd = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.ok(rd('../web/src/generate/OverFix.jsx').includes('overTargets(over, classrooms)'));
  assert.ok(rd('../web/src/generate/AutoGen.jsx').includes('<OverFix over={over}'));
  assert.ok(rd('../web/src/admin/Screens.jsx').includes("goRoute(['school', 'loads', String(classId)])"));
  assert.ok(rd('../web/src/grid/UnplacedList.jsx').includes('unplacedRows(info?.unplaced, d.cells, lines, d.classrooms)'));
  assert.ok(rd('../web/src/grid/Grid.jsx').includes('<UnplacedList P={P} tid={tid} d={d}'));
  assert.ok(rd('../web/src/school/SchoolPage.jsx').includes('loadsOfClass('));
});
test('못 놓은 수업: 읽기 실패는 오류로 보이고, 반 칸은 키보드로 누를 수 있다 (T-1699)', () => {
  const src = readFileSync(new URL('../web/src/grid/UnplacedList.jsx', import.meta.url), 'utf8');
  assert.ok(!src.includes('.catch(() => {})'), '실패를 삼키지 않는다');
  assert.equal((src.match(/setFailed\(true\)/g) || []).length, 1); // gen-info 만 — loads 는 곁자료라 낡음 표시로 그린다(T-1785)
  assert.ok(src.includes("t('grid.unplaced.load_failed')"));
  assert.ok(src.includes('<UnstyledButton data-testid="unplaced-go"'));
});
