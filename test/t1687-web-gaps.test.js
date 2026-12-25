// T-1687 화면 빈 자리 — 지난 학기 가져오기 개수 알림 · 임시 비밀번호 창 · 빈 상태 문구 · 기능 다 꺼진 교사 · 선생님별 설정 오류 자리
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SP = src('web/src/school/SchoolPage.jsx');
const RO = src('web/src/admin/Roster.jsx');

test('1 지난 학기 가져오기가 응답 개수를 알리고 0개도 말한다', () => {
  assert.match(SP, /const r = await api\('POST', `\$\{P\}\/terms\/import-previous`/);
  assert.match(SP, /school\.semester\.import_done/);
  assert.match(SP, /school\.semester\.import_none/);
  assert.match(t('school.semester.import_done', { 반: 2, 시수: 3, 고정: 1 }), /반 2개 · 시수 줄 3개 · 고정·금지·피하기 1개/);
  assert.match(t('school.semester.import_none'), /가져올 것이 없었어요/);
  const s = readFileSync(new URL('../server/routes/school.js', import.meta.url), 'utf8');
  assert.match(s, /res\.json\(\{ classrooms: cls, loads, pins, skippedTeachers \}\)/); // 서버 응답 꼴
});

test('2 임시 비밀번호 창은 바깥 클릭·Esc 로 안 닫힌다', () => {
  assert.match(RO, /title=\{t\('roster\.temp\.title'\)\} closeOnClickOutside=\{false\} closeOnEscape=\{false\}/);
});

test('3 고정·금지 줄 0개 · 전담 표 빈 상태 안내', () => {
  assert.match(SP, /pins && pins\.length === 0[^\n]*school\.pin\.empty/);
  assert.match(SP, /rows && rows\.length === 0[^\n]*school\.tabs\.spec_empty/);
});

test('4 기능이 다 꺼진 일반 교사에게 안내가 뜬다', () => {
  assert.match(SP, /!admin && on\.length === 0[^\n]*school\.tabs\.no_feature/);
  assert.match(t('school.tabs.no_feature'), /관리자에게/);
});

test('5 선생님별 설정 오류는 그 줄 안에 뜨고 맨 위 err 로 안 간다', () => {
  assert.match(RO, /<TeacherSettings [^\n]*onError=\{setE\}/);
  assert.doesNotMatch(RO, /<TeacherSettings [^\n]*onError=\{setErr\}/);
  assert.match(RO, /data-testid="teacher-set-err"/);
});
