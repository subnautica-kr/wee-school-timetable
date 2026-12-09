// T-1457 명단 선생님 줄의 생성 세부값 넷 — 마이그레이션 두 번 · API 왕복 · 범위 밖 400 · 엑셀 새 줄 · 열 없는 옛 파일 · 그대로 올림 · 되돌리기 · 값 없는 학교는 열 없음. DB 필요. 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { applyPlans, makeWorkbook, planSheet, readWorkbook, rosterSpec, undoExcel } from '../server/export/import.js';
import { inTx } from '../server/cascade.js';
import { migrate } from '../server/migrate.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const SHEET = () => rosterSpec.sheet;
const head = (key) => rosterSpec.cols.find((c) => c.key === key).head;
const KEY = () => t('school.excel.key_name');
const upload = async (mk) => {
  const wb = new ExcelJS.Workbook();
  mk(wb.addWorksheet(SHEET()));
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const headsOf = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb.getWorksheet(SHEET()).getRow(1).values.slice(1); };
const helpOf = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb.getWorksheet(t('school.excel.help_sheet')).getColumn(1).values.slice(1).filter(Boolean).join('\n'); };
const COLS = 'gen_max_consec, gen_max_per_day, gen_day_mode, gen_one_subject_day';

test('선생님별 생성 세부값 넷', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'gp');
  const mem = Number((await pool.query(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId])).rows[0].id);
  const dbRow = async (id = mem) => (await pool.query(`SELECT ${COLS} FROM membership WHERE id = $1`, [id])).rows[0];
  const apiRow = async () => (await call('GET', `${P}/roster`)).json.find((x) => Number(x.id) === mem);
  const dl = async () => {
    const ctx = await rosterSpec.context(pool, orgId);
    return makeWorkbook([rosterSpec], { roster: await rosterSpec.rows(pool, orgId, ctx) }, { ctx: { roster: ctx } });
  };
  const plan = async (buf) => planSheet(pool, orgId, rosterSpec, (await readWorkbook(buf))[SHEET()]);

  await tt.test('마이그레이션을 한 번 더 돌려도 같다 · 새 칸은 NULL 로 시작', async () => {
    await migrate(pool);
    await migrate(pool);
    assert.deepEqual(await dbRow(), { gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null });
    const cols = (await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'membership' AND column_name LIKE 'gen\\_%'`)).rows.map((r) => r.column_name).sort();
    assert.deepEqual(cols, ['gen_day_mode', 'gen_max_consec', 'gen_max_per_day', 'gen_one_subject_day']);
  });

  await tt.test('API 왕복 — 목록에 실리고 · 고치고 · 안 보낸 칸은 그대로 · null 로 비움', async () => {
    const a = await apiRow();
    assert.deepEqual([a.genMaxConsec, a.genMaxPerDay, a.genDayMode, a.genOneSubjectDay], [null, null, null, null]);
    const ok = await call('PATCH', `${P}/roster/${mem}`, { genMaxConsec: 3, genMaxPerDay: 5, genDayMode: '몰기', genOneSubjectDay: true });
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    const b = await apiRow();
    assert.deepEqual([b.genMaxConsec, b.genMaxPerDay, b.genDayMode, b.genOneSubjectDay], [3, 5, '몰기', true]);
    await call('PATCH', `${P}/roster/${mem}`, { duty: '교과' });
    assert.deepEqual(await dbRow(), { gen_max_consec: 3, gen_max_per_day: 5, gen_day_mode: '몰기', gen_one_subject_day: true }, '안 보낸 칸은 그대로');
    await call('PATCH', `${P}/roster/${mem}`, { genMaxConsec: null, genOneSubjectDay: false });
    assert.deepEqual(await dbRow(), { gen_max_consec: null, gen_max_per_day: 5, gen_day_mode: '몰기', gen_one_subject_day: false });
  });

  await tt.test('범위 밖 값은 400 — 그 칸 이름이 오고 저장은 안 바뀐다', async () => {
    const before = await dbRow();
    for (const body of [{ genMaxConsec: 0 }, { genMaxConsec: 31 }, { genMaxPerDay: -1 }, { genMaxPerDay: 2.5 }, { genDayMode: '아무거나' }, { genOneSubjectDay: 'yes' }]) {
      const r = await call('PATCH', `${P}/roster/${mem}`, body, { expect: 400 });
      assert.equal(r.status, 400, JSON.stringify(body));
    }
    const r = await call('PATCH', `${P}/roster/${mem}`, { genMaxConsec: 0 }, { expect: 400 });
    assert.ok(JSON.stringify(r.json).includes(t('roster.gen_field.max_consec')), '그 칸 이름');
    assert.deepEqual(await dbRow(), before);
  });

  await tt.test('값이 있는 학교의 받기 파일엔 열 넷 · 받은 그대로 올림 = 바뀜 0', async () => {
    await call('PATCH', `${P}/roster/${mem}`, { genMaxConsec: 4, genMaxPerDay: 6, genDayMode: '분산', genOneSubjectDay: true });
    const buf = await dl();
    const heads = await headsOf(buf);
    for (const k of ['genConsec', 'genPerDay', 'genDayMode', 'genOneSubject']) assert.ok(heads.includes(head(k)), `${k} ${JSON.stringify(heads)}`);
    const p = await plan(buf);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0], JSON.stringify(p.errors));
  });

  await tt.test('엑셀 새 줄에 값이 실린다 · 빈칸은 NULL · 잘못된 칸만 오류', async () => {
    const buf = await upload((ws) => {
      ws.addRow([head('name'), head('genConsec'), head('genPerDay'), head('genDayMode'), head('genOneSubject')]);
      ws.addRow(['새샘', 2, '3', '몰기', '○']);
      ws.addRow(['빈칸이', '', '', '', '']);
      ws.addRow(['틀린이', 99, 'x', '가운데', '글쎄']);
    });
    const p = await plan(buf);
    assert.equal(p.add.length, 3);
    assert.equal(p.errors.filter((e) => e.line === 4).length, 4, '틀린 줄은 네 칸 모두 오류');
    assert.equal(p.errors.filter((e) => e.line !== 4).length, 0);
    const r = await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(r.failed.length, 0);
    const row = (n) => pool.query(`SELECT ${COLS} FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, n]).then((x) => x.rows[0]);
    assert.deepEqual(await row('새샘'), { gen_max_consec: 2, gen_max_per_day: 3, gen_day_mode: '몰기', gen_one_subject_day: true });
    assert.deepEqual(await row('빈칸이'), { gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null });
    assert.deepEqual(await row('틀린이'), { gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null }, '틀린 칸만 빠지고 줄은 들어간다')
  });

  await tt.test('열 없는 옛 파일 올림 = 있는 줄도 새 줄도 바뀜 0(칸 손 안 댐)', async () => {
    await call('PATCH', `${P}/roster/${mem}`, { genMaxConsec: 4, genMaxPerDay: 6, genDayMode: '분산', genOneSubjectDay: true });
    const before = await dbRow();
    const buf = await upload((ws) => {
      ws.addRow([head('name'), head('duty'), KEY()]);
      ws.addRow(['가나다', '교과', mem]);
      ws.addRow(['옛파일새줄', '', '']);
    });
    const p = await plan(buf);
    assert.equal(p.add.length, 1);
    assert.ok(p.add[0].set.gen_max_consec === undefined && p.add[0].set.gen_day_mode === undefined, `새 줄도 손 안 댐 ${JSON.stringify(p.add[0].set)}`);
    assert.ok(!p.change.some((c) => Object.keys(c.set).some((k) => k.startsWith('gen_'))));
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.deepEqual(await dbRow(), before);
    assert.deepEqual((await pool.query(`SELECT ${COLS} FROM membership WHERE org_id = $1 AND name = '옛파일새줄'`, [orgId])).rows[0], { gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null });
  });

  await tt.test('되돌리기가 새 칸을 되돌린다(고친 칸 · 넣은 줄)', async () => {
    const before = await dbRow();
    const buf = await upload((ws) => {
      ws.addRow([head('name'), head('genConsec'), head('genDayMode'), KEY()]);
      ws.addRow(['가나다', 2, '몰기', mem]);
    });
    const p = await plan(buf);
    assert.ok('gen_max_consec' in p.change[0].set);
    const r = await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.deepEqual(await dbRow(), { ...before, gen_max_consec: 2, gen_day_mode: '몰기' });
    const u = await inTx(pool, (c) => undoExcel(c, orgId, r.batchId));
    assert.deepEqual([u.undone, u.skipped.length], [2, 0]);
    assert.deepEqual(await dbRow(), before);
  });

  await tt.test('도움말 시트엔 다섯 열 이름이 늘 있다(값 있는 학교도 없는 학교도)', async () => {
    const help = await helpOf(await dl());
    for (const k of ['genConsec', 'genPerDay', 'genDayMode', 'genOneSubject']) assert.ok(help.includes(head(k)), k);
    assert.ok(help.includes(t('roster.excel.help_gen').match(/「([^」]+)」[^「]*$/)[1]), '교사 티어 열 이름');
  });

  await tt.test('값이 하나도 없는 학교의 받기 파일엔 열이 없다 · 도움말엔 있다', async () => {
    await pool.query(`UPDATE membership SET gen_max_consec = NULL, gen_max_per_day = NULL, gen_day_mode = NULL, gen_one_subject_day = NULL WHERE org_id = $1`, [orgId]);
    const buf = await dl();
    const heads = await headsOf(buf);
    for (const k of ['genConsec', 'genPerDay', 'genDayMode', 'genOneSubject']) assert.ok(!heads.includes(head(k)), `${k} ${JSON.stringify(heads)}`);
    assert.ok((await helpOf(buf)).includes(head('genDayMode')));
    // 열을 더해 적으면 읽는다(값 없는 학교도 엑셀로 처음 적는다)
    const up = await upload((ws) => { ws.addRow([head('name'), head('genConsec'), KEY()]); ws.addRow(['가나다', 3, mem]); });
    const p = await plan(up);
    assert.equal(p.change.length, 1);
  });
});
