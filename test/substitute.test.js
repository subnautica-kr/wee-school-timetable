import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { rankCandidates, fairness } from '../server/candidates.js';
import crypto from 'node:crypto';
import { seal, unseal } from '../server/seal.js';
import { cleanupOrgs } from './sec-helpers.js';
import { todayKST } from '../server/applied.js';
const futureMonday = (extra = 0) => { const d = new Date(`${todayKST()}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 7 + ((8 - d.getUTCDay()) % 7) + extra); return d.toISOString().slice(0, 10); }; // 오늘 이후 다음 주 월요일(+extra 일) — 지난 날짜 예약은 막힌다

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('후보 등급 순수 계산: A 전담 수업 중 담임 · B 하교 뒤 담임 · C/D · 제외 사유', () => {
  const members = [
    { id: 1, name: '가담임', duty: '담임', homeroom: { id: 11, grade: 1 } }, // 반이 전담 수업 중 → A
    { id: 2, name: '나담임', duty: '담임', homeroom: { id: 12, grade: 1 } }, // 1학년은 2교시까지 → 3교시엔 하교 → B
    { id: 3, name: '다전담', duty: '전담·비교과', homeroom: null }, // 수업 있는 전담 → C
    { id: 4, name: '라비교과', duty: '전담·비교과', homeroom: null }, // 수업 하나도 없음 → D
    { id: 5, name: '마강사', duty: null, homeroom: null }, // 보조 인력
    { id: 6, name: '바담임', duty: '담임', homeroom: { id: 13, grade: 2 } }, // 반이 보조 인력 수업 → 묶임
    { id: 7, name: '사전담', duty: '전담·비교과', homeroom: null }, // 고정일정
    { id: 8, name: '아전담', duty: '전담·비교과', homeroom: null }, // 결강
    { id: 9, name: '자담임', duty: '담임', homeroom: { id: 14, grade: 3 } }, // 급식지도
  ];
  const cells = [
    { classroom_id: 11, weekday: 1, period: 2, membership_id: 3 },
    { classroom_id: 13, weekday: 1, period: 2, membership_id: 5 },
    { classroom_id: 99, weekday: 1, period: 1, membership_id: 7 },
  ];
  const periodConfig = { grades: { 1: { periods: 2 }, 3: { periods: 6, lunch: '12:00', lunchAfter: 2 } } };
  const run = (period) => rankCandidates({ weekday: 1, period, periodConfig, cells, members, absentIds: new Set([8]), pins: [{ target_id: 7, weekday: 1, period }], takenIds: new Set([4]), exclude: new Set(), config: { substitute: { assistants: 'exclude', lunchDuty: 'exclude' } } }); // 제외 모드(예전 동작)
  const two = run(2);
  const g = Object.fromEntries(two.candidates.map((c) => [c.name, c.grade]));
  assert.equal(g['가담임'], 'A');
  assert.equal(g['라비교과'], 'D');
  assert.equal(two.candidates.find((c) => c.name === '라비교과').taken, true); // 빼지 않고 표시만
  const code = Object.fromEntries(two.excluded.map((e) => [e.name, e.code]));
  assert.equal(code['마강사'], 'assistant');
  assert.equal(code['바담임'], 'held');
  assert.equal(code['사전담'], 'fixed');
  assert.equal(code['아전담'], 'absent');
  assert.equal(code['자담임'], 'lunch');
  assert.equal(code['다전담'], 'teaching');
  const three = run(3);
  assert.equal(three.candidates.find((c) => c.name === '나담임').grade, 'B');
  assert.equal(three.candidates.find((c) => c.name === '다전담').grade, 'C');
  assert.deepEqual(three.candidates.map((c) => c.grade).filter((x) => 'ABCD'.includes(x)), [...three.candidates.map((c) => c.grade)].sort());
});

test('형평성: 한 번도 안 간 사람도 0 · 적게 간 순 · 명단 밖 이름 보존', () => {
  const rows = fairness([{ id: 1, name: '가' }, { id: 2, name: '나' }, { id: 3, name: '다' }], [
    { membership_id: 1, on_date: '2026-11-10' }, { membership_id: 1, on_date: '2026-11-12' }, { membership_id: 2, on_date: '2026-11-11' },
    { membership_id: null, outside_name: '옛강사', on_date: '2026-11-01' },
  ]);
  assert.deepEqual(rows.map((r) => [r.name, r.count]), [['다', 0], ['나', 1], ['옛강사', 1], ['가', 2]]);
  assert.equal(rows.find((r) => r.name === '가').last, '2026-11-12');
  assert.equal(rows.find((r) => r.name === '옛강사').outside, true);
});

test('암호화 칸: 되돌려 읽히고 평문이 안 남고 틀린 키로는 안 열린다', () => {
  const old = process.env.DATA_KEY;
  try {
    process.env.DATA_KEY = 'key-one';
    const blob = seal('병가 — 수술');
    assert.ok(!blob.includes('병가'));
    assert.equal(unseal(blob), '병가 — 수술');
    process.env.DATA_KEY = 'key-two';
    assert.equal(unseal(blob), null);
    assert.equal(seal(''), null);
  } finally {
    if (old === undefined) delete process.env.DATA_KEY; else process.env.DATA_KEY = old;
  }
});

test('암호화 칸: 옛 v1 암호문은 거부된다', () => {
  const old = process.env.DATA_KEY;
  try {
    process.env.DATA_KEY = 'legacy-key';
    const mk = (key, enc64) => {
      const iv = crypto.randomBytes(12);
      const c = crypto.createCipheriv('aes-256-gcm', key, iv);
      const e = Buffer.concat([c.update('옛 글', 'utf8'), c.final()]);
      return ['v1', iv.toString(enc64), c.getAuthTag().toString(enc64), e.toString(enc64)].join(':');
    };
    const sealKey = crypto.createHash('sha256').update('legacy-key').digest();
    const boxKey = Buffer.from(crypto.hkdfSync('sha256', 'legacy-key', 'school-timetable', 'secretbox-v1', 32));
    assert.equal(unseal(mk(sealKey, 'base64')), null);
    assert.equal(unseal(mk(boxKey, 'base64url')), null);
  } finally {
    if (old === undefined) delete process.env.DATA_KEY; else process.env.DATA_KEY = old;
  }
});

test('경로: 동시 맡기 20건 중 1건만 성공 · 후보 등급 · 형평성 · 예약 겹침 경고', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `s${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const mkOrg = async (n) => (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-${n}`])).rows[0].id;
  const org = await mkOrg('O');
  const orgB = await mkOrg('B');
  const mk = async (o, lid, role, duty = null) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [lid, `${tag}-${lid}`, hash])).rows[0].id;
    const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role, duty) VALUES ($1,$2,$3,$4) RETURNING id`, [o, u, role, duty])).rows[0].id;
    return { login: `${tag}-${lid}`, m: Number(m) };
  };
  const adm = await mk(org, 'adm', '기관관리자');
  const abs = await mk(org, 'abs', '교직원', '담임'); // 결강 교사(1-2 담임)
  const hA = await mk(org, 'hA', '교직원', '담임'); // 1-1 담임: 전담 수업 중 → A
  const spec = await mk(org, 'spec', '교직원', '전담·비교과'); // 1-1 에서 수업 중
  const free = await mk(org, 'free', '교직원', '전담·비교과'); // 3교시 수업만 있음 → 2교시 C
  const bike = await mk(org, 'bike', '교직원', '전담·비교과'); // 수업 없음 → D
  const crowd = [];
  for (let i = 0; i < 20; i++) crowd.push(await mk(org, `c${i}`, '교직원', '전담·비교과'));
  const outsider = await mk(orgB, 'outB', '교직원');
  const term = (await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id;
  const cls = async (g, n, hm) => (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id, student_count) VALUES ($1,$2,$3,$4,$5,30) RETURNING id`, [org, term, g, n, hm])).rows[0].id;
  const c11 = await cls(1, 1, hA.m);
  const c12 = await cls(1, 2, abs.m);
  const room = (await pool.query(`INSERT INTO special_room (org_id, name, capacity) VALUES ($1,'과학실',1) RETURNING id`, [org])).rows[0].id; // 정원 = 한 번에 들어가는 반 수(T-1311 015) — 1 이면 두 번째 예약부터 겹침
  const tt = (await pool.query(`INSERT INTO timetable (org_id, term_id, name, status) VALUES ($1,$2,'확정판','확정') RETURNING id`, [org, term])).rows[0].id;
  const cell = (c, w, p, m, r = null) => pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id, special_room_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [org, tt, c, w, p, m, r]);
  await cell(c11, 1, 2, spec.m, room); // 월 2교시 1-1 전담(과학실)
  await cell(c12, 1, 2, abs.m); // 월 2교시 1-2 담임 수업
  await cell(c12, 1, 3, free.m);
  const MON = '2026-11-16';
  const FUT = futureMonday();
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await cleanupOrgs(pool, [org, orgB], tag);
    await pool.end();
  });
  const client = async (o, login) => {
    let cookie = ''; let csrf = '';
    const call = async (method, path, body) => {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      const json = await res.json().catch(() => null);
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    await call('GET', '/api/auth/session');
    const l = await call('POST', '/api/auth/login', { orgId: o, loginId: login, password: 'pw-test-1234' });
    assert.equal(l.status, 200, `로그인 ${login}`);
    return call;
  };
  const P = `/api/orgs/${org}`;
  const A = await client(org, adm.login);
  const absC = await client(org, abs.login);

  await t.test('올리기: 사유는 암호화 저장 · 본인·관리자만 읽는다 · 같은 것 둘은 409', async () => {
    const r = await absC('POST', `${P}/substitutes`, { on_date: MON, items: [{ period: 2, classroom_id: Number(c12) }], reason_kind: '병가', reason: '수술 회복' });
    assert.equal(r.status, 201);
    const raw = (await pool.query(`SELECT reason_enc FROM substitute WHERE id = $1`, [r.json.ids[0]])).rows[0].reason_enc;
    assert.ok(raw && !raw.includes('수술'));
    const mine = (await absC('GET', `${P}/substitutes`)).json.rows[0];
    assert.equal(mine.reason, '수술 회복');
    assert.equal((await A('GET', `${P}/substitutes`)).json.rows[0].reason, '수술 회복');
    const other = await client(org, crowd[0].login);
    const seen = (await other('GET', `${P}/substitutes`)).json.rows[0];
    assert.equal(seen.reason, undefined);
    assert.equal(seen.has_reason, true);
    const dup = await absC('POST', `${P}/substitutes`, { on_date: MON, items: [{ period: 2, classroom_id: Number(c12) }] });
    assert.equal(dup.status, 409);
  });

  const sid = (await pool.query(`SELECT id FROM substitute WHERE org_id = $1`, [org])).rows[0].id;

  await t.test('후보: 담임 A · 비교과 D · 전담 C 는 3교시 · 강사 제외 · 본인(결강) 빠짐', async () => {
    const r = await A('GET', `${P}/substitutes/${sid}/candidates`);
    assert.equal(r.status, 200);
    const g = Object.fromEntries(r.json.candidates.map((c) => [c.name, c.grade]));
    assert.equal(g.hA, 'A');
    assert.equal(g.bike, 'D');
    assert.equal(g.free, 'C'); // 월 2교시엔 수업 없음 + 시간표엔 3교시 수업이 있어 C
    assert.equal(g.spec, undefined); // 그 시간 수업 중 → 후보 아님
    assert.equal(r.json.excluded.find((e) => e.name === 'spec').code, 'teaching');
    assert.equal(g.abs, undefined);
  });

  await t.test('동시 맡기 20건 중 1건만 성공 · 나머지 409', async () => {
    const cs = await Promise.all(crowd.map((c) => client(org, c.login)));
    const rs = await Promise.all(cs.map((c) => c('POST', `${P}/substitutes/${sid}/take`)));
    const ok = rs.filter((r) => r.status === 200);
    assert.equal(ok.length, 1);
    assert.equal(rs.filter((r) => r.status === 409).length, 19);
    const row = (await pool.query(`SELECT status, taken_membership_id FROM substitute WHERE id = $1`, [sid])).rows[0];
    assert.equal(row.status, '맡음');
    const winner = crowd.find((c) => String(c.m) === String(row.taken_membership_id));
    assert.ok(winner);
    assert.ok(Array.isArray(ok[0].json.warnings));
  });

  await t.test('형평성: 맡은 사람 1 · 안 간 사람 0 이 앞 · 명단 밖 이름 강제 지정 · 해제', async () => {
    let f = (await A('GET', `${P}/substitutes/fairness`)).json.rows;
    assert.equal(f.filter((x) => x.count === 1).length, 1);
    assert.equal(f[0].count, 0);
    assert.equal(f.find((x) => x.name === 'bike').count, 0);
    const a = await A('POST', `${P}/substitutes/${sid}/assign`, { outside_name: '옛강사' });
    assert.equal(a.status, 200);
    f = (await A('GET', `${P}/substitutes/fairness`)).json.rows;
    assert.equal(f.find((x) => x.name === '옛강사').count, 1);
    assert.equal(f.filter((x) => x.count === 1 && !x.outside).length, 0);
    assert.equal((await A('POST', `${P}/substitutes/${sid}/release`)).status, 200);
    assert.equal((await pool.query(`SELECT status FROM substitute WHERE id = $1`, [sid])).rows[0].status, '열림');
    assert.equal((await absC('POST', `${P}/substitutes/${sid}/assign`, { outside_name: 'x' })).status, 404);
  });

  await t.test('예약: 겹쳐도 저장 · 경고 수위 · 잠금 · 빈 교실 · 남의 기관은 404', async () => {
    const u1 = await client(org, crowd[1].login);
    const u2 = await client(org, crowd[2].login);
    const b1 = await u1('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 4 });
    assert.equal(b1.status, 201);
    assert.equal(b1.json.warnings.length, 0);
    const r409 = await u2('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 4 });
    assert.equal(r409.status, 409); // 겹치면 서버가 되묻는다(겹친 목록과 함께)
    assert.ok(r409.json.overlaps.length > 0);
    const b2 = await u2('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 4, force: true });
    assert.equal(b2.status, 201);
    assert.ok(b2.json.warnings.some((w) => w.rule === 'room_overlap' && w.level === '경고'));
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM booking WHERE org_id = $1`, [org])).rows[0].n, 2);
    assert.equal((await u1('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 4 })).status, 409);
    const b3 = await u1('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 2, classroom_id: Number(c11), force: true });
    assert.ok(b3.json.warnings.some((w) => w.detail.includes('수업')));
    assert.ok(b3.json.warnings.some((w) => w.rule === 'room_capacity'));
    assert.equal((await u1('POST', `${P}/room-locks`, { special_room_id: Number(room), weekday: 1, period: 5 })).status, 404);
    assert.equal((await A('POST', `${P}/room-locks`, { special_room_id: Number(room), weekday: 1, period: 5, note: '과학 고정' })).status, 201);
    // 잠근 칸(T-1593 · 9번): 선생님은 「그래도 예약」(force)으로도 못 넘는다 — 되묻지 않고 거절 · 기관 관리자만 되묻고 넣는다
    const lockNo = await u1('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 5, force: true });
    assert.equal(lockNo.status, 409);
    assert.equal(lockNo.json.needConfirm, undefined);
    assert.equal(lockNo.json.locked, true);
    assert.equal(lockNo.json.code, 'operations.err.book_locked_note');
    assert.ok(lockNo.json.error.includes('과학 고정'));
    // 빈 방 조회가 잠금을 겹침과 갈라 내려 준다 — 선생님은 blocked · 기관 관리자는 locked 만
    const frLock = (await u1('GET', `${P}/rooms/free?on_date=${FUT}&period=5`)).json[0];
    assert.equal(frLock.locked, true);
    assert.equal(frLock.blocked, true);
    assert.equal(frLock.lockNote, '과학 고정'); // 선생님 조회 응답에 메모가 온다
    assert.equal((await A('GET', `${P}/rooms/free?on_date=${FUT}&period=5`)).json[0].blocked, false);
    const lockAsk = await A('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 5 });
    assert.equal(lockAsk.status, 409);
    assert.equal(lockAsk.json.needConfirm, true);
    const b4 = await A('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: FUT, period: 5, force: true });
    assert.equal(b4.status, 201);
    assert.ok(b4.json.warnings.some((w) => w.detail.includes('잠근')));
    const fr = (await u1('GET', `${P}/rooms/free?on_date=${FUT}&period=6`)).json;
    assert.equal(fr[0].free, true);
    const fr4 = (await u1('GET', `${P}/rooms/free?on_date=${FUT}&period=4`)).json;
    assert.equal(fr4[0].free, false);
    assert.equal((await u2('DELETE', `${P}/bookings/${b1.json.id}`)).status, 404);
    assert.equal((await A('DELETE', `${P}/bookings/${b1.json.id}`)).status, 200);
    const o = await client(orgB, outsider.login);
    assert.equal((await o('GET', `${P}/bookings`)).status, 404);
    assert.equal((await o('GET', `${P}/substitutes/${sid}/candidates`)).status, 404);
    assert.equal((await o('POST', `${P}/substitutes/${sid}/take`)).status, 404);
  });

  // ── T-1341 보결 흐름 ──
  const userOf = async (m) => Number((await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [m])).rows[0].user_id);
  const newsOf = async (kind, userId = null) => (await pool.query(`SELECT user_id, audience, text, link FROM notification WHERE org_id = $1 AND kind = $2 AND ($3::bigint IS NULL OR user_id = $3)`, [org, kind, userId])).rows;
  const NEXT_MON = futureMonday(); // 돌리는 날(KST) 기준 다음 주 월요일 — 박은 날짜는 지나면 「오늘부터」 범위에서 빠진다

  await t.test('본인 맡기 거절: 결강자가 자기 보결을 맡으려 하면 409 · 관리자 지정도 같다', async () => {
    const r = await absC('POST', `${P}/substitutes/${sid}/take`);
    assert.equal(r.status, 409);
    assert.equal(r.json.code, 'operations.err.sub_self_take');
    assert.equal((await A('POST', `${P}/substitutes/${sid}/assign`, { membership_id: abs.m })).status, 409);
    assert.equal((await pool.query(`SELECT status FROM substitute WHERE id = $1`, [sid])).rows[0].status, '열림');
  });

  await t.test('수업 없는 교시는 400 · 무엇이 틀렸는지 말한다 · 반이 다른 것도 400', async () => {
    const r = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 5 }] });
    assert.equal(r.status, 400);
    assert.equal(r.json.code, 'operations.err.sub_bad_period');
    assert.ok(r.json.error.includes('5교시') && r.json.error.includes(NEXT_MON));
    const wrongRoom = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 2, classroom_id: Number(c11) }] });
    assert.equal(wrongRoom.status, 400);
    const tue = await absC('POST', `${P}/substitutes`, { on_date: futureMonday(1), items: [{ period: 2 }] }); // 화요일엔 수업이 없다
    assert.equal(tue.status, 400);
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM substitute WHERE org_id = $1 AND on_date >= $2`, [org, NEXT_MON])).rows[0].n, 0);
  });

  await t.test('고르기 목록: 그 날 내 수업만 · 이미 올린 건 표시 · 남의 목록은 관리자만', async () => {
    const l = await absC('GET', `${P}/substitutes/lessons?date=${MON}`);
    assert.equal(l.status, 200);
    assert.deepEqual(l.json.rows.map((x) => [x.period, x.grade, x.class_no, x.posted]), [[2, 1, 2, true]]);
    assert.equal((await absC('GET', `${P}/substitutes/lessons?date=${NEXT_MON}&membership_id=${free.m}`)).status, 404);
    const adminView = await A('GET', `${P}/substitutes/lessons?date=${NEXT_MON}&membership_id=${free.m}`);
    assert.deepEqual(adminView.json.rows.map((x) => x.period), [3]);
  });

  await t.test('종일과 교시 고르기가 겹쳐도 한 줄 · 결강 줄에 반·과목이 붙는다', async () => {
    const one = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 2 }] });
    assert.equal(one.status, 201);
    assert.equal(Number((await pool.query(`SELECT classroom_id FROM substitute WHERE id = $1`, [one.json.ids[0]])).rows[0].classroom_id), Number(c12)); // 반이 칸에서 채워진다
    const all = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, all_day: true });
    assert.equal(all.status, 409);
    assert.deepEqual(all.json.duplicate_periods, [2]);
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM substitute WHERE org_id = $1 AND on_date = $2 AND status <> '취소'`, [org, NEXT_MON])).rows[0].n, 1);
    const row = (await absC('GET', `${P}/substitutes?from=${NEXT_MON}&to=${NEXT_MON}`)).json.rows[0];
    assert.equal(row.grade, 1);
    assert.equal(row.class_no, 2);
    assert.equal(row.subject, null); // 칸에 교과를 안 넣었다
    await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '국어')`, [org]);
    await pool.query(`UPDATE cell SET subject_id = (SELECT id FROM subject WHERE org_id = $1 AND name = '국어') WHERE org_id = $1 AND classroom_id = $2 AND weekday = 1 AND period = 2`, [org, c12]);
    assert.equal((await absC('GET', `${P}/substitutes?from=${NEXT_MON}&to=${NEXT_MON}`)).json.rows[0].subject, '국어');
    await absC('POST', `${P}/substitutes/${one.json.ids[0]}/cancel`);
  });

  await t.test('알림: 올림(관리자) · 맡기(결강자) · 지정(지정된 분) · 취소(맡은 분)', async () => {
    // 맨 앞 시험에서 결강자가 올린 건 → 기관 관리자 소식
    assert.ok((await newsOf('substitute.posted')).some((x) => x.audience === 'org_admins' && x.link === 'tab:sub'));
    // 맡기 → 결강자(abs)에게
    const taken = await newsOf('substitute.taken', await userOf(abs.m));
    assert.ok(taken.length >= 1 && taken[0].audience === 'user');
    // 관리자 지정 → 지정된 분에게
    assert.equal((await A('POST', `${P}/substitutes/${sid}/assign`, { membership_id: bike.m })).status, 200);
    const assigned = await newsOf('substitute.assigned', await userOf(bike.m));
    assert.equal(assigned.length, 1);
    assert.ok(assigned[0].text.includes('2교시'));
    // 맡은 보결을 취소 → 맡은 분(bike)에게
    assert.equal((await absC('POST', `${P}/substitutes/${sid}/cancel`)).status, 200);
    assert.equal((await newsOf('substitute.cancelled', await userOf(bike.m))).length, 1);
    // 맡은 사람이 없던 보결을 취소하면 알림이 늘지 않는다
    const again = await absC('POST', `${P}/substitutes/${sid}/cancel`);
    assert.equal(again.status, 200);
    assert.equal((await newsOf('substitute.cancelled')).length, 1);
    // 종 화면에도 보인다
    const bikeC = await client(org, bike.login);
    const bell = (await bikeC('GET', '/api/notifications')).json.items.map((x) => x.kind);
    assert.ok(bell.includes('substitute.assigned') && bell.includes('substitute.cancelled'));
  });

  await t.test('알림: 맡기 해제(맡은 분이 풂) → 결강 올린 분에게 · 푼 본인에게는 안 감', async () => {
    const mk = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 2 }] });
    assert.equal(mk.status, 201);
    const rid = mk.json.ids[0];
    const freeC = await client(org, free.login);
    assert.equal((await freeC('POST', `${P}/substitutes/${rid}/take`)).status, 200);
    const before = (await newsOf('substitute.released', await userOf(abs.m))).length;
    assert.equal((await freeC('POST', `${P}/substitutes/${rid}/release`)).status, 200);
    const got = await newsOf('substitute.released', await userOf(abs.m));
    assert.equal(got.length, before + 1);
    assert.ok(got[got.length - 1].text.includes('2교시') && got[got.length - 1].audience === 'user');
    assert.equal((await newsOf('substitute.released', await userOf(free.m))).length, 0); // 푼 본인에게는 안 감
    await absC('POST', `${P}/substitutes/${rid}/cancel`);
  });

  await t.test('알림(T-1643): 관리자가 다른 분께 돌리면 먼저 맡은 분·결강자에게 · 관리자가 풀면 먼저 맡은 분에게', async () => {
    const mk3 = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 2 }] });
    assert.equal(mk3.status, 201);
    const rid = mk3.json.ids[0];
    const freeC = await client(org, free.login);
    assert.equal((await freeC('POST', `${P}/substitutes/${rid}/take`)).status, 200);
    const absTaken = (await newsOf('substitute.taken', await userOf(abs.m))).length;
    // free 가 맡은 것을 관리자가 bike 에게 돌림 → free 에게 「넘어갔어요」 · 결강자에게 누가 오는지
    assert.equal((await A('POST', `${P}/substitutes/${rid}/assign`, { membership_id: bike.m })).status, 200);
    const moved = (await newsOf('substitute.released', await userOf(free.m))).filter((x) => x.text.includes('넘어갔어요'));
    assert.equal(moved.length, 1);
    assert.equal(moved[0].audience, 'user');
    const gotTaken = await newsOf('substitute.taken', await userOf(abs.m));
    assert.equal(gotTaken.length, absTaken + 1);
    assert.ok(gotTaken[gotTaken.length - 1].text.includes('bike'));
    // 같은 분께 다시 지정하면 먼저 맡은 분 알림 없음 · 새로 지정된 분에게는 안 감
    assert.equal((await A('POST', `${P}/substitutes/${rid}/assign`, { membership_id: bike.m })).status, 200);
    assert.equal((await newsOf('substitute.released', await userOf(bike.m))).length, 0);
    // 명단 밖 이름으로 돌림 → bike 에게 「넘어갔어요」 · 결강자에게 그 이름
    assert.equal((await A('POST', `${P}/substitutes/${rid}/assign`, { outside_name: '옛강사' })).status, 200);
    assert.equal((await newsOf('substitute.released', await userOf(bike.m))).filter((x) => x.text.includes('넘어갔어요')).length, 1);
    assert.ok((await newsOf('substitute.taken', await userOf(abs.m))).some((x) => x.text.includes('옛강사')));
    // 맡은 분이 없던(명단 밖) 줄을 관리자가 풀면 받을 사람이 없어 알림이 늘지 않는다
    const total = (await newsOf('substitute.released')).length;
    assert.equal((await A('POST', `${P}/substitutes/${rid}/release`)).status, 200);
    assert.equal((await newsOf('substitute.released')).length, total + 1); // 결강자에게 가는 기존 알림 하나뿐
    // 관리자가 bike 이 맡은 것을 풀면 bike 에게
    assert.equal((await A('POST', `${P}/substitutes/${rid}/assign`, { membership_id: bike.m })).status, 200);
    assert.equal((await A('POST', `${P}/substitutes/${rid}/release`)).status, 200);
    const un = (await newsOf('substitute.released', await userOf(bike.m))).filter((x) => x.text.includes('풀렸어요'));
    assert.equal(un.length, 1);
    assert.ok(un[0].text.includes('2교시'));
    await absC('POST', `${P}/substitutes/${rid}/cancel`);
  });

  await t.test('내 시간표: 맡은 보결이 날짜·교시와 함께 온다', async () => {
    const mk2 = await absC('POST', `${P}/substitutes`, { on_date: NEXT_MON, items: [{ period: 2 }] });
    assert.equal(mk2.status, 201);
    const freeC = await client(org, free.login);
    assert.equal((await freeC('POST', `${P}/substitutes/${mk2.json.ids[0]}/take`)).status, 200);
    const mine = (await freeC('GET', `${P}/timetables/applied/mine`)).json;
    assert.deepEqual(mine.substitutes.map((x) => [x.on_date, x.period, x.grade, x.class_no, x.absent_name]), [[NEXT_MON, 2, 1, 2, 'abs']]);
    assert.equal((await absC('GET', `${P}/timetables/applied/mine`)).json.substitutes.length, 0);
    // 다른 주로 넘기면(weekFrom~weekTo) 그 주의 보결만 온다 · 범위 밖 주는 비어 있다 · 틀린 날짜는 기본(오늘부터)
    const wk = (a, b) => freeC('GET', `${P}/timetables/applied/mine?weekFrom=${a}&weekTo=${b}`);
    const sun = new Date(Date.parse(`${NEXT_MON}T00:00:00Z`) + 6 * 86400000).toISOString().slice(0, 10);
    const lastWeek = new Date(Date.parse(`${NEXT_MON}T00:00:00Z`) - 7 * 86400000).toISOString().slice(0, 10);
    assert.equal((await wk(NEXT_MON, sun)).json.substitutes.length, 1);
    assert.equal((await wk(lastWeek, new Date(Date.parse(`${NEXT_MON}T00:00:00Z`) - 86400000).toISOString().slice(0, 10))).json.substitutes.length, 0);
    assert.equal((await freeC('GET', `${P}/timetables/applied/mine?weekFrom=가나다`)).json.substitutes.length, 1);
  });

  await t.test('맡기 처리기: 내 자리 찾는 DB 질의가 터져도 500 으로 닫힌다(매달리지 않는다)', async () => {
    const freeC = await client(org, free.login);
    const orig = pool.query.bind(pool);
    pool.query = (sql, ...rest) => (/FROM membership WHERE org_id = \$1 AND user_id = \$2 AND deleted_at IS NULL/.test(String(sql)) ? Promise.reject(new Error('가짜 DB 오류')) : orig(sql, ...rest));
    try {
      const r = await Promise.race([freeC('POST', `${P}/substitutes/${sid}/take`), new Promise((res) => setTimeout(() => res({ status: 'timeout' }), 5000))]);
      assert.equal(r.status, 500);
      if (r.json?.reportId) await pool.query(`DELETE FROM error_report WHERE id = $1`, [r.json.reportId]); // 오류 기록이 계정을 물고 있어 청소가 막힌다
    } finally { pool.query = orig; }
  });
});
