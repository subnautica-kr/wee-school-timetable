import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const src = fs.readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');

test('못 넘긴 선생님 안내 문구', () => {
  assert.equal(t('school.semester.skipped_teachers', { 명: 3 }), '전출·퇴직 선생님 3명의 담임·시수·고정·금지·피하기는 넘기지 않았어요.');
});
test('새 학기 열기·지난 학기 가져오기 응답의 skippedTeachers 를 화면이 쓴다', () => {
  assert.match(src, /r\?\.skippedTeachers/);
  assert.equal((src.match(/copied\?\.skippedTeachers/g) || []).length, 2);
  assert.match(src, /Number\(n\) >= 1/);
});
