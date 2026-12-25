// T-1668 칸 창 — 저장 중 두 번 눌러도 한 번 · 실패하면 창을 안 닫고 오류는 창 안에
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');

test('commit 은 저장 중이면 되돌아간다(같은 이름이 명단에 두 줄 생기지 않게) · 단추는 잠금', () => {
  assert.match(src, /const commit = async \(clear\) => \{\s*if \(saving\.current\) return;/);
  assert.match(src, /finally \{ saving\.current = false; setSaving\(false\); \}/);
  assert.match(src, /<Button onClick=\{\(\) => commit\(false\)\}|<Button loading=\{isSaving\} disabled=\{isSaving\} onClick=\{\(\) => commit\(false\)\}/);
  assert.match(src, /disabled=\{isSaving\} onClick=\{\(\) => commit\(true\)\}/);
});

test('write 는 성공 여부를 돌려주고 칸 창은 성공일 때만 닫는다', () => {
  assert.match(src, /await load\(\);\s*return true;\s*\} catch \(e\) \{ setError\(e\.message\); return false; \}/);
  assert.match(src, /if \(ok\) setSel\(null\)/);
  assert.doesNotMatch(src, /\)\);\s*setSel\(null\);\s*\};/);
});

test('오류 글이 칸 창 안에도 뜬다', () => {
  const modal = src.slice(src.indexOf('<Modal opened={!!sel}'));
  assert.match(modal, /\{error && <Alert color="red" data-testid="modal-error">/);
});
