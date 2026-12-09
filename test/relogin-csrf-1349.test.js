// T-1349: 다른 탭에서 로그아웃 → 이 탭에서 저장 → 로그인 화면 → 그 자리에서 다시 로그인이 CSRF 로 막히던 것.
// 화면이 실제로 밟는 길 그대로: web/src/api.js 를 그대로 불러(토큰은 그 모듈 메모리) 두 탭이 쿠키 하나를 같이 쓰는 꼴로 보낸다.
import test from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import { readFileSync } from 'node:fs';
import { cleanupOrgs, HAS_DB, PW } from './sec-helpers.js';

test('T-1349 다시 저장 성공은 화면 자료를 다시 불러오라는 신호를 낸다 · 근태가 그 신호에 다시 불러온다', () => {
  const app = readFileSync(new URL('../web/src/App.jsx', import.meta.url), 'utf8');
  const att = readFileSync(new URL('../web/src/attendance/Attendance.jsx', import.meta.url), 'utf8');
  assert.match(app, /notifyDataChanged\(\)/);
  assert.match(att, /onDataChanged\(load\)/);
});

test('T-1349 로그인 풀림 뒤 같은 탭 다시 로그인 → 다시 저장', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `rl${Date.now()}`;
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const loginId = `${tag}-stf`;
  const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, ['stf', loginId, await argon2.hash(PW)])).rows[0].id;
  await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'교직원')`, [org, u]);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;

  // 한 브라우저 = 쿠키 하나를 두 탭이 같이 쓴다
  const jar = new Map();
  const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  const take = (res) => {
    for (const sc of res.headers.getSetCookie?.() ?? []) {
      const [kv, ...attrs] = sc.split(';');
      const i = kv.indexOf('=');
      const k = kv.slice(0, i).trim(); const v = kv.slice(i + 1).trim();
      const expired = attrs.some((a) => /^\s*expires=/i.test(a) && new Date(a.split('=')[1]) < new Date());
      if (!v || expired) jar.delete(k); else jar.set(k, v);
    }
  };
  const realFetch = globalThis.fetch;
  const store = new Map();
  const oldSS = globalThis.sessionStorage;
  globalThis.sessionStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.fetch = async (url, init = {}) => {
    const res = await realFetch(base + url, { ...init, headers: { ...init.headers, cookie: cookieHeader() } });
    take(res);
    return res;
  };
  t.after(async () => {
    globalThis.fetch = realFetch;
    globalThis.sessionStorage = oldSS;
    server.close();
    await cleanupOrgs(pool, org, tag);
    await pool.end();
  });

  const { api, onSessionEnded, readPending, clearPending } = await import('../web/src/api.js');
  let ended = 0;
  onSessionEnded(() => { ended += 1; });

  // 탭 A: 처음 열고 로그인(App.jsx 몸통 그대로)
  await api('GET', '/auth/session');
  const first = await api('POST', '/auth/login', { loginId, password: PW, remember: false });
  assert.ok(first.user);
  const P = `/orgs/${first.user.orgId}`;

  // 탭 B: 같은 쿠키로 세션을 읽고 로그아웃
  const sB = await (await globalThis.fetch('/api/auth/session')).json();
  const out = await globalThis.fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json', 'x-csrf-token': sB.csrf } });
  assert.equal(out.status, 200);

  // 탭 A: 근태 저장 → 세션 끊김(로그인 화면으로) · 입력은 남는다
  const body = { on_date: '2026-11-30', hours: 4, allowed_subject: null, memo: null };
  await assert.rejects(api('POST', `${P}/attendance`, body), (e) => e.status === 403);
  assert.equal(ended, 1);
  assert.deepEqual(readPending()?.body, body);

  // 탭 A: 그 로그인 화면에서 바로 로그인 — 새로고침 없이 된다
  const again = await api('POST', '/auth/login', { loginId, password: PW, remember: false });
  assert.ok(again.user, '다시 로그인');

  // 다시 저장(PendingWrite 와 같은 길)
  const p = readPending();
  const saved = await api(p.method, p.path, p.body);
  assert.equal(saved.row.hours, 4);
  clearPending();
  const list = await api('GET', `${P}/attendance?ym=2026-11`);
  assert.equal(list.rows.length, 1);
});
