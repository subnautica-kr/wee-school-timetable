// T-1765 고정·예약 서버: 같은 요청이 겹쳐도 500 이 아니다 · 바뀐 것 없는 묶음은 되돌리기 목록에 안 쌓인다. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('pins/bulk: 겹친 세 요청은 500 없이 합쳐지고 빈 묶음은 남지 않는다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const post = (body) => c.call('POST', `${P}/pins/bulk`, { target_kind: '반', target_id: A.class, ...body });
  const cells = [1, 2, 3, 4, 5].map((period) => ({ weekday: 2, period }));
  const rs = await Promise.all([post({ action: '고정', cells }), post({ action: '고정', cells }), post({ action: '고정', cells })]);
  for (const r of rs) assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(rs.reduce((n, r) => n + r.json.added, 0), 5, '칸은 한 번씩만 들어간다');
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM pin WHERE org_id = $1 AND deleted_at IS NULL`, [f.orgA])).rows[0].n, 5);
  // 전부 그대로 → 묶음을 안 만든다
  const before = (await pool.query(`SELECT count(*)::int AS n FROM delete_batch WHERE org_id = $1`, [f.orgA])).rows[0].n;
  const again = await post({ action: '고정', cells });
  assert.deepEqual([again.json.added, again.json.same, again.json.batchId], [0, 5, null]);
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM delete_batch WHERE org_id = $1`, [f.orgA])).rows[0].n, before);
});

test('bookings: 같은 사람이 같은 칸을 겹쳐 눌러도 500 이 아니라 409', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { A } = f;
  const c = await f.as('staffA');
  const P = `/api/orgs/${f.orgA}`;
  const body = { special_room_id: A.room, on_date: '2099-03-03', period: 3, force: true };
  const rs = await Promise.all([1, 2, 3].map(() => c.call('POST', `${P}/bookings`, body)));
  assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409, 409]);
  const list = await c.call('GET', `${P}/bookings?from=2099-03-01&to=2099-03-31`);
  assert.equal(list.status, 200);
  assert.equal(list.json.rows.length, 1);
});
