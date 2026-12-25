// T-1368w 지난 학기 고치기 재확인(409 needConfirm → force) · 지난 학기 가져오기 = 없는 것만 합침 · 새 학기 한 번에 반·시수·고정금지 복사. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('새 학기 한 번에 반·시수·고정금지 복사 · 지난 학기 고치기는 재확인 뒤 허용 · 가져오기는 없는 것만', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const q = async (sql, a) => (await pool.query(sql, a)).rows;
  const oldCls = (await q(`SELECT id, grade, class_no FROM classroom WHERE term_id = $1 AND deleted_at IS NULL`, [A.term]))[0];
  await pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,'반',$3,1,1,'금지')`, [f.orgA, A.term, oldCls.id]);

  const ns = await c.call('POST', `${P}/terms/new-semester`, { confirm: true });
  assert.equal(ns.status, 200);
  const nt = ns.json.term.id;
  assert.ok(ns.json.copied.classrooms >= 1);
  const cnt = async (tbl) => (await q(`SELECT count(*)::int AS n FROM ${tbl} WHERE term_id = $1 AND deleted_at IS NULL`, [nt]))[0].n;
  assert.equal(await cnt('classroom'), ns.json.copied.classrooms);
  assert.equal(await cnt('pin'), 1);
  const np = (await q(`SELECT target_id FROM pin WHERE term_id = $1`, [nt]))[0];
  const ncl = (await q(`SELECT grade, class_no FROM classroom WHERE id = $1`, [np.target_id]))[0];
  assert.deepEqual([ncl.grade, ncl.class_no], [oldCls.grade, oldCls.class_no]); // 고정금지는 새 학기의 같은 반으로

  // 지난 학기 고치기: 막지 않고 되묻는다
  const ask = await c.call('PATCH', `${P}/timetables/${A.tt}`, { name: '고침' });
  assert.equal(ask.status, 409);
  assert.equal(ask.json.needConfirm, true);
  const ok = await c.call('PATCH', `${P}/timetables/${A.tt}`, { name: '고침', force: true });
  assert.notEqual(ok.status, 409, JSON.stringify(ok.json));
  // 보관 학기의 반 지우기는 되묻지 않고 거절 — force 여도(T-1678)
  const askDel = await c.call('DELETE', `${P}/classrooms/${oldCls.id}`);
  assert.equal(askDel.status, 409);
  assert.notEqual(askDel.json.needConfirm, true);
  const noDel = await c.call('DELETE', `${P}/classrooms/${oldCls.id}?force=1`);
  assert.equal(noDel.status, 409, JSON.stringify(noDel.json));

  // 지난 학기 가져오기: 지금 학기에 반이 있어도 거부하지 않고, 없는 것만 합친다
  await pool.query(`UPDATE classroom SET deleted_at = now() WHERE term_id = $1 AND grade = $2 AND class_no = $3`, [nt, oldCls.grade, oldCls.class_no]);
  const imp1 = await c.call('POST', `${P}/terms/import-previous`, {});
  assert.equal(imp1.status, 200, JSON.stringify(imp1.json));
  const again = await c.call('POST', `${P}/terms/import-previous`, {});
  assert.equal(again.status, 200);
  assert.deepEqual([again.json.classrooms, again.json.loads, again.json.pins], [0, 0, 0]); // 두 번째는 보탤 것이 없다
});
