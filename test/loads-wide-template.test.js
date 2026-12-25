// 시수표 「반 고르기」 양식 내려받기(T-1447, 앞서 T-1383w) — 열 차례 · ○/숫자 · 주당 시수 = 최대값 · 낱개 모으기 셋 꼴 · 도움말·보기 줄. 이름은 모두 지어낸 것.
// 왕복(올려 바뀜 0)은 읽는 쪽(loadsWide.js)이 ○·주당 시수·낱개 모으기를 읽게 된 뒤에 그쪽 판이 시험한다 — 지금 읽는 쪽은 ○ 를 못 읽는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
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

  await tt.test('(가) 빈 학교 — 열 차례 · 도움말 시트 맨 앞 · 보기 줄 둘', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const book = await readWorkbook(buf);
    assert.equal(Object.keys(book)[0], t('school.excel.help_sheet'), '도움말 시트가 맨 앞');
    assert.ok(book[t('school.excel.help_sheet')].length >= 5);
    const rows = book[H('sheet')];
    assert.deepEqual(rows[0], [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), H('block_head'), H('gather_head'), H('sync_head'), H('room_head'), H('room_hours_head'),
      C(1), C(2), C(3), C(4), H('second_head'), H('second_hours_head'), H('all_head')], '원문 열 차례(빈 학교는 반 4개)');
    assert.equal(rows.length, 3);
    assert.ok(rows.slice(1).every((r) => /^예\)/.test(r[0])), '보기 줄 둘');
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
  const l11 = await load('가나다', '별보기', '1-1', 2);
  await load('가나다', '별보기', '1-2', 3);
  await pool.query(`UPDATE teaching_load SET gather_singles = true WHERE id = $1`, [l11]); // 가나다 1학년 줄 — 한 반만 켬 → 「일부」
  await load('가나다', '별보기', '2-1', 1, { block: 2, second: '라마바', second_hours: 1, room, room_hours: 1 }); // 줄 값이 모두 있는 2학년 줄
  await load('가나다', '별보기', '1-3', 1, { block: 2 }); // 같은 학년인데 줄 값이 달라 다른 줄로 나온다
  await load('가나다', '물놀이', null, 1); // 학교 전체 줄
  await load('라마바', '물놀이', '2-2', 0); // 시수 0 칸도 칸이다
  await load('사아자', '별보기', '1-1', 2); await load('사아자', '별보기', '1-1', 2); // 같은 값 두 줄 — 한 칸으로
  await load('차카타', '노래', '1-1', 2); await load('차카타', '노래', '1-1', 5); // 값이 다른 두 줄 — 못 담은 줄
  await load(twin1, '노래', '1-2', 1); // 이름을 하나로 못 찾는 선생님 — 못 담은 줄
  await load('라마바', null, '1-1', 1); // 덜 채운 줄 — 못 담은 줄
  for (const [c, h] of [['1-1', 2], ['1-2', 2], ['1-3', 3]]) await load('라마바', '노래', c, h); // 라마바 노래 1학년 — 2·2·3 → 주당 시수 2 · 3반만 숫자
  for (const c of ['2-1', '2-2']) await pool.query(`UPDATE teaching_load SET gather_singles = true WHERE id = $1`, [await load('사아자', '노래', c, 1)]); // 모두 켬 → ○
  const live = async () => (await pool.query(`SELECT id, weekly_hours, block FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => [Number(r.id), r.weekly_hours, r.block]);
  const before = await live();

  const sheetRows = async () => (await readWorkbook(await makeLoadsWide(pool, orgId)))[H('sheet')];
  const find = (rows, w, sub, g) => rows.find((r, i) => i && r[0] === w && r[1] === sub && String(r[2]) === String(g));
  // 열 번호(0부터): 선생님0 교과1 학년2 주당3 연강4 낱개5 특별실6 특별실시수7 반8.. 둘째·함께·전체

  await tt.test('(나) 같은 시수 → ○ · 다른 시수 → 숫자 · 주당 시수 = 가장 많은 반의 값 · 같으면 작은 값', async () => {
    const rows = await sheetRows();
    assert.deepEqual(rows[0].slice(9), [C(1), C(2), C(3), H('second_head'), H('second_hours_head'), H('all_head')]);
    const same = find(rows, '사아자', '별보기', 1); // 같은 값 두 줄이 한 칸으로 · 한 반만
    assert.deepEqual([same[3], same[9], same[10]], ['2', '○', '']);
    const mix = find(rows, '라마바', '노래', 1); // 2·2·3
    assert.deepEqual([mix[3], mix[9], mix[10], mix[11]], ['2', '○', '○', '3']);
    const tie = find(rows, '가나다', '별보기', 1); // 2·3 동수 → 작은 값 2
    assert.deepEqual([tie[3], tie[9], tie[10]], ['2', '○', '3']);
    const one = find(rows, '라마바', '물놀이', 2); // 시수 0 인 한 반 — 0 이 그 줄 값
    assert.deepEqual([one[3], one[10]], ['0', '○']);
  });

  await tt.test('(나2) 전체 시수 = 보기용(합) · 학교 전체 줄은 그 줄 시수', async () => {
    const rows = await sheetRows();
    assert.equal(find(rows, '라마바', '노래', 1)[14], '7');
    assert.equal(find(rows, '가나다', '별보기', 1)[14], '5');
    const all = rows.find((r, i) => i && r[0] === '가나다' && r[1] === '물놀이');
    assert.deepEqual([all[3], all[14]], ['1', '1']);
  });

  await tt.test('(나3) 낱개 모으기 — 모두 켬 ○ · 모두 끔 비움 · 섞임 「일부」', async () => {
    const rows = await sheetRows();
    assert.equal(find(rows, '사아자', '노래', 2)[5], '○');
    assert.equal(find(rows, '라마바', '노래', 1)[5], '');
    assert.equal(find(rows, '가나다', '별보기', 1)[5], H('some_mark'));
  });

  await tt.test('(나4) 못 담은 줄은 첫 시트에 없고 둘째 시트에 4줄 · DB 는 그대로', async () => {
    const book = await readWorkbook(await makeLoadsWide(pool, orgId));
    assert.ok(!book[H('sheet')].some((r) => r[0] === '같은이름'));
    const ref = book[H('ref_sheet')];
    assert.equal(ref.length - 1, 4, '둘째 시트에 4줄이 모두 나온다(잃지 않음)');
    assert.ok(ref.some((r) => r[0] === '같은이름') && ref.filter((r) => r[0] === '차카타').length === 2);
    assert.deepEqual(await live(), before);
  });

  await tt.test('(나5) 머리 메모 · 고르기 목록(선생님·교과·특별실·○) · 도움말 시트', async () => {
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await makeLoadsWide(pool, orgId));
    const ws = wb.getWorksheet(H('sheet'));
    ws.getRow(1).eachCell((c) => assert.ok(c.note, `${c.value} 머리 메모`));
    const lists = Object.keys(ws.dataValidations.model);
    assert.ok(lists.length >= 6, `목록 칸 ${lists.length}`);
    assert.ok(Object.values(ws.dataValidations.model).every((v) => v.type === 'list' && v.errorStyle === 'warning'), '목록 밖 글자도 받는다(경고 꼴)');
    assert.ok(wb.getWorksheet(t('school.excel.help_sheet')));
  });

  await tt.test('(다) 회색 — 그 학년에 없는 반 칸 · 학교 전체 줄은 반 칸 전부', async () => {
    const buf = await makeLoadsWide(pool, orgId);
    const rows = (await readWorkbook(buf))[H('sheet')];
    const at = rows.findIndex((r, i) => i && r[0] === '가나다' && r[1] === '별보기' && String(r[2]) === '2') + 1; // 엑셀 줄 번호
    assert.ok(at > 1);
    assert.equal(await grayAt(buf, H('sheet'), at, 10), false, '2-1 은 있는 반');
    assert.equal(await grayAt(buf, H('sheet'), at, 12), true, '2학년엔 3반이 없다');
    assert.equal(rows[at - 1][9], '○', '칸 = ○(그 줄 주당 시수와 같음)');
    assert.deepEqual([rows[at - 1][3], rows[at - 1][4], rows[at - 1][7], rows[at - 1][12]], ['1', '2', '달방', '라마바']);
    const all = rows.findIndex((r, i) => i && r[0] === '가나다' && r[1] === '물놀이') + 1;
    assert.deepEqual([await grayAt(buf, H('sheet'), all, 10), await grayAt(buf, H('sheet'), all, 12)], [true, true]);
    assert.equal(rows[all - 1][14], '1', '전체 시수 칸');
  });

  await tt.test('(라) 반 칸에만 숫자 — 다른 반만 숫자로 나온다', async () => {
    const rows = await sheetRows();
    const r = find(rows, '라마바', '노래', 1);
    assert.deepEqual(r.slice(9, 12), ['○', '○', '3']);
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
