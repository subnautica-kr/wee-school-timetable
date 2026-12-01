// 시수표 탭에서도 시수표 한 장이면 된다(T-1373) — 「학교 기본 › 시수표」 업로더가 학교 자료 넣기와 같은 규칙으로
// 처음 보는 선생님·교과·반을 만들어 넣는다(빈 종류는 묻지 않음 · 자료 있는 종류는 한 번 묻는다) · 양식 보기 줄(「예)」)은 세지 않는다.
// 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeLoadTemplate, loadsSpec, parseLoadRows } from '../server/export/loadsImport.js';
import { makeWorkbook } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

// 탭에서 받는 「엑셀 양식」 그대로(보기 줄 셋 포함) + 줄 덧붙이기
const tabFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeLoadTemplate());
  const ws = wb.worksheets[0];
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const tableOf = async (buf) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const out = [];
  wb.worksheets[0].eachRow((r) => out.push((r.values ?? []).slice(1).map((v) => String(v ?? ''))));
  return out;
};

test('표 읽기(순수): 보기 줄은 건너뜀 · 반 칸의 「1학년 1·2반」 꼴 · 없는 반은 만들 이름 · 반을 셀 수 없는 학년 전체는 못 읽음', async () => {
  const rows = parseLoadRows(await tableOf(await tabFile([
    ['가나다', '별보기', '', '1학년 1·2반', 3],
    ['가나다', '별보기', 2, '3', 1],
    ['가나다', '별보기', 3, '', 2],
  ])), { people: [], classrooms: [], subjects: [] });
  assert.equal(rows.length, 3, '보기 줄 셋은 줄로 안 센다');
  assert.deepEqual([rows[0].fill, rows[0].grade, rows[0].names.filter((x) => x.kind === 'classroom').map((x) => x.value)], [true, 1, ['1-1', '1-2']]);
  assert.deepEqual([rows[1].fill, rows[1].names.map((x) => x.value)], [true, ['가나다', '별보기', '2-3']]);
  assert.equal(rows[2].fill, false); // 3학년 전체 — 몇 반인지 모름
});

test('시수표 탭 올리기: 처음 보는 이름', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'ln');
  const n = async (sql) => (await pool.query(sql, [orgId])).rows[0].n;
  const people = () => n(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND user_id IS NULL`);
  const rooms = () => n(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND deleted_at IS NULL`);
  const loads = () => n(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`);
  await pool.query(`INSERT INTO subject (org_id, name, is_default) VALUES ($1, '바른생활', TRUE)`, [orgId]); // 기본 교과 — 「비었다」 셈에 안 든다

  await tt.test('(가) 빈 학교 — 미리보기에 새로 만들 이름 · 반영하면 묻지 않고 선생님·교과·반을 만들고 줄을 넣는다', async () => {
    const file = await tabFile([
      ['가나다', '별보기', 1, '1·2', 3],
      ['라마바', '물놀이', '', '2학년 1반', 2],
      ['라마바', '바른생활', '', '', 1], // 학교 전체
      ['사아자', '별보기', 3, '', 2], // 3학년 전체 — 반을 셀 수 없어 그 줄만 못 읽음
    ]);
    const pv = await call('POST', `${P}/loads/preview`, file);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.deepEqual([pv.json.ok, pv.json.unread], [3, 1], '보기 줄은 안 센다');
    assert.deepEqual(pv.json.ask, []);
    assert.deepEqual(pv.json.names.teacher.sort(), ['가나다', '라마바']);
    assert.deepEqual(pv.json.names.classroom.sort(), ['1-1', '1-2', '2-1']);
    const ap = await call('POST', `${P}/loads/apply`, file);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.deepEqual([ap.json.created, ap.json.unread], [4, 1]);
    assert.deepEqual(ap.json.made.teacher.sort(), ['가나다', '라마바']);
    assert.deepEqual(ap.json.made.subject.sort(), ['물놀이', '별보기']);
    assert.deepEqual([await people(), await rooms(), await loads()], [2, 3, 4]);
  });

  await tt.test('(나) 자료가 있는 학교 — 한 번 묻고, 묻는 동안은 안 쓴다 · skip 은 그 줄만 빼고 · add 는 만들고 넣는다', async () => {
    const file = await tabFile([
      ['차카타', '별보기', 1, '1', 1],
      ['가나다', '별보기', 1, '3', 1],
      ['가나다', '별보기', 1, '2', 5], // 있는 줄 — 시수만 고침
    ]);
    const before = [await people(), await rooms(), await loads()];
    const ask = await call('POST', `${P}/loads/apply`, file, { expect: 409 });
    assert.equal(ask.status, 409);
    assert.equal(ask.json.needNames, true);
    assert.deepEqual(ask.json.names, { teacher: ['차카타'], classroom: ['1-3'] });
    assert.deepEqual([await people(), await rooms(), await loads()], before, '묻는 동안은 안 씀');
    const skip = await call('POST', `${P}/loads/apply?names=skip`, file);
    assert.equal(skip.status, 200, JSON.stringify(skip.json));
    assert.deepEqual([skip.json.created, skip.json.updated, skip.json.unread], [0, 1, 2]);
    assert.deepEqual([await people(), await rooms()], before.slice(0, 2));
    const add = await call('POST', `${P}/loads/apply?names=add`, file);
    assert.equal(add.status, 200, JSON.stringify(add.json));
    assert.deepEqual([add.json.created, add.json.updated], [2, 1]);
    assert.deepEqual(add.json.made, { teacher: ['차카타'], classroom: ['1-3'] });
  });

  await tt.test('(다) 학교 자료 넣기 길도 보기 줄(「예)」)은 건너뛴다 — 이름으로 만들지 않는다', async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await makeWorkbook([loadsSpec], { loads: [] }));
    const ws = wb.getWorksheet(loadsSpec.sheet);
    ws.addRow(['예) 가나다', '별보기', '1-1', '1', '', '', '']);
    ws.addRow(['가나다', '별보기', '1-1', '2', '', '', '']);
    const r = await call('POST', `${P}/school-setup/loads/apply`, Buffer.from(await wb.xlsx.writeBuffer()));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(r.json.errors, []);
    assert.deepEqual(r.json.created, {});
    const odd = await pool.query(`SELECT 1 FROM membership WHERE org_id = $1 AND name LIKE '예)%'`, [orgId]);
    assert.equal(odd.rowCount, 0);
  });
});
