// T-1853 C3b — 생성 설정 화면 조립: 줄 카드 하나 · 더 보기 · 저장 본문은 화면 상태 전체.
// 「열어서 아무것도 안 고치고 그대로 저장해도 저장값(과 생성 재료)이 같다」를 순수·그리기·서버 왕복 세 겹으로.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { ROWS, GROUP, readRow, writeRow, saveBody, changedRowCount, resetRows, leadRules, secondBandRule } from '../web/src/rules/rows.js';
import { RULE_TEXT } from '../web/src/rules/ruleText.js';
import { PARAM_DEFAULT } from '../web/src/rules/paramDefault.js';
import { PARAM_SPEC } from '../web/src/rules/extra.js';
import { renderHTML } from './render-helpers.js';
import { cleanupOrgs } from './sec-helpers.js';
import { t } from '../shared/text/index.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

// 학교 저장값 꼴(지어낸 값) — 빈 설정 · 기본을 글자로 · 짝 둘 다 「강하게」+한도 3 · 몰기+하루 상한+진도 교과 · 켜기 셋 + off · 묶음 가중
const SHAPES = {
  empty: {},
  literalDefault: { ruleBand: { lunchBreak: '거의필수' }, params: { maxConsec: 6 } },
  pairsStrong: { ruleBand: { cycleSpread: '거의필수', subjAdjacent: '거의필수', consecutive: '거의필수', prefConsec: '거의필수' }, params: { maxConsec: 3 } },
  packed: { params: { teacherDayMode: '몰기', maxPerDay: 4, roundSubjects: [3, 1] } },
  optionsOff: { options: { roomClassSplit: true, oneSubjectDay: true, roomDaySplit: true }, off: ['cycleSpread', 'prefConsec'], bands: { 중요: 33 }, tierMult: { 1: 2 } },
};

// 화면이 여는 대로: 받은 저장값을 상태로 두고, 줄마다 읽은 값을 그대로 다시 써도(고르개를 건드렸다 같은 값으로) 상태가 안 바뀐다
const touchAll = (w) => ROWS.reduce((acc, r) => writeRow(acc, r, readRow(r, acc)), w);

test('C3b: 열어서 그대로 저장 — 저장 본문이 받은 저장값과 글자째 같다(꼴 다섯)', () => {
  for (const [name, w] of Object.entries(SHAPES)) {
    assert.deepEqual(saveBody(touchAll(w)), w, name);
    assert.deepEqual(saveBody(w), w, name);
  }
});

test('C3b: 저장 본문은 상태 전체 — 접힌 줄 값·숨은 줄 값·off·모르는 묶음 가중이 다 실린다', () => {
  const amBalance = ROWS.find((r) => r.id === 'amBalance');
  assert.equal(amBalance.group, GROUP.MORE);
  const w = writeRow(SHAPES.optionsOff, amBalance, { params: { amTolerance: 5 } });
  const body = saveBody(w);
  assert.equal(body.params.amTolerance, 5, '접힌 줄 값');
  assert.deepEqual(body.off, ['cycleSpread', 'prefConsec'], 'off 유지');
  assert.deepEqual(body.options, SHAPES.optionsOff.options, '켜기 유지');
  assert.deepEqual(body.bands, { 중요: 33 });
  assert.deepEqual(body.tierMult, { 1: 2 });
  // 옛 회피 칸만 뺀다(서버가 버리고 저장값 쪽을 지킨다)
  assert.deepEqual(saveBody({ avoid: { 5: [] }, params: { maxConsec: 4 } }), { params: { maxConsec: 4 } });
});

test('C3b: 「바꾼 줄 n개」·「기본값으로」', () => {
  assert.equal(changedRowCount({}), 0);
  assert.equal(changedRowCount(SHAPES.literalDefault), 0, '기본을 글자로 적어도 바꾼 줄 아님');
  assert.equal(changedRowCount(SHAPES.optionsOff), 5); // 켜기 셋 + 같은 교과 고르개 + 연속 수업 고르개
  assert.deepEqual(resetRows(SHAPES.optionsOff), { bands: { 중요: 33 }, tierMult: { 1: 2 } });
});

test('C3b: 세부값 기본은 한 곳 — extra.js 자리표시 기본이 paramDefault.js 와 같다', () => {
  for (const [k, m] of Object.entries(PARAM_SPEC)) assert.equal(m.def, PARAM_DEFAULT[k], k);
  assert.deepEqual(Object.keys(PARAM_SPEC).sort(), Object.keys(PARAM_DEFAULT).sort());
});

const card = (props) => renderHTML('web/src/rules/SoftSettings.jsx', { exportName: 'SoftCard', props: { onChange() {}, onMore() {}, onSave() {}, onReset() {}, ...props } });
const rowsIn = (html) => [...html.matchAll(/data-rule-row="([^"]+)"/g)].map((m) => m[1]);
const ids = (g) => ROWS.filter((r) => r.group === g).map((r) => r.id);

test('C3b 그리기: 카드 하나 · 늘 보임 여섯 · 더 보기 닫힘 · 저장 단추 하나', async () => {
  const html = await card({ weights: {}, signals: { gather: false, sync: false, rooms: false } });
  assert.deepEqual(rowsIn(html), ids(GROUP.ALWAYS), '닫힘 + 신호 없음 = 여섯 줄');
  assert.equal(html.match(/data-testid="soft-card"/g).length, 1);
  assert.equal(html.match(/data-testid="soft-save"/g).length, 1, '저장 단추 하나');
  assert.ok(!html.includes(t('rules.detail.title')) && !html.includes(t('rules.detail.save')), '세부값 카드 없음');
  assert.ok(html.includes(`>${t('rules.rowui.more')}<`));
  assert.ok(!html.includes('data-testid="soft-changed-n"'));
  // 세부값 칸은 그 줄 옆 — 연속 수업 줄 안에 한도 칸, 선생님마다 안내
  const consec = html.slice(html.indexOf('data-row-line="consec"'), html.indexOf('data-row-line="sameSubject"'));
  assert.ok(consec.includes('data-param="maxConsec"') && consec.includes(t('rules.detail.default_ph', { 값: 6 })), '한도 칸');
  assert.ok(consec.includes('data-per-teacher="consec"'));
  assert.ok(html.includes('data-per-teacher="teacherDay"'), '선생님 요일 줄에도 명단 안내');
  assert.ok(!html.includes('data-param="maxPerDay"'), '몰기가 아니면 하루 상한 칸 숨김');
});

test('T-1854 그리기: 고르개 줄에 세기 고르개가 그려지고, 딸린 쪽 세기가 기본과 다를 때만 둘째가 붙는다', async () => {
  const sig = { gather: false, sync: false, rooms: false };
  const html = await card({ weights: {}, signals: sig });
  for (const id of ['consec', 'sameSubject', 'teacherDay']) {
    const name = t(ROWS.find((r) => r.id === id).textKey);
    assert.ok(html.includes(`aria-label="${t('rules.rowui.band_label', { 줄: name })}"`), `${id} 주 세기 고르개`);
  }
  const w2 = { ruleBand: { consecutive: '거의필수' } };
  const html2 = await card({ weights: w2, signals: sig });
  assert.equal(secondBandRule('consec', w2), 'consecutive');
  assert.ok(html2.includes(`aria-label="${t('rules.rowui.band_label_rule', { 규칙: RULE_TEXT.consecutive[0] })}"`), '둘째 세기 고르개');
  assert.ok(!html.includes(`aria-label="${t('rules.rowui.band_label_rule', { 규칙: RULE_TEXT.consecutive[0] })}"`), '기본이면 둘째 없음');
});

test('T-1854: 세기를 바꾸면 그 줄 저장값만 바뀌고, 그대로 저장하면 같다', () => {
  for (const id of ['consec', 'sameSubject', 'teacherDay']) {
    const row = ROWS.find((r) => r.id === id);
    const lead = leadRules(row, {})[0];
    const before = SHAPES.packed;
    const cur = readRow(row, before).bands[lead];
    assert.deepEqual(writeRow(before, row, { bands: { [lead]: cur } }), before, `${id} 그대로`);
    const after = writeRow(before, row, { bands: { [lead]: '거의필수' } });
    assert.equal(after.ruleBand[lead], '거의필수');
    assert.deepEqual({ ...after, ruleBand: undefined }, { ...before, ruleBand: undefined }, `${id} 다른 칸은 그대로`);
    assert.deepEqual(Object.keys(after.ruleBand), [lead]);
  }
});

test('C3b 그리기: 쓰는 학교 줄 — 신호 켬·신호 못 받음·값 바꿈이면 보인다', async () => {
  const on = rowsIn(await card({ weights: {}, signals: { gather: true, sync: false, rooms: true } }));
  assert.deepEqual(on, [...ids(GROUP.ALWAYS), 'gatherSingles', 'roomClassSplit', 'roomDaySplit']);
  const none = rowsIn(await card({ weights: {} }));
  assert.deepEqual(none, [...ids(GROUP.ALWAYS), ...ids(GROUP.USED)], '신호를 못 받으면 보이는 쪽');
  const set = rowsIn(await card({ weights: { params: { roundSubjects: [2] } }, signals: { gather: false, sync: false, rooms: false } }));
  assert.deepEqual(set, [...ids(GROUP.ALWAYS), 'roundSync'], '값이 기본과 다르면 신호 없어도');
});

test('C3b 그리기: 더 보기 — 바꾼 것 n개 · 열면 여덟 줄', async () => {
  const w = { options: { oneSubjectDay: true }, params: { amTolerance: 1 }, off: ['prefConsec'] };
  const shut = await card({ weights: w, signals: {} });
  assert.ok(shut.includes(t('rules.rowui.more_n', { 수: 2 })));
  assert.ok(shut.includes(t('rules.rowui.changed_n', { 수: 3 })));
  const open = await card({ weights: w, signals: {}, more: true });
  assert.deepEqual(rowsIn(open).filter((id) => ids(GROUP.MORE).includes(id)), ids(GROUP.MORE));
  assert.ok(open.includes(`>${t('rules.rowui.less')}<`));
  assert.ok(open.includes('data-param="amTolerance"') && open.includes('data-param="dailySubjectCap"'));
  assert.ok(open.includes('data-per-teacher="oneSubjectDay"'));
});

test('C3b 서버 왕복: 열어서(GET) 그대로 저장(PUT saveBody)해도 저장값·생성 재료가 같다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (tt) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `s${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('adm',$1,$2,FALSE) RETURNING id`, [`${tag}-adm`, hash])).rows[0].id;
  await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [org, u]);
  await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2)`, [org]);
  const subj = (await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1,'가상교과') RETURNING id`, [org])).rows[0].id;
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  tt.after(async () => { server.close(); await cleanupOrgs(pool, org, tag); await pool.end(); });
  let cookie = '';
  let csrf = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    const json = await res.json().catch(() => null);
    if (json?.csrf) csrf = json.csrf;
    return { status: res.status, json };
  };
  await call('GET', '/api/auth/session');
  assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-adm`, password: 'pw-test-1234' })).status, 200);
  const P = `/api/orgs/${org}`;
  const shapes = { ...SHAPES, packed: { params: { ...SHAPES.packed.params, roundSubjects: [Number(subj)] } } };
  for (const [name, w] of Object.entries(shapes)) {
    await pool.query(`UPDATE org SET soft_weights = $2::jsonb WHERE id = $1`, [org, JSON.stringify(w)]);
    const before = (await call('GET', `${P}/gen/input`)).json;
    const opened = (await call('GET', `${P}/soft-weights`)).json.weights;
    const put = await call('PUT', `${P}/soft-weights`, { weights: saveBody(touchAll(opened)) });
    assert.equal(put.status, 200, name);
    const stored = (await pool.query(`SELECT soft_weights FROM org WHERE id = $1`, [org])).rows[0].soft_weights;
    assert.deepEqual(stored, w, `${name}: 저장값 같음`);
    const after = (await call('GET', `${P}/gen/input`)).json;
    assert.deepEqual(after.weights, before.weights, `${name}: 생성 재료 weights`);
    assert.deepEqual(after.levels, before.levels, `${name}: 생성 재료 levels`);
  }
});

// T-1856 — 좁은 폭(390px)에서 줄이 화면 밖으로 안 나간다: 줄 바깥·이름·고르개 묶음 Group 은 줄바꿈 가능이어야 한다.
test('T-1856: 줄 부품의 Group 은 nowrap 이 아니다(고르개 묶음이 줄바꿈 가능)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../web/src/rules/RuleRow.jsx', import.meta.url), 'utf8');
  assert.ok(!/wrap="nowrap"/.test(src), 'RuleRow 에 wrap="nowrap" 없음');
  assert.match(src, /<Group gap=\{6\} wrap="wrap">\s*<SegmentedControl/, '고르개 묶음 wrap');
  assert.match(src, /<Group justify="space-between" wrap="wrap" data-rule-row/, '줄 바깥 wrap');
});
