// T-1775 계정 연결 화면 — 겸임 기한 실패는 창 안 · 연결 성공 뒤 명단 읽기 실패를 「연결 실패」로 말하지 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const AL = readFileSync(new URL('../web/src/admin/AccountLink.jsx', import.meta.url), 'utf8');
const conc = AL.slice(AL.indexOf('export function ConcurrentUntilModal'));
const linker = AL.slice(AL.indexOf('export function useLinker'), AL.indexOf('export function LinkModal'));

test('1 겸임 기한 저장 실패는 창 안 빨간 상자로 뜨고 창은 열려 있다', () => {
  assert.match(conc, /catch \(e\) \{ setErr\(e\.message\); setBusy\(false\); return; \}/);
  assert.match(conc, /data-testid="concurrent-modal-err"/);
  assert.doesNotMatch(conc, /onError\(e\.message\)/);
});

test('2 겸임 기한 저장 뒤 명단 읽기 실패는 따로 알린다', () => {
  assert.match(conc, /try \{ await onChanged\(\); \} catch \{ onError\(t\('roster\.link\.done_reload_failed'\)\); \}/);
});

test('3 연결 api 호출과 뒤처리(onLinked)가 try 둘로 갈린다', () => {
  assert.match(linker, /r = await api\('POST', path, body\);/);
  assert.match(linker, /try \{ await onLinked\(r, name\); \}/);
  assert.match(linker, /catch \{ onError\(t\('roster\.link\.done_reload_failed'\)\); \}/);
  assert.doesNotMatch(linker, /await api[^\n]*\n\s*setAsk\(null\);\n\s*await onLinked/);
});

test('4 새 문구가 있다', () => {
  assert.match(t('roster.link.done_reload_failed'), /연결은 됐어요/);
});
