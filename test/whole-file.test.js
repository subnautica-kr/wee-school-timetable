// 한 파일 길(T-1394w) — 다섯 시트를 한 파일·한 거래·한 되돌리기 묶음으로. 넣는 차례: 학교 기본 → 특별실 → 명단 → 시수표 → 고정금지.
// 시수표 시트만 채워도 들어간다 · 같은 파일 명단의 새 이름은 시수표에서 묻지 않고 맞는다 · 명단에 없는 이름은 한 번 묻고 「그 줄만 빼고」면
// 그 칸만 빨갛다 · 되돌리기 한 번에 파일 통째 · 빈 시트 건너뜀 · 방 줄이 모두 ○ 면 needDrop(두 길 다). 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { WHOLE_ORDER, wholeWorkbook } from '../server/export/wholeFile.js';
import { makeWorkbook } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const specOf = (name) => WHOLE_ORDER.find((s) => s.name === name);
// 빈 다섯 시트 양식에 시트별 줄을 적는다 — rows: { loads: [{ teacher, subject, … }] } (열 이름 key 로)
const blankFile = async (fill) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook(WHOLE_ORDER, {}, { path: 'setup' }));
  for (const [name, rows] of Object.entries(fill)) {
    const spec = specOf(name);
    const ws = wb.getWorksheet(spec.sheet);
    for (const r of rows) ws.addRow(spec.cols.map((c) => r[c.key] ?? ''));
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('한 파일 길: 다섯 시트 한 파일·한 묶음', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'wf');
  const S = `${P}/school-setup`;
  const n = async (sql, args = []) => (await pool.query(sql, [orgId, ...args])).rows[0].n;
  const person = (name) => n(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [name]);
  const loads = () => n(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`);
  const loadsOf = (name) => n(`SELECT count(*)::int AS n FROM teaching_load l JOIN membership m ON m.id = l.membership_id WHERE l.org_id = $1 AND l.deleted_at IS NULL AND m.name = $2`, [name]);

  await tt.test('(가) 시수표 시트만 채운 파일 — 빈 학교면 묻지 않고 이름을 만들어 넣는다 · 빈 시트 넷은 건너뜀', async () => {
    const file = await blankFile({ loads: [{ teacher: '가람샘', subject: '별보기', classroom: '1-1', hours: '3' }, { teacher: '가람샘', subject: '별보기', classroom: '1-2', hours: '2' }] });
    const r = await call('POST', `${S}/whole/apply`, file);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.added, 2);
    assert.deepEqual(r.json.sheets.map((s) => s.name), ['loads']);
    assert.equal(r.json.empty.length, 4, '머리줄만 있는 시트 넷은 건너뜀');
    assert.deepEqual(r.json.created.teacher, ['가람샘']);
    assert.equal(await loads(), 2);
    assert.ok(r.json.batchId);
  });

  await tt.test('(나) 시트가 아예 없는 파일(시수표 한 장)도 들어간다', async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await makeWorkbook([specOf('loads')], {}));
    wb.getWorksheet(specOf('loads').sheet).addRow(['가람샘', '별보기', '2-1', '1']);
    const r = await call('POST', `${S}/whole/apply?names=add`, Buffer.from(await wb.xlsx.writeBuffer())); // 2-1 반은 처음 보는 이름 — 「목록에 넣고 반영」
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.added, 1);
    assert.equal(r.json.empty.length, 0, '없는 시트는 빈 시트 목록에도 안 든다');
    const u = await call('POST', `${S}/undo`, { batchId: r.json.batchId });
    assert.equal(u.status, 200);
    assert.equal(await loads(), 2);
  });

  let batchB;
  const together = () => blankFile({
    roster: [{ name: '나래샘' }],
    loads: [{ teacher: '나래샘', subject: '별보기', classroom: '1-1', hours: '1' }],
  });
  await tt.test('(다) 같은 파일 명단의 새 이름은 시수표에서 묻지 않고 맞는다 — 미리 보기도 같고 쓰지 않는다', async () => {
    const pv = await call('POST', `${S}/whole/preview`, await together());
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.deepEqual(pv.json.ask, []);
    assert.deepEqual(pv.json.sheets.map((s) => [s.name, s.add, s.unread]), [['roster', 1, 0], ['loads', 1, 0]]);
    assert.equal(await person('나래샘'), 0, '미리 보기는 안 씀');
    const r = await call('POST', `${S}/whole/apply`, await together());
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.needNames, undefined);
    assert.deepEqual(r.json.created, {});
    assert.deepEqual(r.json.sheets.map((s) => [s.name, s.add, s.unread]), [['roster', 1, 0], ['loads', 1, 0]]);
    assert.equal(await person('나래샘'), 1);
    assert.equal(await loadsOf('나래샘'), 1);
    batchB = r.json.batchId;
  });

  await tt.test('(라) 되돌리기 한 번에 파일 통째 — 명단 줄과 시수 줄이 같이 걷힌다', async () => {
    const u = await call('POST', `${S}/undo`, { batchId: batchB });
    assert.equal(u.status, 200, JSON.stringify(u.json));
    assert.equal(await person('나래샘'), 0);
    assert.equal(await loads(), 2);
  });

  await tt.test('(마) 명단에 없는 이름 하나 — 한 번 묻고, 「그 줄만 빼고」면 그 칸만 빨갛고 나머지는 들어간다', async () => {
    const file = await blankFile({ loads: [{ teacher: '가람샘', subject: '별보기', classroom: '1-2', hours: '1' }, { teacher: '없는샘', subject: '별보기', classroom: '1-1', hours: '1' }] });
    const ask = await call('POST', `${S}/whole/apply`, file, { expect: 409 });
    assert.equal(ask.status, 409);
    assert.equal(ask.json.needNames, true);
    assert.deepEqual(ask.json.names, { teacher: ['없는샘'] });
    assert.equal(await loads(), 2, '묻는 동안은 안 씀');
    const r = await call('POST', `${S}/whole/apply?names=skip`, file);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.added, 1);
    assert.equal(r.json.unreadLines, 1);
    assert.equal(await person('없는샘'), 0);
    assert.equal(await loads(), 3);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(Buffer.from(r.json.marked, 'base64'));
    const ws = wb.getWorksheet(specOf('loads').sheet);
    assert.equal(ws.getCell(3, 1).fill?.fgColor?.argb, 'FFFFC7CE', '없는 이름 칸이 빨갛다');
    assert.notEqual(ws.getCell(2, 1).fill?.fgColor?.argb, 'FFFFC7CE', '들어간 줄은 안 빨갛다');
  });

  await tt.test('(바) 방 줄이 모두 ○ 면 지울 방을 묻는다 — 학교 자료 넣기 길과 명단 탭 길 둘 다', async () => {
    const roomId = Number((await pool.query(`INSERT INTO special_room (org_id, name) VALUES ($1, '별관찰실') RETURNING id`, [orgId])).rows[0].id);
    const get = await call('GET', `${S}/whole`);
    assert.equal(get.status, 200);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await wholeWorkbook(pool, orgId));
    const ws = wb.getWorksheet(specOf('rooms').sheet);
    const rmCol = ws.getRow(1).values.indexOf(t('school.excel.remove_name'));
    assert.ok(rmCol > 0);
    let marked = 0;
    ws.eachRow((row, i) => { if (i > 1 && row.getCell(1).value === '별관찰실') { row.getCell(rmCol).value = t('school.excel.yes_mark'); marked++; } });
    assert.equal(marked, 1);
    const file = Buffer.from(await wb.xlsx.writeBuffer());
    const pv = await call('POST', `${S}/whole/preview`, file);
    assert.equal(pv.json.dropRooms, 1);
    const ask = await call('POST', `${S}/whole/apply`, file, { expect: 409 });
    assert.equal(ask.status, 409);
    assert.equal(ask.json.needDrop, true);
    const board = await call('POST', `${P}/roster/excel/apply?remove=all`, file, { expect: 409 });
    assert.equal(board.status, 409, '명단 탭 길도 묻는다');
    assert.equal(board.json.needDrop, true);
    const gone = async () => (await pool.query(`SELECT deleted_at FROM special_room WHERE id = $1`, [roomId])).rows[0].deleted_at;
    assert.equal(await gone(), null, '묻는 동안은 안 지움');
    const ok = await call('POST', `${S}/whole/apply?drop=ok`, file);
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.ok(await gone(), '물은 뒤엔 지움');
    assert.equal(await loads(), 3, '다른 시트는 그대로');
  });
});
