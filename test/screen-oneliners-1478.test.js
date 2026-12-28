// T-1478 화면마다 한 줄 — 소개 상자를 걷고 그 자리에 한 줄(OneLine)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';
import { PITCH } from '../shared/feature-pitch.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const { loadsOneLine, genOneLine } = await import('../web/src/school/schoolStatus.js');
const st = (o) => ({ ready: !!o.ready, steps: [{ key: 'loads', count: o.loads ?? 0 }, { key: 'generate', count: o.tt ?? 0 }] });

test('소개 상자·「소개 펴기」·「자세히」·처음 봤나 기억이 코드에 없다', () => {
  for (const f of ['web/src/admin/Screens.jsx', 'web/src/grid/Guide.jsx', 'web/src/school/SchoolPage.jsx']) assert.doesNotMatch(src(f), /MenuIntro|menu-intro|useSeenOnce\(.*menu|isFirstView|writeSeen\(/, f);
  assert.doesNotMatch(src('web/src/grid/Guide.jsx'), /export function MenuIntro/);
});

test('시수표 한 줄: 줄 없음 · 줄 있음(n줄) · 못 받음', () => {
  assert.match(t(`school.oneline.${loadsOneLine(st({})).key}`), /시수표 받기/);
  const h = loadsOneLine(st({ loads: 12 }));
  assert.match(t(`school.oneline.${h.key}`, h.vars), /시수표 12줄/);
  assert.equal(loadsOneLine(null).key, 'loads_plain');
});

test('자동 생성 한 줄: 시수표 없음 · 준비됨 · 시간표 n개 · 못 받음', () => {
  assert.match(t(`school.oneline.${genOneLine(st({})).key}`), /시수표를 올리면 바로/);
  assert.match(t(`school.oneline.${genOneLine(st({ ready: true })).key}`), /준비 됐어요/);
  const g = genOneLine(st({ ready: true, tt: 3 }));
  assert.match(t(`school.oneline.${g.key}`, g.vars), /시간표 3개가 있어요/);
  assert.equal(genOneLine(null).key, 'gen_wait');
});

test('화면 코드: 관리자 화면 위는 OneLine 하나 · 학교 자료 하위 탭 · 자료를 바꾸면 상태를 새로 받는다', () => {
  const s = src('web/src/admin/Screens.jsx');
  assert.match(s, /<OneLine text=/);
  assert.match(s, /<GenLine /);
  const p = src('web/src/school/SchoolPage.jsx');
  for (const id of ['loads-one-line', 'pins-one-line', 'rules-one-line']) assert.ok(p.includes(id), id);
  assert.ok((p.match(/schoolStatusStore\.refresh\(P\)/g) || []).length >= 3);
});

test('한 줄 문구에 「먼저」·「명단 … 다 넣었으면」 꼴이 없다', () => {
  for (const k of ['loads_plain', 'loads_none', 'loads_has', 'pins', 'rules', 'roster', 'softset', 'gen_wait', 'gen_none', 'gen_ready', 'gen_has', 'school_no_class', 'school_has_class']) {
    const x = t(`school.oneline.${k}`, { 줄: 1, 개수: 1 });
    assert.doesNotMatch(x, /먼저|명단(을|과)[^.]*다 넣/, k);
  }
  for (const k of ['hint_roster', 'hint_school_admin', 'hint_gen', 'hint_softset']) assert.doesNotMatch(t(`admin.screens.${k}`), /먼저|전에 채워/, k);
});

test('도움말 연결 키는 소개 글이 있는 키다', () => {
  for (const k of ['setup', 'gen', 'soft', 'orgcfg', 'output', 'att', 'sub', 'rooms', 'audit', 'loads', 'pins', 'levels']) assert.ok(PITCH[k], k);
});

test('T-1485 화면 위 안내는 한 줄: 넣기 링크는 한 줄 안 · 학교 자료 긴 문단 없음 · 올리기 설명은 접힘 안', () => {
  const p = src('web/src/school/SchoolPage.jsx');
  assert.doesNotMatch(p, /<\/?[A-Za-z]*Line [^>]*\/>\s*<TabExcel/, '링크가 한 줄 밖에 따로 서면 안 된다');
  assert.equal((p.match(/link=\{admin \? <(TabExcel|>)/g) || []).length, 2, '학교 기본·고정 금지는 한 줄 안 탭 엑셀 (시수표는 LoadUpload 몫, T-1844)');
  assert.match(src('web/src/OneLine.jsx'), /wrap="wrap"/, '좁은 폭에서 줄바꿈');
  const s = src('web/src/school/SchoolSetup.jsx');
  assert.doesNotMatch(s, /school\.wizard\.lead/);
  assert.match(s, /\(\$\{termText\}\)/, '학기 표시는 한 줄 안');
  const u = src('web/src/school/LoadUpload.jsx');
  assert.ok(u.indexOf('<Collapse') < u.indexOf('load_upload.intro_a'), '올리기 긴 설명은 접힘 안');
});
