// T-1696 계정 연결 창 — 실패는 창 안 · 복사 실패는 안내만 · 바깥 클릭·Esc·바쁜 중 안 닫힘 · 연결 단추 잠금
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const AL = readFileSync(new URL('../web/src/admin/AccountLink.jsx', import.meta.url), 'utf8');
const modal = AL.slice(AL.indexOf('export function LinkModal'), AL.indexOf('export function LinkRequestsBox'));

test('1 연결 창의 실패는 창 안 빨간 상자로 뜬다', () => {
  assert.match(modal, /onError: setErr,/);
  assert.match(modal, /catch \(e\) \{ setErr\(e\.message\); \}/);
  assert.match(modal, /data-testid="link-modal-err"/);
  assert.doesNotMatch(modal, /onError\(/);
});

test('2 복사 실패는 초대 코드를 오류로 바꾸지 않고 안내만 띄운다', () => {
  assert.match(modal, /catch \{ setCopyFail\(true\); \}/);
  assert.match(modal, /data-testid="link-copy-fail"/);
  assert.match(t('roster.link.copy_blocked', { 코드: 'AB12' }), /AB12/);
});

test('3 연결 창은 바깥 클릭·Esc 로 안 닫히고 바쁘면 닫기도 잠긴다', () => {
  assert.match(modal, /onClose=\{\(\) => !busy && onClose\(\)\}[^\n]*closeOnClickOutside=\{false\} closeOnEscape=\{false\}/);
  assert.match(modal, /disabled=\{busy\} onClick=\{onClose\}>\{t\('roster\.link\.close'\)\}/);
});

test('4 「연결 안 된 계정」 연결 단추는 바쁜 동안 잠긴다', () => {
  assert.match(AL, /const \[link, linkBox, linkBusy\] = useLinker\(\{ onLinked: onChanged, onError \}\);/);
  assert.match(AL, /<Button size="xs" loading=\{linkBusy\} disabled=\{!pick\[u\.userId\]\}/);
});
