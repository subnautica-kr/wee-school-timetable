// T-1790 명단 엑셀 미리보기 응답에 「혹시 같은 사람」 쌍(plan.similar, T-1778)을 싣는다. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorkbook, rosterSpec } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('명단 엑셀 미리보기: 새 줄 이름이 있는 줄과 한 글자 차이면 similar 쌍', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'rs');
  const { pool, orgId, call, P } = env;
  await pool.query(`INSERT INTO membership (org_id, role, name, status) VALUES ($1,'교직원','박영희','사용')`, [orgId]);
  const buf = await makeWorkbook([rosterSpec], { roster: [{ id: '', text: { name: '박영히', duty: '', birth: '', loginId: '' } }] });
  const pv = await call('POST', `${P}/roster/excel/preview`, buf);
  assert.equal(pv.status, 200, JSON.stringify(pv.json));
  assert.deepEqual(pv.json.similar, [['박영히', '박영희']]);
});
