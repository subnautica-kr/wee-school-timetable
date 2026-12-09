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
