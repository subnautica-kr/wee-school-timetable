// T-1459 고정·금지 격자의 피하기 — 단추 넷은 선생님만 · 금지+피하기 칸 판정 · 머리 누르기
import test from 'node:test';
import assert from 'node:assert/strict';
import { PIN_KIND, actionsFor, cellLook, cellKey, gridShape, pinMap, planHead, buildBody } from '../web/src/school/pinGrid.js';

const cfg = { grades: { 1: { periods: 3 } } };

test('actionsFor: 선생님만 고정·금지·피하기·지우기 넷 · 반·특별실은 피하기 없음', () => {
  assert.deepEqual(actionsFor(PIN_KIND.TEACHER), ['고정', '금지', '피하기', '풀기']);
  assert.deepEqual(actionsFor(PIN_KIND.CLASS), ['고정', '금지', '풀기']);
  assert.deepEqual(actionsFor('특별실'), ['고정', '금지', '풀기']);
});

test('cellLook: 피하기만이면 피하기 · 금지+피하기면 금지에 귀퉁이 · 고정이 가장 앞', () => {
  assert.deepEqual(cellLook([{ kind: '피하기' }]), { main: { kind: '피하기' }, corner: false });
  const both = cellLook([{ kind: '피하기' }, { kind: '금지' }]);
  assert.equal(both.main.kind, '금지'); assert.equal(both.corner, true);
  assert.equal(cellLook([{ kind: '금지' }, { kind: '고정' }]).main.kind, '고정');
  assert.deepEqual(cellLook([]), { main: null, corner: false });
});

test('머리 누르기: 피하기를 고른 채 누르면 그 줄에 빠진 칸만 · 다 피하기면 풀기 · 금지 칸도 피하기는 따로 센다', () => {
  const shape = gridShape(cfg, PIN_KIND.TEACHER, null, 5);
  const mine = pinMap([{ target_id: 1, weekday: 2, period: 1, kind: '금지' }, { target_id: 1, weekday: 2, period: 2, kind: '피하기' }], 1);
  const plan = planHead(shape, { weekday: 2 }, mine, PIN_KIND.AVOID);
  assert.equal(plan.action, '피하기');
  assert.ok(plan.cells.includes('2-1') && plan.cells.includes('2-3') && !plan.cells.includes('2-2'));
  const all = pinMap(Array.from({ length: shape.per[1] }, (_, i) => ({ target_id: 1, weekday: 2, period: i + 1, kind: '피하기' })), 1);
  assert.equal(planHead(shape, { weekday: 2 }, all, PIN_KIND.AVOID).action, '풀기');
  assert.equal(buildBody({ kind: PIN_KIND.TEACHER, targetId: 1, action: PIN_KIND.AVOID, picked: new Set([cellKey(2, 1)]), subjectId: 5 }).subject_id, undefined);
});
