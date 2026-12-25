// T-1768 — 한 파일(다섯 시트) 미리 보기 응답 엇갈림 막기 · 가로표 반영의 못 넣은 줄 안내 (소스 정규식 검사)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/school/SchoolSetup.jsx', import.meta.url), 'utf8');
const whole = src.slice(src.indexOf('function WholePanel'));
const pick = whole.slice(whole.indexOf('async function pick'), whole.indexOf('async function apply'));
const wide = src.slice(src.indexOf('export function WidePanel'), src.indexOf('function WholePanel'));
const wideApply = wide.slice(wide.indexOf('async function apply'), wide.indexOf('async function undo'));

test('1번: 미리 보기마다 순번을 매기고 마지막 응답만 반영한다', () => {
  assert.match(pick, /const my = \+\+pickSeq\.current/);
  assert.match(pick, /if \(my !== pickSeq\.current\) return/);
  assert.match(pick, /catch \(e\) \{ if \(my === pickSeq\.current\) setErr/);
});

test('1번: 반영 단추가 보낼 파일은 미리 본 응답과 같이 정해진다', () => {
  assert.doesNotMatch(pick.split('try {')[0], /setFile\(f\)/);
  assert.match(pick, /setPv\(r\); setFile\(f\)/);
  assert.match(whole, /pickSeq\.current\+\+; setPv\(null\); setFile\(null\)/); // 그만두기도 늦은 응답을 막는다
});

test('2번: 가로표 반영이 failed 를 읽어 알린다', () => {
  assert.match(wideApply, /r\.failed\?\.length \? \[t\('school\.wide_up\.failed', \{ 개수: r\.failed\.length \}\)\]/);
});

test('2번: 문구는 shared/text 에 있다', () => {
  const txt = readFileSync(new URL('../shared/text/school.js', import.meta.url), 'utf8');
  const w = txt.slice(txt.indexOf('"wide_up"'));
  assert.match(w.slice(0, w.indexOf('\n  },')), /"failed": "넣지 못한 줄 \{개수\}개/);
});
