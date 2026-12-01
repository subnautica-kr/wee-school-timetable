// T-1379w 고정·금지 격자의 순수 함수 — 칸 모으기 · 본문 만들기 · 머리 칸 · 학교 설정에서 읽는 교시 수
import test from 'node:test';
import assert from 'node:assert/strict';
import { PIN_KIND, cellKey, cellsOf, toggleCell, gridShape, cellExists, lineCells, planHead, buildBody, pinMap, countsOf } from '../web/src/school/pinGrid.js';

const cfg = { grades: { 1: { periods: 4 }, 2: { periods: 5, byDay: { 3: 3 } }, 6: { periods: 6 } } };

test('toggleCell: 누르면 모이고 다시 누르면 빠진다 · 원본은 안 바뀐다', () => {
  const a = toggleCell(new Set(), 3, 2);
  assert.deepEqual([...a], ['3-2']);
  const b = toggleCell(a, 1, 1);
  assert.equal(b.size, 2);
  assert.equal(a.size, 1);
  assert.equal(toggleCell(b, 3, 2).has(cellKey(3, 2)), false);
});

test('gridShape: 반은 그 학년 교시 수(요일별 포함) · 그 밖은 전 학년 중 가장 많은 쪽 · 요일 수는 넘겨 받은 값', () => {
  const g2 = gridShape(cfg, PIN_KIND.CLASS, 2, 5);
  assert.deepEqual(g2.per, [5, 5, 3, 5, 5]);
  assert.equal(g2.rows, 5);
  assert.equal(cellExists(g2, 3, 4), false);
  assert.equal(cellExists(g2, 3, 3), true);
  const t = gridShape(cfg, PIN_KIND.TEACHER, null, 6);
  assert.deepEqual(t.per, [6, 6, 6, 6, 6, 6]);
  assert.equal(gridShape(cfg, PIN_KIND.CLASS, 1, 4).days, 4);
});

test('lineCells: 요일 머리·교시 머리가 가리키는 칸(다음 판이 쓴다)', () => {
  const g = gridShape(cfg, PIN_KIND.CLASS, 2, 5);
  assert.deepEqual(lineCells(g, { weekday: 3 }), ['3-1', '3-2', '3-3']);
  assert.equal(lineCells(g, { period: 4 }).length, 4);
  assert.equal(lineCells(g, {}).length, 23);
});

test('buildBody: 칸은 요일·교시 순 · 고정일 때만 교과 · 대상 번호는 숫자', () => {
  const picked = new Set(['3-2', '1-5', '1-1']);
  const fix = buildBody({ kind: PIN_KIND.CLASS, targetId: '7', action: PIN_KIND.FIX, picked, subjectId: '9' });
  assert.deepEqual(fix, { target_kind: '반', target_id: 7, action: '고정', cells: [{ weekday: 1, period: 1 }, { weekday: 1, period: 5 }, { weekday: 3, period: 2 }], subject_id: 9 });
  assert.equal('subject_id' in buildBody({ kind: PIN_KIND.CLASS, targetId: 7, action: PIN_KIND.BAN, picked, subjectId: '9' }), false);
  assert.equal(buildBody({ kind: PIN_KIND.CLASS, targetId: 7, action: PIN_KIND.RELEASE, picked }).action, '풀기');
  assert.deepEqual(cellsOf(new Set()), []);
});

test('pinMap · countsOf', () => {
  const m = pinMap([{ target_id: '7', weekday: 1, period: 2, kind: '금지' }, { target_id: 8, weekday: 1, period: 2, kind: '고정' }], 7);
  assert.equal(m.get('1-2').length, 1);
  assert.deepEqual(countsOf({ added: 2, released: 1, same: 3, rejected: [{}, {}] }), { 넣음: 2, 풀음: 1, 그대로: 3, 거부: 2 });
  assert.deepEqual(countsOf(null), { 넣음: 0, 풀음: 0, 그대로: 0, 거부: 0 });
});

test('planHead: 비면 줄 전부 넣고 · 다 차면 풀고 · 일부면 나머지만 · 풀기 동작은 걸린 것만', () => {
  const g = gridShape(cfg, PIN_KIND.CLASS, 2, 5); // 수요일은 3교시까지
  const pin = (w, p, kind) => ({ target_id: 7, weekday: w, period: p, kind });
  const none = pinMap([], 7);
  assert.deepEqual(planHead(g, { weekday: 3 }, none, PIN_KIND.BAN), { action: '금지', cells: ['3-1', '3-2', '3-3'] });
  const full = pinMap([pin(3, 1, '금지'), pin(3, 2, '금지'), pin(3, 3, '금지')], 7);
  assert.deepEqual(planHead(g, { weekday: 3 }, full, PIN_KIND.BAN), { action: '풀기', cells: ['3-1', '3-2', '3-3'] });
  const part = pinMap([pin(3, 1, '금지'), pin(3, 2, '고정')], 7);
  assert.deepEqual(planHead(g, { weekday: 3 }, part, PIN_KIND.BAN), { action: '금지', cells: ['3-2', '3-3'] });
  assert.deepEqual(planHead(g, { weekday: 3 }, part, PIN_KIND.RELEASE), { action: '풀기', cells: ['3-1', '3-2'] });
  assert.deepEqual(planHead(g, { period: 4 }, none, PIN_KIND.FIX).cells, ['1-4', '2-4', '4-4', '5-4']); // 수요일 4교시는 없다
});
