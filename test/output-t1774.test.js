// 출력 화면(Output.jsx) 손질 T-1774 — 소스 정규식 검사. 판정 T-1770 의 34~38번.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/export/Output.jsx', import.meta.url), 'utf8');
const block = (from, to) => { const a = src.indexOf(from); const b = src.indexOf(to, a); assert.ok(a >= 0 && b > a, `${from} 자리`); return src.slice(a, b); };
const homeroom = src.slice(src.indexOf('function HomeroomUpload'));
const settings = block('function Settings', 'const toMin');
const compare = block('function Compare', '// 담임 과목 취합본');

test('34 반영 단추: 잠금 + 시작할 때 오류 글 지움', () => {
  assert.match(homeroom, /if \(applying \|\| !pv\) return;/);
  assert.match(homeroom, /setApplying\(true\); setErr\(''\)/);
  assert.match(homeroom, /loading=\{applying\}/);
});
test('35 미리 보기 읽는 중 표시', () => {
  assert.match(homeroom, /setReading\(true\)/);
  assert.match(homeroom, /setReading\(false\)/);
  assert.match(homeroom, /output\.screen_homeroom\.reading/);
});
test('36 설정 저장: 잠금 · 실패는 빨강 · 읽기 실패 까닭', () => {
  assert.match(settings, /loading=\{saving\}/);
  assert.match(settings, /c=\{bad \? 'red'/);
  assert.match(settings, /setFailed\(e\.message/);
});
test('37 비교 탭: 시안이 바뀌면 앞 비교표를 비움', () => {
  assert.equal((compare.match(/setD\(null\)/g) || []).length, 2);
});
test('38 낱말 칸: 글자 그대로 두고 저장 때만 쪼갬', () => {
  assert.doesNotMatch(settings, /onChange=\{\(e\) => set\(k, e\.currentTarget\.value\.split/);
  assert.match(settings, /const split = /);
  assert.match(settings, /changcheNames: split\(/);
});
