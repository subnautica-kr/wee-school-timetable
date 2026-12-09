// T-1438 고르기 전 세션(pending.id)도 killSessions 가 끊는다 — 비번 초기화·잠금 뒤 옛 비번 세션이 고르기를 마치면 안 된다. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('고르기 전 세션도 killSessions 가 끊는다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `pk${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const q1 = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const org = async (name) => Number((await q1(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-${name}`])).id);
  const user = async (id) => Number((await q1(`INSERT INTO app_user (name, login_id, password_hash) VALUES ($1,$2,$3) RETURNING id`, [`가상${id}`, `${tag}-${id}`, hash])).id);
  // 둘째 소속부터는 겸임 줄(주 소속은 하나만 — 013 membership_primary_uq)
  const member = (orgId, uid, role = '교직원', concurrent = false) =>
    pool.query(`INSERT INTO membership (org_id, user_id, role, status, is_concurrent) VALUES ($1,$2,$3,'사용',$4)`, [orgId, uid, role, concurrent]);
  const sa = await org('가');
  const sb = await org('나');
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    // 고르는 중 세션은 userId 가 없어 cleanupOrgs 가 못 걷는다
    await pool.query(`DELETE FROM session WHERE (sess->'pending'->>'id') IN (SELECT id::text FROM app_user WHERE login_id LIKE $1)`, [`${tag}-%`]);
    await cleanupOrgs(pool, [sa, sb], tag);
    await pool.end();
  });

  // 쿠키를 들고 다니는 손님 하나 — 로그인 → (다른 연결로 DB 바꿈) → 고르기
  const client = async () => {
    const s = await fetch(base + '/api/auth/session');
    let cookie = (s.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
    let { csrf } = await s.json();
    const call = async (path, body) => {
      const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: JSON.stringify(body) });
      const set = (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]);
      if (set.length) cookie = set.join('; ');
      const json = await res.json().catch(() => null);
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    return { call };
  };
  const dual = async (id) => {
    const uid = await user(id);
    await member(sa, uid, '교직원');
    await member(sb, uid, '교직원', true);
    const c = await client();
    const r = await c.call('/api/auth/login', { loginId: `${tag}-${id}`, password: 'pw-test-1234' });
    assert.equal(r.status, 200);
    assert.equal(r.json.choose.length, 2);
    return { uid, c };
  };
  const { killSessions } = await import('../server/audit.js');

  // 고르기 전 세션이 killSessions 로 사라지고, 그 세션으로 pick-org 하면 막힌다
  {
    const { uid, c } = await dual('gone');
    assert.equal((await q1(`SELECT count(*)::int AS n FROM session WHERE (sess->'pending'->>'id') = $1`, [String(uid)])).n, 1);
    await killSessions(pool, uid);
    assert.equal((await q1(`SELECT count(*)::int AS n FROM session WHERE (sess->'pending'->>'id') = $1`, [String(uid)])).n, 0);
    const r = await c.call('/api/auth/pick-org', { orgId: sa });
    assert.ok(r.status === 401 || r.status === 403, `고르기가 막혀야 함: ${r.status}`);
  }
  // keepSid 는 남는다
  {
    const { uid } = await dual('keep');
    const sid = (await q1(`SELECT sid FROM session WHERE (sess->'pending'->>'id') = $1`, [String(uid)])).sid;
    await killSessions(pool, uid, sid);
    assert.equal((await q1(`SELECT count(*)::int AS n FROM session WHERE sid = $1`, [sid])).n, 1);
  }
});
