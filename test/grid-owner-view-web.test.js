// T-1827: 격자 보기 고르개(반별·선생님별·특별실별)와 선생님별·특별실별 한 주(읽기 전용) — 설계 「2번」 통과 조건 3·4
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findOverlaps } from '../shared/overlap.js';
import { ownerCell, index, SHEET_DEFAULTS as st } from '../shared/sheetCalc.js';
import { viewsOf, ownerGrid, ownerHit } from '../web/src/grid/owners.js';
import { parsePick } from '../web/src/grid/pick.js';

const src = (f) => readFileSync(new URL(`../web/src/${f}`, import.meta.url), 'utf8');
const base = {
  classrooms: [{ id: 1, grade: 3, class_no: 1 }, { id: 2, grade: 3, class_no: 2 }, { id: 3, grade: 4, class_no: 1 }],
  subjects: [{ id: 2, name: '과학', short_name: '과' }, { id: 3, name: '체육', short_name: '체' }],
  teachers: [{ id: 1, name: '하담임', duty: '담임' }, { id: 2, name: '가전담', duty: '전담' }],
  inactive_teachers: [{ id: 9, name: '나휴직', status: '휴직' }],
  rooms: [{ id: 1, name: '체육관', capacity: 2 }, { id: 2, name: '과학실' }],
  periods: { grades: { 3: { periods: 4 }, 4: { periods: 5 } } },
};
// 서버처럼 위반을 만든다: 공용 겹침 셈 → 색(빨강)을 붙임
const withViolations = (cells, ctx = {}) => ({ ...base, cells, violations: findOverlaps(cells, ctx).map(({ cells: _c, ...v }) => ({ ...v, color: 'red', label: '겹침' })) });
const slot = (rows, w, p) => rows.find((r) => r.period === p).slots.find((s) => s.weekday === w);

test('3 같은 시각 두 반에 걸린 선생님은 두 칸이 다 보이고 빨갛다', () => {
  const cells = [
    { classroom_id: 1, weekday: 1, period: 2, subject_id: 2, membership_id: 2, special_room_id: 2 },
    { classroom_id: 2, weekday: 1, period: 2, subject_id: 2, membership_id: 2, special_room_id: null },
    { classroom_id: 2, weekday: 2, period: 1, subject_id: 3, membership_id: 2, special_room_id: 1 },
  ];
  const d = withViolations(cells);
  const rows = ownerGrid(d, 'teacher', 2, 5);
  const s = slot(rows, 1, 2);
  assert.equal(s.cells.length, 2, '두 칸이 쌓인다');
  const ix = index({ ...d, teachers: [...d.teachers, { id: 9, name: '나휴직 (담당 비었음)' }] });
  assert.deepEqual(s.cells.map((c) => c.text), [ownerCell(cells[0], ix, st, 'teacher').text, ownerCell(cells[1], ix, st, 'teacher').text], '칸 글자는 결과 화면과 같은 ownerCell');
  assert.equal(s.hit?.color, 'red', '겹친 자리는 빨강');
  assert.equal(slot(rows, 2, 1).hit, null, '혼자인 자리는 안 빨갛다');
  assert.equal(slot(rows, 3, 1).cells.length, 0);
  assert.equal(rows.length, 5, '줄 수 = 반들의 가장 긴 날 교시 수');
  // 다른 선생님 겹침은 이 선생님 자리에 안 번진다
  assert.equal(ownerHit(d.violations, 'teacher', 1, 1, 2, [cells[0], cells[1]]), null);
});

test('3 합반(복식 묶음)·정원 안은 빨갛지 않다 · 정원 넘침은 빨갛다', () => {
  const two = [
    { classroom_id: 1, weekday: 1, period: 1, subject_id: 3, membership_id: 1, special_room_id: 1 },
    { classroom_id: 2, weekday: 1, period: 1, subject_id: 3, membership_id: 1, special_room_id: 1 },
  ];
  const combined = withViolations(two, { combined: [[1, 2]], roomCap: { 1: 2 } });
  assert.equal(combined.violations.length, 0);
  const t = slot(ownerGrid(combined, 'teacher', 1, 5), 1, 1);
  assert.equal(t.cells.length, 2);
  assert.equal(t.hit, null, '합반은 안 빨갛다');
  assert.equal(slot(ownerGrid(combined, 'room', 1, 5), 1, 1).hit, null, '정원 2 방에 두 반은 겹침 아님');
  const three = [...two, { classroom_id: 3, weekday: 1, period: 1, subject_id: 3, membership_id: 2, special_room_id: 1 }];
  const over = withViolations(three, { combined: [[1, 2]], roomCap: { 1: 2 } });
  const r = slot(ownerGrid(over, 'room', 1, 5), 1, 1);
  assert.equal(r.cells.length, 3);
  assert.equal(r.hit?.rule, 'room_capacity');
  // 특별실별 칸 글자에는 재직이 아닌 선생님도 표시를 붙여 나온다
  const gone = { ...base, cells: [{ classroom_id: 1, weekday: 3, period: 1, subject_id: 2, membership_id: 9, special_room_id: 2 }], violations: [] };
  assert.match(slot(ownerGrid(gone, 'room', 2, 5), 3, 1).cells[0].text, /나휴직 \(담당 비었음\)/);
});

test('4 보기 고르개: 셋 · 특별실 자료가 없으면 특별실별이 없다', () => {
  assert.deepEqual(viewsOf(base), ['class', 'teacher', 'room']);
  assert.deepEqual(viewsOf({ ...base, rooms: [] }), ['class', 'teacher']);
  const g = src('grid/Grid.jsx');
  assert.match(g, /const views = viewsOf\(d\)/, '고르개 목록은 viewsOf 한 곳');
  assert.match(g, /views\.map\(\(v\) => \(\{ value: v, label: t\(`grid\.owner_view\.view_\$\{v\}`\) \}\)\)/);
  assert.match(g, /ownersOf\(curView, d\)/);
  assert.match(g, /<OwnerWeek /);
});

test('4 아래 「특별실 주간 보기」 고르개는 없다 — 특별실별 보기로 옮겼다', () => {
  const g = src('grid/Grid.jsx');
  assert.doesNotMatch(g, /grid\.room_week\./, '특별실 주간 보기 고르개 문구를 안 쓴다');
  assert.doesNotMatch(g, /roomWeek|roomView|data-testid="room-week"/);
});

test('선생님별·특별실별 표는 반별 표와 같은 칸 이름표 · 특별실별은 읽기 전용(끌기는 선생님별 관리자만 — T-1852)', () => {
  const o = src('grid/OwnerWeek.jsx');
  assert.match(o, /className="tt-grid"/);
  assert.match(o, /data-w=\{s\.weekday\} data-p=\{row\.period\}/);
  assert.doesNotMatch(o, /api\(/, '표 부품은 직접 보내지 않는다(Grid 의 write 한 길)');
  assert.match(o, /\.\.\.\(edit \? \{\s*'data-drag': 1,/, '끌기·누르기는 edit 를 받았을 때만');
  const g = src('grid/Grid.jsx');
  assert.match(g, /const ownerEdit = curView === 'teacher' && admin \?/, '특별실별·학교 쪽(관리자 아님)엔 edit 가 없다');
  assert.match(g, /edit=\{ownerEdit\}/);
});

test('자동 생성 결과 보기의 대상 목록도 같은 ownersOf', () => {
  const a = src('generate/AutoGen.jsx');
  assert.match(a, /const owners = ownersOf\(view, d\);/);
  assert.doesNotMatch(a, /localeCompare\(b\.name, 'ko'\)\)\s*\n\s*: view === 'room'/, '자체 목록 계산을 걷었다');
});

test('고른 보기·대상은 기억한다 · 옛 기록은 두 칸 그대로', () => {
  assert.deepEqual(parsePick(JSON.stringify({ tid: 4, classId: 7 })), { tid: '4', classId: '7' });
  assert.deepEqual(parsePick(JSON.stringify({ tid: 4, classId: 7, view: 'teacher', owner: { teacher: 3, room: null } })), { tid: '4', classId: '7', view: 'teacher', owner: { teacher: '3' } });
  assert.deepEqual(parsePick(JSON.stringify({ view: 'zzz' })), { tid: null, classId: null });
});
