// 학교 자료 넣기 화면 고침(T-1669) — 이름 하나(고정·금지·피하기) · 영어 파일 이름 없음 · 미리 보기 busy · 취소 때 되묻기 비움 · 지울 칸 묻기에 이름 실음
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const src = readFileSync(new URL('../web/src/school/SchoolSetup.jsx', import.meta.url), 'utf8');

test('윗줄 탭과 5단계 이름이 같다: 고정·금지·피하기', () => {
  assert.match(t('school.tabs.pins'), /피하기/);
  assert.equal(t('school.tabs.pins'), t('school.setup_step.pins'));
});

test('받는 파일 이름이 한글 문구 열쇠다', () => {
  assert.doesNotMatch(src, /loads-wide\.xlsx|school-whole\.xlsx|marked\.xlsx/);
  for (const k of ['file_wide', 'file_whole', 'file_marked']) assert.match(t(`school.excel.${k}`), /[가-힣]+.*\.xlsx$/);
  assert.doesNotMatch(src, /`#\$\{i\.id\}`/);
  assert.match(t('school.setup_file.unnamed'), /[가-힣]/);
});

test('가로표 올리기: 미리 보기 busy · 취소가 되묻기 비움 · 지울 칸 묻기가 이름을 싣는다', () => {
  assert.match(src, /setBusy\(true\);\n\s+try \{ setPv\(await api\('POST', `\$\{S\}\/loads-wide\/preview`/);
  assert.match(src, /setAsk\(null\); setDrop\(0\); setNames\(null\); \}\}>\{t\('school\.wide_up\.cancel'\)/);
  assert.match(src, /setAsk\(null\); setDrop\(''\); setNames\(null\); \}\}>\{t\('school\.whole_up\.cancel'\)/);
  assert.match(src, /onAdd=\{\(\) => apply\(names, true\)\} addText=\{t\('school\.wide_up\.apply_drop'\)/);
});

test('다시 점검 실패가 자료 있는 뒤에도 보인다', () => {
  assert.match(src, /\{err && <Alert color="red" data-testid="recheck-fail">/);
});
