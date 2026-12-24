// 윗메뉴 다섯 묶음(T-1406w) — 켜진 기능에 따라 어떤 묶음·메뉴가 보이나(순수 함수) · 가입 승인은 대기가 있을 때만
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MENU_GROUPS, groupedMenus, featuresUpTo, FEATURE_KEYS, visibleMenus } from '../shared/features.js';

const ALL = ['roster', 'approve', 'school', 'grid', 'gen', 'softset', 'orgcfg', 'out', 'mine', 'att', 'sub', 'rooms', 'audit', 'feat', 'me'];
const items = ALL.map((v) => ({ v, show: true }));
const view = (f, o, it = items) => groupedMenus(it, f, o).map((x) => [x.g, x.items.map((i) => i.v)]);
const allOff = Object.fromEntries(FEATURE_KEYS.map((k) => [k, false]));

test('전부 켬 + 승인 대기 1: 다섯 묶음에 열다섯 메뉴가 빠짐없이 한 번씩', () => {
  const g = view(featuresUpTo(6), { pending: 1 });
  assert.deepEqual(g, [
    ['prep', ['school', 'roster', 'approve']],
    ['make', ['softset', 'gen', 'grid']],
    ['result', ['out', 'mine']],
    ['daily', ['sub', 'att', 'rooms']],
    ['setup', ['feat', 'orgcfg', 'audit', 'me']],
  ]);
  assert.deepEqual(g.flatMap(([, v]) => v).sort(), [...ALL].sort());
  assert.deepEqual(MENU_GROUPS.map(([k]) => k), ['prep', 'make', 'result', 'daily', 'setup']);
});
test('승인 대기 0: 가입 승인만 빠진다 · 지금 그 화면이면 남는다', () => {
  assert.ok(!view(featuresUpTo(6), { pending: 0 }).flatMap(([, v]) => v).includes('approve'));
  assert.ok(!view(featuresUpTo(6)).flatMap(([, v]) => v).includes('approve'));
  assert.ok(view(featuresUpTo(6), { pending: 0, current: 'approve' }).flatMap(([, v]) => v).includes('approve'));
});
test('기능 전부 끔: 기능에 안 딸린 메뉴만 — 시간표·내 시간표·기능 고르기·내 정보, 빈 묶음은 안 낸다', () => {
  assert.deepEqual(view(allOff, { pending: 0 }), [['make', ['grid']], ['result', ['mine']], ['setup', ['feat', 'me']]]);
});
test('날마다 기능을 다 끄면 그 묶음이 사라진다', () => {
  const f = { sub: false, att: false, rooms: false };
  assert.ok(!view(f, { pending: 1 }).some(([g]) => g === 'daily'));
  assert.ok(view({ sub: false }, { pending: 1 }).some(([g]) => g === 'daily'));
});
test('권한 없는 메뉴는 묶음에도 안 든다(교직원: 학교 자료·시간표·출력·내 시간표·기능·내 정보)', () => {
  const staff = ALL.map((v) => ({ v, show: ['school', 'grid', 'out', 'mine', 'feat', 'me'].includes(v) }));
  assert.deepEqual(view(featuresUpTo(6), { pending: 5 }, staff), [['prep', ['school']], ['make', ['grid']], ['result', ['out', 'mine']], ['setup', ['feat', 'me']]]);
});
test('묶음에 없는 메뉴는 마지막 묶음에 붙어 빠지지 않는다 · 메뉴는 한 번씩만', () => {
  const g = view(featuresUpTo(6), { pending: 1 }, [...items, { v: 'zzz', show: true }]);
  assert.deepEqual(g.at(-1)[1].at(-1), 'zzz');
  const flat = visibleMenus(items, featuresUpTo(6)).length;
  assert.equal(g.flatMap(([, v]) => v).length, flat + 1);
});
test('화면(Screens.jsx)의 메뉴 값 열다섯과 시험 목록·묶음 표가 같다(T-1595)', () => {
  const src = fs.readFileSync(new URL('../web/src/admin/Screens.jsx', import.meta.url), 'utf8');
  const real = [...src.matchAll(/\{ v: '([a-z]+)', label:/g)].map((m) => m[1]);
  assert.equal(real.length, ALL.length, `Screens.jsx 메뉴 ${real.length}개 · 시험 목록 ${ALL.length}개`);
  assert.deepEqual([...real].sort(), [...ALL].sort());
  assert.deepEqual(MENU_GROUPS.flatMap(([, v]) => v).sort(), [...real].sort());
});
