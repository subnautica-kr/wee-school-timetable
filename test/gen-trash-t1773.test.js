// T-1773 묶음 「마」: 휴지통 목록 순서(16) · 생성 재료 date 검사(20) · 다른 학교 금지 칸의 재직 거름(21)
import test from 'node:test';
import assert from 'node:assert/strict';
import { externalBlockPins } from '../server/routes/generate.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('T-1773 마', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, adminMid, tag, call, P } = await setupSchoolEnv(tt, 'g73');
  const one = async (sql, a) => (await pool.query(sql, a)).rows[0];

  await tt.test('16 되살린 묶음은 안 되살린 묶음 뒤로 가서 200 이 넘어도 옛 묶음이 가려지지 않는다', async () => {
    const mk = (label, restored, at) => pool.query(`INSERT INTO delete_batch (org_id, kind, target_id, label, created_at, restored_at) VALUES ($1,'subject',1,$2,$3, ${restored ? 'now()' : 'NULL'})`, [orgId, label, at]);
    await mk('새로 되살린', true, '2026-12-02');
    await mk('옛 안 되살린', false, '2026-12-01');
    const r = await call('GET', `${P}/trash`);
    assert.equal(r.status, 200);
    assert.deepEqual(r.json.map((b) => b.label), ['옛 안 되살린', '새로 되살린']);
  });

  await tt.test('20 생성 재료 date 가 틀린 꼴이면 400 · 맞으면 200', async () => {
    assert.equal((await call('GET', `${P}/gen/input?date=abc`, undefined, { expect: 400 })).status, 400);
    assert.equal((await call('GET', `${P}/gen/input?date=2026-02-30`, undefined, { expect: 400 })).status, 400);
    assert.equal((await call('GET', `${P}/gen/input?date=2026-03-02`)).status, 200);
  });

  await tt.test('21 다른 학교 칸 금지는 그 학교에서 재직 중인 줄만 넣는다', async () => {
    const other = (await one(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-옛학교`])).id;
    const uid = (await one(`SELECT user_id FROM membership WHERE id = $1`, [adminMid])).user_id;
    const term = (await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [other])).id;
    const cl = (await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,1) RETURNING id`, [other, term])).id;
    const ttid = (await one(`INSERT INTO timetable (org_id, term_id, name, status, starts_on) VALUES ($1,$2,'확정','확정','2026-01-01') RETURNING id`, [other, term])).id;
    const om = (await one(`INSERT INTO membership (org_id, user_id, role, name, status, is_concurrent) VALUES ($1,$2,'교직원','옛',$3, TRUE) RETURNING id`, [other, uid, '전출'])).id;
    await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id) VALUES ($1,$2,$3,1,1,$4)`, [other, ttid, cl, om]);
    assert.deepEqual(await externalBlockPins(pool, orgId, {}, '2026-06-01'), []);
    await pool.query(`UPDATE membership SET status = '사용' WHERE id = $1`, [om]);
    assert.equal((await externalBlockPins(pool, orgId, {}, '2026-06-01')).length, 1);
    for (const tb of ['cell', 'timetable', 'classroom', 'term', 'membership']) await pool.query(`DELETE FROM ${tb} WHERE org_id = $1`, [other]);
    await pool.query(`DELETE FROM org WHERE id = $1`, [other]);
  });
});
