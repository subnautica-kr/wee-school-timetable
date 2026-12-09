// T-1471 못 나눈 날 화면 — 표시 함수(키 없으면 빈 값 · 있으면 두 수) · 켜기 스위치가 roomDaySplit 저장 본문을 만든다 · 문구 키 존재 · 후보 저장이 키를 보존.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roomDayKindText } from '../web/src/generate/genNotes.js';
import { OPTION_SPEC, extraFrom, extraToWeights } from '../web/src/rules/extra.js';
import { t } from '../shared/text/index.js';

test('표시 함수: 키 없으면 빈 값 · 있으면 섞인 날과 방을 나눠 쓴 날 두 수(흩어진 날은 안 냄)', () => {
  for (const c of [undefined, null, {}, { soft: 3 }]) assert.equal(roomDayKindText(c), '');
  const s = roomDayKindText({ roomDayKinds: { mixedDays: 3, scatteredRoomDays: 9, sharedRoomDays: 2 } });
  assert.equal(s, '섞인 날 3 · 방을 나눠 쓴 날 2');
  assert.ok(!s.includes('9'));
  assert.equal(roomDayKindText({ roomDayKinds: { mixedDays: 0, scatteredRoomDays: 0, sharedRoomDays: 0 } }), '섞인 날 0 · 방을 나눠 쓴 날 0');
});

test('켜기 스위치: OPTION_SPEC 에 roomDaySplit · 켜면 저장 본문 options.roomDaySplit true · 끄면 빠짐', () => {
  assert.ok(OPTION_SPEC.roomDaySplit?.label && OPTION_SPEC.roomDaySplit?.hint);
  const on = extraFrom({}); on.options.roomDaySplit = true;
  assert.deepEqual(extraToWeights(on), { options: { roomDaySplit: true } });
  const off = extraFrom({ options: { roomDaySplit: true } }); off.options.roomDaySplit = false;
  assert.deepEqual(extraToWeights(off), {});
});

test('문구 키 존재 · 화면 파일이 표시 함수를 쓰고 후보 저장이 roomDayKinds 를 지키지 않으면 안 됨', () => {
  for (const k of ['generate.gen_cand.room_day', 'rules.option.room_day_split_label', 'rules.option.room_day_split_hint']) assert.notEqual(t(k, { 섞인: 1, 나눔: 1 }), k, k);
  const src = readFileSync(new URL('../web/src/generate/AutoGen.jsx', import.meta.url), 'utf8');
  assert.match(src, /roomDayKindText\(cand\)/);
  assert.match(src, /roomDayKinds: c\.roomDayKinds/);
});
