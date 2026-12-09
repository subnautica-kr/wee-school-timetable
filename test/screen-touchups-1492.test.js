// T-1492 화면 잔손 묶음 — 학교 기본·전담 탭 한 줄 · 칸 폭 · 기능 스위치 글자 연결 · 겹친 문구 · 「그대로 둬요」 길 · 서버 로그
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('㉔ 학교 기본·전담·비교과 탭에도 한 줄(문구 있음 · 탭에 꽂힘)', () => {
  for (const k of ['basic', 'spec']) assert.ok(t(`school.oneline.${k}`).length > 10, k);
  const p = src('web/src/school/SchoolPage.jsx');
  for (const id of ['basic-one-line', 'spec-one-line']) assert.ok(p.includes(id), id);
});

test('㉕ 시수표 올리기 미리보기: 반·시수·연강 칸은 줄바꿈 없이 · 좁은 폭은 표 안에서만 민다', () => {
  const s = src('web/src/school/LoadUpload.jsx');
  assert.ok((s.match(/style=\{NOWRAP\}/g) || []).length >= 6, '머리 셋 + 칸 셋');
  assert.match(s, /<Table\.ScrollContainer minWidth=\{0\} type="native"><Table withTableBorder>/);
});

test('⑲ 기능 스위치: 글자를 눌러도 켜진다(label htmlFor = Switch id)', () => {
  const s = src('web/src/settings/FeatureBoard.jsx');
  assert.match(s, /component: 'label', htmlFor: `feat-switch-\$\{f\.key\}`/);
  assert.match(s, /<Switch id=\{`feat-switch-\$\{f\.key\}`\}/);
});

test('⑧ 새 이름 줄이 말한 이름은 줄별 「찾지 못했어요」에서 뺀다', () => {
  const s = src('web/src/school/SchoolSetup.jsx');
  assert.match(s, /filter\(\(x\) => !\(x\.unknown && newNames\.includes\(x\.unknown\.value\)\)\)/);
});

test('⑨ 시수표 탭 올리기 길에도 「파일에 없는 줄은 그대로 둬요」가 나온다', () => {
  assert.match(t('school.wide_up.untouched', { 줄: 3, 칸: 4 }), /파일에 없는 줄 3개\(4칸\)는 그대로 둬요/);
  assert.match(src('web/src/school/LoadUpload.jsx'), /<WidePanel /); // 시수표 탭 → 가로표면 이 패널로 넘어간다
  const s = src('web/src/school/SchoolSetup.jsx');
  assert.match(s, /t\('school\.wide_up\.untouched'/);
  assert.match(s, /data-testid="wide-untouched"/);
});

test('서버: xlsx.load 실패 로그는 종류만(이름·메시지 앞 120자) · 응답은 not_xlsx 그대로', async () => {
  const { readWorkbook } = await import('../server/export/import.js');
  const warns = [];
  const orig = console.warn; console.warn = (...a) => warns.push(a.join(' '));
  let thrown;
  try { await readWorkbook(Buffer.from('이건 엑셀이 아니다 비밀학교')); } catch (e) { thrown = e; } finally { console.warn = orig; }
  assert.ok(thrown, '던짐');
  assert.match(String(thrown.code ?? thrown.message), /not_xlsx/);
  assert.equal(warns.length, 1);
  assert.match(warns[0], /^\[readWorkbook\] xlsx\.load failed: \w+/);
  assert.ok(warns[0].length < 200);
  assert.doesNotMatch(warns[0], /비밀학교/);
});
