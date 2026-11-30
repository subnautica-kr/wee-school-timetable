// T-1359 우리 학교 낱말 — 학교마다 부르는 말이 갈리는 낱말(보결·교과·특별실·근태·차시)을 학교 설정으로 고른다.
// 문구 원문엔 {낱말:기본}(조사) 만 쓰고, 그릴 때 학교 값으로 채운다. 기본값이면 글자가 그대로다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { AREAS, t, 값이름, setSchoolWords, schoolWord, cleanWords, wordBase, wordChoices, WORD_SLOTS, termsOf, varsOf, fillWords } from '../shared/text/index.js';
import { allPhrases } from '../scripts/text-scan.js';

const HAS_DB = !!process.env.DATABASE_URL;
const rawOf = (key) => { const [a, g, u] = key.split('.'); return AREAS[a][g][u]; };
// {낱말:기본}(조사) 꼴이 든 문구 키 하나(변수 없는 것) — 시험이 문구를 베껴 쥐지 않게 키를 찾아 쓴다
const keyWith = (base, pair) => allPhrases().find((p) => p.s.includes(`{낱말:${base}}(${pair})`) && varsOf(p.s).length === 0)?.key;

test('우리 학교 낱말: 다섯 칸 · 첫 값이 기본 · 고를 수 있는 말', () => {
  assert.deepEqual(WORD_SLOTS, ['보결', '교과', '특별실', '근태', '차시']);
  for (const b of WORD_SLOTS) assert.equal(wordChoices(b)[0], b, `${b} 의 첫 값은 기본`);
  assert.deepEqual(wordChoices('교과'), ['교과', '과목']);
  assert.deepEqual(wordChoices('보결'), ['보결', '대강', '보강']);
  assert.deepEqual(cleanWords({ 교과: '과목', 보결: '아무말', 엉뚱: '과목', 근태: '근무 기록' }), { 교과: '과목', 근태: '근무 기록' });
  assert.deepEqual(cleanWords(null), {});
  assert.equal(wordBase('대강'), '보결');
  assert.equal(wordBase('국어'), '국어');
  assert.deepEqual(termsOf('[[{낱말:보결}]]과 [[시수]]'), ['보결', '시수']);
  assert.deepEqual(varsOf('{이름} {낱말:교과}(을/를)'), ['이름'], '{낱말:…} 은 넘길 변수가 아니다');
});

test('우리 학교 낱말: 문구 원문엔 다섯 낱말을 맨글자로 쓰지 않는다(비교과는 다른 낱말)', () => {
  const bad = [];
  const RE = /(^|[^가-힣{])(보결|교과|특별실|근태|차시)/;
  for (const p of allPhrases()) {
    const s = p.s.replace(/\{낱말:[^{}]+\}/g, '').replace(/\{[^{}]*\}/g, '');
    if (RE.test(s)) bad.push(`${p.key}: ${p.s}`);
  }
  assert.deepEqual(bad, [], '새 문구도 {낱말:기본}(조사) 로 적는다');
});

test('우리 학교 낱말: 기본값이면 글자 그대로 · 고르면 바뀌고 조사가 받침에 맞는다', (tt) => {
  tt.after(() => setSchoolWords({}));
  const kSubj = keyWith('교과', '을/를');
  const kSub = keyWith('보결', '을/를');
  const kAtt = keyWith('근태', '을/를');
  const kRoom = keyWith('특별실', '을/를');
  assert.ok(kSubj && kSub && kAtt && kRoom, '시험할 문구가 있다');

  setSchoolWords({});
  // 기본: {낱말:기본}(조사) 를 기본 낱말 + 그 받침 조사로 바꾼 것과 같다(= 옛 원문)
  for (const k of [kSubj, kSub, kAtt, kRoom]) {
    const want = rawOf(k).replace(/\{낱말:교과\}\(을\/를\)/g, '교과를').replace(/\{낱말:보결\}\(을\/를\)/g, '보결을')
      .replace(/\{낱말:근태\}\(을\/를\)/g, '근태를').replace(/\{낱말:특별실\}\(을\/를\)/g, '특별실을');
    assert.equal(t(k), fillWords(want).replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1'), k);
    assert.ok(!t(k).includes('{낱말'), k);
  }
  assert.ok(t(kSubj).includes('교과를'));
  assert.equal(값이름('pin.target_kind', '특별실'), '특별실');
  assert.equal(schoolWord('교과'), '교과');

  setSchoolWords({ 교과: '과목', 보결: '대강', 근태: '근무 기록', 특별실: '특별교실', 차시: '교시' });
  assert.ok(t(kSubj).includes('과목을'), t(kSubj));
  assert.ok(!t(kSubj).includes('과목를'));
  assert.ok(!t(kSubj).includes('교과를'));
  assert.ok(t(kSub).includes('대강을'), t(kSub));
  assert.ok(t(kAtt).includes('근무 기록을'), t(kAtt));
  assert.ok(t(kRoom).includes('특별교실을'), t(kRoom));
  assert.equal(값이름('pin.target_kind', '특별실'), '특별교실', '저장 값 이름표도 따라간다');
  // 조사 넷(을/를·이/가·은/는·과/와) — 받침 있는 말(과목)과 없는 말(교과)
  const tx = (s) => fillWords(s);
  assert.equal(tx('{낱말:교과}(을/를) {낱말:교과}(이/가) {낱말:교과}(은/는) {낱말:교과}(과/와)'), '과목을 과목이 과목은 과목과');
  setSchoolWords({ 보결: '보강', 특별실: '특별교실' });
  assert.equal(tx('{낱말:보결}(이/가) {낱말:특별실}(을/를) {낱말:특별실}(과/와) {낱말:교과}(을/를)'), '보강이 특별교실을 특별교실과 교과를');
  setSchoolWords({});
  assert.equal(tx('{낱말:보결}(이/가) {낱말:특별실}(을/를) {낱말:교과}(과/와)'), '보결이 특별실을 교과와');
});

test('경로: 우리 학교 낱말 저장·불러오기 · 고를 수 없는 말은 400 · 관리자만', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (tt) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const { cleanupOrgs } = await import('./sec-helpers.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `sw${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const mk = async (login, role) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [login, `${tag}-${login}`, hash])).rows[0].id;
    await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,$3)`, [org, u, role]);
  };
  await mk('adm', '기관관리자');
  await mk('stf', '교직원');
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  tt.after(async () => { server.close(); await cleanupOrgs(pool, [org], tag); await pool.end(); });
  const client = async (login) => {
    let cookie = ''; let csrf = '';
    const call = async (method, path, body) => {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      let json = null; try { json = await res.json(); } catch { /* 본문 없음 */ }
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    await call('GET', '/api/auth/session');
    assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-${login}`, password: 'pw-test-1234' })).status, 200);
    return call;
  };
  const P = `/api/orgs/${org}/org/config`;
  const adm = await client('adm');

  assert.deepEqual((await adm('GET', P)).json.words, {}, '처음엔 비어 기본 낱말');
  const put = await adm('PUT', P, { words: { 교과: '과목', 보결: '대강' } });
  assert.equal(put.status, 200);
  assert.deepEqual(put.json.words, { 교과: '과목', 보결: '대강' });
  await adm('PUT', P, { limits: { periods: 9 } }); // 다른 칸 저장에 안 날아간다
  assert.deepEqual((await adm('GET', P)).json.words, { 교과: '과목', 보결: '대강' });
  assert.equal((await adm('PUT', P, { words: { 교과: '국어' } })).status, 400, '고를 수 없는 말');
  assert.equal((await adm('PUT', P, { words: { 엉뚱: '과목' } })).status, 400, '모르는 칸');
  assert.equal((await adm('PUT', P, { words: { 교과: '교과' } })).status, 200, '기본으로 되돌리기');
  assert.deepEqual((await adm('GET', P)).json.words, { 교과: '교과' });

  const stf = await client('stf');
  assert.deepEqual((await stf('GET', P)).json.words, { 교과: '교과' }, '교직원도 읽는다(화면 글에 쓰려고)');
  assert.notEqual((await stf('PUT', P, { words: { 교과: '과목' } })).status, 200, '바꾸기는 관리자만');
  assert.deepEqual((await adm('GET', P)).json.words, { 교과: '교과' });
});

test('우리 학교 낱말: 파일을 먼저 읽은 뒤 낱말을 바꿔도 문구 표가 따라간다(liveText)', async (tt) => {
  tt.after(() => setSchoolWords({}));
  const { RULE_TEXT } = await import('../web/src/rules/ruleText.js');
  const { PARAM_SPEC } = await import('../web/src/rules/extra.js');
  const { orderLine } = await import('../shared/feature-guide.js');
  const { PITCH } = await import('../shared/feature-pitch.js');
  const { GLOSSARY } = await import('../shared/text/index.js');
  const { stepLabel } = await import('../web/src/school/setupSteps.js');
  const snap = () => JSON.stringify([RULE_TEXT, PARAM_SPEC, PITCH, GLOSSARY, orderLine(new Proxy({}, { get: () => true }))]);

  setSchoolWords({});
  const base = snap();
  assert.ok(RULE_TEXT.subjAdjacent[0].includes('교과'), RULE_TEXT.subjAdjacent[0]);
  assert.ok('보결' in GLOSSARY && !('대강' in GLOSSARY));

  setSchoolWords({ 교과: '과목', 보결: '대강', 특별실: '특별교실' });
  assert.ok(RULE_TEXT.subjAdjacent[0].includes('과목'), RULE_TEXT.subjAdjacent[0]);
  assert.ok(!RULE_TEXT.subjAdjacent[0].includes('교과'));
  assert.ok('대강' in GLOSSARY && !('보결' in GLOSSARY), '풀이 표제어가 고른 낱말');
  assert.ok(!GLOSSARY['시수'].includes('{낱말'), '풀이 자리 표시가 채워진다');
  assert.ok(GLOSSARY['시수'].includes('과목'), GLOSSARY['시수']);
  assert.equal(stepLabel({ key: 'rooms', label: '특별실' }), '특별교실', '단계 카드 제목(서버가 준 label 이 옛 낱말이어도)');
  const changed = snap();
  assert.notEqual(changed, base);
  assert.ok(!changed.includes('{낱말'));

  setSchoolWords({});
  assert.equal(snap(), base, '기본값으로 되돌리면 원래대로');
  assert.equal(stepLabel({ key: 'rooms' }), '특별실');
});
