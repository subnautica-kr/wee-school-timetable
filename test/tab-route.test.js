// 보던 탭 ↔ 주소 해시 · 겹침 배지가 가리킬 칸 · 기억한 시안 — 순수 함수 (T-1344)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, routeHash, pickTab, tabAt, SYS_TABS } from '../web/src/tabRoute.js';
import { readFileSync } from 'node:fs';
import { nthClash, clashSpots, loadPick, savePick, problemClassIds, saveFix, draftFixClass } from '../web/src/grid/pick.js';
import { generate } from '../web/src/gen/core.js';
import { overHours } from '../shared/periods.js';

test('해시 ↔ 탭 경로: 탭 · 하위 탭 · 그 아래 탭, 한글은 인코딩', () => {
  assert.deepEqual(parseRoute(''), []);
  assert.deepEqual(parseRoute('#'), []);
  assert.deepEqual(parseRoute('#/gen'), ['gen']);
  assert.deepEqual(parseRoute('#/school/pins/%EA%B5%90%EC%82%AC'), ['school', 'pins', '교사']);
  assert.equal(routeHash(['school', 'pins', '교사']), '#/school/pins/%EA%B5%90%EC%82%AC');
  assert.equal(routeHash([]), '');
  assert.equal(routeHash(['grid']), '#/grid');
  assert.equal(routeHash(['school', '', 'x']), '#/school'); // 빈 칸에서 끊는다
  // 왕복
  for (const p of [['roster'], ['school', 'loads'], ['school', 'pins', '반']]) assert.deepEqual(parseRoute(routeHash(p)), p);
});

test('깨진 해시는 읽은 데까지만 — 터지지 않는다', () => {
  assert.deepEqual(parseRoute('#/school/%E0%A4%A'), ['school']);
  assert.deepEqual(parseRoute('#//grid'), []);
});

test('볼 수 없는 탭이면 기본 탭', () => {
  const allowed = ['school', 'grid', 'mine'];
  assert.equal(pickTab('grid', allowed, 'mine'), 'grid');
  assert.equal(pickTab('roster', allowed, 'mine'), 'mine'); // 교직원에겐 없는 명단
  assert.equal(pickTab('nope', allowed, 'grid'), 'grid');
});

test('겹침 배지: 칸이 있는 빨강 위반만 · 누를 때마다 다음 · 끝나면 처음', () => {
  const vs = [
    { color: 'yellow', weekday: 1, period: 1, classroom_ids: [9] },
    { color: 'red', weekday: 2, period: 3, classroom_ids: [5, 6] },
    { color: 'red', label: '칸 없음' },
    { color: 'red', weekday: 4, period: 1, classroom_ids: [] },
  ];
  assert.deepEqual(nthClash(vs, 0), { weekday: 2, period: 3, classId: '5' });
  assert.deepEqual(nthClash(vs, 1), { weekday: 2, period: 3, classId: '6' });
  assert.deepEqual(nthClash(vs, 2), { weekday: 4, period: 1, classId: null });
  assert.deepEqual(nthClash(vs, 3), { weekday: 2, period: 3, classId: '5' });
  assert.equal(nthClash([{ color: 'yellow', weekday: 1, period: 1 }], 0), null);
  assert.equal(nthClash(undefined, 0), null);
});

test('기억한 시안: 저장한 시안 id 를 문자열로 되살리고 반은 건드리지 않는다', () => {
  const m = new Map();
  const store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.deepEqual(loadPick(store), { tid: null, classId: null });
  savePick({ tid: '42', classId: '7' }, store);
  savePick({ ...loadPick(store), tid: '43' }, store);
  assert.deepEqual(loadPick(store), { tid: '43', classId: '7' });
});

test('겹침 배지: 같은 칸을 가리키는 위반 둘은 한 곳으로 세어 두 번째 눌러도 다른 칸으로 간다', () => {
  const vs = [
    { color: 'red', weekday: 2, period: 3, classroom_ids: [5] },
    { color: 'red', weekday: 2, period: 3, classroom_ids: [5, 6] },
    { color: 'red', weekday: 4, period: 1, classroom_ids: [5] },
  ];
  assert.deepEqual(nthClash(vs, 0), { weekday: 2, period: 3, classId: '5' });
  assert.deepEqual(nthClash(vs, 1), { weekday: 2, period: 3, classId: '6' });
  assert.deepEqual(nthClash(vs, 2), { weekday: 4, period: 1, classId: '5' });
  assert.deepEqual(nthClash(vs, 3), { weekday: 2, period: 3, classId: '5' });
  assert.equal(clashSpots(vs).length, 3);
});

test('겹침 배지(T-1349): 교사 겹침 하나는 두 반 칸을 차례로 돈다 · 배지 수 = 도는 칸 수', () => {
  // 화면 검수 그대로: 서버가 주는 꼴(cells 뺌) — 같은 선생님이 1-1·1-2 화 4교시에 겹침 + 같은 칸을 가리키는 빨강 하나 더
  const vs = [
    { rule: 'teacher_overlap', color: 'red', weekday: 2, period: 4, membership_id: 3, classroom_ids: [11, 12] },
    { rule: 'room_overlap', color: 'red', weekday: 2, period: 4, special_room_id: 1, classroom_ids: [11, 12] },
    { rule: 'x', color: 'yellow', weekday: 1, period: 1, classroom_ids: [13] },
  ];
  assert.equal(clashSpots(vs).length, 2);
  assert.deepEqual(nthClash(vs, 0), { weekday: 2, period: 4, classId: '11' });
  assert.deepEqual(nthClash(vs, 1), { weekday: 2, period: 4, classId: '12' });
  assert.deepEqual(nthClash(vs, 2), { weekday: 2, period: 4, classId: '11' });
  assert.equal(clashSpots([{ color: 'red', label: '칸 없음' }]).length, 0);
});

test('겹침 배지(T-1349): 격자는 배지 수를 clashSpots 로 센다', () => {
  const src = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');
  assert.match(src, /clashSpots\(d\.violations\)\.length/);
});

test('문제 반(T-1352): 못 놓은 수업·시수 초과·위반이 가리키는 반을 반 순서대로, 없으면 빈 목록', () => {
  const cls = [{ id: 1 }, { id: 2 }, { id: 3 }];
  assert.deepEqual(problemClassIds(cls, { unplaced: [{ classroom_id: 3 }], over: [{ classroom_id: 1 }], violations: [{ classroom_ids: [3, 2] }] }), ['1', '2', '3']);
  assert.deepEqual(problemClassIds(cls, {}), []);
  assert.deepEqual(problemClassIds(cls, { unplaced: [{ classroom_id: 9 }] }), []);
});

// T-1354: 실제 흐름 — 시수가 넘치는 반(1-1 국어 30)으로 생성 → 1등 시안을 저장 응답 모양(서버는 칸 겹침만 violations 로 준다)과
// 저장한 gen_info(JSON 왕복)로 돌린다. 못 놓은 수업은 칸이 없어 violations 에 안 실려도 단추·첫 반이 그 반이어야 한다.
const line1354 = (c, m, s, h) => ({ classroom_id: c, membership_id: m, subject_id: s, special_room_id: null, weekly_hours: h, sync_progress: false });
const in1354 = { classrooms: [{ id: 31, grade: 3, class_no: 1 }, { id: 11, grade: 1, class_no: 1 }], periods: { grades: { 1: { periods: 5, lunchAfter: 0 }, 3: { periods: 5, lunchAfter: 0 } } }, lines: [line1354(31, 21, 2, 20), line1354(11, 22, 1, 30)] };
test('저장 뒤 고치기(T-1354): 못 놓은 수업이 있는 생성 결과를 저장하면 위반이 비어도 시안 id 와 그 반이 나온다', () => {
  const cand = generate(in1354, { k: 1, perMs: 300 }).candidates[0];
  assert.ok(cand.unplaced.length > 0, 'unplaced ' + cand.unplaced.length);
  const over = overHours(in1354.classrooms, in1354.lines, in1354.periods, 5);
  const saved = { id: 77, name: 'draft', status: 'draft', violations: [] }; // POST /timetables/generated 응답 모양
  const fx = saveFix(in1354.classrooms, saved, { unplaced: cand.unplaced, over });
  assert.equal(fx.tid, 77);
  assert.equal(fx.warn, true);
  assert.deepEqual(fx.classIds, ['11']); // 3-1(첫 반)이 아니라 1-1
  // 패널: 저장된 gen_info 를 읽어 첫 반을 고른다
  const genInfo = JSON.parse(JSON.stringify({ rank: 0, hard: cand.hard, rr: cand.rr, soft: cand.soft, unplaced: cand.unplaced }));
  assert.equal(draftFixClass(in1354.classrooms, genInfo, []), '11');
  assert.equal(draftFixClass(in1354.classrooms, null, []), null);
  // 문제가 없으면 단추 없음
  assert.deepEqual(saveFix(in1354.classrooms, saved, {}), { tid: null, classIds: [], warn: false });
});
test('저장 뒤 고치기(T-1354): 화면이 저장 경로와 패널에서 그 함수를 쓴다', () => {
  const src = readFileSync(new URL('../web/src/generate/AutoGen.jsx', import.meta.url), 'utf8');
  assert.ok(src.includes('saveFix(input.classrooms, r, { unplaced: cand.unplaced, over })'));
  assert.ok(src.includes('tid: fx.tid'));
  assert.ok(src.includes('/gen-info'));
  assert.ok(src.includes('draftFixClass(input.classrooms, info, cur.violations)'));
  assert.ok(src.includes('{fixAtUnplaced && fixButtons(msg)}'));
});

test('탭 주소: 윗 탭이 맞고 값이 허용 목록에 있을 때만 그 탭, 아니면 첫 탭 (T-1618)', () => {
  const ok = ['book', 'free'];
  assert.equal(tabAt(['rooms', 'free'], ['rooms'], ok, 'book'), 'free');
  assert.equal(tabAt(['rooms', 'nope'], ['rooms'], ok, 'book'), 'book'); // 틀린 값
  assert.equal(tabAt(['rooms'], ['rooms'], ok, 'book'), 'book'); // 값 없음
  assert.equal(tabAt(['sub', 'free'], ['rooms'], ok, 'book'), 'book'); // 윗 탭이 다름
  assert.equal(tabAt(['audit'], [], ['orgs', 'audit'], 'orgs'), 'audit'); // 윗 탭 없음 — 첫 칸이 탭
});

test('탭 주소: 총괄관리자 오류 기록 탭은 #/errors 로 열린다 (T-1625)', () => {
  assert.equal(tabAt(parseRoute('#/errors'), [], SYS_TABS, 'orgs'), 'errors');
  assert.ok(SYS_TABS.includes('errors'));
});
