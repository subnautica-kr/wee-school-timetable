// T-1680 화면 마무리 — 영어 파일 이름 · 시수 줄 종류 이름표 · 취합본 되돌리기 단추 · 되돌리기·되살리기 알림 · 옛 명단 결과의 반 안내
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kindTag } from '../web/src/deleteDialog.js';
import { t } from '../shared/text/index.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('1 영어 파일 이름이 화면·서버에 하나도 없고 한글 이름 문구를 쓴다', () => {
  for (const p of ['web/src/school/LoadUpload.jsx', 'web/src/export/Output.jsx', 'server/routes/loads.js', 'server/routes/export.js']) {
    assert.doesNotMatch(src(p), /(loads-template|loads-wide|homeroom-template)\.xlsx/, p);
  }
  assert.match(src('web/src/school/LoadUpload.jsx'), /school\.excel\.file_loads_template/);
  assert.match(src('web/src/export/Output.jsx'), /school\.excel\.file_homeroom_template/);
  assert.match(src('server/routes/loads.js'), /filename\*=UTF-8''\$\{encodeURIComponent\(t\('school\.excel\.file_loads_template'\)\)\}/);
  assert.match(src('server/routes/export.js'), /encodeURIComponent\(tx\('school\.excel\.file_homeroom_template'\)\)/);
  const names = ['file_wide', 'file_loads_template', 'file_homeroom_template', 'file_marked'].map((k) => t(`school.excel.${k}`));
  assert.equal(new Set(names).size, names.length); // 다른 파일은 다른 이름
  for (const n of names) assert.match(n, /[가-힣]/);
});

test('2 휴지통 종류: 시수 줄이 한글로 보인다', () => {
  assert.equal(kindTag('3학년 1반 수학', 'teaching_load'), '시수 줄');
});

test('3 취합본 반영의 batchId 로 되돌리기 단추를 띄운다', () => {
  const s = src('web/src/export/Output.jsx');
  assert.match(s, /setBatch\(r\.batchId \|\| null\)/);
  assert.match(s, /school-setup\/undo`, \{ batchId: batch \}/);
  assert.match(s, /data-testid="homeroom-undo"/);
});

test('4 엑셀 되돌리기 응답 notice 를 명단·학교 준비 화면이 띄운다', () => {
  assert.match(src('web/src/admin/RosterExcel.jsx'), /undo_skipped[^\n]*out\.notice\]/);
  for (const p of ['web/src/school/SchoolSetup.jsx', 'web/src/school/LoadUpload.jsx']) {
    const s = src(p);
    assert.match(s, /r\?\.notice/, p);
    assert.doesNotMatch(s, /setMsg\(t\('school\.wizard_msg\.undone'\)\)/, p);
  }
});

test('5 휴지통 되살리기 응답 notice·skipped 를 띄운다', () => {
  const s = src('web/src/admin/TrashBox.jsx');
  assert.match(s, /r\.skipped/);
  assert.match(s, /r\.notice/);
});

test('6 옛 명단 가져오기 결과 문구는 남아 있고 명단 화면은 옛 길을 부르지 않는다(T-1833)', () => {
  const s = src('web/src/admin/Roster.jsx');
  assert.doesNotMatch(s, /\/import/);
  assert.doesNotMatch(s, /result\.classMissing/);
  assert.match(t('roster.import_ui.class_missing', { 줄: 3, 이름: '가', 반: '9-9' }), /3줄 가 · 9-9 반/);
});
