// T-1356a — 시수표 칸 Enter 저장(아래 칸 이동) · 자동 생성 화면 기억
import test from 'node:test';
import assert from 'node:assert/strict';
import { isEnterCommit, inputBelow, onEnterDown } from '../web/src/school/enterNext.js';
import { memoGet, memoSet, memoClear, readRes } from '../web/src/generate/genMemo.js';

// 가짜 표: rows[r][c] = input 배열 (칸 종류는 aria-label)
function fakeTable(rows) {
  const trs = [];
  const mkInput = (label, disabled = false) => ({ label, disabled, focused: 0, blurred: 0, getAttribute: (k) => (k === 'aria-label' ? label : null), focus() { this.focused++; }, select() {}, blur() { this.blurred++; } });
  rows.forEach((row, r) => {
    const tds = row.map((inputs) => { const td = { _in: inputs.map((i) => (typeof i === 'string' ? mkInput(i) : mkInput(i.label, true))), querySelectorAll: () => td._in }; return td; });
    const tr = { children: tds, nextElementSibling: null };
    tds.forEach((td) => { td.closest = (sel) => (sel === 'td' ? td : tr); });
    trs.push(tr);
    tds.forEach((td) => td._in.forEach((i) => { i.closest = (sel) => (sel === 'td' ? td : tr); }));
  });
  trs.forEach((tr, i) => { tr.nextElementSibling = trs[i + 1] ?? null; });
  return trs;
}
const key = (el, over = {}) => { const e = { key: 'Enter', currentTarget: el, nativeEvent: {}, prevented: false, preventDefault() { this.prevented = true; }, ...over }; return e; };

test('Enter 만 저장 키 · 한글 조합 중 Enter 는 무시', () => {
  assert.equal(isEnterCommit({ key: 'Enter', nativeEvent: {} }), true);
  assert.equal(isEnterCommit({ key: 'Enter', nativeEvent: { isComposing: true } }), false);
  assert.equal(isEnterCommit({ key: 'a', nativeEvent: {} }), false);
});

test('Enter: 같은 열 다음 줄 칸으로 초점 · 그 칸 종류가 없는 줄은 건너뜀 · 위 칸은 blur 안 부름(이동만)', () => {
  const t = fakeTable([[['h']], [[]], [['h']], [['h']]]);
  const first = t[0].children[0]._in[0]; const third = t[2].children[0]._in[0];
  const e = key(first); onEnterDown(e);
  assert.equal(e.prevented, true);
  assert.equal(third.focused, 1);
  assert.equal(first.blurred, 0); // 직접 blur 안 한다 — 초점이 옮겨 가며 blur 가 저장을 한 번만 낸다
});

test('마지막 줄 Enter: 초점만 뗀다(blur 한 번)', () => {
  const t = fakeTable([[['h']], [['h']]]);
  const last = t[1].children[0]._in[0];
  onEnterDown(key(last));
  assert.equal(last.blurred, 1);
});

test('조합 중 Enter 는 아무것도 안 한다', () => {
  const t = fakeTable([[['h']], [['h']]]);
  const e = key(t[0].children[0]._in[0], { nativeEvent: { isComposing: true } });
  onEnterDown(e);
  assert.equal(e.prevented, false); assert.equal(t[1].children[0]._in[0].focused, 0);
});

test('칸 종류가 다르면(다른 aria-label) 아래 칸으로 안 간다 · 잠긴 칸은 건너뜀', () => {
  const t = fakeTable([[['h']], [['x']], [[{ label: 'h' }]]]);
  assert.equal(inputBelow(t[0].children[0]._in[0]), null);
});

test('자동 생성 기억: 학교·학기가 다르면 섞이지 않고 비우면 없어진다', () => {
  memoClear();
  memoSet('/orgs/1', 5, { res: { a: 1 }, rank: 2, name: '안', msg: { text: 'x' } });
  assert.equal(memoGet('/orgs/1', 5).rank, 2);
  assert.equal(memoGet('/orgs/1', 6), undefined);
  assert.equal(memoGet('/orgs/2', 5), undefined);
  assert.deepEqual(readRes('/orgs/1', 5, null), { a: 1 }); // 저장소가 비어도(가득 차 못 썼어도) 메모리에서
  assert.deepEqual(readRes('/orgs/1', 5, '{"b":2}'), { b: 2 });
  assert.deepEqual(readRes('/orgs/1', 5, '{깨짐'), { a: 1 });
  memoClear();
  assert.equal(readRes('/orgs/1', 5, null), null);
});
