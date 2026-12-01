// 고정금지 엑셀 범위(T-1381w) — 교시 빈칸 = 종일 · 1~3 · 5,6 · 섞기 · 요일 빈칸 · 둘 다 빈칸은 그 줄만 오류 · 있는 칸은 그대로 · 교시 수 넘으면 그 칸만 뺌 · 되돌리기·감사
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { parsePeriodRange } from '../shared/periodRange.js';
import { pinsSpec } from '../server/export/loadsImport.js';
import { t } from '../shared/text/index.js';
import { smallSchool, seedPeople, seedStructure } from './fixtures/schools.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('교시 글 읽기(순수): 빈칸=종일 · 범위 · 쉼표 · 섞기 · 전각 · 못 읽음 · 천장', () => {
  assert.deepEqual(parsePeriodRange(''), { all: true });
  assert.deepEqual(parsePeriodRange(' '), { all: true });
  assert.deepEqual(parsePeriodRange('3').list, [3]);
  assert.deepEqual(parsePeriodRange('1~3').list, [1, 2, 3]);
  assert.deepEqual(parsePeriodRange('1-3').list, [1, 2, 3]);
  assert.deepEqual(parsePeriodRange('1～3').list, [1, 2, 3]);
  assert.deepEqual(parsePeriodRange('5,6').list, [5, 6]);
  assert.deepEqual(parsePeriodRange('1~3,5').list, [1, 2, 3, 5]);
  assert.deepEqual(parsePeriodRange('３，１～２').list, [1, 2, 3]);
  assert.deepEqual(parsePeriodRange('3~1'), { bad: true });
  assert.deepEqual(parsePeriodRange('가'), { bad: true });
  assert.deepEqual(parsePeriodRange('0'), { bad: true });
  const hi = parsePeriodRange('8~12', 10);
  assert.deepEqual([hi.list, hi.cut], [[8, 9, 10], 2]);
});

test('고정금지 엑셀: 범위·종일·전 요일·그대로·교시 초과·둘 다 빈칸 오류·되돌리기', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'pr1381');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  await seedStructure(pool, orgId, school, mids);
  const heads = pinsSpec.cols.map((c) => c.head);
  const send = async (rows) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(pinsSpec.sheet);
    ws.addRow(heads);
    rows.forEach((r) => ws.addRow(r));
    return call('POST', `${P}/school-setup/pins/apply`, Buffer.from(await wb.xlsx.writeBuffer()));
  };
  const cellsOf = async () => (await pool.query(`SELECT weekday, period FROM pin WHERE org_id = $1 AND deleted_at IS NULL AND target_kind = '반' ORDER BY weekday, period`, [orgId])).rows.map((r) => `${r.weekday}-${r.period}`); // 문구-예외: 저장 값
  const wipe = async () => pool.query(`UPDATE pin SET deleted_at = now() WHERE org_id = $1`, [orgId]);
  const R = '반'; const B = '금지'; // 문구-예외: 저장 값

  await tt.test('1-1(5교시 반) 수요일 교시 빈칸 = 수요일 1~5교시', async () => {
    const r = await send([[R, '1-1', '수'.slice(0, 1), '', B]]);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(await cellsOf(), ['3-1', '3-2', '3-3', '3-4', '3-5']);
    assert.equal(r.json.pinNotice, t('school.excel_pins.expanded', { 줄: 1, 칸: 5, 그대로: 0 }));
    await wipe();
  });

  await tt.test('1~3 · 5,6 · 1~3,5 섞어 쓰기, 요일 빈칸 = 그 교시 모든 요일, 이미 있는 칸은 그대로', async () => {
    const r = await send([[R, '1-1', '월', '1~3,5', B], [R, '1-1', '', '2', B], [R, '1-1', '화', '2', B]]);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(await cellsOf(), ['1-1', '1-2', '1-3', '1-5', '2-2', '3-2', '4-2', '5-2']);
    // 월-2 는 첫 줄이 이미 넣어 둔 칸 · 화-2 는 둘째 줄이 넣은 칸 → 그대로
    assert.equal(r.json.pinNotice, t('school.excel_pins.expanded', { 줄: 3, 칸: 8, 그대로: 2 }));
    const again = await send([[R, '1-1', '월', '1~3,5', B]]);
    assert.equal(again.json.pinNotice, t('school.excel_pins.expanded', { 줄: 1, 칸: 0, 그대로: 4 }));
    await wipe();
  });

  await tt.test('그 학교 교시 수(1학년 5교시)를 넘는 칸만 빠지고 알림 · 줄은 들어간다', async () => {
    const r = await send([[R, '1-1', '목', '4~8', B]]);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(await cellsOf(), ['4-4', '4-5']);
    assert.deepEqual(r.json.pinNotes, [t('school.excel_pins.cut', { 줄: 2, 개수: 3 })]);
    await wipe();
  });

  await tt.test('요일·교시 둘 다 빈칸 = 그 줄만 못 읽음, 나머지 줄은 들어감 · 되돌리기·감사', async () => {
    const r = await send([[R, '1-1', '', '', B], [R, '1-1', '금', '1', B], [R, '1-1', '금', '가', B]]);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(await cellsOf(), ['5-1']);
    assert.equal(r.json.errors.length, 2);
    assert.ok(r.json.errors.some((e) => e.msg === t('school.excel_err.pin_blank_both')));
    const audit = (await pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'school-setup.pins' AND row_id = $2`, [orgId, r.json.batchId])).rows[0].n;
    assert.equal(audit, 1);
    const wide = await send([[R, '1-1', '월', '1~3', B]]);
    assert.deepEqual(await cellsOf(), ['1-1', '1-2', '1-3', '5-1']);
    const u = await call('POST', `${P}/school-setup/undo`, { batchId: wide.json.batchId });
    assert.equal(u.status, 200, JSON.stringify(u.json));
    assert.equal(u.json.skipped.length, 0);
    assert.deepEqual(await cellsOf(), ['5-1']);
  });

  await tt.test('이미 있는 한 칸 줄을 범위로 고쳐 올리면 옛 칸이 범위로 펴진다(관리 번호로 맞춤)', async () => {
    await wipe();
    await send([[R, '1-1', '월', '2', B]]);
    const id = (await pool.query(`SELECT id FROM pin WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].id;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(pinsSpec.sheet);
    ws.addRow([...heads, t('school.excel.key_name')]);
    ws.addRow([R, '1-1', '월', '1~3', B, '', Number(id)]);
    const r = await call('POST', `${P}/school-setup/pins/apply`, Buffer.from(await wb.xlsx.writeBuffer()));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(await cellsOf(), ['1-1', '1-2', '1-3']);
    assert.equal(r.json.pinNotice, t('school.excel_pins.expanded', { 줄: 1, 칸: 2, 그대로: 1 }));
  });
});
