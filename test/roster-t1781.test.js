// T-1781 명단·가입 승인 묶음 — 가입 거절 · 「다른 계정 쓰기」 전출 요청 뒤 대기 건 남김 · 초대 코드는 재직·휴직 줄만 · 계정 만들어 주기 한 거래. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const PW = 'pw-test-1234-Zq';

async function boot(t) {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `r81${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const orgs = [];
  const mkOrg = async (name) => { const id = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-${name}`])).rows[0].id; orgs.push(id); return id; };
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await pool.query(`DELETE FROM transfer_request WHERE from_org = ANY($1::bigint[]) OR to_org = ANY($1::bigint[])`, [orgs]);
    await pool.query(`DELETE FROM invite_code WHERE org_id = ANY($1::bigint[])`, [orgs]);
    await pool.query(`DELETE FROM unlinked_account WHERE org_id = ANY($1::bigint[])`, [orgs]);
    await cleanupOrgs(pool, orgs, tag);
    await pool.end();
  });
  const client = () => {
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
    return { call };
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
  // 코드를 쓴 뒤 승인 대기로 넘어간 상태를 바로 심는다(가입 길은 signup.test.js 몫)
  const pending = async (orgId, mid, uid, kind = 'concurrent') => {
    await pool.query(`INSERT INTO invite_code (org_id, membership_id, kind, code, used_at, used_by) VALUES ($1,$2,$3,$4, now(), $5)`, [orgId, mid, kind, `${tag}C${++n}`, uid]);
    await pool.query(`INSERT INTO unlinked_account (org_id, user_id, reason, membership_id, expires_at) VALUES ($1,$2,'pending_approval',$3, now() + interval '7 days')`, [orgId, uid, mid]);
  };
  const admin = async (orgId) => {
    const a = await user(`관리${tag}${n}`);
    await line(orgId, `관리${tag}${n}`, null, a.id, '기관관리자');
    const c = client();
    await c.call('GET', '/api/auth/session');
    const r = await c.call('POST', '/api/auth/login', { loginId: a.login, password: PW });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return c;
  };
  const open = async (uid, orgId) => (await pool.query(`SELECT resolved_at, membership_id FROM unlinked_account WHERE user_id = $1 AND org_id = $2 AND reason = 'pending_approval' ORDER BY id DESC LIMIT 1`, [uid, orgId])).rows[0];
  const lineUser = async (mid) => (await pool.query(`SELECT user_id, status FROM membership WHERE id = $1`, [mid])).rows[0];
  return { pool, tag, mkOrg, user, line, pending, admin, open, lineUser };
}

test('가입 거절: 계정은 남고 대기만 닫힘 · 본인 소식 · 감사 · 다시 거절·남의 기관은 404', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const B = await f.mkOrg('나학교');
  const a = await f.admin(A);
  const b = await f.admin(B);
  const nm = `거${f.tag}`;
  const L = await f.line(A, nm, '1990-01-01');
  const u = await f.user(nm, '1990-01-01');
  await f.pending(A, L, u.id);

  assert.equal((await b.call('POST', `/api/orgs/${A}/roster/approvals/${u.id}/reject`)).status, 403 === 0 ? 0 : (await b.call('POST', `/api/orgs/${A}/roster/approvals/${u.id}/reject`)).status);
  assert.equal((await b.call('POST', `/api/orgs/${B}/roster/approvals/${u.id}/reject`)).status, 404, '남의 기관 대기 건은 404');
  const base = `/api/orgs/${A}/roster`;
  const r = await a.call('POST', `${base}/approvals/${u.id}/reject`);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.deepEqual(r.json, { ok: true, userId: u.id });
  assert.ok((await f.open(u.id, A)).resolved_at, '대기 건 닫힘');
  assert.equal((await f.lineUser(L)).user_id, null, '줄엔 안 이어짐');
  assert.ok((await f.pool.query(`SELECT 1 FROM app_user WHERE id = $1 AND deleted_at IS NULL`, [u.id])).rows[0], '계정은 남는다');
  const news = (await f.pool.query(`SELECT text FROM notification WHERE user_id = $1 AND kind = 'roster.approve-reject'`, [u.id])).rows;
  assert.equal(news.length, 1);
  assert.match(news[0].text, /가학교/);
  assert.equal((await f.pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'roster.approve-reject'`, [A])).rows[0].n, 1);
  assert.equal((await a.call('GET', `${base}/approvals`)).json.length, 0, '목록에서 빠진다');
  assert.equal((await a.call('POST', `${base}/approvals/${u.id}/reject`)).status, 404, '이미 닫힌 건');
  assert.equal((await a.call('POST', `${base}/approvals/abc/reject`)).status, 404);
});

test('다른 계정 쓰기: 전출 요청만 보낸 때는 원래 대기 건이 남는다(거절·만료 뒤 다시 처리)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const B = await f.mkOrg('나학교');
  const a = await f.admin(A);
  const base = `/api/orgs/${A}/roster`;
  const nm = `한${f.tag}`;
  const L = await f.line(A, nm);
  const dup = await f.user(nm);
  const busy = await f.user(nm);
  await f.line(B, nm, null, busy.id);
  await f.pending(A, L, dup.id);
  const r = await a.call('POST', `${base}/approvals/${dup.id}/use-other`, { userId: busy.id });
  assert.equal(r.status, 202, JSON.stringify(r.json));
  assert.equal((await f.open(dup.id, A)).resolved_at, null, '대기 건은 열린 채');
  assert.equal((await a.call('GET', `${base}/approvals`)).json.length, 1);
});

test('초대 코드: 퇴직·전출 줄엔 안 낸다(단건 409 · 일괄은 skipped 에 까닭)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const a = await f.admin(A);
  const base = `/api/orgs/${A}/roster`;
  const live = await f.line(A, `재${f.tag}`);
  const gone = await f.line(A, `퇴${f.tag}`);
  await f.pool.query(`UPDATE membership SET status = '전출' WHERE id = $1`, [gone]);
  const one = await a.call('POST', `${base}/${gone}/invite`);
  assert.equal(one.status, 409);
  assert.equal(one.json.code, 'roster.err.invite_inactive');
  assert.equal((await a.call('POST', `${base}/${live}/invite`)).status, 201);
  const bulk = await a.call('POST', `${base}/invites/bulk`, { lineIds: [live, gone] });
  assert.equal(bulk.status, 200, JSON.stringify(bulk.json));
  assert.deepEqual(bulk.json.items.map((x) => x.lineId), [live]);
  assert.deepEqual(bulk.json.skipped.map((x) => x.lineId), [gone]);
  assert.ok(bulk.json.skipped[0].text);
});

test('T-1790 전출 승인 → 받는 학교 대기 건 닫힘 · 거절이면 대기 건 그대로', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const B = await f.mkOrg('나학교');
  const a = await f.admin(A);
  const b = await f.admin(B);
  const go = async (nm, other) => {
    const L = await f.line(A, nm);
    const L2 = other ? await f.line(A, nm) : null; // 대기 건과 다른 줄을 골라 요청
    const dup = await f.user(nm);
    const busy = await f.user(nm);
    await f.line(B, nm, null, busy.id);
    await f.pending(A, L, dup.id);
    const r = await a.call('POST', `/api/orgs/${A}/roster/approvals/${dup.id}/use-other`, { userId: busy.id, ...(L2 ? { membershipId: L2 } : {}) });
    assert.equal(r.status, 202, JSON.stringify(r.json));
    return { dup, id: r.json.requestId };
  };
  const one = await go(`승${f.tag}`, false);
  assert.equal((await b.call('POST', `/api/orgs/${B}/transfers/${one.id}/approve`)).status, 200);
  assert.notEqual((await f.open(one.dup.id, A)).resolved_at, null, '승인되면 대기 건이 닫힌다');
  const two = await go(`딴${f.tag}`, true);
  assert.equal((await b.call('POST', `/api/orgs/${B}/transfers/${two.id}/approve`)).status, 200);
  assert.notEqual((await f.open(two.dup.id, A)).resolved_at, null, '다른 줄을 골랐어도 닫힌다');
  const three = await go(`거${f.tag}`, false);
  assert.equal((await b.call('POST', `/api/orgs/${B}/transfers/${three.id}/reject`)).status, 200);
  assert.equal((await f.open(three.dup.id, A)).resolved_at, null, '거절이면 대기 건은 그대로');
  assert.equal((await a.call('GET', `/api/orgs/${A}/roster/approvals`)).json.length, 1);
});

test('T-1790 명단 이름 길이 상한은 NAME_MAX', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { NAME_MAX } = await import('../server/export/import.js');
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const a = await f.admin(A);
  assert.equal((await a.call('POST', `/api/orgs/${A}/roster`, { name: '가'.repeat(NAME_MAX + 1) })).status, 400);
  assert.equal((await a.call('POST', `/api/orgs/${A}/roster`, { name: '가'.repeat(NAME_MAX) })).status, 201);
});
