// 시수표 두 길 돌리기(T-1449) — 단계 올리기 · 한 파일 올리기가 파일 모양(머리줄의 반 열)으로 가로표/세로 읽기를 고른다.
// 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { makeWorkbook } from '../server/export/import.js';
import { loadsSpec } from '../server/export/loadsImport.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });

const wideFile = async (rows, { sheet = H('sheet') } = {}) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheet);
  ws.addRow([H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head'), C(1), C(2), H('gather_head')]);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const tallFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([loadsSpec], { [loadsSpec.name]: [] }));
  const ws = wb.getWorksheet(loadsSpec.sheet);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('시수표 두 길: 파일 모양으로 읽기를 고른다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'two');
  const S = `${P}/school-setup`;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  for (const n of [1, 2]) await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,$3) RETURNING id`, [orgId, term, n]);
  await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const state = async () => (await pool.query(`SELECT c.class_no AS cn, l.weekly_hours AS h, l.gather_singles AS g FROM teaching_load l LEFT JOIN classroom c ON c.id = l.classroom_id WHERE l.org_id = $1 AND l.deleted_at IS NULL ORDER BY c.class_no`, [orgId])).rows.map((r) => `${r.cn}:${r.h}:${r.g}`);
  const wipe = () => pool.query(`UPDATE teaching_load SET deleted_at = now() WHERE org_id = $1`, [orgId]);

  const wide = await wideFile([['가나다', '별보기', '1', '', '4', '2', '○']]);
  const tall = await tallFile([['가나다', '별보기', '1-1', '4', '', '', ''], ['가나다', '별보기', '1-2', '2', '', '', '']]);

  await tt.test('(가) 단계 올리기 — 반 고르기 양식은 가로표로 읽힌다(form wide · 낱개 모으기 ○ 반영)', async () => {
    const pv = await call('POST', `${S}/loads/preview`, wide);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.equal(pv.json.form, 'wide');
    assert.equal(pv.json.add, 2);
    assert.deepEqual(await state(), [], '미리 보기는 안 쓴다');
    const a = await call('POST', `${S}/loads/apply`, wide);
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.deepEqual(await state(), ['1:4:true', '2:2:true']);
    globalThis.__b = a.json.batchId;
  });

  await tt.test('(나) 되돌리기 뒤 gather_singles 가 되돌아간다', async () => {
    // 먼저 낱개 끔 상태로 두고 ○ 파일을 올려 켜진 것을 걷는다
    const u = await call('POST', `${S}/undo`, { batchId: globalThis.__b });
    assert.equal(u.status, 200, JSON.stringify(u.json));
    assert.deepEqual(await state(), []);
    const off = await call('POST', `${S}/loads/apply`, await wideFile([['가나다', '별보기', '1', '', '4', '2', '']]));
    assert.equal(off.status, 200, JSON.stringify(off.json));
    assert.deepEqual(await state(), ['1:4:false', '2:2:false']);
    const on = await call('POST', `${S}/loads/apply`, wide);
    assert.equal(on.status, 200, JSON.stringify(on.json));
    assert.equal(on.json.changed, 2);
    assert.deepEqual(await state(), ['1:4:true', '2:2:true']);
    const u2 = await call('POST', `${S}/undo`, { batchId: on.json.batchId });
    assert.equal(u2.status, 200, JSON.stringify(u2.json));
    assert.equal(u2.json.skipped.length, 0, JSON.stringify(u2.json.skipped));
    assert.deepEqual(await state(), ['1:4:false', '2:2:false'], 'gather_singles 되돌아감');
  });

  await tt.test('(다) 단계 올리기 — 세로 파일은 기존 길(form 없음)', async () => {
    await wipe();
    const pv = await call('POST', `${S}/loads/preview`, tall);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.equal(pv.json.form, undefined);
    assert.equal(pv.json.name, 'loads');
    const a = await call('POST', `${S}/loads/apply`, tall);
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.deepEqual(await state(), ['1:4:false', '2:2:false']);
  });

  let viaWhole;
  await tt.test('(라) 한 파일 — 반 고르기 시수표 시트는 가로표로, 빈 칸 지움은 한 번 묻는다', async () => {
    await wipe();
    const a = await call('POST', `${S}/whole/apply`, await wideFile([['가나다', '별보기', '1', '', '4', '2', '']]));
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.equal(a.json.sheets.find((s) => s.name === 'loads').add, 2);
    viaWhole = await state();
    // 1-2 칸을 비운 파일 — 지울 칸 1 → 409 → 확인하면 지움
    const half = await wideFile([['가나다', '별보기', '1', '', '4', '', '']]);
    const pv = await call('POST', `${S}/whole/preview`, half);
    assert.equal(pv.json.dropCells, 1, JSON.stringify(pv.json));
    const ask = await call('POST', `${S}/whole/apply`, half, { expect: 409 });
    assert.equal(ask.status, 409); assert.equal(ask.json.needDrop, true);
    assert.deepEqual(await state(), viaWhole, '묻는 동안 그대로');
    const ok = await call('POST', `${S}/whole/apply?drop=ok`, half);
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.deepEqual(await state(), ['1:4:false']);
  });

  await tt.test('(마) 한 파일 — 옛 세로 한 파일은 그대로 읽히고 결과가 같다', async () => {
    await wipe();
    const a = await call('POST', `${S}/whole/apply`, tall);
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.deepEqual(await state(), viaWhole);
  });
});
