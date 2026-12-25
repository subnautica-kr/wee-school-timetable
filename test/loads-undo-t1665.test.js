// T-1665 — 시수 줄 지우기가 휴지통 묶음·기록을 남긴다 · 500줄 넘는 뒤쪽을 말없이 버리지 않는다 ·
// 담임 과목 취합본 반영이 거래 안에서 묶음·기록을 남겨 되돌릴 수 있다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeLoadTemplate } from '../server/export/loadsImport.js';
import { APPLY_MAX } from '../server/routes/loads.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const tabFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeLoadTemplate());
  const ws = wb.worksheets[0];
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('시수 줄 지우기·넘친 줄 알림·취합본 되돌리기', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lu');
  const one = async (sql, args = [orgId]) => (await pool.query(sql, args)).rows[0];
  const liveLoads = async () => (await one(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`)).n;

  const seed = await call('POST', `${P}/loads/apply`, await tabFile([['가람솔', '별보기', 1, '1', 3], ['나래빛', '별보기', 1, '2', 2]]));
  assert.equal(seed.status, 200, JSON.stringify(seed.json));
  assert.equal(await liveLoads(), 2);

  await tt.test('(가) 시수 줄 지우기 → 휴지통 묶음 · 기록 한 줄 · 되살리면 돌아온다', async () => {
    const load = await one(`SELECT id FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id LIMIT 1`);
    const del = await call('DELETE', `${P}/loads/${load.id}`);
    assert.equal(del.status, 200, JSON.stringify(del.json));
    assert.ok(del.json.batchId > 0, '묶음 번호');
    assert.equal(await liveLoads(), 1);
    const trash = await call('GET', `${P}/trash`);
    const b = trash.json.find((x) => x.id === del.json.batchId);
    assert.ok(b, '휴지통에 보인다');
    assert.equal(b.kind, 'teaching_load');
    assert.ok(b.label.includes('별보기') && b.label.includes('가람솔'), b.label);
    const au = await one(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'teaching_load.delete' AND row_id = $2`, [orgId, load.id]);
    assert.equal(au.n, 1, '기록 한 줄');
    const rs = await call('POST', `${P}/trash/${del.json.batchId}/restore`, {});
    assert.equal(rs.status, 200, JSON.stringify(rs.json));
    assert.equal(await liveLoads(), 2, '되살아남');
    assert.equal((await call('DELETE', `${P}/loads/99999999`, undefined, { expect: 404 })).status, 404);
  });

  await tt.test('(나) 상한을 넘는 줄은 못 넣은 줄 맨 앞에 까닭과 함께 실린다', async () => {
    const rows = Array.from({ length: APPLY_MAX + 2 }, () => ['가람솔', '별보기', 1, '1', 4]);
    const ap = await call('POST', `${P}/loads/apply`, await tabFile(rows));
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(ap.json.over, 2);
    assert.equal(ap.json.applied, APPLY_MAX);
    assert.ok(ap.json.notTaken[0].reason.includes(`${APPLY_MAX + 2}줄 중 앞 ${APPLY_MAX}줄`), ap.json.notTaken[0].reason);
    assert.ok(ap.json.notTaken[0].reason.includes('2줄은 안 들어갔'), ap.json.notTaken[0].reason);
    // 되돌려 둔다 — 다음 시험이 시수 3 에서 시작하게
    assert.equal((await call('POST', `${P}/school-setup/undo`, { batchId: ap.json.batchId })).status, 200);
  });

  await tt.test('(다) 담임 과목 취합본 — 묶음·기록 · 되돌리면 시수 돌아옴 · 연강은 안 건드림 · 못 넣은 줄 까닭', async () => {
    const row = await one(`SELECT tl.id, tl.classroom_id, tl.subject_id, tl.membership_id, tl.weekly_hours FROM teaching_load tl WHERE tl.org_id = $1 AND tl.deleted_at IS NULL ORDER BY tl.id LIMIT 1`);
    assert.equal(row.weekly_hours, 3);
    await pool.query(`UPDATE classroom SET homeroom_membership_id = $2 WHERE id = $1`, [row.classroom_id, row.membership_id]);
    await pool.query(`UPDATE teaching_load SET block = 2 WHERE id = $1`, [row.id]);
    const ap = await call('POST', `${P}/homeroom-subjects/apply`, { rows: [{ classroom_id: Number(row.classroom_id), subject_id: Number(row.subject_id), hours: 6 }, { classroom_id: 99999999, subject_id: Number(row.subject_id), hours: 1 }] });
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(ap.json.applied, 1);
    assert.equal(ap.json.skipped, 1);
    assert.equal(ap.json.notTaken[0].line, 2);
    assert.ok(ap.json.batchId > 0, '되돌리기 묶음');
    const now = await one(`SELECT weekly_hours, block FROM teaching_load WHERE id = $1`, [row.id]);
    assert.deepEqual([now.weekly_hours, now.block], [6, 2], '시수만 바뀌고 연강은 그대로');
    const au = await one(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'school-setup.loads' AND row_id = $2`, [orgId, ap.json.batchId]);
    assert.equal(au.n, 1, '기록 한 줄');
    const un = await call('POST', `${P}/school-setup/undo`, { batchId: ap.json.batchId });
    assert.equal(un.status, 200, JSON.stringify(un.json));
    assert.equal((await one(`SELECT weekly_hours FROM teaching_load WHERE id = $1`, [row.id])).weekly_hours, 3, '되돌리면 시수 돌아옴');
    // 새 줄(담임 다른 교과)도 되돌리면 걷힌다
    const sub2 = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '달빛놀이') RETURNING id`);
    const ap2 = await call('POST', `${P}/homeroom-subjects/apply`, { rows: [{ classroom_id: Number(row.classroom_id), subject_id: Number(sub2.id), hours: 2 }] });
    assert.equal(ap2.status, 200, JSON.stringify(ap2.json));
    assert.equal(await liveLoads(), 3);
    assert.equal((await call('POST', `${P}/school-setup/undo`, { batchId: ap2.json.batchId })).status, 200);
    assert.equal(await liveLoads(), 2, '넣은 줄이 걷힘');
  });
});
