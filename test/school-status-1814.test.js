// T-1814 학교 상태 다시 받기 — 늦은 응답 버리기 · 시안 지우기·복사 뒤 다시 받기
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStatusStore } from '../web/src/school/schoolStatus.js';

const later = () => { let res; const p = new Promise((r) => { res = r; }); return { p, res }; };

test('1 겹친 요청에서 늦게 온 옛 응답은 새 응답을 덮지 못한다', async () => {
  const a = later(); const b = later(); const q = [a, b];
  const store = createStatusStore(() => q.shift().p);
  const r1 = store.refresh('P'); const r2 = store.refresh('P');
  b.res({ n: 2 }); await r2;
  a.res({ n: 1 }); await r1;
  assert.deepEqual(store.get('P').st, { n: 2 });
  assert.equal(store.get('P').loading, false);
});

test('2 옛 요청의 실패도 새 값을 지우지 않는다', async () => {
  const a = later(); const b = later(); const q = [a, b];
  const store = createStatusStore(() => q.shift().p);
  const r1 = store.refresh('P'); const r2 = store.refresh('P');
  b.res({ n: 2 }); await r2;
  a.res(Promise.reject(new Error('늦은 실패'))); await r1;
  assert.deepEqual(store.get('P').st, { n: 2 });
  assert.equal(store.get('P').err, '');
});

test('3 순서대로 오면 마지막 값이 선다', async () => {
  let n = 0; const store = createStatusStore(async () => ({ n: ++n }));
  await store.refresh('P'); await store.refresh('P');
  assert.deepEqual(store.get('P').st, { n: 2 });
});

const AG = readFileSync(new URL('../web/src/generate/AutoGen.jsx', import.meta.url), 'utf8');
const GR = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');

test('4 시안 지우기·복사가 끝나면 학교 상태를 다시 받는다', () => {
  assert.match(AG, /onDone: \(\) => \{ setTid\(null\); reload\(\); schoolStatusStore\.refresh\(P\); \}/);
  assert.match(AG, /setCopyName\(''\); reload\(\); schoolStatusStore\.refresh\(P\); setTid\(r\.id\)/);
  assert.match(GR, /onDone: \(\) => \{ schoolStatusStore\.refresh\(P\); onDeleted\(\); \}/);
  assert.match(GR, /import \{ schoolStatusStore \} from '\.\.\/school\/schoolStatus\.js'/);
});
