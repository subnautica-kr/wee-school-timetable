// T-1800 복식 묶음 — 생성 재료(gen/input)·겹침 검사(overlapContext)가 읽을 때도 지금 학기 반으로 다시 잇는다.
// 새 학기 되돌리기(undo-new-semester) 뒤 저장값이 지운 새 학기 반을 가리켜도 메워지고, 저장값은 되쓰지 않는다. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';
import { overlapContext } from '../server/violations.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('되돌리기 뒤 깨진 묶음도 gen/input·겹침 검사가 지금 학기 반으로 읽는다(저장값은 그대로)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const one = async (sql, a) => (await pool.query(sql, a)).rows[0];
  const c12 = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,2) RETURNING id`, [f.orgA, A.term])).id);
  const c11 = Number(A.class);
  assert.equal((await c.call('PUT', `${P}/small-school`, { enabled: true, homeroom_subject_ids: [], combined: [{ name: '가', classroom_ids: [c11, c12] }] })).status, 200);
  // 새 학기를 열면 묶음이 새 반으로 이어지고, 되돌리면 새 반은 지워져 저장값이 깨진다
  assert.equal((await c.call('POST', `${P}/terms/new-semester`, { confirm: true })).status, 200);
  assert.equal((await c.call('POST', `${P}/terms/undo-new-semester`, {})).status, 200);
  const stored = (await one(`SELECT small_school FROM org WHERE id = $1`, [f.orgA])).small_school;
  assert.ok(!stored.combined[0].classroom_ids.includes(c11), '깨진 전제: 저장값이 옛(지금 학기) 반이 아니다');

  const gi = await c.call('GET', `${P}/gen/input`);
  assert.equal(gi.status, 200, JSON.stringify(gi.json));
  assert.deepEqual(gi.json.small.combined, [{ name: '가', classroom_ids: [c11, c12] }], 'gen/input 이 지금 학기 반으로 잇는다');

  const ctx = await overlapContext(pool, f.orgA, [{ classroom_id: c11 }]);
  assert.deepEqual(ctx.combined.map((g) => [...g].map(Number).sort((a, b) => a - b)), [[c11, c12]], '겹침 검사 재료도 같다');

  const after = (await one(`SELECT small_school FROM org WHERE id = $1`, [f.orgA])).small_school;
  assert.deepEqual(after, stored, '읽기만 한다 — 저장값을 되쓰지 않는다');
});
