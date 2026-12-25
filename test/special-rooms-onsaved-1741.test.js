// T-1741 — 특별실 규칙 저장 경로가 onSaved 콜백을 실제로 부르는지 잰다(안 넘기면 터지지 않고 조용히 지나간다)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saveThen } from '../web/src/school/saveThen.js';

test('저장이 끝나면 넘겨 준 onSaved 를 한 번 부르고 알림 글을 돌려준다', async () => {
  let n = 0;
  const notes = await saveThen(async () => ({ warnings: [{ key: 'a', msg: '알림' }] }), () => { n++; });
  assert.equal(n, 1);
  assert.deepEqual(notes, ['알림']);
});

test('저장이 실패하면 onSaved 는 부르지 않는다', async () => {
  let n = 0;
  await assert.rejects(saveThen(async () => { throw new Error('x'); }, () => { n++; }));
  assert.equal(n, 0);
});

test('onSaved 없이도 터지지 않는다', async () => {
  assert.deepEqual(await saveThen(async () => ({})), []);
});

test('RoomRules 가 컴포넌트에서 onSaved 를 받아 넘긴다', () => {
  const src = readFileSync('web/src/school/SpecialRooms.jsx', 'utf8');
  assert.match(src, /function RoomRules\(\{[^}]*onSaved[^}]*\}\)/);
  assert.match(src, /<RoomRules [^>]*onSaved=\{onSaved\}/);
});
