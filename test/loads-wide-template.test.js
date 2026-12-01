// 시수표 가로표 내려받기(T-1383w) — 내려받은 파일을 손대지 않고 올리면 바뀜 0 · 지움 0(왕복 무손실). 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { planWideFile } from '../server/export/loadsWide.js';
import { makeLoadsWide } from '../server/export/loadsWideTemplate.js';
import { readWorkbook } from '../server/export/import.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });
const grayAt = async (buf, sheet, row, col) => {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
  return wb.getWorksheet(sheet).getRow(row).getCell(col).fill?.fgColor?.argb === 'FFD9D9D9';
};

test('가로표 내려받기', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lwt');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);

  await tt.test('(가) 빈 학교 — 반이 없어도 머리 + 보기 줄이 있는 빈 양식이고 올리면 바뀜 0', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const rows = (await readWorkbook(buf))[H('sheet')];
    assert.deepEqual(rows[0].slice(0, 4), [H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head')]);
    assert.equal(rows[0].at(-1), H('all_head'));
    assert.match(rows[1][0], /^예\)/, '보기 줄');
    const p = await planWideFile(pool, orgId, buf);
    assert.equal(p.form, 'wide');
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length, p.drop], [0, 0, 0, 0, 0]);
  });

  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자', '차카타']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const twin1 = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '같은이름') RETURNING id`, [orgId]); // 로그인 없는 동명이인 — 이름으로 못 찾는다
  await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '같은이름') RETURNING id`, [orgId]);
  const sub = {};
  for (const n of ['별보기', '물놀이', '노래']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const room = await one(`INSERT INTO special_room (org_id, name) VALUES ($1, '달방') RETURNING id`, [orgId]);
  const load = (w, s, c, h, x = {}) => one(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_hours) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [orgId, term, typeof w === 'string' ? who[w] : w, s ? sub[s] : null, c ? cls[c] : null, h, x.block ?? 1, x.second ? who[x.second] : null, x.second_hours ?? null, x.room ?? null, x.room_hours ?? null]);
  await load('가나다', '별보기', '1-1', 2);
  await load('가나다', '별보기', '1-2', 3);
  await load('가나다', '별보기', '2-1', 1, { block: 2, second: '라마바', second_hours: 1, room, room_hours: 1 }); // 줄 값이 모두 있는 2학년 줄
  await load('가나다', '별보기', '1-3', 1, { block: 2 }); // 같은 학년인데 줄 값이 달라 다른 줄로 나온다
  await load('가나다', '물놀이', null, 1); // 학교 전체 줄
  await load('라마바', '물놀이', '2-2', 0); // 시수 0 칸도 칸이다
  await load('사아자', '별보기', '1-1', 2); await load('사아자', '별보기', '1-1', 2); // 같은 값 두 줄 — 한 칸으로
  await load('차카타', '노래', '1-1', 2); await load('차카타', '노래', '1-1', 5); // 값이 다른 두 줄 — 못 담은 줄
  await load(twin1, '노래', '1-2', 1); // 이름을 하나로 못 찾는 선생님 — 못 담은 줄
  await load('라마바', null, '1-1', 1); // 덜 채운 줄 — 못 담은 줄
  const live = async () => (await pool.query(`SELECT id, weekly_hours, block FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => [Number(r.id), r.weekly_hours, r.block]);
  const before = await live();

  await tt.test('(나) 내려받아 손대지 않고 올리면 바뀜 0 · 지움 0 · 못 담은 줄은 그대로 · DB 도 그대로', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const book = await readWorkbook(buf);
    const rows = book[H('sheet')];
    assert.deepEqual(rows[0].slice(8), [C(1), C(2), C(3), H('all_head')], '열은 그 학교 반 번호(최대 3)');
    const p = await planWideFile(pool, orgId, buf);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length, p.drop], [0, 0, 0, 0, 0]);
    assert.equal(p.same.length, 7, '담긴 칸 7 — 가나다 4(1-1·1-2·1-3·2-1) · 학교 전체 1 · 라마바 2-2 · 사아자 1-1(같은 값 두 줄은 한 칸)');
    assert.ok(!rows.some((r) => r[0] === '같은이름'), '못 담은 줄은 첫 시트에 없고');
    const ref = book[H('ref_sheet')];
    assert.equal(ref.length - 1, 4, '둘째 시트에 4줄이 모두 나온다(잃지 않음)');
    assert.ok(ref.some((r) => r[0] === '같은이름') && ref.filter((r) => r[0] === '차카타').length === 2);
    assert.ok(p.untouched.rows >= 1, '그대로 둔 줄이 있다');
    assert.deepEqual(await live(), before);
  });

  await tt.test('(다) 회색 — 그 학년에 없는 반 칸 · 학교 전체 줄은 반 칸 전부', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const rows = (await readWorkbook(buf))[H('sheet')];
    const at = rows.findIndex((r, i) => i && r[0] === '가나다' && r[1] === '별보기' && String(r[2]) === '2') + 1; // 엑셀 줄 번호
    assert.ok(at > 1);
    assert.equal(await grayAt(buf, H('sheet'), at, 9), false, '2-1 은 있는 반');
    assert.equal(await grayAt(buf, H('sheet'), at, 11), true, '2학년엔 3반이 없다');
    assert.equal(rows[at - 1][8], '1', '칸 = 시수');
    assert.deepEqual([rows[at - 1][3], rows[at - 1][4], rows[at - 1][6]], ['2', '라마바', '달방']);
    const all = rows.findIndex((r, i) => i && r[0] === '가나다' && r[1] === '물놀이') + 1;
    assert.deepEqual([await grayAt(buf, H('sheet'), all, 9), await grayAt(buf, H('sheet'), all, 11)], [true, true]);
    assert.equal(rows[all - 1][11], '1', '전체 시수 칸');
  });

  await tt.test('(라) 내려받은 판에서 한 칸만 고쳐 올리면 그 칸만 바뀐다', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
    const ws = wb.getWorksheet(H('sheet'));
    let hit = 0;
    ws.eachRow((row, n) => { if (n > 1 && row.getCell(1).value === '가나다' && row.getCell(2).value === '별보기' && row.getCell(3).value === 1 && !row.getCell(4).value) { row.getCell(9).value = 4; hit++; } });
    assert.equal(hit, 1);
    const p = await planWideFile(pool, orgId, Buffer.from(await wb.xlsx.writeBuffer()));
    assert.deepEqual([p.change.length, p.add.length, p.remove.length, p.errors.length], [1, 0, 0, 0]);
    assert.equal(p.change[0].set.weekly_hours, 4);
  });

  await tt.test('(마) 빈 양식(blank) — 자료가 있어도 안 싣고 보기 줄만', async () => {
    const rows = (await readWorkbook(await makeLoadsWide(pool, orgId, { blank: true })))[H('sheet')];
    assert.equal(rows.length, 3);
    assert.ok(rows.slice(1).every((r) => /^예\)/.test(r[0])));
  });

  await tt.test('(바) 길 — ?shape=wide 가 열린다(기존 양식 길도 그대로)', async () => {
    assert.equal((await call('GET', `${P}/loads/template?shape=wide`)).status, 200);
    assert.equal((await call('GET', `${P}/loads/template?shape=wide&blank=1`)).status, 200);
    assert.equal((await call('GET', `${P}/loads/template`)).status, 200);
  });
});
