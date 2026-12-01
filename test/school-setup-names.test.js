// 처음 보는 이름(T-1369) — 시수표 한 장이면 된다: 빈 학교에 시수표만 올려도 선생님·교과·반이 생긴다 ·
// 자료가 있는 종류는 한 번 묻는다(목록에 넣고 반영 / 그 줄만 빼고 반영) · 못 읽은 줄이 있어도 나머지는 들어간다.
// 「비었다」는 올린 사람 자기 줄(관리자)과 기본 교과를 빼고 센다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook } from '../server/export/import.js';
import { loadsSpec, pinsSpec } from '../server/export/loadsImport.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const sheetFile = async (spec, rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([spec], { [spec.name]: [] }));
  const ws = wb.getWorksheet(spec.sheet);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('처음 보는 이름: 시수표 한 장이면 된다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'nm');
  const S = `${P}/school-setup`;
  const n = async (sql) => (await pool.query(sql, [orgId])).rows[0].n;
  const people = () => n(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND user_id IS NULL`); // 올린 사람(관리자) 줄은 뺀다
  const subjects = () => n(`SELECT count(*)::int AS n FROM subject WHERE org_id = $1 AND deleted_at IS NULL AND NOT is_default`);
  const rooms = () => n(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND deleted_at IS NULL`);
  const loads = () => n(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`);
  // 새 학교에도 늘 있는 기본 교과 — 「비었다」 셈에 안 든다
  await pool.query(`INSERT INTO subject (org_id, name, is_default) VALUES ($1, '바른생활', TRUE)`, [orgId]);

  const first = [
    ['가나다', '별보기', '1-1', '3', '', '', ''],
    ['가나다', '별보기', '1-2', '3', '', '', ''],
    ['라마바', '바른생활', '2-1', '2', '', '', ''],
    ['라마바', '물놀이', '', '1', '', '', ''],
    ['사아자', '별보기', '1-1', '많이', '', '', ''], // 못 읽는 줄(시수) — 나머지는 들어간다
  ];

  let batchId;
  await tt.test('(가) 빈 학교 — 묻지 않고 선생님·교과·반을 만들고 읽은 줄을 넣는다 · 못 읽은 줄은 알림', async () => {
    const r = await call('POST', `${S}/loads/apply`, await sheetFile(loadsSpec, first));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.needNames, undefined);
    assert.equal(r.json.added, 4);
    assert.deepEqual(r.json.created.teacher.sort(), ['가나다', '라마바', '사아자']);
    assert.deepEqual(r.json.created.subject.sort(), ['물놀이', '별보기']);
    assert.deepEqual(r.json.created.classroom.sort(), ['1-1', '1-2', '2-1']);
    assert.equal(r.json.errors.length, 1);
    assert.equal(r.json.errors[0].line, 6);
    assert.ok(r.json.marked);
    assert.deepEqual([await subjects(), await rooms(), await loads()], [2, 3, 4]);
    batchId = r.json.batchId;
  });

  await tt.test('(나) 되돌리면 만든 이름까지 함께 걷힌다 · 다시 올리면 또 묻지 않고 들어간다', async () => {
    const u = await call('POST', `${S}/undo`, { batchId });
    assert.equal(u.status, 200, JSON.stringify(u.json));
    assert.deepEqual([await subjects(), await rooms(), await loads()], [0, 0, 0]);
    assert.equal(await people(), 0, '만든 명단 줄이 걷힘');
    const again = await call('POST', `${S}/loads/apply`, await sheetFile(loadsSpec, first));
    assert.equal(again.status, 200, JSON.stringify(again.json));
    assert.equal(again.json.added, 4);
  });

  await tt.test('(다) 자료가 있는 학교 — 처음 보는 이름은 한 번 묻고, 묻는 동안은 안 쓴다', async () => {
    const before = [await people(), await subjects(), await loads()];
    const file = await sheetFile(loadsSpec, [['가나다', '별보기', '1-2', '1', '', '', ''], ['차카타', '별보기', '1-1', '2', '', '', ''], ['가나다', '구름보기', '1-1', '1', '', '', '']]);
    const ask = await call('POST', `${S}/loads/apply`, file, { expect: 409 });
    assert.equal(ask.status, 409);
    assert.equal(ask.json.needNames, true);
    assert.deepEqual(ask.json.names, { teacher: ['차카타'], subject: ['구름보기'] });
    assert.ok(ask.json.error.includes('차카타') && ask.json.error.includes('구름보기'), ask.json.error);
    assert.deepEqual([await people(), await subjects(), await loads()], before, '묻는 동안은 안 씀');

    // 그 줄만 빼고 반영 — 처음 보는 이름 줄은 못 읽은 줄로 남고, 나머지는 들어간다
    const skip = await call('POST', `${S}/loads/apply?names=skip`, file);
    assert.equal(skip.status, 200, JSON.stringify(skip.json));
    assert.equal(skip.json.added, 1);
    assert.equal(skip.json.errors.length, 2);
    assert.deepEqual(skip.json.created, {});
    assert.deepEqual([await people(), await subjects()], before.slice(0, 2));

    // 목록에 넣고 반영 — 만들고 그 줄까지 들어간다(앞에서 넣은 줄은 그대로)
    const add = await call('POST', `${S}/loads/apply?names=add`, file);
    assert.equal(add.status, 200, JSON.stringify(add.json));
    assert.deepEqual(add.json.created, { teacher: ['차카타'], subject: ['구름보기'] });
    assert.equal(add.json.errors.length, 0);
    assert.equal(await people(), before[0] + 1);
    assert.equal(await subjects(), before[1] + 1);
  });

  await tt.test('(라) 고정금지 — 반은 학교에 있으니 묻고, 특별실 이름은 만들지 않는다', async () => {
    const file = await sheetFile(pinsSpec, [['반', '3-1', '월', '1', '금지', ''], ['특별실', '없는방', '화', '2', '금지', ''], ['교사', '가나다', '수', '3', '금지', '']]);
    const ask = await call('POST', `${S}/pins/apply`, file, { expect: 409 });
    assert.deepEqual(ask.json.names, { classroom: ['3-1'] });
    const add = await call('POST', `${S}/pins/apply?names=add`, file);
    assert.equal(add.status, 200, JSON.stringify(add.json));
    assert.deepEqual(add.json.created, { classroom: ['3-1'] });
    assert.equal(add.json.added, 2);
    assert.equal(add.json.errors.length >= 1, true, '특별실 줄은 못 읽은 줄');
    assert.equal(await n(`SELECT count(*)::int AS n FROM special_room WHERE org_id = $1`), 0);
  });
});
