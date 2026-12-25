// 바퀴 5 「거부를 알림으로」(T-1411w) — 나5 시안 저장 · 나6 엑셀 반 수 줄이기 · 나7 시수 올리기 못 넣은 줄
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook, gradeSpec } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const sheetFile = async (spec, rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([spec], { [spec.name]: [] }));
  const ws = wb.getWorksheet(spec.sheet);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('바퀴 5 거부를 알림으로', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'w5');
  const S = `${P}/school-setup`;
  const live = async () => (await pool.query(`SELECT id, class_no FROM classroom WHERE org_id = $1 AND grade = 3 AND deleted_at IS NULL ORDER BY class_no`, [orgId])).rows;
  assert.equal((await call('POST', `${S}/school/apply`, await sheetFile(gradeSpec, [['3', '3', '5', '']]))).status, 200);
  const cls = await live();
  assert.equal(cls.length, 3);

  await tt.test('(나5) 겹친 칸이 있는 시안 — 겹친 칸만 빼고 저장하고 뺀 칸을 알린다', async () => {
    const a = Number(cls[0].id);
    const b = Number(cls[1].id);
    const r = await call('POST', `${P}/timetables/generated`, { name: '겹침시안', cells: [{ classroom_id: a, weekday: 1, period: 1 }, { classroom_id: a, weekday: 1, period: 1 }, { classroom_id: b, weekday: 2, period: 3 }] });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    assert.equal(r.json.dropped.count, 1);
    assert.match(r.json.dropped.text, /3-1 월요일 1교시/);
    const n = (await pool.query(`SELECT count(*)::int AS n FROM cell WHERE timetable_id = $1 AND deleted_at IS NULL`, [r.json.id])).rows[0].n;
    assert.equal(n, 2);
    const ok = await call('POST', `${P}/timetables/generated`, { name: '겹침없음', cells: [{ classroom_id: a, weekday: 1, period: 2 }] });
    assert.equal(ok.status, 201);
    assert.equal(ok.json.dropped, undefined);
  });

  await tt.test('(나6) 엑셀 반 수 줄이기 — 묻고, 확인하면 지운 것 보관함(되살릴 수 있음) · 확인 안 하면 그대로', async () => {
    const buf = await sheetFile(gradeSpec, [['3', '1', '', '']]);
    const pv = await call('POST', `${S}/school/preview`, buf);
    assert.equal(pv.json.errors.length, 0, '더 이상 오류 줄이 아니다');
    assert.equal(pv.json.dropClasses, 2);
    const ask = await call('POST', `${S}/school/apply`, buf, { expect: 409 });
    assert.equal(ask.json.needDrop, true);
    assert.equal(ask.json.dropClasses, 2);
    assert.equal((await live()).length, 3, '확인 안 하면 그대로');
    const go = await call('POST', `${S}/school/apply?drop=ok`, buf);
    assert.equal(go.status, 200, JSON.stringify(go.json));
    assert.deepEqual((await live()).map((x) => x.class_no), [1]);
    const bs = (await pool.query(`SELECT id FROM delete_batch WHERE org_id = $1 AND kind = 'classroom' AND restored_at IS NULL ORDER BY id`, [orgId])).rows;
    assert.equal(bs.length, 2);
    assert.match(go.json.note ?? '', /지운 것 보관함/);
    for (const b of bs) assert.equal((await call('POST', `${P}/trash/${b.id}/restore`, {})).status, 200);
    assert.equal((await live()).length, 3, '지운 것 보관함에서 되살아남');
    const act = (await pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'classroom.delete'`, [orgId])).rows[0].n;
    assert.equal(act, 2);
  });

  await tt.test('(나7) 시수 올리기 — 못 넣은 줄은 줄 번호·이유까지', async () => {
    const sub = Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '국어') RETURNING id`, [orgId])).rows[0].id);
    const r = await call('POST', `${P}/loads/apply`, { rows: [
      { membership_id: null, subject_id: sub, classroom_ids: [Number(cls[0].id)], hours: 2 },
      { membership_id: null, subject_id: 999999999, classroom_ids: [Number(cls[0].id)], hours: 2 },
      { membership_id: null, subject_id: sub, classroom_ids: [999999999], hours: 2 },
    ] });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.skipped, 2);
    assert.deepEqual(r.json.notTaken.map((x) => x.line), [2, 3]);
    assert.ok(r.json.notTaken.every((x) => x.reason));
    assert.notEqual(r.json.notTaken[0].reason, r.json.notTaken[1].reason);
  });
});
