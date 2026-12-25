// T-1672 시수표·교과 칸 — 실패하면 서버 값으로 되돌림 · 여러 반 넣기 중간 실패
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addToClasses, leftClasses } from '../web/src/school/loadAdd.js';

const src = readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');

test('addToClasses: 3번째에서 실패하면 들어간 반 목록을 오류에 싣는다', async () => {
  const calls = [];
  const post = async (c) => { calls.push(c); if (c === 3) throw new Error('거부'); return { c }; };
  await assert.rejects(addToClasses(post, [1, 2, 3, 4]), (e) => { assert.deepEqual(e.done, [1, 2]); assert.equal(e.message, '거부'); return true; });
  assert.deepEqual(calls, [1, 2, 3]);
});
test('addToClasses: 반 지정 없으면 null 한 번', async () => {
  const r = await addToClasses(async (c) => c, []);
  assert.deepEqual(r.done, [null]);
});
test('leftClasses: 들어간 반을 뺀다', () => assert.deepEqual(leftClasses([1, 2, 3, 4], [1, 2]), ['3', '4']));
test('시수표: 실패 때도 다시 받고 key 에 실패 횟수가 섞인다 · 단추 loading', () => {
  assert.match(src, /setFail\(e\.message\); setFailN\(\(n\) => n \+ 1\); return reload\(\);/);
  assert.match(src, /key=\{`\$\{l\.id\}:\$\{l\.weekly_hours\}:\$\{failN\}`\}/);
  assert.match(src, /<Button loading=\{adding\} onClick=\{addOnce\}>/);
});
test('교과: 실패 때도 reload 하고 key 에 실패 횟수', () => {
  assert.match(src, /setError\(e\.message\); setFailN\(\(n\) => n \+ 1\); reload\(\);/);
  assert.match(src, /key=\{`\$\{s\.id\}:n:\$\{failN\}`\}/);
});
