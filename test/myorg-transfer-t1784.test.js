// T-1784 내 학교·전출 — 나가기 학교 번호 대조(409) · 나가기 소식에 맡은 담임·수업 · 전출 거절 사유 · 받은 쪽만 목록 · 대상 줄 없는 요청. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const PW = 'pw-test-1234-Zq';
const skip = !HAS_DB && 'DB 없음 — 건너뜀';

async function boot(t) {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `mt${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const orgs = [];
  const mkOrg = async (name) => { const id = Number((await pool.query(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-${name}`])).rows[0].id); orgs.push(id); return id; };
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
  const user = async (name) => {
    const login = `${tag}-u${++n}`;
    const id = Number((await pool.query(
      `INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`,
      [name, login, await argon2.hash(PW)])).rows[0].id);
    return { id, login };
  };
  const line = async (orgId, name, userId = null, role = '교직원', concurrent = false) =>
    Number((await pool.query(`INSERT INTO membership (org_id, role, name, user_id, status, is_concurrent) VALUES ($1,$2,$3,$4,'사용',$5) RETURNING id`, [orgId, role, name, userId, concurrent])).rows[0].id);
  const login = async (u, orgId) => {
    const c = client();
    await c.call('GET', '/api/auth/session');
    const r = await c.call('POST', '/api/auth/login', { loginId: u.login, password: PW, ...(orgId ? { orgId } : {}) });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return c;
  };
  const admin = async (orgId) => {
    const a = await user(`관리${tag}${n}`);
    await line(orgId, `관리${tag}${n}`, a.id, '기관관리자');
    return login(a);
  };
  return { pool, tag, mkOrg, user, line, login, admin };
}

test('나가기: 창에 보인 학교 번호가 세션 학교와 다르면 409 · 줄은 그대로 · 같으면 나간다', { skip }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const B = await f.mkOrg('나학교');
  await f.admin(A);
  const u = await f.user(`겸${f.tag}`);
  const LA = await f.line(A, `겸${f.tag}`, u.id);
  await f.line(B, `겸${f.tag}`, u.id, '교직원', true);
  const c = await f.login(u, A);
  const mem = await c.call('GET', '/api/auth/memberships');
  assert.equal(Number(mem.json.current), A);
  const no = await c.call('POST', '/api/me/leave', { orgId: B });
  assert.equal(no.status, 409, JSON.stringify(no.json));
  assert.match(no.json.error, /다른 창에서 학교를 바꿨어요/);
  assert.equal(Number((await f.pool.query(`SELECT user_id FROM membership WHERE id = $1`, [LA])).rows[0].user_id), u.id, '안 나갔다');
  const ok = await c.call('POST', '/api/me/leave', { orgId: A });
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(ok.json.orgId, A);
  assert.equal((await f.pool.query(`SELECT user_id FROM membership WHERE id = $1`, [LA])).rows[0].user_id, null);
});

test('나가기: 맡은 담임·수업이 있으면 소식에 건수와 명단 링크 · 없으면 예전 한 줄', { skip }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  await f.admin(A);
  const u = await f.user(`담${f.tag}`);
  const LA = await f.line(A, `담${f.tag}`, u.id);
  const term = Number((await f.pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 1) RETURNING id`, [A])).rows[0].id);
  await f.pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id) VALUES ($1,$2,1,1,$3)`, [A, term, LA]);
  const c = await f.login(u);
  assert.equal((await c.call('POST', '/api/me/leave', { orgId: A })).status, 200);
  const news = (await f.pool.query(`SELECT text, link FROM notification WHERE org_id = $1 AND kind = 'me.leave'`, [A])).rows;
  assert.equal(news.length, 1);
  assert.match(news[0].text, /담임 1건·수업 0건/);
  assert.equal(news[0].link, 'tab:roster');
  // 맡은 것 없는 선생님은 링크 없는 한 줄
  const v = await f.user(`빈${f.tag}`);
  await f.line(A, `빈${f.tag}`, v.id);
  const c2 = await f.login(v);
  assert.equal((await c2.call('POST', '/api/me/leave')).status, 200, 'orgId 없이 보내도(옛 화면) 나간다');
  const n2 = (await f.pool.query(`SELECT text, link FROM notification WHERE org_id = $1 AND kind = 'me.leave' ORDER BY id DESC LIMIT 1`, [A])).rows[0];
  assert.equal(n2.link, null);
  assert.doesNotMatch(n2.text, /담임/);
});

// 보내는 학교 F 에 재직 계정 u · 받는 학교 T 에 빈 줄 · 두 학교 관리자 · T 가 아이디로 연결해 요청을 세운다
async function transferScene(t) {
  const f = await boot(t);
  const F = await f.mkOrg('보내는학교');
  const T = await f.mkOrg('받는학교');
  const aF = await f.admin(F);
  const aT = await f.admin(T);
  const nm = `전${f.tag}`;
  const u = await f.user(nm);
  const LF = await f.line(F, nm, u.id);
  const LT = await f.line(T, nm);
  const r = await aT.call('POST', `/api/orgs/${T}/roster/${LT}/link`, { loginId: u.login, force: true });
  assert.equal(r.status, 202, JSON.stringify(r.json));
  return { ...f, F, T, aF, aT, u, LF, LT, rid: r.json.requestId };
}

test('전출 거절: 사유를 적으면 상대 학교 소식에 실린다 · 빈 사유는 예전 문구 · 거절 뒤 다시 연결하면 새 요청', { skip }, async (t) => {
  const s = await transferScene(t);
  const no = await s.aF.call('POST', `/api/orgs/${s.F}/transfers/${s.rid}/reject`, { reason: '  학기 끝까지 근무해요  ' });
  assert.equal(no.status, 200, JSON.stringify(no.json));
  const news = (await s.pool.query(`SELECT text FROM notification WHERE org_id = $1 AND kind = 'transfer.rejected' ORDER BY id`, [s.T])).rows;
  assert.equal(news.length, 1);
  assert.match(news[0].text, /사유: 학기 끝까지 근무해요$/);
  // 되돌리기 대신: 받는 학교가 다시 연결하면 새 요청이 선다(되묻기 문구가 알리는 길)
  const again = await s.aT.call('POST', `/api/orgs/${s.T}/roster/${s.LT}/link`, { loginId: s.u.login, force: true });
  assert.equal(again.status, 202, JSON.stringify(again.json));
  assert.notEqual(again.json.requestId, s.rid);
  assert.equal((await s.aF.call('POST', `/api/orgs/${s.F}/transfers/${again.json.requestId}/reject`, { reason: '   ' })).status, 200);
  const last = (await s.pool.query(`SELECT text FROM notification WHERE org_id = $1 AND kind = 'transfer.rejected' ORDER BY id DESC LIMIT 1`, [s.T])).rows[0];
  assert.doesNotMatch(last.text, /사유/);
  assert.equal((await s.aF.call('POST', `/api/orgs/${s.F}/transfers/${again.json.requestId}/reject`, { reason: 'x'.repeat(201) })).status, 400, '긴 사유는 400(요청 상태 보기 전)');
});

test('전출 목록: ?only=received 면 sent 없음 · 우리 학교 본 소속 줄이 없으면 gone + 승인 409', { skip }, async (t) => {
  const s = await transferScene(t);
  const only = await s.aF.call('GET', `/api/orgs/${s.F}/transfers?only=received`);
  assert.equal(only.status, 200);
  assert.equal(only.json.sent, undefined);
  assert.equal(only.json.received.length, 1);
  assert.equal(only.json.received[0].gone, false);
  assert.equal(only.json.autoApprove, false);
  assert.ok(Array.isArray((await s.aF.call('GET', `/api/orgs/${s.F}/transfers`)).json.sent), '인자 없으면 예전처럼 sent 도');
  await s.pool.query(`UPDATE membership SET is_concurrent = TRUE WHERE id = $1`, [s.LF]); // 그사이 겸임 줄만 남음
  const g = (await s.aF.call('GET', `/api/orgs/${s.F}/transfers?only=received`)).json.received[0];
  assert.equal(g.gone, true);
  assert.equal(g.membershipId, null);
  assert.match(g.text, /승인할 수 없어요/);
  assert.match(g.text, new RegExp(`전${s.tag}`), '이름은 계정 이름으로');
  assert.equal((await s.aF.call('POST', `/api/orgs/${s.F}/transfers/${g.id}/approve`)).status, 409);
  assert.equal((await s.aF.call('POST', `/api/orgs/${s.F}/transfers/${g.id}/reject`)).status, 200, '거절은 된다');
});
