// T-1435 전출 사슬(런11-다·라) — 자동 승인 가로채기 막기 · 막 들어온 계정 비번 초기화 막기 · 마지막 관리자 전출. DB 필요.
// ① 경고를 넘긴 요청 · 이름이 안 맞는 요청은 보내는 학교가 자동 승인을 켰어도 사람 승인 대기(202)
// ② 전출로 막 들어온 계정은 본인이 새 학교에서 한 번 로그인하기 전엔 받는 학교가 비번을 초기화 못 함(뒤엔 됨)
// ③ 마지막 기관 관리자의 전출은 자동 승인 안 됨 · 사람 승인은 force 없이 409 needConfirm, force 면 200
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const PW = 'pw-test-1234-Zq';

async function boot(t) {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `tc${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const orgs = [];
  const mkOrg = async (name, auto = false) => {
    const id = (await pool.query(`INSERT INTO org (name, kind, config) VALUES ($1,'초',$2::jsonb) RETURNING id`, [`${tag}-${name}`, JSON.stringify(auto ? { transferAutoApprove: true } : {})])).rows[0].id;
    orgs.push(id);
    return id;
  };
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await pool.query(`DELETE FROM transfer_request WHERE from_org = ANY($1::bigint[]) OR to_org = ANY($1::bigint[])`, [orgs]);
    await cleanupOrgs(pool, orgs, tag);
    await pool.end();
  });
  const client = () => {
    let cookie = '';
    let csrf = '';
    return async (method, path, body) => {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      const json = await res.json().catch(() => null);
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
  };
  let n = 0;
  const user = async (name, birth = null) => {
    const login = `${tag}-u${++n}`;
    const id = (await pool.query(
      `INSERT INTO app_user (name, login_id, password_hash, must_change_password, birth_date) VALUES ($1,$2,$3,FALSE,$4) RETURNING id`,
      [name, login, await argon2.hash(PW), birth])).rows[0].id;
    return { id: Number(id), login };
  };
  const line = async (orgId, name, birth = null, userId = null, role = '교직원') =>
    Number((await pool.query(`INSERT INTO membership (org_id, role, name, birth_date, user_id, status) VALUES ($1,$2,$3,$4,$5,'사용') RETURNING id`, [orgId, role, name, birth, userId])).rows[0].id);
  const login = async (loginId) => {
    const call = client();
    await call('GET', '/api/auth/session');
    const r = await call('POST', '/api/auth/login', { loginId, password: PW });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return call;
  };
  const admin = async (orgId) => {
    const a = await user(`관리${tag}${n}`);
    await line(orgId, `관리${tag}${n}`, null, a.id, '기관관리자');
    return login(a.login);
  };
  const lineUser = async (mid) => (await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [mid])).rows[0]?.user_id ?? null;
  const reqOf = async (uid, to) => (await pool.query(`SELECT * FROM transfer_request WHERE user_id = $1 AND to_org = $2 ORDER BY id DESC LIMIT 1`, [uid, to])).rows[0];
  return { pool, tag, mkOrg, user, line, login, admin, lineUser, reqOf };
}

test('런11-다 ①: 이름이 다른 줄에 경고를 넘기고(force) 보낸 요청은 자동 승인 안 됨', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('보내는학교', true);
  const T = await f.mkOrg('받는학교');
  const aT = await f.admin(T);
  const u = await f.user(`진짜${f.tag}`);
  const LF = await f.line(F, `진짜${f.tag}`, null, u.id);
  const LT = await f.line(T, `가짜${f.tag}`);
  const r = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login });
  assert.equal(r.status, 409, '경고 먼저');
  const go = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login, force: true });
  assert.equal(go.status, 202, JSON.stringify(go.json));
  assert.equal(go.json.transferRequested, true);
  assert.equal(await f.lineUser(LT), null);
  assert.equal(Number(await f.lineUser(LF)), u.id);
  assert.equal((await f.reqOf(u.id, T)).status, 'waiting');
});

test('런11-다 ①: 이름은 맞아도 다른 경고(같은 사람 계정이 또 있음)를 넘긴 요청은 자동 승인 안 됨', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('보내는학교', true);
  const T = await f.mkOrg('받는학교');
  const aT = await f.admin(T);
  const nm = `같은${f.tag}`;
  const u = await f.user(nm);
  await f.user(nm); // 같은 이름 계정이 하나 더 → 「같은 사람 계정이 또 있어요」 경고
  await f.line(F, nm, null, u.id);
  const LT = await f.line(T, nm);
  const r = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login });
  assert.equal(r.status, 409);
  assert.ok(r.json.warnings.some((w) => w.code === 'other'));
  const go = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login, force: true });
  assert.equal(go.status, 202, JSON.stringify(go.json));
  assert.equal(await f.lineUser(LT), null);
});

test('런11-다 ①: 경고 표시 없이 들어와도(엑셀·일괄 길) 이름이 안 맞으면 requestTransfer 가 스스로 잡는다 · 맞으면 그대로 자동', { skip }, async (t) => {
  const f = await boot(t);
  const { requestTransfer } = await import('../server/routes/transfer.js');
  const { withTx } = await import('../server/link.js');
  const F = await f.mkOrg('보내는학교', true);
  const T = await f.mkOrg('받는학교');
  const u = await f.user(`하나${f.tag}`, '1980-01-02');
  await f.line(F, `하나${f.tag}`, null, u.id);
  const bad = await f.line(T, `다른${f.tag}`);
  const out = await withTx(f.pool, (c) => requestTransfer(c, { fromOrg: F, toOrg: T, userId: u.id, toMembershipId: bad }));
  assert.equal(out.requested, true, JSON.stringify(out));
  assert.equal(out.held, 'name');
  assert.equal(await f.lineUser(bad), null);
  // 생년월일이 다르다고 확인돼도 멈춘다
  await f.pool.query(`UPDATE transfer_request SET status = 'rejected' WHERE user_id = $1`, [u.id]);
  const birth = await f.line(T, `하나${f.tag}`, '1990-05-06');
  const out2 = await withTx(f.pool, (c) => requestTransfer(c, { fromOrg: F, toOrg: T, userId: u.id, toMembershipId: birth }));
  assert.equal(out2.held, 'name');
  // 이름·생년월일이 맞고 경고 없으면 그대로 자동(선생님 손은 안 는다)
  await f.pool.query(`UPDATE transfer_request SET status = 'rejected' WHERE user_id = $1`, [u.id]);
  const good = await f.line(T, `하나${f.tag}`, '1980-01-02');
  const ok = await withTx(f.pool, (c) => requestTransfer(c, { fromOrg: F, toOrg: T, userId: u.id, toMembershipId: good }));
  assert.equal(ok.autoApproved, true, JSON.stringify(ok));
  assert.equal(Number(await f.lineUser(good)), u.id);
});

test('런11-다 ②: 전출로 막 들어온 계정은 본인 로그인 전엔 받는 학교가 비번 초기화 못 함 · 로그인 뒤엔 됨', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('보내는학교', true);
  const T = await f.mkOrg('받는학교');
  const aT = await f.admin(T);
  const nm = `옮김${f.tag}`;
  const u = await f.user(nm);
  await f.line(F, nm, null, u.id);
  const LT = await f.line(T, nm);
  const go = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login, force: true });
  assert.equal(go.status, 200, JSON.stringify(go.json));
  assert.equal(go.json.autoApproved, true);
  const no = await aT('POST', `/api/orgs/${T}/roster/${LT}/reset-password`);
  assert.equal(no.status, 409, JSON.stringify(no.json));
  assert.equal(no.json.code, 'roster.err.fresh_transfer_password');
  assert.ok(/요/.test(no.json.error));
  await f.login(u.login); // 본인이 새 학교에서 한 번 로그인
  const yes = await aT('POST', `/api/orgs/${T}/roster/${LT}/reset-password`);
  assert.equal(yes.status, 200, JSON.stringify(yes.json));
  assert.ok(yes.json.temp);
});

test('런11-라: 마지막 기관 관리자 전출 — 자동 승인 안 됨 · 사람 승인은 되물음(409) 뒤 force 로 통과', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('보내는학교', true);
  const T = await f.mkOrg('받는학교');
  const aT = await f.admin(T);
  const nm = `관장${f.tag}`;
  const u = await f.user(nm);
  const LF = await f.line(F, nm, null, u.id, '기관관리자'); // 보내는 학교의 유일한 관리자
  const LT = await f.line(T, nm);
  const go = await aT('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login, force: true });
  assert.equal(go.status, 202, JSON.stringify(go.json));
  assert.equal(await f.lineUser(LT), null);
  const id = go.json.requestId;
  const me = await f.login(u.login); // 떠나는 관리자 본인이 보내는 학교에서 승인
  const ask = await me('POST', `/api/orgs/${F}/transfers/${id}/approve`);
  assert.equal(ask.status, 409, JSON.stringify(ask.json));
  assert.equal(ask.json.needConfirm, true);
  assert.equal(ask.json.lastAdmin, true);
  assert.equal(ask.json.code, 'roster.err.transfer_last_admin');
  assert.equal(Number(await f.lineUser(LF)), u.id, '되물음 단계에선 아무것도 안 옮김');
  const ok = await me('POST', `/api/orgs/${F}/transfers/${id}/approve`, { force: true });
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(Number(await f.lineUser(LT)), u.id);
  assert.equal((await f.reqOf(u.id, T)).status, 'approved');
});
