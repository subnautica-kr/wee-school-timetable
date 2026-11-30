// 보던 탭 ↔ 주소 해시 · 겹침 배지가 가리킬 칸 · 기억한 시안 — 순수 함수 (T-1344)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, routeHash, pickTab } from '../web/src/tabRoute.js';
import { nthClash, loadPick, savePick } from '../web/src/grid/pick.js';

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
  assert.deepEqual(nthClash(vs, 1), { weekday: 4, period: 1, classId: null });
  assert.deepEqual(nthClash(vs, 2), { weekday: 2, period: 3, classId: '5' });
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
  assert.deepEqual(nthClash(vs, 1), { weekday: 4, period: 1, classId: '5' });
  assert.deepEqual(nthClash(vs, 2), { weekday: 2, period: 3, classId: '5' });
});
