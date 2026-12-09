// T-1474 상태 공용 자리(schoolStatus.js) + 할 일 한 줄 부품(OneLine.jsx)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

// api.js 는 브라우저 전용이라 가져오기만 되는지 본다 — 저장소 로직은 만드는 함수에 받는 함수를 끼워 시험한다
const mod = await import('../web/src/school/schoolStatus.js').catch(() => null);
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const fake = () => {
  const calls = [];
  const fetcher = (P) => { calls.push(P); return Promise.resolve({ n: calls.length, steps: [] }); };
  return { calls, fetcher };
};

test('상태 자리: 여러 화면이 ensure 를 불러도 한 번만 받는다', async () => {
  assert.ok(mod, 'schoolStatus.js 를 가져올 수 있어야 한다');
  const { calls, fetcher } = fake();
  const s = mod.createStatusStore(fetcher);
  await Promise.all([s.ensure('/o/1'), s.ensure('/o/1')]);
  await s.ensure('/o/1');
  assert.equal(calls.length, 1);
  assert.equal(s.get('/o/1').st.n, 1);
});

test('상태 자리: refresh 를 불러야만 다시 받고 · 학교(주소)마다 칸이 따로다', async () => {
  const { calls, fetcher } = fake();
  const s = mod.createStatusStore(fetcher);
  await s.ensure('/o/1');
  await s.ensure('/o/2');
  assert.equal(calls.length, 2);
  await s.refresh('/o/1');
  assert.equal(s.get('/o/1').st.n, 3);
  assert.equal(s.get('/o/2').st.n, 2);
});

test('상태 자리: 받기에 실패해도 옛 값을 남기고 · 구독자에게 알린다', async () => {
  let fail = false, hits = 0;
  const s = mod.createStatusStore(() => (fail ? Promise.reject(new Error('안 돼요')) : Promise.resolve({ ok: 1 })));
  s.subscribe(() => { hits++; });
  await s.ensure('/o/1');
  fail = true;
  await s.refresh('/o/1');
  assert.deepEqual(s.get('/o/1').st, { ok: 1 });
  assert.equal(s.get('/o/1').err, '안 돼요');
  assert.ok(hits >= 4);
});

test('상태 자리: 한 줄 문구는 반이 없으면 시작 안내 · 있으면 마무리 안내', () => {
  const no = { steps: [{ key: 'school', extra: { classes: 0 } }] };
  const has = { steps: [{ key: 'school', extra: { classes: 3 } }] };
  assert.equal(mod.schoolOneLineKey(no), 'school.oneline.school_no_class');
  assert.equal(mod.schoolOneLineKey(has), 'school.oneline.school_has_class');
  assert.equal(mod.schoolOneLineKey(null), 'school.oneline.school_no_class');
  assert.ok(t('school.oneline.school_no_class').includes('시수표'));
});

test('한 줄 부품: 글 + 「도움말에서 보기」 · 열기 함수는 밖에서 받고 · 글이 없으면 안 그린다', () => {
  const s = src('web/src/OneLine.jsx');
  assert.match(s, /onHelp/);
  assert.match(s, /school\.oneline\.help/);
  assert.match(s, /if \(!text\) return null/);
  assert.ok(t('school.oneline.help').length > 0);
});

test('학교 자료 화면: 따로 받던 status 호출을 걷고 공용 자리·한 줄 부품을 쓴다 · Guide.jsx 는 안 건드린다', () => {
  const s = src('web/src/school/SchoolSetup.jsx');
  assert.ok(!/\/status`/.test(s), '화면이 status 를 직접 받으면 안 된다');
  assert.match(s, /useSchoolStatus\(P\)/);
  assert.match(s, /<OneLine /);
  assert.ok(!/Guide\.jsx/.test(s));
});
