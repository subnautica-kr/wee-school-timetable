// T-1679 명단·시수 서버 — 지운 줄의 승인 대기 · 지운 줄의 초대 코드 무효 · 시수 줄 중복 409(가져오기 시험은 T-1860 에 걷힘). DB 필요.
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
  const tag = `ap${Date.now()}${Math.floor(Math.random() * 1000)}`;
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

test('명단 줄을 지워도 승인 대기는 목록에 남고(line null) 줄을 다시 골라 승인된다 · 줄의 초대 코드는 무효', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await boot(t);
  const A = await f.mkOrg('가학교');
  const a = await f.admin(A);
  const base = `/api/orgs/${A}/roster`;
  const nm = `김${f.tag}`;
  const L1 = await f.line(A, nm, '1990-01-01');
  const L2 = await f.line(A, `이${f.tag}`, '1992-02-02');
  const u1 = await f.user(nm, '1990-01-01');
  await f.pending(A, L1, u1.id);
  // L2 에는 아직 안 쓴 초대 코드가 산다
  await f.pool.query(`INSERT INTO invite_code (org_id, membership_id, kind, code) VALUES ($1,$2,'concurrent',$3)`, [A, L2, `${f.tag}LIVE`]);
  assert.equal((await a.call('DELETE', `${base}/${L1}`)).status, 200);
  assert.equal((await a.call('DELETE', `${base}/${L2}`)).status, 200);
  const live = (await f.pool.query(`SELECT revoked_at FROM invite_code WHERE code = $1`, [`${f.tag}LIVE`])).rows[0];
  assert.ok(live.revoked_at, '지운 줄의 안 쓴 초대 코드는 무효');
  const list = (await a.call('GET', `${base}/approvals`)).json;
  assert.equal(list.length, 1, '지워진 줄의 대기 건이 목록에서 빠지지 않는다');
  assert.equal(list[0].line, null);
  assert.equal(list[0].lineGone, true);
  assert.match(list[0].lineGoneText, /줄이 지워졌어요/);
  const L3 = await f.line(A, nm, '1990-01-01');
  const ok = await a.call('POST', `${base}/approvals/${u1.id}/approve`, { membershipId: L3, force: true });
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal(Number((await f.lineUser(L3)).user_id), u1.id);
});

// 옛 한꺼번에 올리기 길의 「담임 있는 반 보호 · 한 줄 터짐에도 나머지 임시 비밀번호」 시험은 그 길과 같이 걷혔다(T-1860).
// 화면 길은 사람을 한 줄씩 따로 만들고(POST /roster · 한 거래 T-1781) 담임 반은 명단 엑셀 길이 「바뀜」으로 알린다(roster-homeroom-excel).

test('시수 줄 추가: 같은 학기·반·교과·선생님 줄이 살아 있으면 409 · 다른 반은 통과', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { setupSchoolEnv } = await import('./fixtures/school-env.js');
  const { smallSchool, seedPeople, seedStructure } = await import('./fixtures/schools.js');
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(t, 'dl');
  const s = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, s);
  const st = await seedStructure(pool, orgId, s, mids, { withHomerooms: false });
  const subj = Object.values(st.subjects)[0];
  const body = { membership_id: mids.h1, subject_id: subj, classroom_id: st.classrooms['1-1'], weekly_hours: 2 };
  assert.equal((await call('POST', `${P}/loads`, body)).status, 201);
  const dup = await call('POST', `${P}/loads`, body);
  assert.equal(dup.status, 409);
  assert.match(JSON.stringify(dup.json), /이미 있는 줄/);
  assert.equal((await call('POST', `${P}/loads`, { ...body, classroom_id: st.classrooms['2-1'] })).status, 201);
});
