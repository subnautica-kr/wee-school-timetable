// T-1475 도움말 「화면별 소개」 — 화면 키로 열면 그 구획이 보이고, 모르는 키면 맨 위로
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { screenIntroKey } from '../shared/feature-guide.js';
import { PITCH } from '../shared/feature-pitch.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('화면 키: 소개 글이 있는 키는 그대로 · 모르는 키·빈 값·상속 이름은 null(맨 위)', () => {
  for (const k of Object.keys(PITCH)) assert.equal(screenIntroKey(k, PITCH), k);
  assert.equal(screenIntroKey('import', PITCH), 'import', '화면에 안 나오던 소개도 여기선 열린다');
  assert.equal(screenIntroKey('small', PITCH), 'small');
  for (const bad of ['없는키', '', null, undefined, 'toString', '__proto__']) assert.equal(screenIntroKey(bad, PITCH), null);
});

test('도움말 창: 화면별 소개 구획이 소개 자료·부품을 재사용하고 화면 키를 받는다', () => {
  const g = src('web/src/grid/Guide.jsx');
  assert.ok(/function ScreenIntros\(\{ screen(, features)? \}\)/.test(g) && /<ScreenIntros screen=\{screen\}[^>]*\/>/.test(g));
  assert.ok(/screenIntroKey\(screen, PITCH\)/.test(g) && /<Pitch k=\{sel\}/.test(g));
  assert.ok(/export function HelpModal\(\{[^}]*\bscreen\b/.test(g));
});

test('밖에서 부르는 길: openHelp(화면키) → 이벤트 → 도움말 열림', () => {
  const h = src('web/src/helpOpen.js');
  assert.ok(/export function openHelp\(screenKey\)/.test(h));
  const s = src('web/src/admin/Screens.jsx');
  assert.ok(/addEventListener\(HELP_EVENT/.test(s) && /setHelpScreen\(e\.detail\?\.screen/.test(s) && /screen=\{helpScreen\}/.test(s));
  const seen = [];
  globalThis.window = { dispatchEvent: (e) => seen.push(e) };
  globalThis.CustomEvent = class { constructor(n, o) { this.type = n; this.detail = o.detail; } };
  return import('../web/src/helpOpen.js').then((m) => {
    m.openHelp('gen'); m.openHelp();
    assert.equal(seen[0].type, 'tt-open-help'); assert.equal(seen[0].detail.screen, 'gen'); assert.equal(seen[1].detail.screen, null);
    delete globalThis.window; delete globalThis.CustomEvent;
  });
});
