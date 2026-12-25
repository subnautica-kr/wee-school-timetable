// T-1671 학교 화면 — 불러오기 오류가 다시 받으면 지워진다 · 고르기 목록 오류가 보인다 · 고정·금지 이름 · 전담 스위치 오류
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runLoad } from '../web/src/school/loadRun.js';

const src = readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');

test('runLoad: 실패하면 글이 서고, 다음 성공에서 지워진다', async () => {
  let data = null, err = '';
  const setData = (d) => { data = d; }, setErr = (e) => { err = e; };
  await runLoad(() => Promise.reject(new Error('못 받음')), setData, setErr);
  assert.equal(err, '못 받음'); assert.equal(data, null);
  await runLoad(() => Promise.resolve([1]), setData, setErr);
  assert.equal(err, ''); assert.deepEqual(data, [1]);
});

test('useLoad 는 runLoad 를 쓴다', () => {
  assert.match(src, /const reload = \(\) => runLoad\(\(\) => api\('GET', path\), setData, setErr\);/);
});

test('시수표·고정금지·반 표·교과·학기가 고르기 목록 오류를 받아 보인다', () => {
  assert.match(src, /<Err e=\{err \|\| fail \|\| pickErr\} \/>/);
  assert.match(src, /<Err e=\{err \|\| error \|\| e1 \|\| e2 \|\| e3 \|\| e4\} \/>/);
  assert.match(src, /<Err e=\{error \|\| loadErr\} \/>/);
  assert.match(src, /loadErr=\{classesErr\}/);
  assert.match(src, /\(loadErr \? null : <Text size="sm">\{t\('school\.class_table\.none'\)\}/);
});

test('고정·금지 줄 이름표는 전체 선생님 목록에서 찾는다(숨긴 사람도)', () => {
  assert.match(src, /const nameOfTarget = .*\(people \|\| \[\]\)\.find\(\(x\) => String\(x\.membership_id\) === String\(id\)\)\?\.name/);
  assert.match(src, /const label = \(id\) => nameOfTarget\(id\) \?\? targets/);
});

test('전담 스위치 저장 실패는 오류 글로 보인다', () => {
  assert.match(src, /\.then\(\(\) => \{ setSaveErr\(''\); return reload\(\); \}\)\.catch\(\(e\) => setSaveErr\(e\.message\)\)/);
});
