// T-1820 특별실 시트 — 첫째 규칙을 화면에서 지운 뒤 옛 파일을 올려도 둘째 규칙을 덮지 않는다
// (관리 번호: 방 번호 = 그 방 첫 규칙. 첫째가 지워지면 둘째가 방 번호를 물려받아 옛 파일의 방 번호 줄이 둘째를 덮었다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPlans, makeWorkbook, planSheet, readWorkbook, roomsSpec } from '../server/export/import.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('특별실 시트 — 첫 규칙 지운 뒤 옛 파일', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, adminMid } = await setupSchoolEnv(tt, 'sra');
  const uid = Number((await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [adminMid])).rows[0].user_id);
  const subj = async (name) => Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, name])).rows[0].id);
  const sci = await subj('과학');
  const mus = await subj('음악');
  const room = Number((await pool.query(`INSERT INTO special_room (org_id, name) VALUES ($1, '다목적실') RETURNING id`, [orgId])).rows[0].id);
  const rule = async (s, grade) => Number((await pool.query(`INSERT INTO special_room_rule (org_id, special_room_id, subject_id, grade) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, room, s, grade])).rows[0].id);
  const A = await rule(sci, 3);
  const B = await rule(mus, 4);
  const live = async () => (await pool.query(`SELECT id, subject_id::int AS s, grade FROM special_room_rule WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => ({ id: Number(r.id), s: r.s, grade: r.grade }));

  // 내려받기
  const ctx0 = await roomsSpec.context(pool, orgId);
  const buf = await makeWorkbook([roomsSpec], { rooms: await roomsSpec.rows(pool, orgId, ctx0) }, { ctx: { rooms: ctx0 }, path: 'setup' });
  const oldRows = (await readWorkbook(buf))[roomsSpec.sheet];
  const keyCol = oldRows[0].indexOf(t('school.excel.key_name'));
  assert.deepEqual(oldRows.slice(1).map((r) => r[keyCol]), [String(room), String(-B)]);

  // 화면에서 첫째 규칙을 지운다 → 둘째(B)가 방 번호를 물려받는다
  await pool.query(`UPDATE special_room_rule SET deleted_at = now() WHERE id = $1`, [A]);

  // 옛 파일 그대로 올리기
  const p = await planSheet(pool, orgId, roomsSpec, oldRows);
  const c = await pool.connect();
  try { await c.query('BEGIN'); await applyPlans(c, orgId, uid, [p], { remove: true }); await c.query('COMMIT'); } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }

  assert.deepEqual(await live(), [{ id: B, s: mus, grade: 4 }], '지운 뒤 남은 둘째 규칙이 옛 파일에 덮이지 않는다');
  assert.ok(p.errors.some((e) => e.line === 2), '방 번호 줄은 「파일을 내려받은 뒤 바뀐 줄」로 건너뜀 표시');

  // 안 바뀐 방은 그대로 올리면 바뀜 0
  const ctx1 = await roomsSpec.context(pool, orgId);
  const buf2 = await makeWorkbook([roomsSpec], { rooms: await roomsSpec.rows(pool, orgId, ctx1) }, { ctx: { rooms: ctx1 }, path: 'setup' });
  const p2 = await planSheet(pool, orgId, roomsSpec, (await readWorkbook(buf2))[roomsSpec.sheet]);
  assert.deepEqual([p2.errors.length, p2.change.length, p2.add.length], [0, 0, 0]);
});
