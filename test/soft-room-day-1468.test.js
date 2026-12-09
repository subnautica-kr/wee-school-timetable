// T-1468 규칙 스무째 「특별실 날·교실 날 나누기」(roomDaySplit) — 기본 꺼짐 = 0 · 섞인 날 · 흩어진 특별실 날 · 방을 나눠 쓰는 날 ·
// 티어 배수(선생님 둘만) · 재료(학년별 하루 교시 수·방 정원) · 서버 저장 검사가 새 이름을 받음 · 꺼짐이면 지문 그대로.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import argon2 from 'argon2';
import { ruleScore, softScore, SOFT_RULES, ROOM_DAY_KIND } from '../web/src/gen/soft.js';
import { makeSoftScore, resolveOptions } from '../web/src/gen/soft-adapter.js';
import { genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const ON = { roomDaySplit: true };
const classrooms = [{ id: 1, grade: 1, class_no: 1 }, { id: 2, grade: 1, class_no: 2 }, { id: 3, grade: 2, class_no: 1 }];
// 칸 하나 — room 이 있으면 특별실 수업, null 이면 교실 수업
const c = (teacher_id, weekday, period, room_id = null, classroom_id = 1) => ({ classroom_id, weekday, period, subject_id: 1, teacher_id, room_id });
const st = (cells, extra = {}) => ({
  classrooms,
  lunchAfter: {},
  teachers: [{ id: 10, tier: 2 }, { id: 11, tier: 2 }],
  cells,
  gradePeriods: { 1: 6, 2: 6 },
  options: ON,
  ...extra,
});
const kinds = (r) => Object.fromEntries(Object.values(ROOM_DAY_KIND).map((k) => [k, r.violations.filter((v) => v.kind === k).reduce((s, v) => s + (v.n ?? 1), 0)]));

// 선생님 10: 월요일에 특별실 7 수업 + 교실 수업(섞인 날)
const MIXED = [c(10, 1, 1, 7), c(10, 1, 2, null)];
// 선생님 10: 월 특별실만 · 화 교실만(다 나뉨)
const SPLIT = [c(10, 1, 1, 7), c(10, 1, 2, 7), c(10, 2, 1, null), c(10, 2, 2, null)];

test('규칙 수 20 · 선택 규칙 · 「보통」에서 시작 · 재료 해석이 기본 꺼짐', () => {
  assert.equal(Object.keys(SOFT_RULES).length, 20);
  assert.equal(SOFT_RULES.roomDaySplit.optional, true);
  assert.equal(SOFT_RULES.roomDaySplit.band, '중요');
  assert.equal(resolveOptions({}).roomDaySplit, false);
  assert.equal(resolveOptions({ roomDaySplit: 'true' }).roomDaySplit, false, 'true 만 켠다');
  assert.equal(resolveOptions({ roomDaySplit: true }).roomDaySplit, true);
});

test('꺼짐 = 0: 섞인 날이 있어도 점수·위반 없음 · 수위 「끔」도 0', () => {
  for (const options of [undefined, {}, { roomDaySplit: false }]) {
    const r = ruleScore('roomDaySplit', st(MIXED, { options }));
    assert.deepEqual([r.count, r.score, r.violations.length], [0, 0, 0]);
  }
  assert.equal(ruleScore('roomDaySplit', st(MIXED), { roomDaySplit: '끔' }).score, 0);
  // 전체 점수도 이 규칙만큼만 다르다(꺼짐이면 0 이 더해진다)
  assert.equal(softScore(st(MIXED, { options: {} })).byRule.roomDaySplit.score, 0);
});

test('켬 + 한 선생님이 하루에 특별실·교실 수업을 섞으면 섞인 날 감점(양수)', () => {
  const r = ruleScore('roomDaySplit', st(MIXED));
  assert.equal(kinds(r).mixed, 1);
  assert.ok(r.score > 0, `${r.score} > 0`);
  assert.equal(r.score, r.count * 20, '중요 20 × 티어 2 배수 1');
});

test('다 나뉘면 0 · 특별실 수업이 없는 선생님은 0', () => {
  assert.equal(ruleScore('roomDaySplit', st(SPLIT)).score, 0);
  assert.equal(ruleScore('roomDaySplit', st([c(11, 1, 1), c(11, 2, 1), c(11, 3, 1)])).score, 0);
});

test('흩어진 특별실 날: 필요한 날 수 초과 + 특별실 날 사이에 낀 교실 날(빈 날은 안 끊음)', () => {
  // 특별실 2시간을 월·수로 나눔 · 하루 교시 6 → 필요 1일 → 초과 1 · 사이 화요일이 교실 날 → 낌 1 = 2
  const a = [c(10, 1, 1, 7), c(10, 2, 1, null), c(10, 3, 1, 7)];
  assert.equal(kinds(ruleScore('roomDaySplit', st(a))).scattered, 2);
  // 사이 화요일이 빈 날이면 끊김 아님 → 초과 1 만
  const b = [c(10, 1, 1, 7), c(10, 3, 1, 7), c(10, 4, 1, null)];
  assert.equal(kinds(ruleScore('roomDaySplit', st(b))).scattered, 1);
  // 선생님 하루 수업 상한 1 이면 필요 2일 → 초과 0
  assert.equal(kinds(ruleScore('roomDaySplit', st(b, { teacherPrefs: { 10: { maxPerDay: 1 } } }))).scattered, 0);
  // 상한이 없으면 학년 하루 교시 수 — 1교시뿐인 학년이면 필요 2일 → 초과 0
  assert.equal(kinds(ruleScore('roomDaySplit', st(b, { gradePeriods: { 1: 1 } }))).scattered, 0);
});

test('방을 나눠 쓰는 날: 한 방을 같은 요일에 두 선생님 → 1 · 정원 2 이상 방은 안 셈 · 티어 배수 안 받음', () => {
  const cells = [c(10, 1, 1, 7, 1), c(11, 1, 2, 7, 2)];
  assert.equal(kinds(ruleScore('roomDaySplit', st(cells))).shared, 1);
  assert.equal(kinds(ruleScore('roomDaySplit', st(cells, { roomCap: { 7: 2 } }))).shared, 0);
  // 다른 요일이면 0
  assert.equal(kinds(ruleScore('roomDaySplit', st([c(10, 1, 1, 7, 1), c(11, 2, 1, 7, 2)]))).shared, 0);
  // 선생님 티어 배수(1 → ×5)가 방 감점엔 안 걸린다
  const w = { tierMult: { 1: 5, 2: 1, 3: 1 } };
  const teachers = [{ id: 10, tier: 1 }, { id: 11, tier: 1 }];
  assert.equal(ruleScore('roomDaySplit', st(cells, { teachers }), {}, w).score, 20);
});

test('티어 배수: 섞인 날·흩어진 날은 그 선생님 티어 배수를 받는다', () => {
  const w = { tierMult: { 1: 5, 2: 1, 3: 1 } };
  const s2 = ruleScore('roomDaySplit', st(MIXED), {}, w).score;
  const s1 = ruleScore('roomDaySplit', st(MIXED, { teachers: [{ id: 10, tier: 1 }] }), {}, w).score;
  assert.equal(s1, s2 * 5);
});

test('둘째 선생님 칸·복식 중복 칸은 안 센다', () => {
  const secondCells = [{ ...c(10, 1, 3, null), teacher_id: 10 }];
  assert.equal(ruleScore('roomDaySplit', st([c(10, 1, 1, 7)], { secondCells })).score, 0);
  assert.equal(ruleScore('roomDaySplit', st([c(10, 1, 1, 7), { ...c(10, 1, 2, null), dup: true }])).score, 0);
});

test('이음(makeSoftScore): 학년별 하루 교시 수·방 정원을 싣고 켠 학교만 점수가 붙는다', () => {
  const input = {
    classrooms,
    periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } },
    rooms: [{ id: 7, capacity: 1 }, { id: 8, capacity: 2 }],
    weights: { bands: { 거의필수: 0, 중요: 1, 선호: 0 }, options: ON },
  };
  const cells = [
    { classroom_id: 1, weekday: 1, period: 1, subject_id: 1, membership_id: 10, special_room_id: 7 },
    { classroom_id: 1, weekday: 1, period: 2, subject_id: 1, membership_id: 10, special_room_id: null },
  ];
  // 섞인 날 1 · 다른 규칙은 이 둘만으로 중요 묶음 위반이 없다
  const on = makeSoftScore(input)({ cells });
  const off = makeSoftScore({ ...input, weights: { ...input.weights, options: {} } })({ cells });
  assert.equal(on - off, 1);
  // 정원 2 방은 나눠 써도 감점 없음 · 정원 1 방은 감점
  const share = (room) => [
    { classroom_id: 1, weekday: 1, period: 1, subject_id: 1, membership_id: 10, special_room_id: room },
    { classroom_id: 2, weekday: 1, period: 2, subject_id: 1, membership_id: 11, special_room_id: room },
  ];
  const sc = makeSoftScore(input);
  const sc0 = makeSoftScore({ ...input, weights: { ...input.weights, options: {} } });
  assert.equal(sc({ cells: share(8) }) - sc0({ cells: share(8) }), 0);
  assert.equal(sc({ cells: share(7) }) - sc0({ cells: share(7) }), 1);
});

test('꺼짐 = 지문 같음: 찍어 둔 지문과 글자째 같다', () => {
  const saved = JSON.parse(readFileSync(new URL('./fixtures/gen-fingerprint.json', import.meta.url), 'utf8'));
  for (const name of ['plain', 'avoid', 'tiers', 'rooms']) assert.equal(fingerprintOf(runGen(genSchool(name), 1)), saved.schools[name]['1'].hash, name);
});

test('서버 저장 검사: 새 이름(roomDaySplit)을 받고 모르는 이름은 그대로 거부', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `rd${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('adm',$1,$2,FALSE) RETURNING id`, [`${tag}-adm`, hash])).rows[0].id;
  await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [org, u]);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await cleanupOrgs(pool, org, tag);
    await pool.end();
  });
  let cookie = '';
  let csrf = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) cookie = sc.map((x) => x.split(';')[0]).join('; ');
    const json = await res.json().catch(() => null);
    if (json?.csrf) csrf = json.csrf;
    return { status: res.status, json };
  };
  await call('GET', '/api/auth/session');
  assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-adm`, password: 'pw-test-1234' })).status, 200);
  const P = `/api/orgs/${org}`;
  const ok = await call('PUT', `${P}/soft-weights`, { weights: { options: { roomDaySplit: true, oneSubjectDay: false } } });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.json.weights.options, { roomDaySplit: true, oneSubjectDay: false });
  assert.deepEqual((await call('GET', `${P}/soft-weights`)).json.weights.options, { roomDaySplit: true, oneSubjectDay: false });
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { options: { roomDaySplitt: true } } })).status, 400, '모르는 이름 거부');
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { options: { roomDaySplit: 'yes' } } })).status, 400, '참거짓만');
});

test('지문 대조: 특별실 학교에 이 규칙을 켜면 결과가 달라진다 — 위 지문 시험이 헛돌지 않음', () => {
  const saved = JSON.parse(readFileSync(new URL('./fixtures/gen-fingerprint.json', import.meta.url), 'utf8'));
  const input = genSchool('rooms');
  input.options = { roomDaySplit: true };
  assert.notEqual(fingerprintOf(runGen(input, 1)), saved.schools.rooms['1'].hash);
});
