// T-1835 5차 3-나 — 학교 자료 넣기를 한 파일 중심으로: 단계 카드·7번 카드 걷음 · 점검 결과 늘 보임 · 시작 카드는 한 파일 패널 안쪽
// 그리기는 SetupScreen(st 를 받는 쪽)을 실제로 그려(renderToStaticMarkup) 나온 HTML 에서 잰다. 「반영 뒤 점검 값이 달라진다」는 뒤 판(T-1838) 몫.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';
import { renderHTML, innerOf, tagWith, textOf } from './render-helpers.js';

const FILE = 'web/src/school/SchoolSetup.jsx';
const src = fs.readFileSync(new URL(`../${FILE}`, import.meta.url), 'utf8');

// 서버 /school-setup/status 꼴(steps 7 · checks · issueTotal · ready · similar)
const status = ({ classes = 3, loads = 5, issues = [] } = {}) => {
  const steps = [
    { no: 1, key: 'school', count: 2, extra: { classes }, done: true },
    { no: 2, key: 'rooms', count: 0, optional: true },
    { no: 3, key: 'roster', count: 0, optional: true },
    { no: 4, key: 'loads', count: loads, done: loads > 0 },
    { no: 5, key: 'pins', count: 0, optional: true },
    { no: 6, key: 'check', count: issues.length, unchecked: !(classes && loads), done: false },
    { no: 7, key: 'generate', count: 0, empty: true, done: false },
  ];
  const checks = issues.map((k, i) => ({ key: k, count: 1, items: [{ id: i + 1, name: `가선생${i}` }] }));
  return { term: { id: 1, year: 2027, semester: 1 }, steps, checks, issueTotal: issues.length, ready: !!(classes && loads), similar: [] };
};
const draw = (st) => renderHTML(FILE, { exportName: 'SetupScreen', props: { P: '/orgs/3', st, err: '', load() {}, goOld() {} } });

test('학교 자료 넣기는 전체 받기·올리기와 점검 결과가 맨 위다', async () => {
  const html = await draw(status());
  const iOne = html.indexOf('data-testid="school-one-line"');
  const iWhole = html.indexOf('data-testid="whole-panel"');
  const iCheck = html.indexOf('data-testid="setup-check"');
  assert.ok(iOne >= 0 && iWhole > iOne && iCheck > iWhole, '한 줄 → 한 파일 패널 → 점검 결과 차례');
  const whole = innerOf(html, 'data-testid', 'whole-panel');
  assert.ok(tagWith(whole, 'data-testid', 'whole-down') && tagWith(whole, 'data-testid', 'whole-pick'), '전체 양식 받기·전체 올리기');
  assert.ok(tagWith(html, 'data-testid', 'go-generate'), '생성 화면 가는 단추');
});

test('단계 카드·7번 생성 카드를 걷었다(그린 화면에도 소스에도 없다)', async () => {
  const html = await draw(status());
  assert.doesNotMatch(html, /data-testid="setup-step-/, '단계 카드 자리 없음');
  assert.doesNotMatch(src, /function StepCard|setup-step-generate|setup-step-check|\bSTEPS\b|wideAbove/);
  // 단계 번호(「6. 넣은 것 확인」 꼴)를 안 단다
  assert.ok(!textOf(html).includes(`6. ${t('school.setup_step.check')}`));
  assert.ok(!textOf(html).includes(`7. ${t('school.setup_step.generate')}`));
  // 시수표 탭이 빌려 쓰는 두 부품은 남는다
  assert.match(src, /export function PickFile\(/);
  assert.match(src, /export function WidePanel\(/);
});

test('점검 결과는 번호 없는 패널로 늘 보인다 — 자료가 덜 들어도 「안 봄」 없이 센다', async () => {
  // 반·시수표가 아직 없는 학교(옛 화면은 「아직 확인할 자료가 없어요」로 감췄다)
  const empty = await draw(status({ classes: 0, loads: 0, issues: ['no_homeroom'] }));
  const box = innerOf(empty, 'data-testid', 'setup-check');
  assert.ok(box, '패널이 그려짐');
  assert.ok(textOf(box).includes(t('school.setup_check.title')));
  assert.equal(tagWith(empty, 'data-testid', 'check-nothing'), null, '「안 봄」 줄 없음');
  assert.ok(tagWith(box, 'data-testid', 'check-issues'), '건수 줄');
  assert.ok(tagWith(box, 'data-testid', 'check-item-no_homeroom'), '항목 줄');
  assert.ok(textOf(box).includes(t('school.wizard_check.not_ready')), '덜 찬 알림');
  // 다 찬 학교 · 문제 0
  const ok = await draw(status());
  assert.ok(tagWith(innerOf(ok, 'data-testid', 'setup-check'), 'data-testid', 'check-ok'));
});

test('시작 카드(반 0개)는 한 파일 패널 안쪽에 있고, 반이 있으면 없다', async () => {
  const none = await draw(status({ classes: 0 }));
  const whole = innerOf(none, 'data-testid', 'whole-panel');
  const card = innerOf(whole, 'data-testid', 'start-card');
  assert.ok(card, '패널 안쪽에 시작 카드');
  assert.ok(textOf(card).includes(t('school.start.title')));
  assert.ok(tagWith(card, 'data-testid', 'wide-panel'), '가로표 한 장 받기·올리기');
  assert.equal((none.match(/data-testid="wide-panel"/g) || []).length, 1, '가로표 패널은 한 번만');
  assert.ok(none.indexOf('data-testid="start-card"') < none.indexOf('data-testid="setup-check"'));
  const has = await draw(status({ classes: 3 }));
  assert.equal(tagWith(has, 'data-testid', 'start-card'), null);
  assert.equal(tagWith(has, 'data-testid', 'wide-panel'), null);
});
