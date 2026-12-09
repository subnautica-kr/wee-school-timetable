// T-1497 — 빈 학교(관리자 계정만)의 학교 자료 첫 화면이 거짓 「완료」·거짓 초록을 내지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const step = (st, key) => st.steps.find((s) => s.key === key);

test('빈 학교 학교 자료 넣기 상태', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'e97');
  const S = `${P}/school-setup/status`;

  await tt.test('관리자만 있으면 명단은 미완료·0건, 확인 단계는 점검할 자료 없음', async () => {
    const st = (await call('GET', S)).json;
    const roster = step(st, 'roster');
    assert.equal(roster.done, false);
    assert.equal(roster.count, 0);
    assert.equal(roster.empty, true);
    const chk = step(st, 'check');
    assert.equal(chk.unchecked, true);
    assert.equal(chk.done, false);
  });

  await tt.test('선생님 한 명을 넣으면 명단 완료·1건', async () => {
    await pool.query(`INSERT INTO membership (org_id, role, status, name) VALUES ($1, '교직원', '사용', '지어낸선생')`, [orgId]);
    const roster = step((await call('GET', S)).json, 'roster');
    assert.equal(roster.done, true);
    assert.equal(roster.count, 1);
  });
});

test('관리자가 담임이거나 시수 줄을 가지면 명단에 센다(T-1500)', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, adminMid, call, P } = await setupSchoolEnv(tt, 'e00');
  const S = `${P}/school-setup/status`;
  await call('GET', S); // 학기가 없으면 상태 조회가 만든다
  const term = Number((await pool.query(`SELECT id FROM term WHERE org_id = $1 ORDER BY id LIMIT 1`, [orgId])).rows[0].id);

  await tt.test('담임 겸 관리자는 센다 → 명단 1건·완료', async () => {
    const cls = Number((await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id) VALUES ($1, $2, 1, 1, $3) RETURNING id`, [orgId, term, adminMid])).rows[0].id);
    const roster = step((await call('GET', S)).json, 'roster');
    assert.equal(roster.count, 1);
    assert.equal(roster.done, true);
    await pool.query(`DELETE FROM classroom WHERE id = $1`, [cls]);
    assert.equal(step((await call('GET', S)).json, 'roster').count, 0); // 되돌리면 다시 빠진다
  });

  await tt.test('시수 줄을 가진 관리자는 센다 → 명단 1건', async () => {
    const sub = Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '체육') RETURNING id`, [orgId])).rows[0].id);
    await pool.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, weekly_hours) VALUES ($1, $2, $3, $4, 2)`, [orgId, term, adminMid, sub]);
    const roster = step((await call('GET', S)).json, 'roster');
    assert.equal(roster.count, 1);
    assert.equal(roster.done, true);
  });
});
