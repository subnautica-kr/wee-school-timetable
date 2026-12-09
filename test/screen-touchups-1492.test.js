// T-1492 화면 잔손 묶음 — 학교 기본·전담 탭 한 줄 · 칸 폭 · 기능 스위치 글자 연결 · 겹친 문구 · 「그대로 둬요」 길 · 서버 로그
// T-1503: 소스 글자 대조 대신 화면을 실제로 그려(renderToStaticMarkup) 나온 HTML 에서 잰다 — test/render-helpers.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../shared/text/index.js';
import { ROLE } from '../shared/codes.js';
import { renderHTML, skipStates, innerOf, tagWith, textOf } from './render-helpers.js';

const ADMIN = { role: ROLE.ORG_ADMIN, orgId: 3 };

test('㉔ 학교 기본·전담·비교과 탭에도 한 줄(그린 탭 머리에 그 문구가 나온다)', async () => {
  for (const [k, id] of [['basic', 'basic-one-line'], ['spec', 'spec-one-line']]) {
    const line = t(`school.oneline.${k}`);
    assert.ok(line.length > 10, k);
    const html = await renderHTML('web/src/school/SchoolPage.jsx', { props: { user: ADMIN }, hash: `#/school/${k}` });
    const box = innerOf(html, 'data-testid', id);
    assert.ok(box, `${id} 가 그려짐`);
    assert.ok(textOf(box).includes(line), `${id} 에 한 줄 문구`);
    assert.ok(tagWith(box, 'data-testid', `${id}-help`), `${id} 도움말 단추`);
  }
});

const PREVIEW = {
  ok: 1, unread: 1, blankTeacher: 0, names: {},
  rows: [
    { line: 2, ok: true, teacher: '가선생', subject: '국어', target: '1-1', hours: 4, block: 2 },
    { line: 3, ok: false, teacher: '', subject: '수학', target: '1-2', hours: 3, block: 1, reason: '교사 없음' },
  ],
};

test('㉕ 시수표 올리기 미리보기: 반·시수·연강 칸은 줄바꿈 없이 · 좁은 폭은 표 안에서만 민다', async () => {
  const html = await renderHTML('web/src/school/LoadUpload.jsx', { props: { P: '/orgs/3' }, seed: { 'LoadUpload.jsx': [PREVIEW] } });
  const nowrap = (tag) => (html.match(new RegExp(`<${tag}[^>]*style="[^"]*white-space:nowrap[^"]*"[^>]*>`, 'g')) || []).length;
  assert.equal(nowrap('th'), 3, '머리 셋(반·시수·연강)');
  assert.equal(nowrap('td'), 3 * PREVIEW.rows.length, '줄마다 칸 셋');
  // 어느 칸인지 — 머리 th 순서로 구한 반·시수·연강 열 번호와 줄마다 nowrap td 의 열 번호가 같다
  const cells = (row, tag) => [...row.matchAll(new RegExp(`<${tag}(\\s[^>]*)?>`, 'g'))].map((m) => /white-space:nowrap/.test(m[1] || ''));
  const heads = cells(html.match(/<thead[\s\S]*?<\/thead>/)[0], 'th');
  const wantCols = heads.map((w, i) => (w ? i : -1)).filter((i) => i >= 0);
  assert.equal(heads.length, 8, '머리 여덟 칸');
  const rowsHtml = [...html.match(/<tbody[\s\S]*?<\/tbody>/)[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  assert.equal(rowsHtml.length, PREVIEW.rows.length);
  for (const r of rowsHtml) {
    const tds = cells(r, 'td');
    assert.equal(tds.length, heads.length, '본문 칸 수 = 머리 칸 수');
    assert.deepEqual(tds.map((w, i) => (w ? i : -1)).filter((i) => i >= 0), wantCols, 'nowrap 본문 칸이 머리의 반·시수·연강과 같은 열');
  }
  // 줄바꿈 막은 머리가 바로 그 셋인지
  for (const k of ['col_class', 'col_hours', 'col_block']) {
    assert.match(html, new RegExp(`<th[^>]*white-space:nowrap[^>]*>${t(`school.load_upload.${k}`)}</th>`), k);
  }
  // 표는 native 가로 밀기 그릇(최소 폭 0) 바로 안에 있다
  assert.match(html, /<div style="--table-min-width:0rem;--table-overflow:auto" class="[^"]*mantine-TableScrollContainer-scrollContainer"><div class="[^"]*scrollContainerInner"><table [^>]*data-with-table-border="true"/);
  assert.doesNotMatch(html, /mantine-ScrollArea/, 'native — 덧그린 스크롤 막대 없음');
});

test('⑲ 기능 스위치: 글자를 눌러도 켜진다(이름 글자가 label for = Switch input id)', async () => {
  const html = await renderHTML('web/src/settings/FeatureBoard.jsx', { props: { P: '/orgs/3', admin: true }, seed: { 'FeatureBoard.jsx': [{}] } });
  const inputs = [...html.matchAll(/<input[^>]*id="(feat-switch-[^"]+)"[^>]*role="switch"[^>]*>/g)].map((m) => m[1]);
  assert.ok(inputs.length >= 3, `스위치 ${inputs.length}개`);
  for (const id of inputs) {
    const key = id.replace('feat-switch-', '');
    const card = innerOf(html, 'data-testid', `feat-${key}`);
    assert.ok(card, `카드 ${key}`);
    // 카드 이름 글자가 cursor:pointer label 로 그 스위치를 가리킨다
    const nameLabel = card.match(new RegExp(`<label style="cursor:pointer[^"]*"[^>]*for="${id}"[^>]*>([^<]+)</label>`));
    assert.ok(nameLabel && nameLabel[1].trim(), `${key} 이름 label`);
  }
  // 교직원(읽기만)엔 스위치도 label 도 없다
  const staff = await renderHTML('web/src/settings/FeatureBoard.jsx', { props: { P: '/orgs/3', admin: false }, seed: { 'FeatureBoard.jsx': [{}] } });
  assert.doesNotMatch(staff, /feat-switch-/);
  // 카드는 실제로 그려졌다 — 기능 이름 글자가 나온다
  const firstKey = inputs[0].replace('feat-switch-', '');
  const adminName = innerOf(html, 'data-testid', `feat-${firstKey}`).match(/<label[^>]*>([^<]+)<\/label>/)[1].trim();
  const staffCard = innerOf(staff, 'data-testid', `feat-${firstKey}`);
  assert.ok(staffCard, '교직원 쪽에도 카드가 그려짐');
  assert.ok(textOf(staffCard).includes(adminName), '교직원 카드에 기능 이름 글자');
});

test('⑧ 새 이름 줄이 말한 이름은 줄별 「찾지 못했어요」에서 뺀다', async () => {
  const pv = {
    add: 1, change: 0, same: 0, remove: 0, names: { teachers: ['새선생'] },
    errors: [
      { line: 3, col: '교사', msg: '찾지 못했어요', unknown: { value: '새선생' } },
      { line: 4, col: '교과', msg: '찾지 못했어요', unknown: { value: '없는과목' } },
    ],
  };
  const html = await renderHTML('web/src/school/SchoolSetup.jsx', { exportName: 'WidePanel', props: { S: '/orgs/3/school-setup', P: '/orgs/3', onChanged() {} }, seed: { 'SchoolSetup.jsx': [pv] } });
  const box = textOf(innerOf(html, 'data-testid', 'wide-preview'));
  assert.ok(textOf(innerOf(html, 'data-testid', 'wide-new-names')).includes('새선생'), '새 이름 줄엔 나온다');
  const line = (x) => t('school.wizard_msg.error_line', { 줄: x.line, 칸: x.col, 사유: x.msg });
  assert.ok(!box.includes(line(pv.errors[0])), '새 이름으로 말한 줄은 빠진다');
  assert.ok(box.includes(line(pv.errors[1])), '다른 못 찾은 줄은 남는다');
});

test('⑨ 시수표 탭 올리기 길에도 「파일에 없는 줄은 그대로 둬요」가 나온다', async () => {
  assert.match(t('school.wide_up.untouched', { 줄: 3, 칸: 4 }), /파일에 없는 줄 3개\(4칸\)는 그대로 둬요/);
  // 시수표 탭(LoadUpload)이 반 고르기 양식을 받아 넘긴 파일(seed) → 가로표 패널 미리 보기에 「그대로 둬요」
  const loadSeed = skipStates(10, { name: 'loads-wide.xlsx' }); // 앞 열 개는 원래 첫 값 · 11번째 useState = seed
  const html = await renderHTML('web/src/school/LoadUpload.jsx', {
    props: { P: '/orgs/3' },
    seed: { 'LoadUpload.jsx': loadSeed, 'SchoolSetup.jsx': [{ add: 1, change: 0, same: 0, remove: 0, untouched: { lines: 3, rows: 4 } }] },
  });
  assert.ok(tagWith(html, 'data-testid', 'load-redirect'), '넘김 안내');
  const panel = innerOf(html, 'data-testid', 'wide-panel');
  assert.ok(panel, '가로표 패널이 시수표 탭 안에 그려짐');
  assert.equal(textOf(innerOf(panel, 'data-testid', 'wide-untouched')), t('school.wide_up.untouched', { 줄: 3, 칸: 4 }));
  assert.equal(tagWith(panel, 'data-testid', 'wide-pick'), null, 'bare — 패널 자체 고르기 단추는 없음');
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
