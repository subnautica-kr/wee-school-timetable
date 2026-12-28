// T-1855: 반별 보기에서도 끄는 동안 전 칸 미리 색칠 — 선생님별과 같은 판정(movePreview)·같은 색(toneStyle)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spotOf, dropTarget, toneStyle, TONE_STYLE } from '../web/src/grid/dragState.js';
import { movePreview } from '../shared/ttDrag.js';

const grid = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');
const periods = { grades: { 3: { periods: 5 } } };
// 지어낸 학교: 3-1 은 월1 국어(가선생)·월2 과학(가선생), 3-2 는 화1 국어(나선생)
const cells = [
  { classroom_id: 11, weekday: 1, period: 1, subject_id: 1, membership_id: 7, special_room_id: null },
  { classroom_id: 11, weekday: 1, period: 2, subject_id: 2, membership_id: 7, special_room_id: null },
  { classroom_id: 12, weekday: 2, period: 1, subject_id: 1, membership_id: 8, special_room_id: null },
];
const ctx = { periods, gradeOf: () => 3 };
const tone = (spot, w, p, c = ctx) => movePreview(cells, spot, dropTarget(spot, { weekday: w, period: p }), c)?.tone;

test('반별 전 칸 색: 빈 칸 ok · 같은 선생님 수업이 있는 칸 clash 는 선생님별과 같은 규칙', () => {
  const from = spotOf(11, 1, 1);
  assert.equal(tone(from, 3, 3), 'ok');
  // 선생님별 ctx(owner)를 줘도 반 안의 두 칸 서로 바꾸기 tone 은 같다
  assert.equal(tone(from, 3, 3, { ...ctx, owner: { view: 'teacher', id: 7 } }), 'ok');
  assert.deepEqual(toneStyle({ tone: 'ok' }), TONE_STYLE.ok);
  assert.deepEqual(toneStyle({ tone: 'clash' }), TONE_STYLE.clash);
  assert.equal(toneStyle(null), null);
});

test('반별 clash: 놓을 자리에서 같은 시각에 같은 선생님이 겹치면 clash', () => {
  const cl = [...cells, { classroom_id: 12, weekday: 3, period: 3, subject_id: 1, membership_id: 7, special_room_id: null }];
  const from = spotOf(11, 1, 1);
  const pv = movePreview(cl, from, dropTarget(from, { weekday: 3, period: 3 }), ctx);
  assert.equal(pv.tone, 'clash');
  assert.deepEqual(toneStyle(pv), TONE_STYLE.clash);
});

test('끌기가 끝나면(drag 없음) 색이 걷힌다 · 화면이 전 칸에 쓴다', () => {
  assert.match(grid, /const cpv = drag \? movePreview\(/);
  assert.match(grid, /\.\.\.\(toneStyle\(cpv\) \|\| \{\}\)/);
  assert.match(grid, /data-tone=\{cpv \? cpv\.tone : undefined\}/);
});
