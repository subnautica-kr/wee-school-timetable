// T-1376w 명단 엑셀 「담임 반」 열 — 여러 반 · 담임 바뀜 표시 · 같은 반 두 사람은 그 칸만 오류 · 되돌리기 · 옛 양식 · 양식 내려받기
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook, rosterSpec } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const sheet = (rows) => makeWorkbook([rosterSpec], { roster: rows.map((r) => ({ id: r.id ?? '', text: { name: r.name, duty: '', birth: '', loginId: '', homeroom: r.home ?? '' } })) });

test('명단 양식에 담임 반 열이 나온다(머리 메모 포함)', async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([rosterSpec], { roster: [{ id: 5, text: { name: '가', homeroom: '3-1, 3-2' } }] }));
  const ws = wb.getWorksheet(rosterSpec.sheet);
  const heads = ws.getRow(1).values.slice(1);
  const at = rosterSpec.cols.findIndex((c) => c.key === 'homeroom');
  assert.ok(at >= 0 && heads[at] === rosterSpec.cols[at].head, '머리 이름');
  assert.ok(ws.getCell(1, at + 1).note, '머리 메모');
  assert.equal(ws.getRow(2).getCell(at + 1).value, '3-1, 3-2');
});

test('담임 반 열: 여러 반 · 바뀜 표시 · 같은 반 두 사람 · 되돌리기 · 옛 양식', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'hr');
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const term = Number((await one(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 2, '진행') RETURNING id`, [orgId])).id);
  const room = {};
  for (const [g, n] of [[3, 1], [3, 2], [5, 1], [6, 1]]) room[`${g}-${n}`] = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n])).id);
  const person = async (name) => Number((await one(`INSERT INTO membership (org_id, role, name) VALUES ($1,'교직원',$2) RETURNING id`, [orgId, name])).id);
  const oldTeacher = await person('옛담임');
  await pool.query(`UPDATE classroom SET homeroom_membership_id = $2 WHERE id = $1`, [room['3-1'], oldTeacher]);
  const home = async (k) => { const v = (await one(`SELECT homeroom_membership_id AS h FROM classroom WHERE id = $1`, [room[k]])).h; return v == null ? null : Number(v); };
  const mid = async (name) => Number((await one(`SELECT id FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, name])).id);

  let batchId;
  await tt.test('여러 반 + 바뀜 표시: 새 줄이 5-1·6-1 · 3-1 은 옛 담임에서 바뀜 1반', async () => {
    const buf = await sheet([{ name: '새담임', home: '5-1, 6-1' }, { name: '바꿈샘', home: '3-1' }]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.deepEqual(pv.json.sheets[0].errors, []);
    assert.equal(await home('5-1'), null, '미리 보기는 안 씀');
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    batchId = ap.json.batchId;
    assert.equal(ap.json.homeroomChanged, 1, '담임 바뀜 1반');
    assert.equal(await home('5-1'), await mid('새담임'));
    assert.equal(await home('6-1'), await mid('새담임'));
    assert.equal(await home('3-1'), await mid('바꿈샘'));
  });

  await tt.test('되돌리기 한 번이면 담임도 돌아온다', async () => {
    const un = await call('POST', `${P}/roster/excel/undo`, { batchId });
    assert.equal(un.status, 200, JSON.stringify(un.json));
    assert.deepEqual(un.json.skipped, []);
    assert.equal(await home('3-1'), oldTeacher);
    assert.equal(await home('5-1'), null);
    assert.equal(await home('6-1'), null);
  });

  await tt.test('같은 반 두 사람은 그 칸만 오류 · 나머지는 들어간다', async () => {
    const buf = await sheet([{ name: '가샘', home: '3-2' }, { name: '나샘', home: '3-2, 5-1' }, { name: '다샘', home: '6-1' }]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    const errs = pv.json.sheets[0].errors;
    assert.deepEqual(errs.map((e) => [e.line, e.key]).sort(), [[2, 'homeroom'], [3, 'homeroom']]);
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(ap.json.added, 3, '세 줄 다 들어간다(이름은 그대로)');
    assert.equal(await home('3-2'), null, '겹친 반은 안 바뀜');
    assert.equal(await home('5-1'), null, '오류 칸은 통째로 빠짐');
    assert.equal(await home('6-1'), await mid('다샘'), '나머지 칸은 들어감');
  });

  await tt.test('없는 반·꼴 틀린 칸도 그 칸만 오류', async () => {
    const pv = await call('POST', `${P}/roster/excel/preview`, await sheet([{ name: '라샘', home: '9-9' }, { name: '마샘', home: '가나' }]));
    assert.deepEqual(pv.json.sheets[0].errors.map((e) => e.key), ['homeroom', 'homeroom']);
    assert.equal(pv.json.sheets[0].add.length, 2, '줄은 새로 넣음으로 센다');
  });

  await tt.test('담임 반을 비운 파일 = 담임 그대로 · 같은 뜻 다른 글자도 그대로', async () => {
    const t6 = await mid('다샘');
    assert.equal(await home('6-1'), t6);
    const pv = await call('POST', `${P}/roster/excel/preview`, await sheet([{ id: t6, name: '다샘', home: '' }]));
    assert.deepEqual(pv.json.sheets[0].change, []);
    assert.equal(pv.json.sheets[0].same, 1);
    const ap = await call('POST', `${P}/roster/excel/apply`, await sheet([{ id: t6, name: '다샘', home: '' }]));
    assert.equal(ap.json.homeroomChanged, 0);
    assert.equal(await home('6-1'), t6);
    const pv2 = await call('POST', `${P}/roster/excel/preview`, await sheet([{ id: t6, name: '다샘', home: '6-1' }]));
    assert.equal(pv2.json.sheets[0].same, 1);
  });

  await tt.test('옛 양식(담임 반 열 없음)도 올라가고 담임은 그대로', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(rosterSpec.sheet);
    ws.addRow([rosterSpec.cols[0].head, rosterSpec.cols[1].head]);
    ws.addRow(['옛양식샘', '']);
    ws.addRow(['다샘', '']);
    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const t6 = await mid('다샘');
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(ap.json.homeroomChanged, 0);
    assert.equal(await home('6-1'), t6);
    assert.ok(await mid('옛양식샘'));
  });
});
