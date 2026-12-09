import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { monthSummary } from '../server/routes/attendance.js';
import { seal, unseal } from '../server/seal.js';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('월 근무시간 집계: 사람별 합 · 일수(0시간은 일수에 안 넣음)', () => {
  const s = monthSummary([
    { membership_id: 1, hours: 3.5 }, { membership_id: 1, hours: 4 }, { membership_id: 1, hours: 0 }, { membership_id: 2, hours: 2 },
  ]);
  assert.deepEqual(s.find((x) => x.membership_id === 1), { membership_id: 1, total_hours: 7.5, days: 2 });
  assert.equal(s.length, 2);
});

test('T-1349 근태 화면: 남의 줄이 섞이면 줄마다 사람 칸(r.name)을 보인다', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../web/src/attendance/Attendance.jsx', import.meta.url), 'utf8');
  assert.match(src, /showWho && <Table\.Td>\{r\.name\}<\/Table\.Td>/);
  assert.match(src, /showWho && <Table\.Th>\{t\('attendance\.table\.th_person'\)\}/);
});

test('메모 암호화: 왕복 · 평문이 안 보임 · 깨진 값은 null', () => {
  const b = seal('비밀 메모');
  assert.ok(!b.includes('비밀'));
  assert.equal(unseal(b), '비밀 메모');
  assert.equal(unseal('v1:x:y:z'), null);
  assert.equal(seal(''), null);
});

test('경로: 허용 교과 알림 · 마감 뒤 재확인 · 메모는 DB 에 암호문', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `a${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const mk = async (lid, role) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [lid, `${tag}-${lid}`, hash])).rows[0].id;
    const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,$3) RETURNING id`, [org, u, role])).rows[0].id;
    return { login: `${tag}-${lid}`, m: Number(m) };
  };
  const adm = await mk('adm', '기관관리자');
  const stf = await mk('stf', '교직원');
  const view = await mk('view', '보기만');
  const sub = (await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1,'영어') RETURNING id`, [org])).rows[0].id;
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await cleanupOrgs(pool, org, tag);
    await pool.end();
  });
  const client = () => {
    let cookie = ''; let csrf = '';
    const call = async (method, path, body) => {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      const json = await res.json().catch(() => null);
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    return { call, login: async (login) => { await call('GET', '/api/auth/session'); return call('POST', '/api/auth/login', { orgId: org, loginId: login, password: 'pw-test-1234' }); } };
  };
  const A = client();
  const S = client();
  const V = client();
  assert.equal((await A.login(adm.login)).status, 200);
  assert.equal((await S.login(stf.login)).status, 200);
  assert.equal((await V.login(view.login)).status, 200);
  const P = `/api/orgs/${org}`;

  await t.test('허용 교과 밖은 저장되고 알림만 · 같은 날 다시 저장은 409(기존 값) → overwrite 하면 한 줄', async () => {
    assert.equal((await A.call('PUT', `${P}/attendance/allowed`, { membership_id: stf.m, subject_ids: [Number(sub)] })).status, 200);
    const r = await S.call('POST', `${P}/attendance`, { on_date: '2026-11-03', hours: 3.5, allowed_subject: '수학', memo: '병원 다녀옴' });
    assert.equal(r.status, 201);
    assert.ok(r.json.violations.some((v) => v.rule === 'attendance_subject'));
    assert.equal(r.json.row.memo, '병원 다녀옴');
    const raw = (await pool.query(`SELECT memo_enc FROM attendance WHERE id = $1`, [r.json.row.id])).rows[0].memo_enc;
    assert.ok(!raw.includes('병원'));
    // T-1343: 묻지 않고 덮지 않는다 — 409 에 기존 값이 담기고 아무것도 안 바뀐다
    const dup = await S.call('POST', `${P}/attendance`, { on_date: '2026-11-03', hours: 4, allowed_subject: '영어' });
    assert.equal(dup.status, 409);
    assert.equal(dup.json.code, 'attendance.err.same_day');
    assert.equal(dup.json.existing.hours, 3.5);
    assert.equal(dup.json.existing.memo, '병원 다녀옴');
    assert.equal((await S.call('GET', `${P}/attendance?ym=2026-11`)).json.rows[0].memo, '병원 다녀옴');
    assert.equal((await S.call('POST', `${P}/attendance`, { on_date: '2026-11-03', hours: 4, allowed_subject: '영어', overwrite: true })).status, 201);
    const l = await S.call('GET', `${P}/attendance?ym=2026-11`);
    assert.equal(l.json.rows.length, 1);
    assert.equal(l.json.rows[0].hours, 4);
  });

  await t.test('고치기로 날짜를 이미 줄 있는 날로 옮기면 409(기존 값) → overwrite 하면 그 줄을 덮고 한 줄', async () => {
    const mv = await S.call('POST', `${P}/attendance`, { on_date: '2026-11-04', hours: 2 });
    assert.equal(mv.status, 201);
    const clash = await S.call('PATCH', `${P}/attendance/${mv.json.row.id}`, { on_date: '2026-11-03' });
    assert.equal(clash.status, 409);
    assert.equal(clash.json.code, 'attendance.err.same_day');
    assert.equal(clash.json.existing.hours, 4);
    assert.equal((await S.call('GET', `${P}/attendance?ym=2026-11`)).json.rows.length, 2); // 아무것도 안 바뀜
    // 같은 날 그대로 고치기(시간만)는 409 가 아니다
    assert.equal((await S.call('PATCH', `${P}/attendance/${mv.json.row.id}`, { hours: 2.5 })).status, 200);
    const ok = await S.call('PATCH', `${P}/attendance/${mv.json.row.id}`, { on_date: '2026-11-03', hours: 4, overwrite: true });
    assert.equal(ok.status, 200);
    const l = await S.call('GET', `${P}/attendance?ym=2026-11`);
    assert.equal(l.json.rows.length, 1);
    assert.equal(l.json.rows[0].on_date, '2026-11-03');
    assert.equal(l.json.rows[0].hours, 4);
  });

  await t.test('월 마감 뒤 고치면 거부가 아니라 재확인(409) → confirm 하면 저장', async () => {
    assert.equal((await S.call('POST', `${P}/attendance/close`, { ym: '2026-11' })).status, 404); // 마감은 관리자만
    assert.equal((await A.call('POST', `${P}/attendance/close`, { ym: '2026-11' })).status, 200);
    const first = await S.call('POST', `${P}/attendance`, { on_date: '2026-11-03', hours: 5, overwrite: true });
    assert.equal(first.status, 409);
    assert.equal(first.json.needConfirm, true);
    assert.equal((await S.call('GET', `${P}/attendance?ym=2026-11`)).json.rows[0].hours, 4); // 아직 안 바뀜
    const ok = await S.call('POST', `${P}/attendance`, { on_date: '2026-11-03', hours: 5, confirm: true, overwrite: true });
    assert.equal(ok.status, 201);
    const sum = await A.call('GET', `${P}/attendance/summary?ym=2026-11`);
    assert.equal(sum.json.closed, true);
    assert.equal(sum.json.people[0].total_hours, 5);
  });

  await t.test('시간 범위 밖은 말없이 바꾸지 않고 400 + 칸별 문구(0 이하 · 24 초과 · 비어 있음)', async () => {
    for (const hours of [-3, 0, 25, 24.5]) {
      const r = await S.call('POST', `${P}/attendance`, { on_date: '2026-12-01', hours });
      assert.equal(r.status, 400, `hours ${hours}`);
      assert.equal(r.json.fields.length, 1);
      assert.equal(r.json.fields[0].field, 'hours');
      assert.equal(r.json.fields[0].label, '시간');
      assert.match(r.json.fields[0].message, /0시간보다 크고 하루 24시간 이하/);
      assert.ok(r.json.error.includes('시간: 0시간보다 크고'));
    }
    const none = await S.call('POST', `${P}/attendance`, { hours: 3 });
    assert.equal(none.status, 400);
    assert.deepEqual(none.json.fields.map((x) => x.field), ['on_date']);
    assert.equal(none.json.fields[0].label, '날짜');
    assert.equal((await S.call('POST', `${P}/attendance`, { on_date: '2026-12-01', hours: 24 })).status, 201); // 상한 24 는 된다
    assert.equal((await S.call('POST', `${P}/attendance`, { on_date: '2026-12-02', hours: 0.5 })).status, 201);
    assert.equal((await S.call('GET', `${P}/attendance?ym=2026-12`)).json.rows.length, 2); // 거절된 것은 안 남음
  });

  await t.test('보기만은 근태 못 씀 · 남의 줄은 교직원에게 안 보임', async () => {
    assert.equal((await V.call('GET', `${P}/attendance?ym=2026-11`)).status, 404);
    await A.call('POST', `${P}/attendance`, { membership_id: adm.m, on_date: '2026-11-04', hours: 2, confirm: true });
    const mine = await S.call('GET', `${P}/attendance?ym=2026-11`);
    assert.ok(mine.json.rows.every((x) => x.membership_id === String(stf.m) || x.membership_id === stf.m));
    const other = await S.call('POST', `${P}/attendance`, { membership_id: adm.m, on_date: '2026-11-05', hours: 1, confirm: true });
    assert.equal(other.status, 404);
  });

  await t.test('T-1349 화면 몸통 그대로: 남의 줄이 있는 날은 내 줄로 저장 · 내 같은 날은 409 · 관리자 목록 줄마다 누구 줄인지(name)', async () => {
    // Attendance.jsx 저장 단추가 보내는 몸통(membership_id 없음 · 빈 칸은 null)
    const screen = (on_date, hours) => ({ on_date, hours, allowed_subject: null, memo: null });
    assert.equal((await S.call('POST', `${P}/attendance`, screen('2026-12-15', 3))).status, 201);
    const mine = await A.call('POST', `${P}/attendance`, screen('2026-12-15', 4));
    assert.equal(mine.status, 201); // 다른 사람 줄이라 같은 날이 아니다
    const again = await A.call('POST', `${P}/attendance`, screen('2026-12-15', 4));
    assert.equal(again.status, 409); // 내 같은 날은 확인 창
    assert.equal(again.json.existing.hours, 4);
    const rows = (await A.call('GET', `${P}/attendance?ym=2026-12`)).json.rows.filter((x) => x.on_date === '2026-12-15');
    assert.equal(rows.length, 2);
    assert.ok(rows.every((x) => typeof x.name === 'string' && x.name), '관리자 목록 줄마다 이름');
    assert.notEqual(rows[0].name, rows[1].name);
  });

  await t.test('가중·소규모교: 관리자만 저장 · 형식 틀리면 400', async () => {
    assert.equal((await S.call('PUT', `${P}/soft-weights`, { weights: { bands: { 중요: 30 } } })).status, 404);
    assert.equal((await A.call('PUT', `${P}/soft-weights`, { weights: { bands: { 중요: 30 } } })).status, 200);
    assert.equal((await A.call('PUT', `${P}/soft-weights`, { weights: { bands: { 중요: 'x' } } })).status, 400);
    assert.equal((await S.call('GET', `${P}/soft-weights`)).json.weights.bands.중요, 30);
    assert.equal((await A.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [Number(sub)], combined: [] })).status, 200);
    assert.equal((await A.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [999999999], combined: [] })).status, 404);
  });
});
