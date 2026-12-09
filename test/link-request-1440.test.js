// T-1440 코드 없이 가입한 사람 — 관리자가 아이디만 쳐서 계정을 끌어가지 못하게. 아이디로 잇는 길은 계정 주인에게 「연결 요청」을 세운다. DB 필요.
// 뚫리던 것 넷: ① 아이디만으로 대기 가입자를 붙인다 ② 겸임이 말없이 붙는다 ③ 응답에 실명이 나온다 ④ 없는 아이디와 있는 아이디의 응답이 다르다
// 그다음: 본인 승낙·거절 · 거절도 관리자에겐 「요청 보냄」 · 거두기 · 남의 요청 404 · 다른 길로 이어지면 닫힘 · 7일 정리가 남김 · 시간당 한도
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
import { runCleanups, DAY_MS } from '../server/cleanup.js';
import { HOURLY_LIMIT } from '../server/linkRequest.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const PW = 'pw-test-1234-Zq';

async function boot(t) {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `lq${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const orgs = [];
  const mkOrg = async (name) => {
    const id = Number((await pool.query(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [`${tag}-${name}`])).rows[0].id);
    orgs.push(id);
    return id;
  };
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 100000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await pool.query(`DELETE FROM transfer_request WHERE from_org = ANY($1::bigint[]) OR to_org = ANY($1::bigint[])`, [orgs]);
    // 거절 감사 기록은 학교 칸이 비어 있다(학교 감사 로그에 안 보이게) — 계정을 지우기 전에 걷는다
    await pool.query(`DELETE FROM audit_log WHERE user_id IN (SELECT id FROM app_user WHERE login_id LIKE $1)`, [`${tag}-%`]);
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
  const user = async (name, { signup = false } = {}) => {
    const login = `${tag}-u${++n}`;
    const id = (await pool.query(
      `INSERT INTO app_user (name, login_id, password_hash, must_change_password, signed_up_at) VALUES ($1,$2,$3,FALSE,$4) RETURNING id`,
      [name, login, await argon2.hash(PW), signup ? new Date() : null])).rows[0].id;
    return { id: Number(id), login };
  };
  const line = async (orgId, name, userId = null, role = '교직원') =>
    Number((await pool.query(`INSERT INTO membership (org_id, role, name, user_id, status) VALUES ($1,$2,$3,$4,'사용') RETURNING id`, [orgId, role, name, userId])).rows[0].id);
  const login = async (loginId) => {
    const call = client();
    await call('GET', '/api/auth/session');
    const r = await call('POST', '/api/auth/login', { loginId, password: PW });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return call;
  };
  const admin = async (orgId) => {
    const a = await user(`관리${tag}${n}`);
    await line(orgId, `관리${tag}${n}`, a.id, '기관관리자');
    return login(a.login);
  };
  const lineUser = async (mid) => (await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [mid])).rows[0]?.user_id ?? null;
  const memberCount = async (uid, orgId) => (await pool.query(`SELECT count(*)::int AS n FROM membership WHERE user_id = $1 AND org_id = $2 AND deleted_at IS NULL`, [uid, orgId])).rows[0].n;
  return { pool, tag, mkOrg, user, line, login, admin, lineUser, memberCount };
}

// 응답에서 요청마다 다른 칸(요청 번호·친 아이디)을 빼고 견준다
const shape = (r) => {
  const { requestId, loginId, ...rest } = r.json ?? {};
  return { status: r.status, rest, keys: Object.keys(r.json ?? {}).sort() };
};

test('뚫림 ①: 아이디만으로 코드 없이 가입한 대기자를 붙이지 못한다 — 요청이 서고 본인이 승낙해야 이어진다', { skip }, async (t) => {
  const f = await boot(t);
  const T = await f.mkOrg('학교');
  const aT = await f.admin(T);
  const nm = `대기${f.tag}`;
  const u = await f.user(nm, { signup: true });
  await f.pool.query(`INSERT INTO unlinked_account (org_id, user_id, reason, expires_at) VALUES ($1,$2,'pending_approval', now() + interval '7 days')`, [T, u.id]);
  const L = await f.line(T, nm);
  const r = await aT('POST', `/api/orgs/${T}/roster/${L}/link`, { loginId: u.login, force: true });
  assert.equal(r.status, 202, JSON.stringify(r.json));
  assert.equal(r.json.requested, true);
  assert.equal(await f.lineUser(L), null, '승낙 전엔 안 잇는다');

  // 관리자 목록 — 요청 보냄 한 줄
  const list = await aT('GET', `/api/orgs/${T}/roster/link-requests`);
  assert.equal(list.status, 200);
  const row = list.json.find((x) => x.id === r.json.requestId);
  assert.ok(row, JSON.stringify(list.json));
  assert.equal(row.lineId, L);
  assert.equal(row.stale, false);
  assert.equal('userId' in row, false);

  // 남이 승낙 못 함
  const other = await f.user(`남${f.tag}`);
  const o = await f.login(other.login);
  assert.equal((await o('POST', `/api/link-requests/${r.json.requestId}/accept`)).status, 404);
  assert.equal((await o('GET', '/api/link-requests')).json.length, 0);

  // 본인 승낙
  const me = await f.login(u.login);
  const mine = await me('GET', '/api/link-requests');
  assert.equal(mine.status, 200);
  assert.equal(mine.json.length, 1);
  assert.equal(mine.json[0].orgName, `${f.tag}-학교`);
  assert.equal(JSON.stringify(mine.json).includes(nm), false, '명단 줄 실명은 안 준다');
  const ok = await me('POST', `/api/link-requests/${r.json.requestId}/accept`);
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(ok.json.orgId, T);
  assert.equal(ok.json.membershipId, L);
  assert.equal(Number(await f.lineUser(L)), u.id);
  assert.equal((await me('POST', `/api/link-requests/${r.json.requestId}/accept`)).status, 404, '두 번 승낙 안 됨');
  assert.equal((await aT('GET', `/api/orgs/${T}/roster/link-requests`)).json.some((x) => x.id === r.json.requestId), false);
});

test('뚫림 ②: 겸임이 말없이 붙지 않는다 — 겸임 데려오기·「겸임으로 연결」 둘 다 요청', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('본교');
  const T = await f.mkOrg('겸임교');
  const aT = await f.admin(T);
  const nm = `겸임${f.tag}`;
  const u = await f.user(nm);
  await f.line(F, nm, u.id);

  const bring = await aT('POST', `/api/orgs/${T}/roster/concurrent`, { loginId: u.login, role: '교직원' });
  assert.equal(bring.status, 202, JSON.stringify(bring.json));
  assert.equal(bring.json.requested, true);
  assert.equal(await f.memberCount(u.id, T), 0, '승낙 전엔 줄이 안 선다');

  const L = await f.line(T, nm);
  const viaLine = await aT('POST', `/api/orgs/${T}/roster/${L}/link`, { loginId: u.login, concurrent: true, force: true });
  assert.equal(viaLine.status, 202, JSON.stringify(viaLine.json));
  assert.equal(viaLine.json.requested, true);
  assert.equal(await f.lineUser(L), null);

  const me = await f.login(u.login);
  const mine = (await me('GET', '/api/link-requests')).json;
  assert.equal(mine.length, 2);
  // 줄 쪽 요청을 승낙 → 겸임 · 기한
  const ok = await me('POST', `/api/link-requests/${viaLine.json.requestId}/accept`);
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(ok.json.isConcurrent, true);
  assert.match(ok.json.concurrentUntil, /^\d{4}-\d{2}-\d{2}$/);
  // 데려오기 요청은 거절 — 관리자에겐 여전히 「요청 보냄」
  const no = await me('POST', `/api/link-requests/${bring.json.requestId}/decline`);
  assert.equal(no.status, 200);
  const list = (await aT('GET', `/api/orgs/${T}/roster/link-requests`)).json;
  const row = list.find((x) => x.id === bring.json.requestId);
  assert.ok(row, '거절도 목록에 그대로');
  assert.equal('status' in row, false);
  // 거두기
  assert.equal((await aT('DELETE', `/api/orgs/${T}/roster/link-requests/${bring.json.requestId}`)).status, 200);
  assert.equal((await aT('DELETE', `/api/orgs/${T}/roster/link-requests/${bring.json.requestId}`)).status, 404);
});

test('뚫림 ③: 응답에 계정 실명이 나오지 않는다', { skip }, async (t) => {
  const f = await boot(t);
  const F = await f.mkOrg('본교');
  const T = await f.mkOrg('받는교');
  const aT = await f.admin(T);
  const real = `실명${f.tag}`;
  const u = await f.user(real);
  await f.line(F, real, u.id);
  const free = await f.user(`홀로${f.tag}`);
  const L1 = await f.line(T, `다른이름${f.tag}`);
  const outs = [
    await aT('POST', `/api/orgs/${T}/roster/concurrent`, { loginId: u.login }),
    await aT('POST', `/api/orgs/${T}/roster/${L1}/link`, { loginId: free.login }),
    await aT('POST', `/api/orgs/${T}/roster/bulk-link`, { rows: [{ name: `없는줄${f.tag}`, loginId: free.login }, { membershipId: L1, loginId: free.login }] }),
  ];
  for (const r of outs) {
    assert.ok(r.status < 300, JSON.stringify(r.json));
    const s = JSON.stringify(r.json);
    assert.equal(s.includes(real), false, s);
    assert.equal(s.includes(`홀로${f.tag}`), false, s);
  }
});

test('뚫림 ④: 없는 아이디와 있는 아이디(소속 없음)의 응답이 같다 — 단건·겸임·일괄', { skip }, async (t) => {
  const f = await boot(t);
  const T = await f.mkOrg('학교');
  const aT = await f.admin(T);
  const real = await f.user(`있음${f.tag}`, { signup: true });
  const ghost = `${f.tag}-nobody`;
  const L1 = await f.line(T, `줄하나${f.tag}`);
  const L2 = await f.line(T, `줄둘${f.tag}`);
  const a = await aT('POST', `/api/orgs/${T}/roster/${L1}/link`, { loginId: real.login });
  const b = await aT('POST', `/api/orgs/${T}/roster/${L2}/link`, { loginId: ghost });
  assert.deepEqual(shape(a), shape(b));
  assert.equal(a.status, 202);
  assert.equal(b.json.loginId, ghost);
  // 경고 단계도 안 갈린다(이름이 달라도 409 needConfirm 없음)
  assert.equal(a.json.needConfirm, undefined);

  const c = await aT('POST', `/api/orgs/${T}/roster/concurrent`, { loginId: real.login });
  const d = await aT('POST', `/api/orgs/${T}/roster/concurrent`, { loginId: ghost });
  assert.deepEqual(shape(c), shape(d));

  const L3 = await f.line(T, `줄셋${f.tag}`);
  const L4 = await f.line(T, `줄넷${f.tag}`);
  const bulk = await aT('POST', `/api/orgs/${T}/roster/bulk-link`, { rows: [{ membershipId: L3, loginId: real.login }, { membershipId: L4, loginId: `${ghost}2` }] });
  assert.equal(bulk.status, 200);
  const [x, y] = bulk.json.results.map(({ index, membershipId, name, loginId, requestId, ...rest }) => rest);
  assert.deepEqual(x, y);
  assert.equal(x.group, 'pending');

  // 감사 로그로도 안 갈린다
  const aud = (await f.pool.query(`SELECT after FROM audit_log WHERE org_id = $1 AND action = 'link-request.send' ORDER BY id`, [T])).rows;
  for (const r of aud) assert.deepEqual(Object.keys(r.after).sort(), ['kind', 'loginId', 'membershipId']);
  // 관리자 목록도 같은 꼴
  const list = (await aT('GET', `/api/orgs/${T}/roster/link-requests`)).json;
  const ka = list.find((z) => z.lineId === L1);
  const kb = list.find((z) => z.lineId === L2);
  assert.deepEqual(Object.keys(ka).sort(), Object.keys(kb).sort());
  for (const k of ['kind', 'role', 'stale']) assert.equal(ka[k], kb[k]);
});

test('다른 길로 이어지면 요청은 닫히고 · 7일 정리는 요청 걸린 계정을 남기고 · 시간당 한도', { skip }, async (t) => {
  const f = await boot(t);
  const T = await f.mkOrg('학교');
  const aT = await f.admin(T);
  const u = await f.user(`가입${f.tag}`, { signup: true });
  const L = await f.line(T, `줄${f.tag}`);
  const r = await aT('POST', `/api/orgs/${T}/roster/${L}/link`, { loginId: u.login });
  assert.equal(r.status, 202);
  // 7일 정리 — 열린 요청이 있으면 안 지운다
  await f.pool.query(`UPDATE app_user SET signed_up_at = now() - interval '9 days' WHERE id = $1`, [u.id]);
  await runCleanups(f.pool, new Date(Date.now() + DAY_MS));
  assert.equal((await f.pool.query(`SELECT deleted_at FROM app_user WHERE id = $1`, [u.id])).rows[0].deleted_at, null);
  // 다른 계정이 그 줄에 먼저 이어지면(관리자가 묶음에서 잇는 등) 요청은 void
  const { linkAccount } = await import('../server/link.js');
  const v = await f.user(`딴${f.tag}`);
  assert.equal((await linkAccount(f.pool, { membershipId: L, userId: v.id })).ok, true);
  assert.equal((await f.pool.query(`SELECT status FROM link_request WHERE id = $1`, [r.json.requestId])).rows[0].status, 'void');
  const me = await f.login(u.login);
  assert.equal((await me('GET', '/api/link-requests')).json.length, 0);
  assert.equal((await me('POST', `/api/link-requests/${r.json.requestId}/accept`)).status, 404);

  // 시간당 한도 — 한도까지 채워 두면 다음 요청은 429(없는 아이디든 있는 아이디든 같게)
  await f.pool.query(
    `INSERT INTO link_request (org_id, login_id, kind) SELECT $1, 'fill-' || g, 'concurrent' FROM generate_series(1, $2) g`, [T, HOURLY_LIMIT]);
  const L2 = await f.line(T, `줄둘${f.tag}`);
  const over = await aT('POST', `/api/orgs/${T}/roster/${L2}/link`, { loginId: `${f.tag}-ghost` });
  assert.equal(over.status, 429, JSON.stringify(over.json));
  const w = await f.user(`또${f.tag}`);
  const over2 = await aT('POST', `/api/orgs/${T}/roster/concurrent`, { loginId: w.login });
  assert.equal(over2.status, 429);
});

import { t as tReal } from '../shared/text/index.js';
test('T-1445 본인 알림 조사 — 받침 따라 가/이', () => {
  assert.equal(tReal('signup.link_mine.ask', { 학교: '한빛중학교' }), '한빛중학교가 연결을 요청했어요.');
  assert.equal(tReal('signup.link_mine.ask_concurrent', { 학교: '한빛학원' }), '한빛학원이 겸임으로 연결을 요청했어요.');
});
