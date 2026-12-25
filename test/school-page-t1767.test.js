// T-1767 학교 화면 7~15번 — 단추 잠금·되묻기·오류 지우기·교시/점심 칸 저장·비관리자 빈 탭 (소스 검사)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');

test('7·8번: 새 학기 시작·지난 학기 가져오기가 잠기고 가져오기는 되묻는다', () => {
  assert.match(src, /function useOnce\(\)/);
  assert.match(src, /const start = once\(async \(\) => \{/);
  assert.match(src, /const importPrev = once\(async \(\) => \{/);
  assert.match(src, /await ask\(t\('school\.semester\.import_ask'\)/);
  assert.match(src, /loading=\{busy\} onClick=\{importPrev\}/);
  assert.match(src, /color="gray" variant="default" loading=\{busy\} onClick=\{start\}/);
});
test('9번: 반 만들기·교과 추가·고정 추가가 잠긴다', () => {
  assert.match(src, /loading=\{making\} onClick=\{makeOnce\(/);
  assert.match(src, /loading=\{adding\} onClick=\{addOnce\(run\(/);
  assert.match(src, /loading=\{adding\} onClick=\{addOnce\(add\)\}/);
});
test('10번: 고정·금지와 규칙 수위는 요청 앞에서 오류를 지운다', () => {
  assert.match(src, /const add = \(\) => \{ setError\(''\); return api\('POST', `\$\{P\}\/pins`/);
  assert.match(src, /onChange=\{\(v\) => \{ setError\(''\); return api\('PUT'/);
});
test('11번: 학년 교시 수는 blur 때만 저장한다', () => {
  assert.match(src, /defaultValue=\{grades\[g\]\?\.periods \?\? ''\} onBlur=/);
  assert.doesNotMatch(src, /onChange=\{\(v\) => v && run\(\(\) => setG\(g, \{ periods: v \}\)\)\(\)\}/);
});
test('12번: 점심 칸은 빈 값을 지움으로 저장하고 틀린 꼴을 안내한다', () => {
  assert.match(src, /const ok = v === '' \|\| /);
  assert.match(src, /onSave\(v === '' \? null : v\)/);
  assert.match(src, /school\.period_ui\.lunch_bad/);
});
test('13번: 교과 이름을 비우면 옛 이름으로 되돌리고 trim 뒤 비교한다', () => {
  assert.match(src, /const nm = e\.currentTarget\.value\.trim\(\); if \(!nm\) setFailN/);
  assert.match(src, /else if \(nm !== s\.name\) patch\(s, \{ name: nm \}\)/);
});
test('14번: 비관리자는 setup 주소로 와도 첫 탭', () => {
  assert.match(src, /\(tab === 'setup' && admin\) \|\| has\(tab\)/);
});
test('15번: 담임 채우기가 중간에 실패하면 몇 줄이 됐는지 알린다', () => {
  assert.match(src, /school\.class_table\.fill_partial', \{ 전체: blank\.length, 완료: done/);
});
