import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rd = (p) => readFileSync(new URL(`../web/src/${p}`, import.meta.url), 'utf8');

test('Roster.jsx: 전체 고르기는 보이는 줄(shown)만 담는다', () => {
  const src = rd('admin/Roster.jsx');
  assert.match(src, /new Set\(shown\.map\(\(m\) => m\.id\)\)/);
  assert.doesNotMatch(src, /new Set\(rows\.map\(\(m\) => m\.id\)\)/);
});

test('Roster.jsx: 일괄 상태 바꾸기는 숨은 줄을 빼고 되묻는다', () => {
  const src = rd('admin/Roster.jsx');
  assert.match(src, /shown\.filter\(\(m\) => sel\.has\(m\.id\)\)/);
  assert.match(src, /roster\.bulk\.apply_ask/);
});

test('Roster.jsx: 열 맞추기·연결 해제 창은 창 안에 오류를 띄우고 단추가 돈다', () => {
  const src = rd('admin/Roster.jsx');
  assert.match(src, /\{impErr && <Alert/);
  assert.match(src, /\{unlinkErr && <Alert/);
  assert.match(src, /loading=\{busy\} disabled=\{imp\.map\.name < 0\}/);
});

test('FileButton 셋은 resetRef 로 고른 뒤 비운다', () => {
  for (const f of ['admin/Roster.jsx', 'admin/RosterExcel.jsx', 'grid/GridExcel.jsx']) {
    const src = rd(f);
    assert.match(src, /<FileButton resetRef=\{\w+\}/, f);
    assert.match(src, /\w+\.current\?\.\(\)/, f);
  }
});
