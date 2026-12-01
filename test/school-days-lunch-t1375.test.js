// 학교 기본 엑셀 「요일별 교시 · 점심 시각」(T-1375w) — 요일 열(쓰는 요일 수만큼) · 점심 시각 글자/시각 값 · 빈 칸은 하루 교시 · 옛 양식 통과
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook, gradeSpec } from '../server/export/import.js';
import { parseTime } from '../server/export/schoolImport.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const load = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb; };
const heads = (ws) => ws.getRow(1).values.slice(1);
// 양식에 줄을 붙인다 — 칸은 머리 이름으로(rows: [{ 학년:'3', '수 교시':'4', ... }]) · 값이 Date 면 엑셀 시각 값으로 넣는다
const fileOf = async (rows, { weekdays = 5, rowsData = [] } = {}) => {
  const wb = await load(await makeWorkbook([gradeSpec], { school: rowsData }, { ctx: { school: { weekdays } } }));
  const ws = wb.getWorksheet(gradeSpec.sheet);
  const hs = heads(ws);
  for (const r of rows) {
    const line = hs.map((h) => r[h] ?? '');
    const row = ws.addRow(line);
    hs.forEach((h, i) => { if (r[h] instanceof Date) row.getCell(i + 1).numFmt = 'h:mm'; });
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const G = (o) => ({ ...o });

test('시각 읽기: 글자 · 시각 값(분수) · 이상한 값', () => {
  assert.equal(parseTime('12:20'), '12:20');
  assert.equal(parseTime('9:05'), '09:05');
  assert.equal(parseTime('12:20:00'), '12:20');
  assert.equal(parseTime('12시 20분'), '12:20');
  assert.equal(parseTime('0.5069444444'), '12:10');
  assert.equal(parseTime('25:00'), null);
  assert.equal(parseTime('점심'), null);
});

test('양식: 요일 열은 쓰는 요일 수만큼 · 점심 시각 열 · 지금 값이 채워져 나온다', async () => {
  const five = heads((await load(await makeWorkbook([gradeSpec], { school: [] }, { ctx: { school: { weekdays: 5 } } }))).getWorksheet(gradeSpec.sheet));
  const six = heads((await load(await makeWorkbook([gradeSpec], { school: [] }, { ctx: { school: { weekdays: 6 } } }))).getWorksheet(gradeSpec.sheet));
  assert.ok(five.includes('금 교시') && !five.includes('토 교시'));
  assert.ok(six.includes('토 교시'));
  assert.ok(five.includes('점심 시각'));
  const ws = (await load(await makeWorkbook([gradeSpec], { school: [{ id: 3, text: { grade: '3', day_3: '4', lunch: '12:10' }, set: {} }] }, { ctx: { school: { weekdays: 5 } } }))).getWorksheet(gradeSpec.sheet);
  assert.equal(String(ws.getRow(2).getCell(five.indexOf('수 교시') + 1).value), '4');
  assert.equal(String(ws.getRow(2).getCell(five.indexOf('점심 시각') + 1).value), '12:10');
  gradeSpec.cols.forEach((c) => assert.ok(c.note, `머리 메모 ${c.key}`));
});

test('학교 기본 요일별 교시 · 점심 시각 한 바퀴', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'dl');
  const S = `${P}/school-setup/school/apply`;
  await call('GET', `${P}/school-setup/status`);
  const pcOf = async () => (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0].period_config.grades;

  await tt.test('(가) 요일 칸 다 비움 · 점심 칸 비움 = 지금과 같다(byDay·lunch 안 생김)', async () => {
    const r = await call('POST', S, await fileOf([G({ 학년: '1', '반 수': '', '하루 교시 수': '5' })]));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const g = (await pcOf())['1'];
    assert.equal(g.periods, 5);
    assert.equal(g.byDay, undefined);
    assert.equal(g.lunch, undefined);
  });

  await tt.test('(나) 수요일만 「4」 — 그 요일만 4교시 · 글자 「5교시」도 읽는다', async () => {
    const r = await call('POST', S, await fileOf([G({ 학년: '1', '수 교시': '4', '금 교시': '5교시' }), G({ 학년: '2', '하루 교시 수': '6', '화 교시': ' 4교시' })]));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const g = await pcOf();
    assert.deepEqual(g['1'].byDay, { 3: 4, 5: 5 });
    assert.equal(g['1'].periods, 5);
    assert.deepEqual(g['2'].byDay, { 2: 4 });
  });

  await tt.test('(다) 점심 시각 — 글자 · 엑셀 시각 값 둘 다', async () => {
    const r = await call('POST', S, await fileOf([G({ 학년: '1', '점심 시각': '12:20' }), G({ 학년: '2', '점심 시각': new Date(Date.UTC(1899, 11, 30, 12, 10)) })]));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const g = await pcOf();
    assert.equal(g['1'].lunch, '12:20');
    assert.equal(g['2'].lunch, '12:10');
    assert.equal(g['1'].byDay, undefined, '요일 열이 있는 파일의 빈 요일 칸 = 하루 교시를 따름(지운다)');
  });

  await tt.test('(라) 옛 양식(새 열 없는 파일) — 요일·점심 손 안 댐 · 요일 하나만 비우면 그 요일만 따름', async () => {
    await call('POST', S, await fileOf([G({ 학년: '1', '수 교시': '4', '금 교시': '5' })]));
    const old = await load(await fileOf([]));
    const ws = old.getWorksheet(gradeSpec.sheet);
    for (let c = ws.columnCount; c >= 1; c--) { const h = String(ws.getRow(1).getCell(c).value ?? ''); if (/교시$/.test(h) && h !== '하루 교시 수' || h === '점심 시각') ws.spliceColumns(c, 1); }
    assert.deepEqual(heads(ws).filter((h) => /점심 시각|^[월-일] 교시$/.test(h)), []);
    ws.addRow(['1', '', '6', '']);
    const r = await call('POST', S, Buffer.from(await old.xlsx.writeBuffer()));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const g = (await pcOf())['1'];
    assert.equal(g.periods, 6);
    assert.deepEqual(g.byDay, { 3: 4, 5: 5 });
    assert.equal(g.lunch, '12:20');
    const rows = [{ id: 1, text: { grade: '1', day_3: '4', day_5: '5' }, set: {} }];
    await call('POST', S, await fileOf([G({ 학년: '1', '수 교시': '4' })], { rowsData: rows }));
    assert.deepEqual((await pcOf())['1'].byDay, { 3: 4 });
  });

  await tt.test('(마) 못 읽는 값은 그 칸만 빨갛게 · 시각 이상', async () => {
    const r = await call('POST', S, await fileOf([G({ 학년: '1', '점심 시각': '점심때' })]), { expect: 400 });
    assert.equal(r.status, 400);
    assert.equal((await pcOf())['1'].lunch, '12:20', '값 그대로');
  });
});
