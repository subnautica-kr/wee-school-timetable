// 운영 다듬기(T-1479) — 건강 확인 주소(런6) · 메모 열쇠 경고(런7) · 총괄 계정 삭제 미리보기·소식(런11-마 뒤 절반)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HAS_DB, setup } from './sec-helpers.js';
import { createApp } from '../server/app.js';
import { dataKeyWarning, DATA_KEY_EXAMPLE } from '../server/seal.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('1 건강 확인: 살아 있으면 200 · DB 가 실패하거나 느리면 503 · 기존 `/` 는 그대로', { skip }, async (t) => {
  const f = await setup(t);
  const ok = await fetch(`${f.base}/healthz/db`);
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true });

  const serve = async (fake, opts) => {
    const pool = new Proxy(f.pool, { get: (o, k) => (k === 'query' ? fake : o[k]) });
    const s = await new Promise((r) => { const x = createApp(pool, { testMode: true, ...opts }).listen(0, '127.0.0.1', () => r(x)); });
    t.after(() => s.close());
    return `http://127.0.0.1:${s.address().port}/healthz/db`;
  };
  const bad = await fetch(await serve(async () => { throw new Error('연결 끊김'); }));
  assert.equal(bad.status, 503);
  assert.deepEqual(await bad.json(), { ok: false });
  const slow = await fetch(await serve(() => new Promise(() => {}), { dbCheckMs: 50 }));
  assert.equal(slow.status, 503);
  assert.match(read('../render.yaml'), /healthCheckPath: \/\n/); // Render 가 보는 주소는 안 바꿨다
});

test('2 메모 열쇠 경고: 없음·예시 값 그대로면 문장 · 값은 안 찍는다 · 제대로면 null', () => {
  const keep = { k: process.env.DATA_KEY, f: process.env.DATA_KEY_FILE };
  delete process.env.DATA_KEY_FILE;
  try {
    delete process.env.DATA_KEY;
    assert.match(dataKeyWarning(), /DATA_KEY/);
    process.env.DATA_KEY = DATA_KEY_EXAMPLE;
    const w = dataKeyWarning();
    assert.match(w, /DATA_KEY/);
    assert.ok(!w.includes(DATA_KEY_EXAMPLE));
    process.env.DATA_KEY = 'a-real-secret-value-0123456789';
    assert.equal(dataKeyWarning(), null);
  } finally {
    if (keep.k === undefined) delete process.env.DATA_KEY; else process.env.DATA_KEY = keep.k;
    if (keep.f !== undefined) process.env.DATA_KEY_FILE = keep.f;
  }
  assert.match(read('../server/index.js'), /dataKeyWarning\(\)/); // 시작 때 부른다
});

test('3 총괄 계정 삭제: 미리보기(소속 학교·담임·수업) → 지우면 각 학교 관리자에게 소식', { skip }, async (t) => {
  const f = await setup(t);
  const { pool, users } = f;
  const c = await f.as('sys');
  const one = async (sql, a) => (await pool.query(sql, a)).rows[0];
  // dual: A(교직원)·B(관리자) 겸임 — A 에서 담임 1반·수업 2줄
  const term = (await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 1) RETURNING id`, [f.orgA])).id;
  await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id) VALUES ($1, $2, 1, 1, $3)`, [f.orgA, term, users.dual.mid]);
  const sub = (await one(`INSERT INTO subject (org_id, name) VALUES ($1, 'X과목') RETURNING id`, [f.orgA])).id;
  for (let i = 0; i < 2; i++) await pool.query(`INSERT INTO teaching_load (org_id, term_id, subject_id, membership_id, weekly_hours) VALUES ($1, $2, $3, $4, 1)`, [f.orgA, term, sub, users.dual.mid]);

  const pv = await c.call('GET', `/api/admin/users/${users.dual.uid}/delete-preview`);
  assert.equal(pv.status, 200);
  assert.equal(pv.json.confirmText, users.dual.loginId);
  const by = Object.fromEntries(pv.json.effects.map((e) => [e.label, e.count]));
  assert.deepEqual(Object.values(by), [2, 1, 2]); // 학교 둘 · 담임 1 · 수업 2
  assert.equal((await c.call('GET', `/api/admin/users/999999999/delete-preview`)).status, 404);
  assert.notEqual((await (await f.as('adminA')).call('GET', `/api/admin/users/${users.dual.uid}/delete-preview`)).status, 200); // 총괄만(거부 꼴은 404)

  const del = await c.call('DELETE', `/api/admin/users/${users.dual.uid}`, { confirm: users.dual.loginId });
  assert.equal(del.status, 200);
  for (const org of [f.orgA, f.orgB]) {
    const n = (await pool.query(`SELECT text FROM notification WHERE org_id = $1 AND kind = 'admin_user_deleted'`, [org])).rows;
    assert.equal(n.length, 1, `학교 ${org} 소식`);
    assert.match(n[0].text, /지워졌어요/);
  }
  const a = (await one(`SELECT text FROM notification WHERE org_id = $1 AND kind = 'admin_user_deleted'`, [f.orgA])).text;
  assert.match(a, /담임 1반·수업 2건/);
});
