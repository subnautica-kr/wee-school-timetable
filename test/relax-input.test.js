import test from 'node:test';
import assert from 'node:assert/strict';
import { relaxInput, allOn, allOff, anyOff } from '../web/src/generate/relaxInput.js';
import { defaultDraftName } from '../web/src/generate/draftName.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { generate } from '../web/src/gen/core.js';

const base = () => ({
  days: 5, maxPeriods: 6, defaultPeriods: 5,
  classrooms: [{ id: 1, grade: 3, class_no: 1 }, { id: 2, grade: 3, class_no: 2 }],
  periods: { grades: { 3: { periods: 5, lunchAfter: 4 } } },
  lines: [
    { classroom_id: 1, membership_id: 7, subject_id: 5, weekly_hours: 3, special_room_id: 9, room_hours: 2 },
    { classroom_id: 2, membership_id: 7, subject_id: 5, weekly_hours: 3, room_group_id: 4 },
  ],
  pins: [
    { target_kind: '반', target_id: 1, weekday: 1, period: 1, kind: '금지', subject_id: null },
    { target_kind: '교사', target_id: 7, weekday: 2, period: 2, kind: '금지', subject_id: null },
    { target_kind: '특별실', target_id: 9, weekday: 3, period: 3, kind: '금지', subject_id: null },
    { target_kind: '교사', target_id: 7, weekday: 4, period: 4, kind: '금지', subject_id: null, external: true },
  ],
  weights: { a: 1 }, avoid: { 7: [{ weekday: 1, period: 1 }] }, options: { oneSubjectDay: true },
  levels: { avoidance: '경고', classGap: '경고', pin: '경고' }, tiers: { 7: 1 }, rooms: [{ id: 9, name: '과학실', capacity: 1 }],
});

test('① 다 켜면 입력과 같은 내용', () => {
  const i = base();
  assert.deepEqual(relaxInput(i, allOn()), i);
  assert.deepEqual(relaxInput(i, {}), i);
});

test('② 다 끄면 넷이 비고 필수 필드는 그대로', () => {
  const i = base();
  const o = relaxInput(i, allOff());
  assert.deepEqual(o.pins.map((p) => p.external), [true]); // 겸임 다른 기관 확정본(물리)만 남는다
  assert.deepEqual([o.weights, o.avoid, o.options], [{}, {}, {}]);
  assert.equal(o.levels.avoidance, '끔'); assert.equal(o.levels.classGap, '끔'); assert.equal(o.levels.pin, '경고');
  assert.ok(o.lines.every((l) => l.special_room_id == null && l.room_group_id == null && l.room_hours == null));
  assert.ok(o.hardOff.includes('teacherMealGap'));
  for (const k of ['classrooms', 'periods', 'tiers', 'days']) assert.deepEqual(o[k], i[k]);
  assert.deepEqual(o.lines.map((l) => [l.classroom_id, l.membership_id, l.subject_id, l.weekly_hours]), i.lines.map((l) => [l.classroom_id, l.membership_id, l.subject_id, l.weekly_hours]));
});

test('고른 것만 뺀다(고정·금지만 끔 → 특별실 금지 칸은 남는다)', () => {
  const o = relaxInput(base(), { ...allOn(), pins: false });
  assert.deepEqual(o.pins.map((p) => p.target_kind), ['특별실', '교사']);
  assert.equal(o.lines[0].special_room_id, 9);
});

test('③ 원본 객체가 안 바뀐다', () => {
  const i = base();
  const snap = JSON.stringify(i);
  relaxInput(i, allOff());
  assert.equal(JSON.stringify(i), snap);
});

test('다 끄고 만들어도 같은 선생님 같은 시각 두 반·한 반 같은 시각 두 수업은 안 생긴다', () => {
  const r = generate(relaxInput(base(), allOff()), { k: 2, perMs: 300, seed: 3, softScore: makeSoftScore(relaxInput(base(), allOff())) });
  const cells = r.candidates[0].cells;
  const seen = new Set();
  for (const c of cells) {
    for (const key of [`t${c.membership_id}|${c.weekday}|${c.period}`, `c${c.classroom_id}|${c.weekday}|${c.period}`]) { assert.ok(!seen.has(key), key); seen.add(key); }
  }
  assert.equal(cells.length, 6);
  assert.equal(r.candidates[0].unplaced.length, 0);
});

test('anyOff · 시안 이름 꼬리', () => {
  assert.equal(anyOff(allOn()), false);
  assert.equal(anyOff({ ...allOn(), meal: false }), true);
  assert.equal(defaultDraftName([], '12-01', true), '시안 1 (12-01) · 규칙 끔');
  assert.equal(defaultDraftName(['시안 1 (12-01) · 규칙 끔'], '12-01'), '시안 2 (12-01)');
  assert.equal(defaultDraftName(['시안 1 (12-01)'], '12-01', true), '시안 2 (12-01) · 규칙 끔');
});
