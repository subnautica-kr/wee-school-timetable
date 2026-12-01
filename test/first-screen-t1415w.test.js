// T-1415w 첫 화면·쪽별 안내 — 첫 화면 정하기 · 환영 문구와 줄 · 쪽별 소개 · 차면 바뀌는 자동 생성 안내 · 새 학기 단추 색(정적 점검)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { firstTab } from '../shared/features.js';
import { welcomeSteps, orderLine, pitchKeyFor } from '../shared/feature-guide.js';
import { PITCH } from '../shared/feature-pitch.js';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('첫 화면: PC 관리자는 명단 · 학교 자료가 비면 학교 자료 · 폰 관리자는 격자 · 교직원은 내 시간표', () => {
  assert.equal(firstTab({ admin: true, phone: false, schoolEmpty: false, features: {} }), 'roster');
  assert.equal(firstTab({ admin: true, phone: false, schoolEmpty: true, features: {} }), 'school');
  assert.equal(firstTab({ admin: true, phone: false, schoolEmpty: true, features: { setup: false, loads: false, pins: false, levels: false } }), 'roster', '학교 자료 메뉴가 꺼졌으면 명단');
  assert.equal(firstTab({ admin: true, phone: true, schoolEmpty: false, features: {} }), 'grid', '폰 관리자도 반이 있으면 격자');
  assert.equal(firstTab({ admin: true, phone: true, schoolEmpty: true, features: {} }), 'school', '폰 관리자도 반이 0개면 학교 자료(T-1418w)');
  assert.equal(firstTab({ admin: true, phone: true, schoolEmpty: true, features: { setup: false, loads: false, pins: false, levels: false } }), 'grid', '폰 · 학교 자료 꺼짐이면 격자');
  assert.equal(firstTab({ admin: false, phone: false, schoolEmpty: true, features: {} }), 'mine');
});

test('환영 문구: 시수표는 「학교 자료 › 시수표」 · 메뉴 이름과 어긋난 맨 「시수표 —」 줄이 없다', () => {
  const steps = welcomeSteps({});
  assert.ok(steps.some((s) => s.startsWith(t('guide.order.s2'))));
  assert.ok(!steps.some((s) => s.startsWith('시수표 —')));
  assert.ok(orderLine({}).includes(t('guide.order.s2')));
});

test('환영은 모달이 아니라 첫 화면 위 한 문장 — 닫기 단추 없이 「봤다」를 바로 적고 저절로 걷힌다', () => {
  const g = src('web/src/grid/Guide.jsx');
  const w = g.slice(g.indexOf('export function Welcome'));
  assert.ok(!/<Modal/.test(w), '모달 아님');
  assert.ok(!/grid\.welcome\.start/.test(w), '시작하기 닫기 단추 없음');
  assert.match(w, /\.then\(\(r\) => \{[^]*PUT[^]*done: true/, '처음 뜨는 순간 서버에 봤다를 적는다');
  assert.match(w, /setTimeout\(\(\) => \{ setOpen\(false\)/, '저절로 걷힌다');
  assert.ok(!/<List|welcome-toggle/.test(w), '목록·접기 단추 없이 한 문장');
  assert.match(w, /writeSeenVersion\(__APP_VERSION__\)/, '첫 로그인은 지금 버전을 본 것으로(새 기능 점 안 뜸 · T-1418w)');
  const lead = t('grid.welcome.lead');
  assert.ok(!lead.includes('\n') && lead.startsWith('처음이면'), '환영 안내는 한 문장');
  assert.ok(lead.includes(t('school.tabs.loads')) && lead.includes(t('school.tabs.basic')) && lead.includes(t('admin.screens.tab_roster')) && lead.includes(t('admin.screens.tab_gen')), '실제 탭 이름과 맞다');
  assert.ok(!lead.includes('특별실'), '시간표 짜기 순서에 없는 특별실은 뺀다');
  const s = src('web/src/admin/Screens.jsx');
  assert.ok(s.indexOf('<Welcome') < s.indexOf('{body}'), '첫 화면(탭) 위에 놓인다');
});

test('쪽별 소개: 학교 자료는 명단과 다른 자기 소개 키', () => {
  assert.equal(pitchKeyFor('school', {}, PITCH), 'school');
  assert.equal(pitchKeyFor('roster', {}, PITCH), 'setup');
  assert.notEqual(PITCH.school.line, PITCH.setup.line);
});

test('자동 생성 안내: 자료가 차면 「준비 됐어요」 제목으로 바뀐다', () => {
  const a = src('web/src/generate/AutoGen.jsx');
  assert.match(a, /input\.classrooms\.length && input\.lines\?\.length \? 'generate\.gen_intro\.title_ready' : 'generate\.gen_intro\.title'/);
  assert.notEqual(t('generate.gen_intro.title_ready'), t('generate.gen_intro.title'));
});

test('새 학기 시작 단추는 위험색(빨강)이 아니다', () => {
  const p = src('web/src/school/SchoolPage.jsx');
  const line = p.split('\n').find((l) => l.includes("t('school.semester.start')"));
  assert.ok(line && !/color="red"/.test(line));
});

test('첫 화면은 firstTab 으로 정하고 반이 비었는지 반 목록으로 잰다', () => {
  const s = src('web/src/admin/Screens.jsx');
  assert.match(s, /firstTab\(\{ admin, phone, schoolEmpty: !!schoolEmpty, features \}\)/);
  assert.match(s, /\/classrooms`\)\.then/);
});
