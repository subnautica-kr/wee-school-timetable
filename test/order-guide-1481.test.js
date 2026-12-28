// T-1481 순서 안내 한 벌 + 첫 카드 — 순서 문구 · 환영 줄 · 도움말 순서 · 시작 카드(반 없음/있음) · 도움말 gen 소개
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';
import { orderLine, welcomeSteps } from '../shared/feature-guide.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ORDER = '시수표 → 자동 생성 → (필요하면) 명단 → 고정·금지·피하기';
const SCREEN_ORDER = ORDER; // T-1700·T-1702: 순서 줄도 화면 이름도 「고정·금지·피하기」
const SCHOOL_LOADS = `${t('admin.screens.tab_school')} › ${t('school.tabs.loads')}`;

test('순서 한 줄·환영 줄·도움말 순서 문구가 같은 순서(시수표 → 자동 생성 → 필요하면 명단 → 고정·금지·피하기)', () => {
  assert.ok(orderLine({}).includes(ORDER.replace('시수표', SCHOOL_LOADS)));
  assert.match(t('grid.welcome.lead'), /시수표 한 장만 올리면 시간표가 나와요/);
  assert.ok(t('grid.welcome.lead').includes(SCREEN_ORDER.replace('시수표', SCHOOL_LOADS)));
  assert.ok(t('grid.help.order').includes(SCREEN_ORDER));
  const steps = welcomeSteps({});
  assert.match(steps[0], /시수표/); assert.match(steps[1], /자동 생성/); assert.match(steps[2], /필요하면/);
});

test('도움말 따라 하기 안내는 시수표(2단계) → 자동 생성(3단계)', () => {
  const lead = t('grid.walk.lead');
  assert.ok(lead.indexOf('시수표') >= 0 && lead.indexOf('시수표') < lead.indexOf('자동 생성'));
});

test('학교 자료 맨 위: 반이 없을 때만 「시수표 한 장으로 시작」 카드, 있으면 한 줄만', () => {
  const s = src('web/src/school/SchoolSetup.jsx');
  assert.match(s, /startCard\.current = \(byKey\.school\?\.extra\?\.classes \?\? 0\) === 0/, '반 수 0 일 때만');
  // T-1835: 시작 카드는 한 파일 패널 안쪽 안내로 옮겼다 — 반 0 일 때만 · 한 줄이 패널(카드 포함) 위 · 카드는 패널 안
  assert.match(s, /const start = startCard\.current && \(\s*<Card[^>]*data-testid="start-card"/);
  const top = s.slice(s.indexOf('data-testid="school-setup"'));
  assert.ok(top.indexOf('school-one-line') < top.indexOf('<WholePanel'), '한 줄이 패널 위');
  assert.match(top, /<WholePanel [^>]*start=\{start\}/, '카드가 한 파일 패널 안쪽');
  assert.match(s.slice(s.indexOf('function WholePanel')), /<\/Group>\n\s+\{start\}/, '패널 단추 바로 아래');
  assert.match(t('school.start.title'), /시수표 한 장으로 시작/);
  // 시작 카드가 받기·올리기를 맡으니 같은 가로표 패널을 두 번 그리지 않는다(단계 카드는 걷었다)
  assert.equal((s.slice(s.indexOf('export default function SchoolSetup')).match(/<WidePanel /g) || []).length, 1);
  // 한 줄과 카드 글이 같지 않다
  assert.notEqual(t('school.start.lead_inside'), t('school.oneline.school_no_class'));
});

test('도움말 화면별 소개 gen: 자동 생성 화면에서 걷히는 소개 본문을 이어 받는다(같은 문구 키)', () => {
  const g = src('web/src/grid/Guide.jsx');
  assert.match(g, /sel === 'gen' && <GenIntroMore features=\{features\}/);
  for (const k of ['generate.gen_intro.notice', 'generate.gen_intro.hard_note', 'generate.gen_intro.soft_off', 'guide.help_gen.title']) assert.ok(g.includes(`t('${k}')`), k);
  assert.doesNotMatch(t('guide.help_gen.title'), /명단과 시수표를 다/);
});
