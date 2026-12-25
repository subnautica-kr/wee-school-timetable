// T-1675 「그 학교 요일·교시 안인가」 — 순수 함수 · 고정·금지 시트 칸 읽기 · 격자 엑셀 계획(DB 없이 가짜 db)
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { slotMisfit, buildSchool } from '../server/export/slotFits.js';
import { pinsSpec } from '../server/export/loadsImport.js';
import { loadGrid, makeGridWorkbook, planGrid } from '../server/export/gridExcel.js';
import { t, 값이름 } from '../shared/text/index.js';

// 1학년 6교시 · 수요일만 4교시 · 월~금
const pc = { grades: { 1: { periods: 6, byDay: { 3: 4 } } } };
const sch = buildSchool(pc, [1, 2, 3, 4, 5], [1], () => 6);

test('slotMisfit: 정상 칸은 통과 · 안 쓰는 요일 · 마지막 교시 넘음 · 요일별 교시 수', () => {
  assert.equal(slotMisfit(sch, 1, 1, 6), null);
  assert.deepEqual(slotMisfit(sch, 1, 1, 7), { why: 'period', last: 6 });
  assert.deepEqual(slotMisfit(sch, 1, 3, 5), { why: 'period', last: 4 });
  assert.deepEqual(slotMisfit(sch, 1, 6, 1), { why: 'day' });
  assert.equal(slotMisfit(sch, null, 3, 4), null); // 학년 없는 줄은 학년 목록 중 가장 긴 날 기준
});

test('고정·금지 시트: 안 쓰는 요일 · 그 날 마지막 교시 넘는 한 칸 줄은 오류 · 정상은 통과', () => {
  const ctx = { rooms: [{ id: 7, grade: 1, class_no: 1 }], teachers: [], people: [], pinSch: sch,
    personText: () => '', findPerson: () => [], subjects: [], special: [] };
  const col = (k) => pinsSpec.cols.find((c) => c.key === k);
  const kindWord = 값이름('pin.target_kind', '반');
  const cells = (o) => ({ target_kind: kindWord, target: '1-1', weekday: '', period: '', ...o });
  const rd = (k, s, o) => col(k).read(s, ctx, cells(o));
  const sat = t('school.excel_pins.weekdays')[5];
  assert.ok(rd('weekday', sat, { weekday: sat, period: '1' }).error, '토요일은 안 쓰는 요일');
  assert.ok(!rd('weekday', '월', { weekday: '월', period: '1' }).error);
  assert.ok(rd('period', '7', { weekday: '월', period: '7' }).error, '6교시 반의 7교시');
  assert.ok(rd('period', '5', { weekday: '수', period: '5' }).error, '수요일은 4교시까지');
  assert.ok(!rd('period', '6', { weekday: '월', period: '6' }).error);
  assert.ok(!rd('period', '7', { weekday: '', period: '7' }).error, '요일 여럿 줄은 write 가 잘라 알린다(지금 방식 그대로)');
});

// 가짜 db — SQL 글자로 갈라 준다
function fakeDb() {
  const rows = (sql) => {
    if (/FROM timetable/.test(sql)) return [{ id: 1, term_id: 1, name: '시간표', status: '작성', starts_on: null }];
    if (/FROM cell/.test(sql)) return [];
    if (/FROM classroom/.test(sql)) return [{ id: 7, grade: 1, class_no: 1 }];
    if (/FROM subject/.test(sql)) return [{ id: 1, name: '국어', short_name: null }];
    if (/FROM membership/.test(sql)) return [{ id: 1, name: '가나다', duty: null }];
    if (/FROM special_room/.test(sql)) return [];
    if (/SELECT config FROM org/.test(sql)) return [{ config: {} }];
    if (/SELECT period_config FROM org/.test(sql)) return [{ period_config: pc }];
    throw new Error(`가짜 db 가 모르는 SQL: ${sql}`);
  };
  return { query: async (sql) => ({ rows: rows(sql) }) };
}

test('격자 엑셀: 6교시 반 7교시 칸 · 수요일 5교시 칸은 오류 · 정상 칸은 반영 계획에 오른다', async () => {
  const db = fakeDb();
  const buf = await makeGridWorkbook(await loadGrid(db, 1, 1));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.getWorksheet(t('grid.excel.sheet_class'));
  const nextRow = ws.rowCount + 1;
  const put = (r, p, col, v) => { ws.getRow(r).getCell(1).value = '1-1'; ws.getRow(r).getCell(2).value = String(p); ws.getRow(r).getCell(col).value = v; };
  ws.getRow(2).getCell(3).value = '국어'; // 1교시 월 — 정상
  put(nextRow, 7, 3, '국어'); // 7교시(이 반은 6교시까지)
  const out = Buffer.from(await wb.xlsx.writeBuffer());
  const plan = await planGrid(db, 1, 1, out);
  assert.equal(plan.changes.length, 1, '정상 칸 하나만 반영');
  assert.equal(plan.changes[0].period, 1);
  const off = plan.errors.filter((e) => e.why === t('grid.excel_err.period_off', { 줄: nextRow, 칸: 2, 마지막: 6 }));
  assert.equal(off.length, 1, '7교시 줄 오류');
  // 수요일(3번째 요일 = 열 5) 5교시 칸
  const wb2 = new ExcelJS.Workbook();
  await wb2.xlsx.load(buf);
  const ws2 = wb2.getWorksheet(t('grid.excel.sheet_class'));
  let r5 = 0;
  ws2.eachRow((row, n) => { if (String(row.getCell(2).value ?? '').includes('5')) r5 = n; });
  assert.ok(r5 > 0);
  ws2.getRow(r5).getCell(5).value = '국어';
  const plan2 = await planGrid(db, 1, 1, Buffer.from(await wb2.xlsx.writeBuffer()));
  assert.equal(plan2.changes.length, 0);
  assert.ok(plan2.errors.some((e) => e.why === t('grid.excel_err.period_off', { 줄: r5, 칸: 5, 마지막: 4 })));
});
