// T-1686 화면 마무리 — 되돌리기 줄은 성공했을 때만 빼고 · 시수표 0줄이면 만들기를 끄고 · 일꾼 오류는 한글 · 시안 옮기면 끝나는 날 비움 · 끌기 때만 touch-action none
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const grid = src('web/src/grid/Grid.jsx');
const gen = src('web/src/generate/AutoGen.jsx');

test('1 칸 되돌리기: 되돌리기 줄은 저장 성공 뒤에만 뺀다', () => {
  const body = grid.slice(grid.indexOf('const undoOnce'), grid.indexOf('const open = '));
  assert.equal((body.match(/u\.slice\(0, -1\)/g) || []).length, 1); // 줄을 빼는 곳은 pop 하나뿐
  assert.match(body, /const pop = \(\) => setUndo/);
  assert.match(body, /if \(ok\) pop\(\)/);
  assert.ok(body.indexOf('await save(') < body.lastIndexOf('if (ok) pop()'));
  assert.ok(body.indexOf('await swapCells(') < body.indexOf('if (ok) pop()'));
});

test('3 시수표 줄이 0개면 만들기 단추 둘이 꺼지고 이유 문구가 있다', () => {
  assert.equal((gen.match(/disabled=\{!input\.classrooms\.length \|\| !input\.lines\?\.length\}/g) || []).length, 2);
  assert.match(gen, /generate\.gen_warn\.no_lines/);
  assert.match(t('generate.gen_warn.no_lines'), /시수/);
});

test('7 일꾼 오류 원문은 화면에 안 보이고 한글 문구를 보인다', () => {
  assert.doesNotMatch(gen, /text: m\.message/);
  assert.match(gen, /generate\.gen_run\.worker_error/);
  assert.match(gen, /console\.error\([^)]*m\.message/);
  assert.match(t('generate.gen_run.worker_error'), /[가-힣]/);
});

test('8 다른 시안으로 옮기면 끝나는 날 칸을 비운다', () => {
  assert.match(gen, /useEffect\(\(\) => \{ setEndDate\(''\); \}, \[tid\]\)/);
});

test('9 touchAction 은 끌기 중일 때만 none', () => {
  assert.match(grid, /touchAction: drag \? 'none' : 'pan-y'/);
  assert.doesNotMatch(grid, /touchAction: 'none'/);
});
