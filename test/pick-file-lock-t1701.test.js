// T-1701 시수표 올리기 잠금 + 파일 고르기 단추 키보드
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('1 파일 고르기는 label 숨은 input 이 아니라 FileButton(PickFile)이다', () => {
  for (const p of ['web/src/school/LoadUpload.jsx', 'web/src/school/SchoolSetup.jsx', 'web/src/export/Output.jsx']) {
    assert.doesNotMatch(src(p), /component="label"|<input type="file" hidden/, p);
  }
  assert.match(src('web/src/school/SchoolSetup.jsx'), /<FileButton /);
});

test('2 시수표 올리기 미리 보기·반영 동안 busy 로 잠근다', () => {
  const s = src('web/src/school/LoadUpload.jsx');
  assert.match(s, /async function pick\(f\) \{\s*if \(busy\) return;/);
  assert.match(s, /async function apply\(names\) \{\s*if \(busy\) return;/);
  assert.match(s, /disabled=\{!take\.length \|\| !!ask \|\| busy\}/);
  assert.equal((s.match(/finally \{ setBusy\(false\); \}/g) || []).length, 3);
});
