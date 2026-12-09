// T-1465 명단 엑셀 「교사 티어」 열 — 내려받기 열 유무 · 올리기(기존 줄·새 줄·열 없는 옛 파일·틀린 값) · 되돌리기. DB 필요. 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { applyPlans, makeWorkbook, planSheet, readWorkbook, rosterSpec, undoExcel } from '../server/export/import.js';
import { inTx } from '../server/cascade.js';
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

test('명단 엑셀 교사 티어 열', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'tr');
  const mem = Number((await pool.query(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '다라마') RETURNING id`, [orgId])).rows[0].id);
  const tierOf = async (id = mem) => (await pool.query(`SELECT tier FROM membership WHERE id = $1`, [id])).rows[0].tier;
  const byName = async (n) => (await pool.query(`SELECT tier FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, n])).rows[0];
  const dl = async () => {
    const ctx = await rosterSpec.context(pool, orgId);
    return makeWorkbook([rosterSpec], { roster: await rosterSpec.rows(pool, orgId, ctx) }, { ctx: { roster: ctx } });
  };
  const plan = async (buf) => planSheet(pool, orgId, rosterSpec, (await readWorkbook(buf))[SHEET()]);

  await tt.test('값 없는 학교의 받기 파일엔 열이 없다 · 도움말엔 늘 있다', async () => {
    const buf = await dl();
    assert.ok(!(await headsOf(buf)).includes(head('tier')));
    assert.ok((await helpOf(buf)).includes(head('tier')));
  });

  await tt.test('올리기로 기존 줄 티어를 바꾼다 · 열을 더해 적으면 값 없는 학교도 읽는다', async () => {
    const p = await plan(await upload((ws) => { ws.addRow([head('name'), head('tier'), KEY()]); ws.addRow(['다라마', 2, mem]); }));
    assert.equal(p.change.length, 1, JSON.stringify(p));
    assert.equal(p.errors.length, 0);
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await tierOf(), 2);
  });

  await tt.test('값이 있는 학교의 받기 파일엔 열이 있고 · 받은 그대로 올림 = 바뀜 0', async () => {
    const buf = await dl();
    assert.ok((await headsOf(buf)).includes(head('tier')));
    const p = await plan(buf);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0], JSON.stringify(p.errors));
  });

  await tt.test('새 줄에 티어가 실린다 · 빈칸은 NULL · 4 는 그 줄만 오류(나머지 칸은 들어감)', async () => {
    const p = await plan(await upload((ws) => {
      ws.addRow([head('name'), head('tier')]);
      ws.addRow(['새별', '3']);
      ws.addRow(['빈칸이', '']);
      ws.addRow(['넷이', 4]);
    }));
    assert.equal(p.add.length, 3);
    assert.deepEqual(p.errors.map((e) => e.line), [4], JSON.stringify(p.errors));
    const r = await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(r.failed.length, 0);
    assert.equal((await byName('새별')).tier, 3);
    assert.equal((await byName('빈칸이')).tier, null);
    assert.equal((await byName('넷이')).tier, null, '틀린 칸만 빠지고 줄은 들어간다');
  });

  await tt.test('기존 줄의 4 는 그 줄만 오류 · 티어 그대로', async () => {
    const p = await plan(await upload((ws) => { ws.addRow([head('name'), head('tier'), KEY()]); ws.addRow(['다라마', 4, mem]); }));
    assert.equal(p.errors.length, 1);
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await tierOf(), 2);
  });

  await tt.test('열 없는 옛 파일 올림 = 기존 줄·새 줄 티어 손 안 댐', async () => {
    const p = await plan(await upload((ws) => {
      ws.addRow([head('name'), head('duty'), KEY()]);
      ws.addRow(['다라마', '교과', mem]);
      ws.addRow(['옛파일새줄', '', '']);
    }));
    assert.equal(p.add.length, 1);
    assert.ok(p.add[0].set.tier === undefined, JSON.stringify(p.add[0].set));
    assert.ok(!p.change.some((c) => 'tier' in c.set));
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await tierOf(), 2);
    assert.equal((await byName('옛파일새줄')).tier, null);
  });

  await tt.test('되돌리기가 티어를 원복한다(고친 줄) · 건너뛴 칸 0', async () => {
    const p = await plan(await upload((ws) => { ws.addRow([head('name'), head('tier'), KEY()]); ws.addRow(['다라마', 1, mem]); }));
    const r = await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await tierOf(), 1);
    const u = await inTx(pool, (c) => undoExcel(c, orgId, r.batchId));
    assert.deepEqual([u.undone, u.skipped.length], [1, 0], JSON.stringify(u));
    assert.equal(await tierOf(), 2);
  });
});
