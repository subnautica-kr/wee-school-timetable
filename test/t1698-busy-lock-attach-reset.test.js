// T-1698 — 지우는 중에는 지우기 창이 안 닫히고, 게시판 붙임 파일 입력은 고른 뒤 비워진다(소스 꼴 검사 — 화면 시험대가 없다)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = (p) => fs.readFileSync(new URL(`../web/src/${p}`, import.meta.url), 'utf8');

test('지우기 창: 바쁠 때 Esc·바깥 클릭·닫기·취소가 잠긴다', () => {
  const s = src('DeleteDialog.jsx');
  assert.match(s, /onClose=\{\(\) => \{ if \(!busy\) onClose\(\); \}\}/);
  assert.match(s, /closeOnClickOutside=\{!busy\}/);
  assert.match(s, /closeOnEscape=\{!busy\}/);
  assert.match(s, /withCloseButton=\{!busy\}/);
  assert.match(s, /<Button variant="default" disabled=\{busy\} onClick=\{onClose\}>/);
});
test('게시판 붙임: FileButton 에 resetRef 가 있고 pick 이 비운다', () => {
  const s = src('board/BoardModal.jsx');
  assert.match(s, /<FileButton resetRef=\{attachReset\}/);
  assert.match(s, /attachReset\.current\?\.\(\)/);
});
