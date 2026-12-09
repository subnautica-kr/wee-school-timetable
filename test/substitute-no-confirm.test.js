// T-1425w 보결 · 확정 없는 학교(시안만 있음): 결강 올리기가 왜 막히는지 서버가 말해 준다 — 확정된 학교와 대조
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('보결: 시안만 있고 확정 없으면 수업 목록 has_timetable=false · 올리기는 확정 안내로 거절 · 확정 학교와 대조', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `nc${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const MON = '2026-11-16';
  const build = async (n, status) => {
    const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-${n}`])).rows[0].id;
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [n, `${tag}-${n}`, hash])).rows[0].id;
    const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role, duty) VALUES ($1,$2,'교직원','담임') RETURNING id`, [org, u])).rows[0].id;
    const term = (await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id;
    const c = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id, student_count) VALUES ($1,$2,1,1,$3,30) RETURNING id`, [org, term, m])).rows[0].id;
    const tt = (await pool.query(`INSERT INTO timetable (org_id, term_id, name, status) VALUES ($1,$2,'판',$3) RETURNING id`, [org, term, status])).rows[0].id;
    await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id) VALUES ($1,$2,$3,1,2,$4)`, [org, tt, c, m]);
    return { org, login: `${tag}-${n}` };
  };
  const draft = await build('draft', '시안');
  const done = await build('done', '확정');
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.close(); await cleanupOrgs(pool, [draft.org, done.org], tag); await pool.end(); });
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
    assert.equal((await call('POST', '/api/auth/login', { orgId: o, loginId: login, password: 'pw-test-1234' })).status, 200);
    return call;
  };
  const D = await client(draft.org, draft.login);
  const C = await client(done.org, done.login);

  const dl = (await D('GET', `/api/orgs/${draft.org}/substitutes/lessons?date=${MON}`)).json;
  assert.deepEqual(dl.rows, []); // 시안만 있으면 수업 칸이 비어 온다
  assert.equal(dl.has_timetable, false); // 화면이 「확정해야 보여요」를 말할 근거
  const cl = (await C('GET', `/api/orgs/${done.org}/substitutes/lessons?date=${MON}`)).json;
  assert.equal(cl.rows.length, 1);
  assert.equal(cl.has_timetable, true);

  const dp = await D('POST', `/api/orgs/${draft.org}/substitutes`, { on_date: MON, all_day: true });
  assert.equal(dp.status, 400);
  assert.equal(dp.json.code, 'operations.err.sub_no_timetable'); // 「이 선생님은 수업이 없어요」로 오해시키지 않는다
  assert.equal((await C('POST', `/api/orgs/${done.org}/substitutes`, { on_date: MON, all_day: true })).status, 201);

  assert.equal((await D('GET', `/api/orgs/${draft.org}/substitutes`)).json.has_timetable, false);
  assert.equal((await C('GET', `/api/orgs/${done.org}/substitutes`)).json.has_timetable, true);
});
