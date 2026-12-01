// T-1398w 시수표 줄 「낱개 모으기」 — 화면 판정 함수 · 엑셀 열(○ 올리면 true · 옛 파일 값 그대로 · 받기→올리기 바뀜 0). 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { applyPlans, makeWorkbook, planSheet, readWorkbook, sheetCols } from '../server/export/import.js';
import { loadsSpec } from '../server/export/loadsImport.js';
import { inTx } from '../server/cascade.js';
import { hasSingles } from '../web/src/school/gatherSwitch.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('판정 함수: 연강 있고 낱개가 생기는 줄에만 보임', () => {
  assert.equal(hasSingles(2, 3), true);
  assert.equal(hasSingles(2, 4), false);
  assert.equal(hasSingles(1, 3), false);
  assert.equal(hasSingles(3, 4), true);
  assert.equal(hasSingles(3, 6), false);
  assert.equal(hasSingles(2, 0), false);
  assert.equal(hasSingles(null, 3), false);
});

test('엑셀 낱개 모으기 열', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'lgu');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const mem = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 1, 1) RETURNING id`, [orgId, term]);
  const mk = (g) => one(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, weekly_hours, block, gather_singles) VALUES ($1,$2,$3,$4,3,2,$5) RETURNING id`, [orgId, term, mem, sub, g]);
  const a = await mk(false);
  const b = await mk(true);
  const got = async (id) => (await pool.query(`SELECT gather_singles AS g FROM teaching_load WHERE id = $1`, [id])).rows[0].g;
  const LS = loadsSpec.sheet;
  const down = async () => makeWorkbook([loadsSpec], { loads: await loadsSpec.rows(pool, orgId, await loadsSpec.context(pool, orgId)) });
  const plan = async (buf) => planSheet(pool, orgId, loadsSpec, (await readWorkbook(buf))[LS]);
  const edit = async (buf, fn) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); fn(wb.getWorksheet(LS)); return Buffer.from(await wb.xlsx.writeBuffer()); };
  const gi = loadsSpec.cols.findIndex((c) => c.key === 'gather');
  const bi = loadsSpec.cols.findIndex((c) => c.key === 'block');
  assert.equal(gi, bi + 1, '연강 열 바로 옆');

  await tt.test('받기 → 그대로 올리기 바뀜 0 · 현재 값이 ○ 로 채워짐', async () => {
    const buf = await down();
    const rows = (await readWorkbook(buf))[LS];
    const col = sheetCols(loadsSpec, rows[0]).gather ?? rows[0].findIndex((h) => h === loadsSpec.cols[gi].head);
    assert.ok(rows.slice(1).some((r) => r[col] === '○'));
    const p = await plan(buf);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0]);
  });

  await tt.test('○ 올리면 true · 비우면 false', async () => {
    const buf = await down();
    const hdr = (await readWorkbook(buf))[LS][0];
    const col = hdr.findIndex((h) => h === loadsSpec.cols[gi].head) + 1;
    const out = await edit(buf, (ws) => ws.eachRow((r, n) => { if (n > 1) r.getCell(col).value = Number(r.getCell(col).row) === 2 ? '○' : ''; }));
    const p = await plan(out);
    assert.equal(p.errors.length, 0, JSON.stringify(p.errors));
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await got(a), true);
    assert.equal(await got(b), false);
  });

  await tt.test('열 없는 옛 파일 → 값 그대로', async () => {
    await pool.query(`UPDATE teaching_load SET gather_singles = true WHERE id = $1`, [b]);
    const buf = await down();
    const hdr = (await readWorkbook(buf))[LS][0];
    const col = hdr.findIndex((h) => h === loadsSpec.cols[gi].head) + 1;
    const out = await edit(buf, (ws) => { ws.spliceColumns(col, 1); });
    const p = await plan(out);
    assert.equal(p.errors.length, 0, JSON.stringify(p.errors));
    assert.deepEqual([p.add.length, p.change.length], [0, 0]);
    await inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
    assert.equal(await got(b), true);
  });
});
