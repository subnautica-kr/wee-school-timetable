// 종 할 일의 tab 값이 화면에 실제로 있는 탭이고 카드가 그 탭에 있는지 — DB 없이 소스로 확인(T-1751)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const route = read('../server/routes/notifications.js');
const screens = read('../web/src/admin/Screens.jsx');
const approve = read('../web/src/admin/Approve.jsx');
const todoTabs = [...route.matchAll(/todos\.push\(\{ kind: '(\w+)'[^\n]*?tab: '(\w+)' \}\)/g)].map((m) => [m[1], m[2]]);

test('종 할 일 두 종류의 탭 값을 읽어 냈다', () => {
  assert.deepEqual(todoTabs.map((x) => x[0]), ['signup', 'transfer']);
});

test('할 일 tab 값은 기관 화면에 실제 있는 탭이다', () => {
  for (const [, tab] of todoTabs) assert.match(screens, new RegExp(`\\{ v: '${tab}',`), `탭 ${tab} 없음`);
});

test('가입 승인·전출 요청 카드는 Approve 탭에 있고 두 할 일 다 approve 로 간다', () => {
  assert.match(approve, /Transfers/);
  for (const [, tab] of todoTabs) assert.equal(tab, 'approve');
});
