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

// 화면 쪽(T-1839) — 소스 글자 대조: 반영은 미리 본 파일로만, 단추는 미리 보기 뒤에만
import fs from 'node:fs';
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('탭 올리기는 미리 보기 전엔 저장하지 않는다(화면)', () => {
  const x = src('web/src/school/TabExcel.jsx');
  // 고르는 순간엔 preview 만 부르고 apply 는 부르지 않는다
  const pick = x.slice(x.indexOf('async function pick'), x.indexOf('async function apply'));
  assert.match(pick, /\/preview`/);
  assert.doesNotMatch(pick, /\/apply/);
  // 반영 단추는 미리 보기(pv)가 있을 때만 그려지고, 보낼 파일이 없으면 아무것도 안 보낸다
  assert.ok(x.indexOf('{pv && (') < x.indexOf('tab-excel-apply-'), '반영 단추는 pv 안');
  assert.match(x, /if \(!file\) return;/);
  assert.match(x, /api\('POST', `\$\{S\}\/\$\{step\}\/apply/);
  assert.match(x, /setPv\(r\); setFile\(f\)/, '반영이 보내는 파일은 미리 본 바로 그 파일');
});

test('탭마다 SetupLink 자리를 탭 엑셀이 차지한다', () => {
  const p = src('web/src/school/SchoolPage.jsx');
  assert.doesNotMatch(p, /SetupLink/);
  for (const k of ['school', 'rooms', 'pins']) assert.match(p, new RegExp(`<TabExcel P=\\{P\\} step="${k}"`), k);
});

test('시수표 가로표 미리 보기도 sheets[] 를 주고 저장하지 않는다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'tw');
  const buf = fs.readFileSync(new URL('./fixtures/loads-wide-excel-resave.xlsx', import.meta.url));
  const r = await call('POST', `${P}/school-setup/loads/preview`, buf);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.form, 'wide'); // 옛 칸이 남는다
  assert.equal(r.json.sheets.length, 1);
  assert.deepEqual(Object.keys(r.json.sheets[0]).sort(), ['add', 'change', 'errors', 'failed', 'name', 'remove', 'same', 'sheet', 'unread']);
  assert.deepEqual(r.json.empty, []);
  const n = (await pool.query(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1`, [orgId])).rows[0].n;
  assert.equal(n, 0);
});

test('도움말 시트: 올리면 바로 저장 줄이 없고 넣는 순서가 있다', async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([gradeSpec], { [gradeSpec.name]: [] }, { path: 'setup' }));
  const lines = []; wb.getWorksheet('도움말')?.eachRow((r) => lines.push(String(r.getCell(1).value)));
  assert.ok(lines.length, '도움말 시트');
  assert.ok(!lines.some((l) => l.includes('올리면 바로 저장')));
  assert.ok(lines.some((l) => l.includes('넣는 순서')));
});

test('시수표 탭엔 TabExcel 이 없다 (받기·올리기는 LoadUpload 몫)', () => {
  const p = src('web/src/school/SchoolPage.jsx');
  assert.doesNotMatch(p, /<TabExcel[^>]*step="loads"/);
  assert.match(p, /<LoadsLine P=\{P\} \/>/);
});
