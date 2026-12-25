// T-1688 출력 설정 저장은 감사 기록을 남긴다 · 취합본 미리보기 읽기 실패는 한글 문구(영어 원문은 안 나감)
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';
import { t } from '../shared/text/index.js';

test('T-1688 출력 설정 감사 · 미리보기 읽기 실패 문구', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'ea');
  const count = async () => Number((await pool.query(`SELECT count(*) FROM audit_log WHERE org_id = $1 AND action = 'export.settings'`, [orgId])).rows[0].count);

  await tt.test('PUT /export/settings 마다 감사 한 줄(바뀐 값 포함)', async () => {
    assert.equal(await count(), 0);
    const r = await call('PUT', `${P}/export/settings`, { lunchMinutes: 35 });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(await count(), 1);
    const row = (await pool.query(`SELECT after FROM audit_log WHERE org_id = $1 AND action = 'export.settings'`, [orgId])).rows[0];
    assert.equal(row.after.lunchMinutes, 35);
  });

  await tt.test('깨진 zip 은 영어 원문 없이 한글 문구', async () => {
    const bad = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('broken zip data')]);
    const r = await call('POST', `${P}/homeroom-subjects/preview`, bad, { expect: 400 });
    assert.equal(r.status, 400);
    assert.match(r.json.error, /[가-힣]/);
    assert.doesNotMatch(r.json.error, /[A-Za-z]{4,}.*(zip|end of central|corrupt)/i);
    assert.equal(r.json.error, t('common.err.file_unreadable'));
  });

  await tt.test('우리가 던진 한글 400 문구는 그대로', async () => {
    const r = await call('POST', `${P}/homeroom-subjects/preview`, Buffer.from('zzzz'), { expect: 400 });
    assert.equal(r.json.error, t('output.import_err.not_table'));
  });
});
