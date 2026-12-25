// T-1719: 반 수·정원 칸이 범위 밖 값을 입력 단계에서 알아본다(서버 400 은 그대로 뒤에 있다) · 칸 연결은 소스 검사.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { intOutOfRange } from '../web/src/school/numberText.js';
import { CLASS_NO_CEIL, CAPACITY_CEIL } from '../shared/periods.js';

test('반 수: 1~천장 정수만 통과 (201·0·2.5·빈 값은 밖)', () => {
  for (const v of [1, 3, CLASS_NO_CEIL, '12']) assert.equal(intOutOfRange(v, 1, CLASS_NO_CEIL), false, String(v));
  for (const v of [CLASS_NO_CEIL + 1, 201, 0, -1, 2.5, '', null, 'abc']) assert.equal(intOutOfRange(v, 1, CLASS_NO_CEIL), true, String(v));
});
test('정원: 0~천장 정수, 빈 값은 정원 없음이라 통과 (5001 은 밖)', () => {
  for (const v of [0, 200, CAPACITY_CEIL, '', null]) assert.equal(intOutOfRange(v, 0, CAPACITY_CEIL, true), false, String(v));
  for (const v of [CAPACITY_CEIL + 1, 5001, -1, 1.5]) assert.equal(intOutOfRange(v, 0, CAPACITY_CEIL, true), true, String(v));
});
test('칸 연결: 반 수·정원 칸에 min·max·정수 · 안내 문구 · 낡은 오류 지우기', () => {
  const page = readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');
  const rooms = readFileSync(new URL('../web/src/school/SpecialRooms.jsx', import.meta.url), 'utf8');
  assert.match(page, /max=\{CLASS_NO_CEIL\} step=\{1\} allowDecimal=\{false\}/);
  assert.match(page, /school\.basics\.count_range/);
  assert.match(page, /onChange=\{\(v\) => \{ setCount\(v\); setError\(''\); \}\}/); // 반 수 칸 값이 바뀌면 낡은 오류를 지운다
  assert.match(page, /setSaved\(t\('school\.basics\.saved'\)\); setError\(''\)/); // 다른 저장이 성공하면 지운다
  assert.match(page, /onSaved=\{\(\) => setError\(''\)\}/); // 정원 저장 성공도
  assert.match(rooms, /max=\{CAPACITY_CEIL\} step=\{1\} allowDecimal=\{false\}/);
  assert.match(rooms, /school\.room\.capacity_range/);
  assert.match(rooms, /onSaved\?\.\(\)/);
});
