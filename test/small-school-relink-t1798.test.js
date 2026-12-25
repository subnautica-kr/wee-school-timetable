// T-1798 작은 학교 복식 묶음 — 새 학기 복사 때 묶음을 새 학기 반으로 다시 잇기 · 이미 깨진 묶음은 읽을 때 고쳐 잇기 ·
// 지운 반이 든 묶음은 그 반만 빼고 저장(통째 404 아님) · 묶음 안 같은 반 중복 거르기. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('복식 묶음은 새 학기 반으로 다시 이어지고, 지운 반만 빠지고, 중복은 걸러진다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A, B } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const q = async (sql, a) => (await pool.query(sql, a)).rows;
  const one = async (sql, a) => (await q(sql, a))[0];
  const c12 = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,2) RETURNING id`, [f.orgA, A.term])).id);
  const c21 = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,2,1) RETURNING id`, [f.orgA, A.term])).id);
  const c11 = Number(A.class);

  // 3번: 묶음 안 같은 반 중복은 걸러진다 · 걸러서 1개면 묶음이 아니다(400)
  const dup = await c.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [], combined: [{ name: '가', classroom_ids: [c11, c11, c12] }, { name: '나', classroom_ids: [c21, c21, c12] }] });
  assert.equal(dup.status, 200, JSON.stringify(dup.json));
  assert.deepEqual(dup.json.combined.map((g) => g.classroom_ids), [[c11, c12], [c21, c12]]);
  assert.equal((await c.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [], combined: [{ name: '가', classroom_ids: [c11, c11] }] })).status, 400);
  // 남의 학교 반은 여전히 404
  assert.equal((await c.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [], combined: [{ name: '가', classroom_ids: [c11, Number(B.class)] }] })).status, 404);

  // 1번: 새 학기 복사 때 묶음이 새 학기 반 번호로 다시 이어진다
  const ns = await c.call('POST', `${P}/terms/new-semester`, { confirm: true });
  assert.equal(ns.status, 200, JSON.stringify(ns.json));
  const nt = ns.json.term.id;
  const nid = async (g, n) => Number((await one(`SELECT id FROM classroom WHERE org_id = $1 AND term_id = $2 AND grade = $3 AND class_no = $4 AND deleted_at IS NULL`, [f.orgA, nt, g, n])).id);
  const [n11, n12, n21] = [await nid(1, 1), await nid(1, 2), await nid(2, 1)];
  const stored = (await one(`SELECT small_school FROM org WHERE id = $1`, [f.orgA])).small_school;
  assert.deepEqual(stored.combined.map((g) => g.classroom_ids), [[n11, n12], [n21, n12]], '복사가 묶음을 새 반으로 잇는다');

  // 1번(이미 깨진 학기): 저장값이 옛 학기 반을 가리켜도 읽을 때 (학년·반)으로 고쳐 잇고 되쓴다
  await pool.query(`UPDATE org SET small_school = jsonb_set(small_school, '{combined}', $2::jsonb) WHERE id = $1`, [f.orgA, JSON.stringify([{ name: '가', classroom_ids: [c11, c12] }])]);
  const g1 = await c.call('GET', `${P}/small-school`);
  assert.equal(g1.status, 200);
  assert.deepEqual(g1.json.combined.map((g) => g.classroom_ids), [[n11, n12]]);
  assert.deepEqual(g1.json.dropped, []);
  assert.deepEqual((await one(`SELECT small_school FROM org WHERE id = $1`, [f.orgA])).small_school.combined[0].classroom_ids, [n11, n12], '고친 값을 되썼다');

  // 못 찾는 반(새 학기에 없는 학년·반)은 빼고 알린다 — 2개 미만 남으면 묶음째
  const old31 = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,3,1) RETURNING id`, [f.orgA, A.term])).id);
  await pool.query(`UPDATE org SET small_school = jsonb_set(small_school, '{combined}', $2::jsonb) WHERE id = $1`, [f.orgA, JSON.stringify([{ name: '가', classroom_ids: [c11, c12, old31] }, { name: '나', classroom_ids: [c21, old31] }])]);
  const g2 = await c.call('GET', `${P}/small-school`);
  assert.deepEqual(g2.json.combined, [{ name: '가', classroom_ids: [n11, n12] }]);
  assert.deepEqual(g2.json.dropped, [{ name: '가', count: 1, whole: false }, { name: '나', count: 1, whole: true }]);

  // 2번: 지운 반이 든 묶음은 저장을 통째로 404 내지 않고 그 반만 빼고 저장 · 지운 담임 교과도 빼고 알린다
  const sub2 = Number((await one(`INSERT INTO subject (org_id, name) VALUES ($1, '지울교과') RETURNING id`, [f.orgA])).id);
  await pool.query(`UPDATE classroom SET deleted_at = now() WHERE id = $1`, [n21]);
  await pool.query(`UPDATE subject SET deleted_at = now() WHERE id = $1`, [sub2]);
  const put = await c.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [Number(A.subject), sub2], combined: [{ name: '가', classroom_ids: [n11, n12, n21] }, { name: '나', classroom_ids: [n21, n12] }] });
  assert.equal(put.status, 200, JSON.stringify(put.json));
  assert.deepEqual(put.json.combined, [{ name: '가', classroom_ids: [n11, n12] }]);
  assert.deepEqual(put.json.homeroom_subject_ids, [Number(A.subject)]);
  assert.deepEqual(put.json.dropped, [{ name: '가', count: 1, whole: false }, { name: '나', count: 1, whole: true }]);
  assert.equal(put.json.dropped_subjects, 1);
  const saved = (await one(`SELECT small_school FROM org WHERE id = $1`, [f.orgA])).small_school;
  assert.equal(saved.dropped, undefined, '알림은 저장값에 안 들어간다');
  assert.deepEqual(saved.combined, [{ name: '가', classroom_ids: [n11, n12] }]);
  // 받은 값을 그대로 되보내도(화면 흐름) 저장된다 — 알림 칸은 화면이 떼고 보낸다
  const { dropped: _d, dropped_subjects: _s, ...back } = put.json;
  assert.equal((await c.call('PUT', `${P}/small-school`, back)).status, 200);
});
