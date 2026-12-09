// T-1433(런11-가) 학교 고르기는 그 자리에서 DB 를 다시 읽는다. DB 필요(DATABASE_URL).
// 소속이 둘 이상인 사람이 비밀번호를 넣고 학교를 고르기 전에 역할 내림·전출·숨김·잠금·계정 지우기가 되면
// 로그인 때 찍어 둔 옛 값으로 들어가면 안 된다. ① 역할 내림 → 지금 역할 ② 전출·숨김·소속 지움 → 그 학교만 거절
// ③ 계정 잠금(관리자·실패 횟수)·계정 지움 → 거절 ④ 정상 길은 그대로 · 소속 하나면 바로 들어감
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('학교 고르기는 DB 의 지금 소속·상태·역할로만 세션을 세운다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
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
  // 두 학교 소속인 사람을 만들고 로그인해 「고르는 중」까지 간다
  const dual = async (id, roleA = '기관관리자') => {
    const uid = await user(id);
    await member(sa, uid, roleA);
    await member(sb, uid, '교직원', true);
    const c = await client();
    const r = await c.call('/api/auth/login', { loginId: `${tag}-${id}`, password: 'pw-test-1234' });
    assert.equal(r.status, 200);
    assert.equal(r.json.choose.length, 2);
    assert.equal(r.json.choose.find((x) => x.orgId === sa).role, roleA);
    return { uid, c };
  };
  const pick = (c, orgId) => c.call('/api/auth/pick-org', { orgId });
  const sessionCount = async (uid) => (await q1(`SELECT count(*)::int AS n FROM session WHERE (sess->>'userId') = $1`, [String(uid)])).n;

  // ④ 정상 길 — 고른 학교의 역할 그대로
  {
    const { c } = await dual('ok');
    const r = await pick(c, sa);
    assert.equal(r.status, 200);
    assert.equal(r.json.user.orgId, sa);
    assert.equal(r.json.user.role, '기관관리자');
  }

  // ① 역할 내림 — 관리자 → 교직원으로 내린 뒤 고르면 세션 역할은 교직원
  {
    const { uid, c } = await dual('down');
    await pool.query(`UPDATE membership SET role = '교직원' WHERE user_id = $1 AND org_id = $2`, [uid, sa]);
    const r = await pick(c, sa);
    assert.equal(r.status, 200);
    assert.equal(r.json.user.role, '교직원');
  }

  // ② 그 학교 소속이 전출·숨김·지움 — 그 학교만 거절, 다른 학교는 그대로 고를 수 있다
  for (const [id, sql] of [
    ['tr', `UPDATE membership SET status = '전출' WHERE user_id = $1 AND org_id = $2`],
    ['hide', `UPDATE membership SET status = '숨김' WHERE user_id = $1 AND org_id = $2`],
    ['del', `UPDATE membership SET deleted_at = now() WHERE user_id = $1 AND org_id = $2`],
  ]) {
    const { uid, c } = await dual(id);
    await pool.query(sql, [uid, sa]);
    const r = await pick(c, sa);
    assert.equal(r.status, 404, `${id}: 옛 소속으로 들어가면 안 된다`);
    assert.equal(r.json?.user, undefined);
    assert.equal(await sessionCount(uid), 0);
    const r2 = await pick(c, sb); // 가장 좁게 — 남은 학교는 된다
    assert.equal(r2.status, 200, `${id}: 남은 학교는 고를 수 있다`);
    assert.equal(r2.json.user.orgId, sb);
    assert.equal(r2.json.user.role, '교직원');
  }

  // 학교가 사용 중지되면 그 학교도 거절
  {
    const sc = await org('다');
    const uid = await user('stop');
    await member(sa, uid);
    await member(sc, uid, '기관관리자', true);
    const c = await client();
    assert.equal((await c.call('/api/auth/login', { loginId: `${tag}-stop`, password: 'pw-test-1234' })).json.choose.length, 2);
    await pool.query(`UPDATE org SET status = '중지' WHERE id = $1`, [sc]);
    assert.equal((await pick(c, sc)).status, 404); // 이 학교 줄은 cleanupOrgs 가 이름 꼬리표로 걷는다
  }

  // ③ 계정 잠금(관리자 잠금 · 실패 횟수 잠금) · 계정 지움 — 어느 학교도 못 고르고 고르는 중 세션도 버린다
  for (const [id, sql] of [
    ['lock', `UPDATE app_user SET status = '잠김' WHERE id = $1`],
    ['until', `UPDATE app_user SET locked_until = now() + interval '15 minutes' WHERE id = $1`],
    ['gone', `UPDATE app_user SET deleted_at = now() WHERE id = $1`],
  ]) {
    const { uid, c } = await dual(id);
    await pool.query(sql, [uid]);
    const r = await pick(c, sa);
    assert.equal(r.status, 401, `${id}: 막힌 계정은 고르기 거절`);
    assert.equal(await sessionCount(uid), 0);
    await pool.query(`UPDATE app_user SET status = '사용', locked_until = NULL, deleted_at = NULL WHERE id = $1`, [uid]);
    assert.equal((await pick(c, sb)).status, 400, `${id}: 풀려도 옛 고르는 중 세션으로는 못 들어간다`);
  }

  // 고르는 사이 「비밀번호 바꿔야 함」이 켜지면 세션에도 지금 값
  {
    const { uid, c } = await dual('must');
    await pool.query(`UPDATE app_user SET must_change_password = true WHERE id = $1`, [uid]);
    const r = await pick(c, sb);
    assert.equal(r.status, 200);
    assert.equal(r.json.user.mustChange, true);
  }

  // 소속이 하나 — 고르기 없이 바로 들어가고 그 요청에서 읽은 지금 역할
  {
    const uid = await user('one');
    await member(sa, uid, '보기만');
    const c = await client();
    const r = await c.call('/api/auth/login', { loginId: `${tag}-one`, password: 'pw-test-1234' });
    assert.equal(r.status, 200);
    assert.equal(r.json.choose, undefined);
    assert.equal(r.json.user.role, '보기만');
  }
});
