// 반 고르기 파일의 빨간 칸 파일(T-1450) — 틀린 칸 빨강 + 메모 + 맨 앞 「오류」 시트 · 맞는 칸은 그대로 · 오류 없으면 파일을 안 만든다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { wideErrorFile } from '../server/export/loadsWide.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });
const HEAD = () => [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), H('gather_head'), C(1), C(2), C(3)];
const book = async (rows) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(H('sheet'));
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const isRed = (c) => c.fill?.fgColor?.argb === 'FFFFC7CE';

test('반 고르기 빨간 칸 파일', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'lwe');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  for (const n of [1, 2, 3]) await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,$3) RETURNING id`, [orgId, term, n]);
  for (const n of ['가나다', '라마바']) await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  for (const n of ['별보기', '물놀이']) await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);

  await tt.test('틀린 칸 셋 — 빨강 · 메모 · 맨 앞 「오류」 시트 · 맞는 칸은 그대로', async () => {
    const buf = await book([HEAD(),
      ['가나다', '별보기', '1', '', '', '○', '', ''], // 주당 시수 빈 줄에 ○ → D2
      ['라마바', '물놀이', '1', '2', '반쯤', '○', '○', ''], // 낱개 모으기 이상한 값 → E3
      ['가나다', '물놀이', '1', '2', '', '○', '○', '7x']]); // 반 칸 이상한 값 → H4
    const { file } = await wideErrorFile(pool, orgId, buf);
    assert.ok(file);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(file);
    assert.equal(wb.worksheets[0].name, t('school.excel.error_sheet'));
    const ws = wb.getWorksheet(H('sheet'));
    const red = [];
    ws.eachRow((row, r) => row.eachCell({ includeEmpty: true }, (c, n) => { if (isRed(c)) red.push(c.address); }));
    assert.deepEqual(red.sort(), ['D2', 'E3', 'H4']);
    for (const a of red) assert.ok(String(ws.getCell(a).note?.texts?.map((x) => x.text).join('') ?? ws.getCell(a).note).includes('고친 뒤'), a);
    assert.equal(ws.getCell('A2').value, '가나다'); // 맞는 칸 그대로
    assert.ok(!isRed(ws.getCell('F2')) && !ws.getCell('F2').note);
    const es = wb.worksheets[0];
    const addr = [];
    es.eachRow((row, r) => { if (r > 2) addr.push([row.getCell(1).value, row.getCell(2).value, row.getCell(3).value]); });
    assert.deepEqual(addr, [[H('sheet'), 2, H('hours_head')], [H('sheet'), 3, H('gather_head')], [H('sheet'), 4, C(3)]]);
  });

  await tt.test('오류 없으면 파일을 안 만든다', async () => {
    const { file, plan } = await wideErrorFile(pool, orgId, await book([HEAD(), ['가나다', '별보기', '1', '2', '', '○', '○', '']]));
    assert.equal(file, null);
    assert.deepEqual(plan.errors, []);
  });
});
