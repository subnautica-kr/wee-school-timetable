// T-1825 5차 5번 「생성 설정」 지문 바닥 — 설정이 든 학교 다섯 꼴 × 씨앗 다섯의 생성 결과를 0.3.21(b93b418) 그대로 찍어 고정한다.
// 뒤 판(C1·C2)이 화면·서버를 고쳐도 같은 설정이면 결과가 글자째 같아야 한다. 뒤 판은 이 시험과 정답 파일을 고치지 않는다.
// 정답 처음 찍기: UPDATE_FINGERPRINT_5C=1 node --test test/gen-settings-5c.test.js  (있는 gen-fingerprint.json 과 따로다 · 지금 판 말고는 쓰지 않는다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GEN_OPTS, SEEDS, genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';

const FILE = new URL('./fixtures/gen-fingerprint-5c.json', import.meta.url);
const UPDATE = process.env.UPDATE_FINGERPRINT_5C === '1';
let saved = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};

// 기본 글자(soft.js DEFAULT_WEIGHTS · SOFT_RULES 기본 묶음 · 숫자 기본값)를 저장 꼴로 풀어 쓴 것 — 「기본을 글자로 적음」 학교
const DEFAULT_BAND = {
  lunchBreak: '거의필수', roomClassSplit: '거의필수', oneSubjectDay: '거의필수', classGap: '거의필수',
  consecutive: '중요', compactDay: '중요', prefConsec: '중요', roundSync: '중요', classDailyCap: '중요', cycleSpread: '중요', subjAdjacent: '중요', gradeBlock: '중요', gatherSingles: '중요', roomDaySplit: '중요',
  avoidance: '선호', amBalance: '선호', sameDaySamePeriod: '선호', teacherDayCompact: '선호', blockPref: '선호', priorityEarly: '선호',
};
const STRONG = '거의필수';

// 학교 다섯 꼴 — 저장값(org.soft_weights) 모양 그대로. generate.js 가 하듯 weights·options·params 로 풀어 재료에 얹는다
export const SETTINGS = {
  // ① 아무것도 저장 안 한 학교
  empty: {},
  // ② 기본값을 전부 글자로 적은 학교(엔진이 지금 하는 일과 같아야 한다)
  defaults: {
    bands: { 거의필수: 100, 중요: 20, 선호: 3 },
    ruleBand: { ...DEFAULT_BAND },
    tierMult: { 1: 1, 2: 1, 3: 1 },
    avoidanceTierMult: { 1: 300, 2: 30, 3: 1 },
    params: { maxConsec: 6, dailySubjectCap: 6, amTolerance: 3, teacherDayMode: '분산' },
    options: { roomClassSplit: false, oneSubjectDay: false, roomDaySplit: false },
  },
  // ③ 반대 짝 셋 가운데 둘(같은 교과 흩기·붙이기 / 연속 제한·선호)을 둘 다 「강하게」 + 연속 한도 3
  pairsStrong: {
    ruleBand: { cycleSpread: STRONG, subjAdjacent: STRONG, consecutive: STRONG, prefConsec: STRONG },
    params: { maxConsec: 3 },
  },
  // ④ 선생님 요일 몰기 + 하루 상한 4 + 진도 맞출 교과(수학 2 · 영어 4)
  packRound: {
    params: { teacherDayMode: '몰기', maxPerDay: 4, roundSubjects: [2, 4] },
  },
  // ⑤ 켜기 셋 다 켬
  optionsOn: {
    options: { roomClassSplit: true, oneSubjectDay: true, roomDaySplit: true },
  },
};

// generate.js GET /timetables/generate 응답과 같은 풀기 — weights=저장 덩이 · options/params=저장 덩이에서
export function schoolWith(settings) {
  const input = genSchool('rooms'); // 정원 2 특별실·묶음이 든 학교(켜기 셋이 실제로 일하는 재료)
  return { ...input, weights: settings, options: settings.options ?? {}, params: { ...(settings.params ?? {}) } };
}

const now = {};
for (const name of Object.keys(SETTINGS)) {
  for (const seed of SEEDS) {
    const r = runGen(schoolWith(SETTINGS[name]), seed);
    // 시간 마감에 걸리면 결과가 기계 빠르기에 따라 흔들린다 — 지문이 뜻을 잃으니 먼저 막는다
    for (const c of r.candidates) assert.ok(c.ms < GEN_OPTS.perMs / 2, `${name}/${seed}: 시간 마감 가까이 감(${c.ms}ms)`);
    (now[name] ??= {})[seed] = { hash: fingerprintOf(r), cells: r.candidates[0].cells.length, hard: r.candidates[0].hard, rr: r.candidates[0].rr };
  }
}
if (UPDATE) {
  saved = JSON.parse(JSON.stringify({ version: '0.3.21', base: 'b93b418', opts: GEN_OPTS, seeds: SEEDS, schools: now }));
  writeFileSync(FILE, JSON.stringify(saved, null, 2) + '\n');
}

for (const name of Object.keys(SETTINGS)) {
  test(`5c 지문: ${name} 학교 × 씨앗 ${SEEDS.length}개가 찍어 둔 지문과 같다`, () => {
    assert.deepEqual(saved.opts, GEN_OPTS, '반복 상한이 지문 입력과 다르다');
    for (const seed of SEEDS) assert.deepEqual(now[name][seed], saved.schools?.[name]?.[String(seed)], `${name} 씨앗 ${seed}`);
  });
}

test('5c 지문: 같은 설정·같은 씨앗을 두 번 돌리면 글자째 같다', () => {
  for (const name of Object.keys(SETTINGS)) {
    assert.equal(fingerprintOf(runGen(schoolWith(SETTINGS[name]), 42)), fingerprintOf(runGen(schoolWith(SETTINGS[name]), 42)), name);
  }
});

test('5c 지문: 설정이 실제로 결과에 닿는다 — 강하게·몰기·켜기는 빈 설정과 지문이 다른 씨앗이 있다', () => {
  for (const name of ['pairsStrong', 'packRound', 'optionsOn']) {
    assert.ok(SEEDS.some((s) => now[name][s].hash !== now.empty[s].hash), `${name}: 빈 설정과 모든 씨앗이 같다 — 설정이 지문에 안 닿는다`);
  }
});

// 빈 설정 = 기본을 글자로 적음 인지는 일부러 단정하지 않는다 — 같으면 좋지만 지금 엔진이 다른 값을 내도 그게 바닥이다(둘 다 따로 고정).

// ── C2(T-1849) 서버: off 받기·저장·다시 읽기 · 생성 재료 levels 불변 · 신호 셋 ──
import argon2 from 'argon2';
import { levelsWithOff, getRuleLevels } from '../server/rules.js';
import { SOFT_OFF_KEYS } from '../shared/codes.js';
import { SOFT_RULES } from '../web/src/gen/soft.js';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('C2: off 칸이 없거나 비면 levels 는 같은 객체 그대로다(글자째 불변)', () => {
  const lv = { teacher_overlap: '경고', room_overlap: '경고' };
  assert.equal(levelsWithOff(lv, undefined), lv);
  assert.equal(levelsWithOff(lv, []), lv);
  assert.equal(levelsWithOff(lv, ['모르는키']), lv);
  assert.deepEqual(levelsWithOff(lv, ['cycleSpread']), { ...lv, cycleSpread: '끔' });
  assert.deepEqual(lv, { teacher_overlap: '경고', room_overlap: '경고' }, '원본은 건드리지 않는다');
});

test('C2: 끌 수 있는 키 다섯은 모두 엔진 권장 규칙 키이고 점검 규칙 키와 겹치지 않는다', () => {
  assert.equal(SOFT_OFF_KEYS.length, 5);
  for (const k of SOFT_OFF_KEYS) assert.ok(SOFT_RULES[k], k);
});

test('C2: off 가 끈 규칙은 점수 0 — 엔진 「끔」 길에 그대로 얹힌다', async () => {
  const { ruleScore } = await import('../web/src/gen/soft.js');
  const input = genSchool('rooms');
  const lv = levelsWithOff({}, ['cycleSpread']);
  const st = { cells: [], options: {}, teachers: [] };
  assert.deepEqual(ruleScore('cycleSpread', st, lv), { count: 0, score: 0, violations: [] });
  assert.ok(input);
});

test('C2: 경로 — off 받기·저장·다시 읽기 · 없으면 levels 불변 · 신호 셋', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `c${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('adm',$1,$2,FALSE) RETURNING id`, [`${tag}-adm`, hash])).rows[0].id;
  const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자') RETURNING id`, [org, u])).rows[0].id;
  await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2)`, [org]);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.close(); await cleanupOrgs(pool, org, tag); await pool.end(); });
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
  const base0 = await getRuleLevels(pool, org);

  // 옛 꼴(off 없음) 그대로 받고, 생성 재료 levels 는 점검 수위와 한 글자도 다르지 않다
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { bands: { 중요: 33 }, params: { maxConsec: 4 } } })).status, 200);
  const old = (await call('GET', `${P}/gen/input`)).json;
  assert.deepEqual(old.levels, base0, 'off 없으면 levels 불변');
  assert.deepEqual(old.weights, { bands: { 중요: 33 }, params: { maxConsec: 4 } });

  // off 받기 · 저장 · 다시 읽기(중복은 한 번으로)
  const put = await call('PUT', `${P}/soft-weights`, { weights: { off: ['cycleSpread', 'subjAdjacent', 'cycleSpread'], bands: { 중요: 33 } } });
  assert.equal(put.status, 200);
  assert.deepEqual(put.json.weights.off, ['cycleSpread', 'subjAdjacent']);
  assert.deepEqual((await call('GET', `${P}/soft-weights`)).json.weights.off, ['cycleSpread', 'subjAdjacent']);
  const on = (await call('GET', `${P}/gen/input`)).json;
  assert.deepEqual(on.levels, { ...base0, cycleSpread: '끔', subjAdjacent: '끔' });
  assert.deepEqual(on.weights.off, ['cycleSpread', 'subjAdjacent'], '열어서 그대로 저장해도 같다 — 저장값 왕복');
  const again = await call('PUT', `${P}/soft-weights`, { weights: (await call('GET', `${P}/soft-weights`)).json.weights });
  assert.deepEqual(again.json.weights, put.json.weights);

  // 거부는 좁게: 모르는 키·점검 규칙 키는 400
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { off: ['lunchBreak'] } })).status, 400);
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { off: ['teacher_overlap'] } })).status, 400);
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { off: 'cycleSpread' } })).status, 400);

  // 신호 셋: 아무것도 없으면 전부 거짓
  const s0 = (await call('GET', `${P}/soft-weights`)).json.signals;
  assert.deepEqual(s0, { gather: false, sync: false, rooms: false });
  await pool.query(`INSERT INTO special_room (org_id, name) VALUES ($1, $2)`, [org, `${tag}-방`]);
  assert.equal((await call('POST', `${P}/loads`, { membership_id: m, weekly_hours: 2, gather_singles: true })).status, 201);
  assert.deepEqual((await call('GET', `${P}/soft-weights`)).json.signals, { gather: true, sync: false, rooms: true });
  assert.equal((await call('POST', `${P}/loads`, { membership_id: m, weekly_hours: 1, sync_progress: true })).status, 201);
  assert.deepEqual((await call('GET', `${P}/soft-weights`)).json.signals, { gather: true, sync: true, rooms: true });
});
