// T-1682 기관 지우기 — 지운 기관의 열린 건(초대 코드 · 승인 대기 · 연결 해제 · 전출 요청 · 연결 요청)을 같은 거래에서 닫는다. 다른 기관 것은 그대로. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { noOrgKind } from '../server/routes/auth.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const one = async (pool, sql, args) => (await pool.query(sql, args)).rows[0];

test('기관 지우기: 그 기관의 열린 건이 닫히고 승인 대기 계정은 더 이상 대기가 아니다', { skip }, async (t) => {
  const f = await setup(t);
  const { pool, orgA, orgB, tag, users } = f;
  const mkPend = async (key) => (await one(pool, `INSERT INTO app_user (name, login_id, password_hash) VALUES ($1,$2,'x') RETURNING id`, [key, `${tag}-${key}`])).id;
  const pendB = await mkPend('pendB');
  const pendA = await mkPend('pendA');
  const unl = await mkPend('unlB');
  const ua = (org, uid, reason) => one(pool, `INSERT INTO unlinked_account (org_id, user_id, reason, expires_at) VALUES ($1,$2,$3, now() + interval '7 days') RETURNING id`, [org, uid, reason]).then((r) => r.id);
  const uB = await ua(orgB, pendB, 'pending_approval');
  const uA = await ua(orgA, pendA, 'pending_approval');
  const uU = await ua(orgB, unl, 'unlinked');
  const inv = (org, mid, code) => one(pool, `INSERT INTO invite_code (org_id, membership_id, kind, code) VALUES ($1,$2,'move_in',$3) RETURNING id`, [org, mid, `${tag}-${code}`]).then((r) => r.id);
  const iB = await inv(orgB, users.adminB.mid, 'b');
  const iA = await inv(orgA, users.staffA.mid, 'a');
  const tr = (from, to, uid) => one(pool, `INSERT INTO transfer_request (from_org, to_org, user_id) VALUES ($1,$2,$3) RETURNING id`, [from, to, uid]).then((r) => r.id);
  const tFrom = await tr(orgB, orgA, users.dual.uid); // B 에서 보내는 쪽
  const tTo = await tr(orgA, orgB, users.staffA.uid); // B 가 받는 쪽
  const tOther = await tr(orgA, orgA, users.viewA.uid); // 상관없는 건
  const lB = f.B.linkReq;
  const lA = (await one(pool, `INSERT INTO link_request (org_id, login_id, kind) VALUES ($1,'a-someone','link') RETURNING id`, [orgA])).id;

  assert.equal(await noOrgKind(pool, { id: pendB }), 'pending_approval');

  const c = await f.as('sys');
  const name = (await one(pool, `SELECT name FROM org WHERE id = $1`, [orgB])).name;
  assert.equal((await c.call('PATCH', `/api/admin/orgs/${orgB}`, { status: '중지' })).status, 200);
  assert.equal((await c.call('DELETE', `/api/admin/orgs/${orgB}`, { confirm: name })).status, 200);

  assert.ok((await one(pool, `SELECT revoked_at FROM invite_code WHERE id = $1`, [iB])).revoked_at, '초대 코드 닫힘');
  assert.equal((await one(pool, `SELECT revoked_at FROM invite_code WHERE id = $1`, [iA])).revoked_at, null);
  for (const id of [uB, uU]) assert.ok((await one(pool, `SELECT resolved_at FROM unlinked_account WHERE id = $1`, [id])).resolved_at, '연결 안 된 계정 닫힘');
  assert.equal((await one(pool, `SELECT resolved_at FROM unlinked_account WHERE id = $1`, [uA])).resolved_at, null);
  for (const id of [tFrom, tTo]) assert.equal((await one(pool, `SELECT status FROM transfer_request WHERE id = $1`, [id])).status, 'expired');
  assert.equal((await one(pool, `SELECT status FROM transfer_request WHERE id = $1`, [tOther])).status, 'waiting');
  assert.equal((await one(pool, `SELECT status FROM link_request WHERE id = $1`, [lB])).status, 'void');
  assert.equal((await one(pool, `SELECT status FROM link_request WHERE id = $1`, [lA])).status, 'open');

  assert.equal(await noOrgKind(pool, { id: pendB }), 'none');
  assert.equal(await noOrgKind(pool, { id: pendA }), 'pending_approval');
});
