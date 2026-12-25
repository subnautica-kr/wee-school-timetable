import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';

// T-1801 — 백업의 사람 표: 지금 명단 줄이 있는 사람만 전 열, 지운 줄만 있는 사람은 번호·이름만
test('T-1801 지운 명단 줄의 사람은 번호·이름만 백업에 실린다', { skip: !HAS_DB }, async (t) => {
  const f = await setup(t);
  const { pool } = f;
  const gone = f.users.staffA;
  await pool.query('UPDATE membership SET deleted_at = now() WHERE id = $1', [gone.mid]);
  await pool.query(`UPDATE app_user SET last_login_at = now() WHERE id = $1`, [gone.uid]);
  const res = await (await f.as('adminA')).call('GET', `/api/orgs/${f.orgA}/backup`);
  assert.equal(res.status, 200);
  const rows = res.json.tables.app_user;
  const g = rows.find((u) => String(u.id) === String(gone.uid));
  assert.ok(g, '지운 줄의 사람 번호가 없다');
  assert.deepEqual(Object.keys(g).sort(), ['id', 'name']);
  const live = rows.find((u) => String(u.id) === String(f.users.adminA.uid));
  assert.equal(live.login_id, f.users.adminA.loginId);
  assert.ok(!rows.some((u) => u.login_id === gone.loginId));
});
