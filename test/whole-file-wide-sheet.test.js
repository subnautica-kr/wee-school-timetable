// 한 파일 시수표 시트(T-1451) — 「학교 자료 전체」 한 파일의 시수표 시트가 반 고르기 꼴로 나오고, 그대로 올리면 바뀜 0 · 지움 0,
// 옛 세로 시수표 시트가 든 한 파일도 전과 같이 읽힌다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { WHOLE_ORDER, wholeWorkbook } from '../server/export/wholeFile.js';
import { makeWorkbook, readWorkbook } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const H = (k) => t(`school.excel_wide.${k}`);
const loadsSheet = WHOLE_ORDER.find((s) => s.name === 'loads').sheet;

async function seed(env) {
  const { pool, orgId } = env;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const sub = {};
  for (const n of ['별보기', '노래']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const room = await one(`INSERT INTO special_room (org_id, name) VALUES ($1, '달방') RETURNING id`, [orgId]);
  const load = (w, s, c, h, r = null) => pool.query(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, special_room_id, room_hours) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [orgId, term, who[w], sub[s], c ? cls[c] : null, h, r, r ? 1 : null]);
  await load('가나다', '별보기', '1-1', 2); await load('가나다', '별보기', '1-2', 2); await load('가나다', '별보기', '1-3', 3);
  await load('라마바', '노래', '2-1', 1, room); await load('라마바', '노래', '2-2', 1, room);
}

// 시트마다 바뀜 수(새·고침·지움)와 읽지 못한 줄
const counts = (r) => r.json.sheets.map((s) => [s.name, s.add, s.change, s.remove, s.unread]);

test('한 파일 시수표 시트: 반 고르기 꼴 · 왕복 0 · 옛 세로 파일', { skip }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'wfw');
  const { pool, orgId, call, P } = env;
  await seed(env);
  const S = `${P}/school-setup`;
  const live = async () => (await pool.query(`SELECT id, membership_id, subject_id, classroom_id, weekly_hours, special_room_id, room_hours FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows;
  const before = await live();
  const file = await wholeWorkbook(pool, orgId, { path: 'setup' });

  await tt.test('(가) 시수표 시트가 반 고르기 꼴 — 주당 시수 열 · 반 칸 ○ · 도움말 시트는 하나', async () => {
    const book = await readWorkbook(file);
    const rows = book[loadsSheet];
    assert.ok(rows[0].includes(H('hours_head')), '주당 시수 열');
    assert.ok(rows[0].includes(t('school.excel_wide.class_head', { 반: 1 })), '반 열');
    const row = rows.find((r) => r[0] === '가나다' && String(r[2]) === '1');
    assert.equal(String(row[rows[0].indexOf(H('hours_head'))]), '2');
    const m = t('school.excel.yes_mark');
    assert.deepEqual([1, 2, 3].map((n) => row[rows[0].indexOf(t('school.excel_wide.class_head', { 반: n }))]), [m, m, '3']);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(file);
    const names = wb.worksheets.map((w) => w.name);
    assert.equal(names.filter((n) => n === t('school.excel.help_sheet')).length, 1);
    assert.equal(new Set(names).size, names.length, '시트 이름이 겹치지 않음');
    const help = wb.getWorksheet(t('school.excel.help_sheet')).getColumn(1).values.join('\n');
    assert.ok(help.includes(H('help_hours')), '한 파일 도움말에 가로표 줄');
  });

  await tt.test('(나) 그 파일을 그대로 올림 = 모든 시트 바뀜 0 · 지움 0 · 읽지 못한 줄 0', async () => {
    const r = await call('POST', `${S}/whole/preview`, file);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.ok(r.json.sheets.some((s) => s.name === 'loads'));
    assert.ok(r.json.sheets.length >= 4, `시트 ${r.json.sheets.length}`);
    for (const s of r.json.sheets) assert.deepEqual([s.add, s.change, s.remove, s.unread], [0, 0, 0, 0], s.name);
    assert.equal(r.json.dropRooms ?? 0, 0);
    const a = await call('POST', `${S}/whole/apply`, file);
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.deepEqual(await live(), before);
  });

  // 옛 한 파일 — 세로 시수표 시트(한 줄 한 반)
  const old = async () => {
    const data = {}; const ctx = {};
    for (const spec of WHOLE_ORDER) { ctx[spec.name] = await spec.context(pool, orgId); data[spec.name] = await spec.rows(pool, orgId, ctx[spec.name]); }
    return makeWorkbook(WHOLE_ORDER, data, { ctx, path: 'setup' });
  };
  await tt.test('(다) 옛 세로 시수표 시트가 든 한 파일 — 그대로 올리면 바뀜 0 · 한 줄 고치면 1 고침(전과 같음)', async () => {
    const buf = await old();
    const rows = (await readWorkbook(buf))[loadsSheet];
    assert.ok(!rows[0].includes(t('school.excel_wide.class_head', { 반: 1 })), '세로 꼴');
    const r0 = await call('POST', `${S}/whole/preview`, buf);
    assert.equal(r0.status, 200, JSON.stringify(r0.json));
    for (const s of r0.json.sheets) assert.deepEqual([s.add, s.change, s.remove, s.unread], [0, 0, 0, 0], s.name);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf);
    const ws = wb.getWorksheet(loadsSheet);
    const hc = ws.getRow(1).values.indexOf(t('school.excel_loads.hours'));
    assert.ok(hc > 0);
    ws.getCell(2, hc).value = 4;
    const r1 = await call('POST', `${S}/whole/preview`, Buffer.from(await wb.xlsx.writeBuffer()));
    assert.deepEqual(r1.json.sheets.filter((s) => s.name === 'loads').map((s) => [s.add, s.change, s.remove]), [[0, 1, 0]]);
  });
});
