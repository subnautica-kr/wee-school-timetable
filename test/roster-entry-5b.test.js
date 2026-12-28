import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const rd = (f) => readFileSync(new URL(`../web/src/admin/${f}`, import.meta.url), 'utf8');
const R = rd('Roster.jsx');
const X = rd('RosterExcel.jsx');

test('명단 위쪽 단추는 셋이다', () => {
  for (const k of ['roster.add.open', 'roster.excel_ui.button_new', 'roster.bulk_link.open_short']) assert.notEqual(t(k), k);
  assert.match(R, /setAddOpen\(true\)[^\n]*>\{t\('roster\.add\.open'\)\}/);
  assert.match(R, /setBulkLink\(true\)[^\n]*>\{t\('roster\.bulk_link\.open_short'\)\}/);
  assert.match(X, /t\('roster\.excel_ui\.button_new'\)/);
  assert.match(R, /<RosterExcel /);
});

test('한 명 넣기 폼은 창 안에 있다', () => {
  const i = R.indexOf('<Modal opened={addOpen}');
  assert.ok(i > 0);
  const m = R.slice(i, R.indexOf('</Modal>', i));
  assert.match(m, /<form onSubmit=\{add\}>/);
  assert.match(m, /t\('roster\.add\.submit'\)/);
  assert.doesNotMatch(R.slice(0, i), /<form onSubmit=\{add\}>/);
});

test('다른 꼴 단추·함수·결과 창은 없다', () => {
  for (const re of [/other_upload|other_template|other_hint/, /getTemplate|const pick\b|async function pick\b|doImport/, /import_ui/, /\/import/, /FileButton/]) assert.doesNotMatch(R, re);
});
