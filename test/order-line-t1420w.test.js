// T-1420w 첫 로그인 안내 두 줄 — 환영 줄이 있는 동안 회색 순서 줄 없음 · 순서 줄의 이름이 실제 탭과 같고 환영 줄과 같은 순서
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { orderLine } from '../shared/feature-guide.js';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('순서 줄 이름은 실제 탭 이름이고 환영 줄과 같은 순서다', () => {
  const school = t('admin.screens.tab_school');
  const names = [`${school} › ${t('school.tabs.loads')}`, t('admin.screens.tab_gen')]; // T-1481: 시수표 → 자동 생성 → (필요하면) 명단 → 고정·금지·피하기
  const parts = orderLine({}).split(' → ');
  assert.deepEqual(parts.slice(0, 2), names);
  assert.match(parts.slice(2, 4).join(' → '), /^\(필요하면\) 명단 → 고정·금지·피하기$/);
  const lead = t('grid.welcome.lead');
  let at = -1;
  for (const n of names) { const i = lead.indexOf(n); assert.ok(i > at, `환영 줄에 같은 순서로 있다: ${n}`); at = i; }
});

test('순서 줄에 날마다 메뉴(특별실 예약)가 없다', () => {
  assert.ok(!orderLine({}).includes('특별실'));
  assert.ok(!orderLine({}).includes(t('admin.screens.tab_rooms')));
});

test('환영이 뜰지 모르거나 떠 있는 동안 순서 줄을 안 그린다', async () => {
  const { setWelcomeState } = await import('../web/src/welcomeState.js');
  const s = src('web/src/admin/Screens.jsx');
  const o = s.slice(s.indexOf('function OrderHint'), s.indexOf('const IntroCtx'));
  assert.match(o, /useWelcomeState\(\)/);
  assert.match(o, /welcome !== 'none'\) return null/, '환영 상태가 none 일 때만 그린다');
  const g = src('web/src/grid/Guide.jsx');
  const w = g.slice(g.indexOf('export function Welcome'));
  assert.match(w, /setWelcomeState\('open'\)/);
  assert.match(w, /setWelcomeState\('none'\)/);
  assert.equal(typeof setWelcomeState, 'function');
});
