// T-1661 로그인 잠금: 잠금이 지난 뒤 첫 실패는 1 로 다시 센다 · 잠긴 동안 맞는 비밀번호만 「잠겼다」 글을 받는다.
// 앞쪽은 DB 없이 도는 판단 시험, 뒤쪽은 DB 필요(DATABASE_URL 없으면 건너뜀).
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
import { lockNotice, timedLockEnd, hhmm, FAIL_SQL } from '../server/loginLock.js';
import { t } from '../shared/text/index.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const now = new Date('2026-01-05T03:00:00Z'); // 한국 12:00
const locked = { locked_until: '2026-01-05T03:10:00Z' };

test('판단: 잠긴 동안 비밀번호가 맞을 때만 잠김 글', () => {
  assert.deepEqual(lockNotice(locked, true, now), { code: 'common.err.login_locked', vars: { 시각: '12:10' } });
  assert.equal(lockNotice(locked, false, now), null);
  assert.equal(lockNotice({ locked_until: '2026-01-05T02:50:00Z' }, true, now), null); // 이미 풀림
  assert.equal(lockNotice({ locked_until: null }, true, now), null);
  assert.equal(timedLockEnd({}, now), null);
  assert.equal(hhmm(new Date('2026-01-05T15:05:00Z')), '00:05');
  assert.match(t('common.err.login_locked', { 시각: '12:10' }), /12:10 뒤에 다시/);
});

test('판단: 실패 SQL 은 풀린 잠금이면 1 로 다시 센다', () => {
  assert.match(FAIL_SQL, /locked_until < now\(\)\) THEN 1 ELSE failed_count \+ 1/);
});

test('로그인 잠금 흐름', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (tt) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `ll${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const q1 = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const school = (await q1(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-school`])).id;
  const uid = Number((await q1(`INSERT INTO app_user (name, login_id, password_hash) VALUES ($1,$2,$3) RETURNING id`, ['잠금시험', `${tag}-a`, hash])).id);
  await pool.query(`INSERT INTO membership (org_id, user_id, role, status) VALUES ($1,$2,'교직원','사용')`, [school, uid]);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  tt.after(async () => {
    server.close();
    await pool.query(`DELETE FROM unlinked_account WHERE user_id = $1`, [uid]);
    await cleanupOrgs(pool, [school], tag);
    await pool.end();
  });
  const login = async (password) => {
    const s = await fetch(base + '/api/auth/session');
    const cookie = (s.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
    const { csrf } = await s.json();
    const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: JSON.stringify({ loginId: `${tag}-a`, password }) });
    return { status: res.status, json: await res.json().catch(() => null) };
  };
  const row = () => q1(`SELECT failed_count, locked_until FROM app_user WHERE id = $1`, [uid]);

  await tt.test('(가) 잠금이 지난 뒤 한 번 틀려도 안 잠긴다', async () => {
    await pool.query(`UPDATE app_user SET failed_count = 10, locked_until = now() - interval '1 minute' WHERE id = $1`, [uid]);
    const r = await login('틀린-비번-1');
    assert.equal(r.status, 401);
    const a = await row();
    assert.equal(a.failed_count, 1);
    assert.equal(a.locked_until, null);
    assert.equal((await login('틀린-비번-2')).status, 401);
    assert.equal((await row()).failed_count, 2);
    assert.equal((await login('pw-test-1234')).status, 200); // 안 잠겼으니 맞는 비번은 들어간다
  });

  await tt.test('(나) 잠긴 동안 맞는 비밀번호 → 잠김 글(로그인은 안 됨)', async () => {
    await pool.query(`UPDATE app_user SET failed_count = 10, locked_until = now() + interval '10 minutes' WHERE id = $1`, [uid]);
    const r = await login('pw-test-1234');
    assert.equal(r.status, 401);
    assert.equal(r.json.code, 'common.err.login_locked');
    assert.match(r.json.error, /잠시 잠겼어요/);
  });

  await tt.test('(다) 잠긴 동안 틀린 비밀번호 → 일반 글', async () => {
    const r = await login('틀린-비번-3');
    assert.equal(r.status, 401);
    assert.equal(r.json.code, 'common.err.login_failed');
    assert.equal(r.json.error, t('common.err.login_failed'));
  });
});
