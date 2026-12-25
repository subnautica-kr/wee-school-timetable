// T-1764 근태 화면: 저장 잠금 · 빈 달 조회 안 함 · 다른 달 저장 뒤 달 옮김 · 관리자 사람 고르개와 고치기(PATCH)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const s = fs.readFileSync(new URL('../web/src/attendance/Attendance.jsx', import.meta.url), 'utf8');

test('저장 단추는 loading · 겹쳐 부르면 돌려보낸다', () => {
  assert.match(s, /if \(busyRef\.current\) return;/);
  assert.match(s, /finally \{\s*busyRef\.current = false;/);
  assert.match(s, /<Button loading=\{busy\} onClick=\{\(\) => send\('POST'/);
});
test('달이 비면 조회하지 않는다', () => {
  assert.match(s, /if \(!\/\^\\d\{4\}-\\d\{2\}\$\/\.test\(ym\)\) return;/);
});
test('다른 달 날짜로 저장하면 그 달로 옮긴다', () => {
  assert.match(s, /m !== ym\) setYm\(m\)/);
});
test('관리자: 사람 고르개(membership_id) · 고치기 PATCH', () => {
  assert.match(s, /admin && <Select label=\{t\('attendance\.form\.who'\)\}/);
  assert.match(s, /membership_id: Number\(who\)/);
  assert.match(s, /send\('PATCH', `\$\{P\}\/attendance\/\$\{e0\.id\}`/);
  assert.match(s, /\{admin && <Button size="xs" variant="subtle" onClick=\{\(\) => setEdit/);
  for (const k of ['attendance.form.who', 'attendance.table.edit', 'attendance.edit.title', 'attendance.edit.save']) assert.notEqual(t(k), k);
});
