// T-1694 특별실 화면 — 규칙 읽기 실패가 보인다 · 호출 잠금 · 실패하면 칸을 서버 값으로 · 빈 목록 안내
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const src = readFileSync(new URL('../web/src/school/SpecialRooms.jsx', import.meta.url), 'utf8');

test('규칙 읽기 실패면 오류 상자가 서고 절이 통째로 사라지지 않는다', () => {
  assert.match(src, /if \(!rules\) return error \? <Alert color="red" data-testid="room-rules-error">\{error\}<\/Alert> : null;/);
});

test('run 은 줄을 세워 하나씩 — 바쁜 동안 온 저장도 버리지 않고 더하기 단추는 잠긴다(T-1805)', () => {
  assert.equal((src.match(/q\.current\.push\(/g) || []).length, 2);
  assert.doesNotMatch(src, /busyRef/);
  assert.equal((src.match(/loading=\{busy\}/g) || []).length, 3);
});

test('실패하면 서버 값으로 다시 받고 칸 key 를 바꾼다', () => {
  assert.equal((src.match(/catch \(e\) \{ setFailN\(\(n\) => n \+ 1\); await load\(\); setError\(e\.message\); \}/g) || []).length, 2);
  for (const k of ['g', 'c', 'h']) assert.match(src, new RegExp(`:${k}:.*:\\$\\{failN\\}`));
  assert.match(src, /:cap:.*:\$\{failN\}/); assert.match(src, /:n:\$\{g\.name\}:\$\{failN\}/); assert.match(src, /:r:.*:\$\{failN\}/);
});

test('학년 범위 더하기가 반쯤 들어가면 남은 학년만 칸에 남긴다', () => {
  assert.match(src, /b\.bodies\.slice\(done\)\.map\(\(x\) => x\.grade\)\.join\(','\)/);
});

test('특별실 더하기는 이름이 빈칸이면 잠기고, 특별실이 0개면 안내가 선다', () => {
  assert.match(src, /disabled=\{!room\.name\.trim\(\)\}/);
  assert.match(src, /rooms && !rooms\.length && <Text size="sm" c="dimmed">\{t\('school\.room\.room_none'\)\}/);
  assert.ok(t('school.room.room_none').length > 0);
});
