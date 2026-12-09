// 준비 판정(T-1436) — 필수는 반·시수표 둘뿐. 명단·특별실·고정·금지는 선택(비어도 「준비 안 됨」이 아니다). 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook } from '../server/export/import.js';
import { loadsSpec } from '../server/export/loadsImport.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('준비 판정: 반·시수표만 있으면 준비 · 반이 없으면 준비 아님', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { call, P } = await setupSchoolEnv(tt, 'rdy');
  const S = `${P}/school-setup`;
  const st = async () => (await call('GET', `${S}/status`)).json;

  const empty = await st();
  assert.equal(empty.ready, false);
  for (const k of ['roster', 'rooms', 'pins']) assert.equal(empty.steps.find((s) => s.key === k).optional, true, `${k} 는 선택`);
  for (const k of ['school', 'loads']) assert.ok(!empty.steps.find((s) => s.key === k).optional, `${k} 는 필수`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([loadsSpec], { [loadsSpec.name]: [] }));
  wb.getWorksheet(loadsSpec.sheet).addRow(['가나다', '별보기', '1-1', '3', '', '', '']);
  const r = await call('POST', `${S}/loads/apply`, Buffer.from(await wb.xlsx.writeBuffer()));
  assert.equal(r.status, 200, JSON.stringify(r.json));

  const after = await st();
  assert.equal(after.ready, true);
  assert.equal(after.steps.find((s) => s.key === 'rooms').count, 0); // 특별실 없음
  assert.equal(after.steps.find((s) => s.key === 'pins').count, 0); // 고정·금지 없음
});
