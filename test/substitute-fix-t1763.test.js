// T-1763 묶음 가: 보결 서버(학기별 금지 칸 · 취소된 건 맡기 안내 · 한 교시 두 반 · 결강 날짜의 학기) + 화면(잠금 · 열린 건 취소 되묻기 · 형평성 실패 · 지난 결강 고르개)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import argon2 from 'argon2';
import { cleanupOrgs } from './sec-helpers.js';
import { shiftDay } from '../web/src/today.js';
import { t as tx } from '../shared/text/index.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const src = readFileSync(new URL('../web/src/operations/Substitute.jsx', import.meta.url), 'utf8');

test('shiftDay: 달·해 넘김 · 시각대 무관', () => {
  assert.equal(shiftDay('2026-03-01', -1), '2026-02-28');
  assert.equal(shiftDay('2026-12-25', -30), '2026-11-25');
  assert.equal(shiftDay('2027-01-01', -1), '2026-12-31');
});

test('보결 화면: 지난 결강 고르개 · 단추 잠금 · 열린 건도 되묻기 · 형평성 실패 안내', () => {
  assert.match(src, /range === 'past' \? `from=\$\{shiftDay\(day, -30\)\}&to=\$\{shiftDay\(day, -1\)\}`/);
  assert.match(src, /operations\.sub_list\.range_past/);
  assert.match(src, /if \(busy\) return;/);
  assert.match(src, /finally \{ setBusy\(false\); \}/);
  assert.equal((src.match(/disabled=\{busy/g) || []).length, 6); // 맡기·해제·취소 + 후보 창 지정·그래도 지정·명단 밖 지정
  assert.match(src, /ask\(s\.status === ST\.TAKEN \? cancelAsk\([^)]*\) : t\('operations\.sub_list\.cancel_confirm_open'\)\)/);
  assert.doesNotMatch(src, /catch\(\(\) => setRows\(\[\]\)\)/);
  assert.match(src, /data-testid="fair-fail"/);
  for (const k of ['sub_list.range_upcoming', 'sub_list.range_past', 'sub_list.none_past', 'sub_list.cancel_confirm_open', 'sub_fair.load_fail', 'err.sub_cancelled']) assert.ok(!tx(`operations.${k}`, { 내용: 'x' }).startsWith('operations.'), k);
});

test('보결 서버: 학기별 금지 칸 · 취소된 건 맡기 · 한 교시 두 반 · 결강 날짜의 학기', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `s1763${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const mk = async (lid, role, duty = null) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [lid, `${tag}-${lid}`, hash])).rows[0].id;
    const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role, duty) VALUES ($1,$2,$3,$4) RETURNING id`, [org, u, role, duty])).rows[0].id;
    return { login: `${tag}-${lid}`, m: Number(m) };
  };
  const adm = await mk('adm', '기관관리자');
  const abs = await mk('abs', '교직원', '전담·비교과'); // 월 2교시에 1-1·1-2 두 반(분반)
  const banned = await mk('ban', '교직원', '전담·비교과'); // 지난 학기에만 월 2교시 금지
  const now2 = await mk('ban2', '교직원', '전담·비교과'); // 이번 학기에 월 2교시 금지
  const helper = await mk('help', '교직원', '전담·비교과');
  const old = Number((await pool.query(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 1, '보관') RETURNING id`, [org])).rows[0].id);
  const cur = Number((await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id);
  const cls = async (n) => (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, student_count) VALUES ($1,$2,1,$3,30) RETURNING id`, [org, cur, n])).rows[0].id;
  const c11 = Number(await cls(1));
  const c12 = Number(await cls(2));
  const tt = (await pool.query(`INSERT INTO timetable (org_id, term_id, name, status) VALUES ($1,$2,'확정판','확정') RETURNING id`, [org, cur])).rows[0].id;
  for (const c of [c11, c12]) await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id) VALUES ($1,$2,$3,1,2,$4)`, [org, tt, c, abs.m]);
  const pin = (term, m) => pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,'교사',$3,1,2,'금지')`, [org, term, m]);
  await pin(old, banned.m);
  await pin(cur, now2.m);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.close(); await cleanupOrgs(pool, [org], tag); await pool.end(); });
  const client = async (login) => {
    let cookie = ''; let csrf = '';
    const call = async (method, path, body) => {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      const json = await res.json().catch(() => null);
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    await call('GET', '/api/auth/session');
    assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: login, password: 'pw-test-1234' })).status, 200);
    return call;
  };
  const P = `/api/orgs/${org}`;
  const absC = await client(abs.login);
  const helpC = await client(helper.login);
  const A = await client(adm.login);
  const NOV = '2026-11-16'; // 2학기 월요일
  const MAY = '2026-05-04'; // 1학기 월요일

  await t.test('5: 한 교시 두 반 — 1-1 먼저 올리고 1-2 를 따로 올려도 들어간다', async () => {
    const one = await absC('POST', `${P}/substitutes`, { on_date: NOV, items: [{ period: 2, classroom_id: c11 }] });
    assert.equal(one.status, 201);
    const lessons = (await absC('GET', `${P}/substitutes/lessons?date=${NOV}`)).json.rows;
    assert.deepEqual(lessons.map((x) => [x.classroom_id, x.posted]), [[c11, true], [c12, false]]);
    const two = await absC('POST', `${P}/substitutes`, { on_date: NOV, items: [{ period: 2, classroom_id: c12 }] });
    assert.equal(two.status, 201, JSON.stringify(two.json));
    const again = await absC('POST', `${P}/substitutes`, { on_date: NOV, all_day: true });
    assert.equal(again.status, 409); // 둘 다 이미 있음
  });

  await t.test('3: 지난 학기 금지 칸은 이번 학기 후보를 막지 않는다 · 이번 학기 금지 칸은 막는다', async () => {
    const sid = (await A('GET', `${P}/substitutes?from=${NOV}&to=${NOV}`)).json.rows[0].id;
    const c = (await A('GET', `${P}/substitutes/${sid}/candidates`)).json;
    const ex = Object.fromEntries(c.excluded.map((e) => [e.membership_id, e.code]));
    assert.notEqual(ex[banned.m], 'fixed');
    assert.ok(c.candidates.some((x) => x.membership_id === banned.m));
    assert.equal(ex[now2.m], 'fixed');
  });

  await t.test('7: 결강 줄의 학기는 결강 날짜가 든 학기', async () => {
    const r = await absC('POST', `${P}/substitutes`, { on_date: MAY, items: [{ period: 2, classroom_id: c11 }] });
    assert.equal(r.status, 201);
    assert.equal(Number((await pool.query(`SELECT term_id FROM substitute WHERE id = $1`, [r.json.ids[0]])).rows[0].term_id), old);
    const n = (await pool.query(`SELECT term_id FROM substitute WHERE org_id = $1 AND on_date = $2::date`, [org, NOV])).rows;
    assert.ok(n.length === 2 && n.every((x) => Number(x.term_id) === cur));
  });

  await t.test('4: 그새 취소된 결강을 맡으면 「취소됨」 안내 · 맡은 건은 그대로 「이미 맡음」', async () => {
    const [s1, s2] = (await A('GET', `${P}/substitutes?from=${NOV}&to=${NOV}`)).json.rows;
    assert.equal((await absC('POST', `${P}/substitutes/${s1.id}/cancel`)).status, 200);
    const late = await helpC('POST', `${P}/substitutes/${s1.id}/take`);
    assert.equal(late.status, 409);
    assert.equal(late.json.code, 'operations.err.sub_cancelled');
    assert.equal((await helpC('POST', `${P}/substitutes/${s2.id}/take`)).status, 200);
    const twice = await helpC('POST', `${P}/substitutes/${s2.id}/take`);
    assert.equal(twice.json.code, 'operations.err.sub_taken');
  });
});
