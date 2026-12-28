// 탭 엑셀 미리 보기 꼴(T-1832) — 옛 단계 파일을 탭 미리 보기가 읽고, 한 파일 미리 보기(sheets[])와 같은 꼴로 답한다 · 점검 항목마다 id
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

test('옛 단계 파일을 탭 미리 보기가 읽는다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'tx');
  const S = `${P}/school-setup`;
  const buf = await sheetFile(gradeSpec, [['1', '2', '5', ''], ['3', '3', '6', '3']]);

  const step = await call('POST', `${S}/school/preview`, buf);
  assert.equal(step.status, 200, JSON.stringify(step.json));
  assert.equal(step.json.sheets.length, 1);
  const s = step.json.sheets[0];
  assert.deepEqual([s.add, s.change, s.remove, s.same, s.unread], [2, 0, 0, 0, 0]);
  assert.equal(s.name, gradeSpec.name);
  assert.equal(s.sheet, gradeSpec.sheet);
  assert.deepEqual(s.errors, []);
  assert.deepEqual(step.json.empty, []);

  // 한 파일 미리 보기의 같은 시트와 열쇠가 같다
  const whole = await call('POST', `${S}/whole/preview`, buf);
  assert.equal(whole.status, 200, JSON.stringify(whole.json));
  const w = whole.json.sheets.find((x) => x.name === gradeSpec.name);
  assert.deepEqual(Object.keys(s).sort(), Object.keys(w).sort());
  assert.deepEqual([s.add, s.change, s.remove, s.same, s.unread], [w.add, w.change, w.remove, w.same, w.unread]);

  // 미리 보기는 저장하지 않는다
  const n = (await pool.query(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].n;
  assert.equal(n, 0);

  // 점검 항목마다 번호(id)가 실려 온다
  const st = (await call('GET', `${S}/status`)).json;
  assert.ok(st.checks, '점검 값');
  assert.equal(st.checks.length, 6);
  const rows = st.checks.flatMap((c) => c.items);
  for (const x of rows) assert.ok(Number.isFinite(Number(x.id)), JSON.stringify(x));
});
