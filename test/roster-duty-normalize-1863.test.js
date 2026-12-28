// T-1863 명단 사람 더하기·고치기의 담당 글 — 엑셀 길과 같은 규칙(dutyFromText)으로 바꿔 저장. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const PW = 'pw-test-1234-Zq';

test('담당 글 정리: 전담·비교과→전담 · 빈 글→null · 목록 값 그대로 · 엉뚱한 긴 글 거절(더하기·고치기)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `dn${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-학교`])).rows[0].id;
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  t.after(async () => { server.close(); await cleanupOrgs(pool, [org], tag); await pool.end(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  let cookie = ''; let csrf = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    const json = await res.json().catch(() => null);
    if (json?.csrf) csrf = json.csrf;
    return { status: res.status, json };
  };
  const uid = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('관리', $1, $2, FALSE) RETURNING id`, [`${tag}-adm`, await argon2.hash(PW)])).rows[0].id;
  await pool.query(`INSERT INTO membership (org_id, user_id, role, name, status) VALUES ($1,$2,'기관관리자','관리','사용')`, [org, uid]);
  await call('GET', '/api/auth/session');
  assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-adm`, password: PW })).status, 200);
  const P = `/api/orgs/${org}/roster`;
  const dutyOf = async (id) => (await pool.query(`SELECT duty FROM membership WHERE id = $1`, [id])).rows[0].duty;

  await t.test('더하기: 전담·비교과 → 전담 · 빈 글 → null · 목록 값 그대로', async () => {
    const a = await call('POST', P, { name: '가', duty: '전담·비교과' });
    assert.equal(a.status, 201, JSON.stringify(a.json));
    assert.equal(await dutyOf(a.json.id), '전담');
    const b = await call('POST', P, { name: '나', duty: '' });
    assert.equal(b.status, 201, JSON.stringify(b.json));
    assert.equal(await dutyOf(b.json.id), null);
    const c = await call('POST', P, { name: '다', duty: '비교과' });
    assert.equal(await dutyOf(c.json.id), '비교과');
    const d = await call('POST', P, { name: '라', duty: '5학년 담임' });
    assert.equal(await dutyOf(d.json.id), '담임');
  });
  await t.test('더하기: 20자 넘는 엉뚱한 글은 거절 · 줄이 안 생김', async () => {
    const r = await call('POST', P, { name: '마', duty: '가'.repeat(21) });
    assert.equal(r.status, 400, JSON.stringify(r.json));
    const n = (await pool.query(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND name = '마'`, [org])).rows[0].n;
    assert.equal(n, 0);
  });
  await t.test('고치기: 같은 규칙 · 거절이면 값이 안 바뀐다', async () => {
    const a = await call('POST', P, { name: '바', duty: '행정' });
    const id = a.json.id;
    assert.equal((await call('PATCH', `${P}/${id}`, { duty: '전담·비교과' })).status, 200);
    assert.equal(await dutyOf(id), '전담');
    assert.equal((await call('PATCH', `${P}/${id}`, { duty: '' })).status, 200);
    assert.equal(await dutyOf(id), null);
    assert.equal((await call('PATCH', `${P}/${id}`, { duty: '전담' })).status, 200);
    const bad = await call('PATCH', `${P}/${id}`, { duty: '나'.repeat(21) });
    assert.equal(bad.status, 400, JSON.stringify(bad.json));
    assert.equal(await dutyOf(id), '전담');
  });
});
