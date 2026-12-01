// 새 이름 알림 다듬기(T-1378w) — 시수표 탭 길도 되돌리기 묶음·감사 기록을 남긴다 · 「혹시 같은 사람?」 한 글자 차이 판정 ·
// 마법사 미리보기에도 새로 만들 이름 · 묻는 상자는 늘지 않는다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ExcelJS from 'exceljs';
import { makeLoadTemplate, loadsSpec } from '../server/export/loadsImport.js';
import { makeWorkbook } from '../server/export/import.js';
import { likelySamePairs, oneCharApart } from '../shared/sameName.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const tabFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeLoadTemplate());
  const ws = wb.worksheets[0];
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const wizardFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeWorkbook([loadsSpec], { [loadsSpec.name]: [] }));
  const ws = wb.getWorksheet(loadsSpec.sheet);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('혹시 같은 사람(순수): 같은 길이 한 글자 다름 · 한 글자 더하거나 뺌 · 같은 이름과 먼 이름은 아님', () => {
  assert.equal(oneCharApart('가나다', '가나라'), true);
  assert.equal(oneCharApart('가나다', '가나다라'), true, '한 글자 더함');
  assert.equal(oneCharApart('가나다라', '가다라'), true, '가운데 한 글자 뺌');
  assert.equal(oneCharApart('가나다', '가나다'), false, '같은 이름은 쌍이 아니다');
  assert.equal(oneCharApart('가나다', '마바사'), false);
  assert.equal(oneCharApart('가나다', '가라마'), false, '두 글자 다름');
  assert.equal(oneCharApart('가', '나'), false, '한 글자 이름끼리는 안 짚는다');
  assert.deepEqual(likelySamePairs(['가나라', '마바사', '가나마'], ['가나다']), [['가나라', '가나다'], ['가나라', '가나마'], ['가나마', '가나다']]);
  assert.deepEqual(likelySamePairs(['가나다'], ['가나다']), [], '이미 있는 같은 이름은 새 이름이 아니다');
});

test('시수표 탭: 되돌리기 묶음 · 감사 기록 · 같은 사람 짚기 · 묻는 상자 수', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'tu');
  const S = `${P}/school-setup`;
  const n = async (sql) => (await pool.query(sql, [orgId])).rows[0].n;
  const people = () => n(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND user_id IS NULL`);
  const subjects = () => n(`SELECT count(*)::int AS n FROM subject WHERE org_id = $1 AND deleted_at IS NULL AND NOT is_default`);
  const rooms = () => n(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND deleted_at IS NULL`);
  const loads = () => n(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`);
  const hoursOf = async () => (await pool.query(`SELECT weekly_hours FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((x) => x.weekly_hours);
  const rows = [['가나다', '별보기', 1, '1', 3], ['가나라', '별보기', 1, '2', 2]];

  await tt.test('(가) 미리보기에 같은 사람 쌍 · 반영하면 batchId·감사 기록 · 결과에 쌍', async () => {
    const file = await tabFile(rows);
    const pv = await call('POST', `${P}/loads/preview`, file);
    assert.deepEqual(pv.json.similar, [['가나다', '가나라']]);
    const ap = await call('POST', `${P}/loads/apply`, file);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.ok(ap.json.batchId, '탭 길도 되돌리기 묶음');
    assert.deepEqual(ap.json.made.teacher.sort(), ['가나다', '가나라']);
    assert.deepEqual(ap.json.similar, [['가나다', '가나라']]);
    const au = (await pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'school-setup.loads' AND table_name = 'delete_batch' AND row_id = $2`, [orgId, ap.json.batchId])).rows[0].n;
    assert.equal(au, 1, '감사 기록');
    assert.deepEqual([await people(), await subjects(), await rooms(), await loads()], [2, 1, 2, 2]);
  });

  await tt.test('(나) 고쳐 올린 묶음은 학교 자료 넣기 되돌리기로 시수만 되돌린다 · 첫 묶음은 만든 이름까지 걷는다', async () => {
    const first = (await pool.query(`SELECT id FROM delete_batch WHERE org_id = $1 AND kind = 'excel' ORDER BY id LIMIT 1`, [orgId])).rows[0].id;
    const again = await call('POST', `${P}/loads/apply`, await tabFile([['가나다', '별보기', 1, '1', 5]]));
    assert.equal(again.status, 200, JSON.stringify(again.json));
    assert.deepEqual(await hoursOf(), [5, 2]);
    assert.ok(again.json.batchId && again.json.batchId !== Number(first));
    const u2 = await call('POST', `${S}/undo`, { batchId: again.json.batchId });
    assert.equal(u2.status, 200, JSON.stringify(u2.json));
    assert.deepEqual(await hoursOf(), [3, 2], '고친 시수가 돌아옴');
    const u1 = await call('POST', `${S}/undo`, { batchId: Number(first) });
    assert.equal(u1.status, 200, JSON.stringify(u1.json));
    assert.deepEqual(u1.json.skipped, []);
    assert.deepEqual([await people(), await subjects(), await rooms(), await loads()], [0, 0, 0, 0], '만든 이름과 넣은 줄까지 걷힘');
  });

  await tt.test('(다) 자료가 있는 학교 — 되묻는 문장 안에 짚고, 마법사 미리보기에도 새 이름 목록', async () => {
    const seed = await call('POST', `${P}/loads/apply`, await tabFile([['가나다', '별보기', 1, '1', 3]]));
    assert.equal(seed.status, 200);
    const file = await tabFile([['가나나', '별보기', 1, '1', 1], ['먼이름', '별보기', 1, '1', 1]]);
    const ask = await call('POST', `${P}/loads/apply`, file, { expect: 409 });
    assert.equal(ask.json.needNames, true);
    assert.deepEqual(ask.json.similar, [['가나나', '가나다']]);
    assert.ok(ask.json.error.includes('가나나 ↔ 가나다'), ask.json.error);
    const wf = await wizardFile([['가나나', '별보기', '1-1', '1', '', '', ''], ['먼이름', '별보기', '1-1', '1', '', '', '']]);
    const wpv = await call('POST', `${S}/loads/preview`, wf);
    assert.equal(wpv.status, 200, JSON.stringify(wpv.json));
    assert.deepEqual(wpv.json.names.teacher.sort(), ['가나나', '먼이름']);
    assert.deepEqual(wpv.json.similar, [['가나나', '가나다']]);
    const wask = await call('POST', `${S}/loads/apply`, wf, { expect: 409 });
    assert.ok(wask.json.error.includes('가나나 ↔ 가나다'), wask.json.error);
    assert.deepEqual(wask.json.names.teacher.sort(), ['가나나', '먼이름']);
  });
});

test('묻는 상자 수가 그대로다 — 화면마다 되묻는 상자 하나', () => {
  const count = (f) => (fs.readFileSync(f, 'utf8').match(/<Alert color="yellow"/g) ?? []).length;
  assert.equal(count('web/src/school/LoadUpload.jsx'), 1);
  assert.equal(count('web/src/school/SchoolSetup.jsx'), 1);
  for (const f of ['server/routes/loads.js', 'server/routes/schoolSetup.js']) assert.equal((fs.readFileSync(f, 'utf8').match(/needNames: true/g) ?? []).length, 1, f);
});
