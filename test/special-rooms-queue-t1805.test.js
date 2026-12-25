// T-1805 특별실 화면 — 저장 줄(바쁜 동안 온 저장을 버리지 않는다) · 못 읽은 글자는 칸을 되돌린다
import test from 'node:test';
import assert from 'node:assert/strict';
import { saveQueue } from '../web/src/school/saveQueue.js';
import { editPlan } from '../web/src/school/roomRuleInput.js';

test('저장 줄 — 겹쳐 온 저장도 온 차례대로 하나씩 간다', async () => {
  const q = saveQueue(); const log = [];
  const job = (n, ms) => async () => { log.push(`s${n}`); await new Promise((r) => setTimeout(r, ms)); log.push(`e${n}`); return n; };
  const ps = [q.push(job(1, 20)), q.push(job(2, 1)), q.push(job(3, 1))];
  assert.equal(q.pending(), 3);
  assert.deepEqual(await Promise.all(ps), [1, 2, 3]);
  assert.deepEqual(log, ['s1', 'e1', 's2', 'e2', 's3', 'e3']);
  await new Promise((r) => setImmediate(r));
  assert.equal(q.pending(), 0);
});

test('저장 줄 — 앞이 실패해도 뒤는 간다', async () => {
  const q = saveQueue();
  const a = q.push(async () => { throw new Error('x'); });
  const b = q.push(async () => 'ok');
  await assert.rejects(a);
  assert.equal(await b, 'ok');
});

test('못 읽은 글자 — 안내와 함께 칸 되돌리기 · 읽히면 본문 · 같으면 아무것도 안 함', () => {
  const r = { id: 1, grade: 3, classes: [1], hours: 2 };
  assert.deepEqual(editPlan(r, 'classes', '가'), { bad: 'classes', revert: true });
  assert.deepEqual(editPlan(r, 'grade', '3~6'), { bad: 'grade_one', revert: true });
  assert.deepEqual(editPlan(r, 'hours', 'ab'), { bad: 'hours', revert: true });
  assert.deepEqual(editPlan(r, 'hours', '3'), { body: { hours: 3 } });
  assert.deepEqual(editPlan(r, 'hours', '2'), {});
});
