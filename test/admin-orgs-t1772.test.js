// T-1772 총괄 기관 관리 — 27: 첫 관리자에 이미 있는 아이디를 넣으면 409 needConfirm 으로 되묻고 confirm 때만 붙인다.
// 29: 기관 삭제(표시 삭제)를 되살린다 — 같이 지운 자료·계정·겸임 소속이 돌아오고, 따로 먼저 지운 것은 그대로. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const one = async (pool, sql, args) => (await pool.query(sql, args)).rows[0];

test('첫 관리자: 이미 있는 아이디는 되묻고(409 needConfirm) confirm 일 때만 붙는다', { skip }, async (t) => {
  const f = await setup(t);
  const { pool, orgB, users } = f;
  const c = await f.as('sys');
  const path = `/api/admin/orgs/${orgB}/first-admin`;
  const has = async () => !!(await one(pool, `SELECT 1 FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [orgB, users.staffA.uid]));

  const ask = await c.call('POST', path, { name: '아무개', loginId: users.staffA.loginId.toUpperCase() });
  assert.equal(ask.status, 409);
  assert.equal(ask.json.needConfirm, true);
  assert.equal(ask.json.existing.loginId, users.staffA.loginId);
  assert.ok(ask.json.existing.orgs.length === 1, '누구 계정인지(소속 기관) 알린다');
  assert.match(ask.json.error, /이미 있는 계정/);
  assert.equal(await has(), false, '되묻기만 하고 안 붙였다');

  const ok = await c.call('POST', path, { name: '아무개', loginId: users.staffA.loginId, confirm: true });
  assert.equal(ok.status, 201);
  assert.equal(ok.json.existing, true);
  assert.equal(await has(), true);

  // 새 아이디는 되묻지 않고 바로 만든다
  const fresh = await c.call('POST', path, { name: '새사람', loginId: `${f.tag}-fresh` });
  assert.equal(fresh.status, 201);
  assert.ok(fresh.json.temp);
});

test('기관 되살리기: 같이 지운 것만 돌아오고 기관은 중지 상태', { skip }, async (t) => {
  const f = await setup(t);
  const { pool, orgA, orgB, users, tag } = f;
  const c = await f.as('sys');
  // 따로 먼저 지운 과목 — 되살리기로 돌아오면 안 된다
  const oldSub = (await one(pool, `INSERT INTO subject (org_id, name, deleted_at) VALUES ($1, '옛과목', now() - interval '1 day') RETURNING id`, [orgB])).id;
  const oldUser = (await one(pool, `INSERT INTO app_user (name, login_id, password_hash, deleted_at) VALUES ('옛사람', $1, 'x', now() - interval '1 day') RETURNING id`, [`${tag}-old~삭제0`])).id;
  await pool.query(`INSERT INTO membership (org_id, user_id, role, deleted_at) VALUES ($1, $2, '교직원', now() - interval '1 day')`, [orgB, oldUser]);
  const name = (await one(pool, `SELECT name FROM org WHERE id = $1`, [orgB])).name;
  assert.equal((await c.call('PATCH', `/api/admin/orgs/${orgB}`, { status: '중지' })).status, 200);
  assert.equal((await c.call('DELETE', `/api/admin/orgs/${orgB}`, { confirm: name })).status, 200);
  assert.match((await one(pool, `SELECT login_id FROM app_user WHERE id = $1`, [users.adminB.uid])).login_id, /~삭제/);

  const list = await c.call('GET', '/api/admin/orgs-deleted');
  assert.equal(list.status, 200);
  const row = list.json.find((o) => o.id === Number(orgB));
  assert.ok(row, '지운 기관 목록에 보인다');
  assert.equal(row.accounts, 1, '같이 지운 계정 = 그 기관에만 속한 adminB');

  const r = await c.call('POST', `/api/admin/orgs/${orgB}/restore`);
  assert.equal(r.status, 200);
  assert.equal(r.json.accounts, 1);
  const org = await one(pool, `SELECT deleted_at, status FROM org WHERE id = $1`, [orgB]);
  assert.equal(org.deleted_at, null);
  assert.equal(org.status, '중지');
  const u = await one(pool, `SELECT deleted_at, login_id FROM app_user WHERE id = $1`, [users.adminB.uid]);
  assert.equal(u.deleted_at, null);
  assert.equal(u.login_id, users.adminB.loginId, '로그인 아이디가 원래대로');
  for (const mid of [users.adminB.mid, users.dual.midB]) assert.equal((await one(pool, `SELECT deleted_at FROM membership WHERE id = $1`, [mid])).deleted_at, null, '소속(겸임 포함) 돌아옴');
  for (const [table, id] of [['term', f.B.term], ['classroom', f.B.class], ['subject', f.B.subject], ['timetable', f.B.tt]]) {
    assert.equal((await one(pool, `SELECT deleted_at FROM ${table} WHERE id = $1`, [id])).deleted_at, null, `${table} 돌아옴`);
  }
  assert.ok((await one(pool, `SELECT deleted_at FROM subject WHERE id = $1`, [oldSub])).deleted_at, '먼저 지운 것은 그대로');
  assert.ok((await one(pool, `SELECT deleted_at FROM app_user WHERE id = $1`, [oldUser])).deleted_at, '먼저 지운 계정은 그대로');
  assert.equal((await one(pool, `SELECT deleted_at FROM org WHERE id = $1`, [orgA])).deleted_at, null);
  assert.ok(await one(pool, `SELECT 1 FROM audit_log WHERE action = 'org.restore' AND row_id = $1`, [orgB]));
  assert.ok(!(await c.call('GET', '/api/admin/orgs-deleted')).json.find((o) => o.id === Number(orgB)), '목록에서 빠짐');
  assert.equal((await c.call('POST', `/api/admin/orgs/${orgB}/restore`)).status, 404, '살아 있는 기관은 되살리기 없음');

  // 지운 뒤 같은 아이디로 새 계정이 생기면 되살리기를 막는다(아이디 겹침)
  assert.equal((await c.call('DELETE', `/api/admin/orgs/${orgB}`, { confirm: name })).status, 200);
  const clash = (await one(pool, `INSERT INTO app_user (name, login_id, password_hash) VALUES ('겹침', $1, 'x') RETURNING id`, [users.adminB.loginId])).id;
  const blocked = await c.call('POST', `/api/admin/orgs/${orgB}/restore`);
  assert.equal(blocked.status, 409);
  assert.ok(blocked.json.error.includes(users.adminB.loginId));
  assert.ok((await one(pool, `SELECT deleted_at FROM org WHERE id = $1`, [orgB])).deleted_at, '막히면 아무것도 안 바뀜');
  await pool.query(`DELETE FROM membership WHERE user_id = $1`, [oldUser]);
  await pool.query(`DELETE FROM app_user WHERE id = ANY($1::bigint[])`, [[clash, oldUser]]);
});
