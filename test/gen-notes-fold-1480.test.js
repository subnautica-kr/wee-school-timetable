import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { foldNotes } from '../web/src/generate/genFold.js';

const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('알림이 여럿이면 접힌 「확인 n건」 하나로 모인다', () => {
  const r = foldNotes([{ key: 'a' }, false, { key: 'b' }, { key: 'c' }]);
  assert.equal(r.shown.length, 0);
  assert.equal(r.folded.length, 3);
});

test('알림이 하나면 그대로 보이고 없으면 아무것도 없다', () => {
  assert.deepEqual(foldNotes([{ key: 'a' }]).shown, [{ key: 'a' }]);
  assert.equal(foldNotes([{ key: 'a' }]).folded.length, 0);
  assert.deepEqual(foldNotes([false, null]), { shown: [], folded: [] });
});

test('생성이 끝나면 학교 자료 상태를 다시 받는다', () => {
  const a = src('web/src/generate/AutoGen.jsx');
  assert.match(a, /m\.type === 'done'[\s\S]*schoolStatusStore\.refresh\(P\)/);
  assert.match(a, /<Notes /);
});

test('바퀴 4 기능이 남는다: 섞인 날 배지 · 저장 알림 · 빼고 저장', () => {
  const a = src('web/src/generate/AutoGen.jsx');
  for (const k of ['room-day-badge', 'savedWithKinds', 'dropped?.count']) assert.ok(a.includes(k), k);
});
