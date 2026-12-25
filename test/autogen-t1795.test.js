// T-1795 자동 생성 화면 고침 — 지문(7) · 새 알림 셋 · 건너뛴 줄 · 확정 알림(10) · 입력 칸(6) · 오류 보고(8) · 저장 실패(9)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stampOf, stampState } from '../web/src/generate/genStamp.js';
import { genNoteTexts, skippedLineTexts } from '../web/src/generate/genNotes.js';
import { unpackPartial, packPartial } from '../web/src/gen/store.js';

const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const IN = { classrooms: [{ id: 1, grade: 3, class_no: 2 }], subjects: [{ id: 5, name: '국어' }], lines: [{ id: 1, classroom_id: 1, subject_id: 5, weekly_hours: 3 }], teachers: [], pins: [] };

test('지문: 같은 재료는 같고 시수·고정 칸·규칙이 바뀌면 다르다', () => {
  assert.equal(stampOf(IN), stampOf(JSON.parse(JSON.stringify(IN))));
  const hours = { ...IN, lines: [{ ...IN.lines[0], weekly_hours: 4 }] };
  assert.notEqual(stampOf(IN), stampOf(hours));
  assert.notEqual(stampOf(IN), stampOf({ ...IN, pins: [{ target_kind: 'class', target_id: 1, weekday: 1, period: 1, kind: 'fix' }] }));
  assert.notEqual(stampOf(IN), stampOf({ ...IN, levels: { a: '끔' } }));
});
test('지문 비교: 없으면 unknown · 다르면 changed', () => {
  assert.equal(stampState(undefined, 'x'), 'unknown');
  assert.equal(stampState('a', 'a'), 'same');
  assert.equal(stampState('a', 'b'), 'changed');
});
test('이어서 하기 조각에 지문이 실린다', () => {
  const s = packPartial('k', { done: 1, k: 2, candidates: [{}], stamp: 'z' });
  assert.equal(unpackPartial('k', s).stamp, 'z');
  assert.equal(unpackPartial('k', packPartial('k', { done: 1, k: 2, candidates: [{}] })).stamp, undefined);
});
test('새 알림 셋이 문구로 뜬다', () => {
  const t = genNoteTexts({ warnings: [{ rule: 'room_group_empty' }, { rule: 'room_group_empty' }, { rule: 'pin_fixed_skipped' }, { rule: 'soft_failed' }] });
  assert.equal(t.length, 3);
  assert.match(t[0], /2개 수업/);
  assert.match(t[1], /고정 칸 1개/);
  assert.match(t[2], /권장 점수/);
});
test('건너뛴 줄 글줄', () => {
  const r = skippedLineTexts([{ classroom_id: 1, subject_id: 5, reason: 'no_hours' }, { classroom_id: 9, subject_id: null, reason: 'x' }], IN);
  assert.match(r[0], /3-2 · 국어/);
  assert.match(r[1], /알 수 없는 줄/);
});
test('화면 연결: 오류 보고 · 저장 실패 안내 · 확정 알림 방어 · 칸 벗어날 때 맞춤', () => {
  const a = src('web/src/generate/AutoGen.jsx');
  assert.match(a, /m\.type === 'error'[^\n]*reportError/);
  assert.match(a, /w\.onerror = \(ev\) => \{ reportError/);
  assert.match(a, /n\.detail \|\| n\.label/);
  assert.match(a, /store_full/);
  assert.match(a, /onBlur=\{\(\) => commitOpt\('k'\)\}/);
  assert.match(a, /disabled=\{resState === 'changed'\}/);
});
