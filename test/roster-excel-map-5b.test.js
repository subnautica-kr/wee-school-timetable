// T-1834 명단 엑셀 열 맞추기(5차 4번) — 옛 「다른 꼴」 머리(성명·ID·권한·담임/전담·반)는 맞추기 없이 읽힌다
// · 머리를 못 알아보면 /roster/excel/preview 가 { needMap } · ?map= 으로 다시 읽고 반영해도 계정은 안 생긴다
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const book = async (sheet, rows) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheet);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('명단 엑셀 열 맞추기', { skip }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'rm5b');
  const { pool, orgId, tag, call, P } = env;
  const count = async (sql, args) => (await pool.query(sql, args)).rows[0].n;
  const users = () => count(`SELECT count(*)::int AS n FROM app_user`);
  const members = (name) => count(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, name]);

  await tt.test('옛 양식 머리줄은 맞추기 없이 읽힌다', async () => {
    const buf = await book('명단', [['성명', 'ID', '권한', '담임/전담', '반'], ['가나샘', `${tag}-ga`, '교직원', '', '']]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.equal(pv.json.needMap, undefined);
    const roster = pv.json.sheets.find((s) => s.name === 'roster');
    assert.deepEqual(roster.add, [2]);
    assert.deepEqual(roster.errors, []);
    assert.equal(pv.json.links.length, 1); // ID 열이 아이디로 읽혔다(연결 요청 · 계정은 안 만든다)
    assert.equal(await members('가나샘'), 0); // 미리 보기는 쓰지 않는다
  });

  await tt.test('실물 꼴 세 머리(성명·ID·담임)도 맞추기 없이 읽힌다(T-1843)', async () => {
    const buf = await book('명단', [['성명', 'ID', '담임'], ['라마바샘', `${tag}-lm`, '담임'], ['사아자샘', `${tag}-sa`, '전담']]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.equal(pv.json.needMap, undefined);
    const roster = pv.json.sheets.find((s) => s.name === 'roster');
    assert.deepEqual(roster.add, [2, 3]);
    assert.deepEqual(roster.errors, []);
  });

  // T-1845 — 다른 프로그램 명단은 「담임」 머리 아래 반 번호(2-1)를 적는다 → 담당 = 담임 · 담임 반 = 그 값
  const term = Number((await pool.query(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 2, '진행') RETURNING id`, [orgId])).rows[0].id);
  const room = {};
  for (const [g, n] of [[2, 1], [2, 2], [4, 1], [4, 2]]) room[`${g}-${n}`] = Number((await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n])).rows[0].id);
  const homeName = async (k) => (await pool.query(`SELECT m.name, m.duty FROM classroom c JOIN membership m ON m.id = c.homeroom_membership_id WHERE c.id = $1`, [room[k]])).rows[0];

  await tt.test('담임 칸에 반 번호(2-1)가 있으면 담당 담임 + 담임 반(T-1845)', async () => {
    const buf = await book('명단', [['성명', 'ID', '담임'], ['하나샘', `${tag}-h1`, '2-1'], ['둘이샘', `${tag}-h2`, '2학년 2반'], ['셋이샘', `${tag}-h3`, '전담']]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    const roster = pv.json.sheets.find((s) => s.name === 'roster');
    assert.deepEqual(roster.errors, []);
    assert.deepEqual(roster.add, [2, 3, 4]);
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.deepEqual(await homeName('2-1'), { name: '하나샘', duty: '담임' });
    assert.deepEqual(await homeName('2-2'), { name: '둘이샘', duty: '담임' });
    assert.equal((await pool.query(`SELECT duty FROM membership WHERE org_id = $1 AND name = '셋이샘'`, [orgId])).rows[0].duty, '전담');
  });

  await tt.test('담임 반 열에 값이 있으면 그 열이 반을 정한다(T-1845)', async () => {
    const buf = await book('명단', [['성명', '담임', '반'], ['넷이샘', '4-1', '4-2']]);
    const pv = await call('POST', `${P}/roster/excel/preview`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.deepEqual(pv.json.sheets.find((s) => s.name === 'roster').errors, []);
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.deepEqual(await homeName('4-2'), { name: '넷이샘', duty: '담임' });
    assert.equal(await homeName('4-1'), undefined);
  });

  const odd = [['선생님 성함', '사번', '메모'], ['다라샘', `${tag}-da`, '아무 글'], ['마바샘', '', '']];
  await tt.test('낯선 머리줄은 열 맞추기를 돌려준다', async () => {
    const pv = await call('POST', `${P}/roster/excel/preview`, await book('명단', odd));
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.equal(pv.json.needMap, true);
    assert.equal(pv.json.sheet, '명단');
    assert.deepEqual(pv.json.headers, odd[0]);
    assert.deepEqual(pv.json.rows, odd.slice(1));
    assert.deepEqual(pv.json.guess, {});
    assert.deepEqual(pv.json.unknown, [0, 1, 2]);
    assert.ok(pv.json.fields.some((f) => f.key === 'name' && f.required));
    assert.equal(pv.json.sheets, undefined); // 풀이 전에 멈춘다
  });

  await tt.test('열을 맞춰 반영해도 계정 수는 그대로다', async () => {
    const buf = await book('명단', odd);
    const map = encodeURIComponent(JSON.stringify({ name: 0, loginId: 1 }));
    const bad = await call('POST', `${P}/roster/excel/preview?map=${encodeURIComponent(JSON.stringify({ name: 0, loginId: 0 }))}`, buf);
    assert.equal(bad.status, 400);
    assert.equal(bad.json.code, 'roster.excel_err.bad_map');
    const pv = await call('POST', `${P}/roster/excel/preview?map=${map}`, buf);
    assert.equal(pv.status, 200, JSON.stringify(pv.json));
    assert.deepEqual(pv.json.sheets.find((s) => s.name === 'roster').add, [2, 3]);
    const before = await users();
    const ap = await call('POST', `${P}/roster/excel/apply?map=${map}`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(await members('다라샘'), 1);
    assert.equal(await members('마바샘'), 1);
    assert.equal(await users(), before); // 아이디 칸은 연결 요청만 — 계정을 만들지 않는다
    assert.equal(await count(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND name = '다라샘' AND user_id IS NOT NULL`, [orgId]), 0);
  });
});

// T-1836 화면 쪽(소스 대조) — 열 맞추기 표는 엑셀 창 안에 있다
import { readFileSync } from 'node:fs';
test('엑셀 창 열 맞추기 표(화면)', async (tt) => {
  const src = readFileSync(new URL('../web/src/admin/RosterExcel.jsx', import.meta.url), 'utf8');
  await tt.test('열 맞추기 표가 needMap 응답을 읽는다', () => {
    assert.match(src, /pv\?\.needMap\b/);
    assert.match(src, /pv\.fields\.map/);
    assert.match(src, /out\.guess/);
    assert.match(src, /data-testid="roster-excel-map"/);
  });
  await tt.test('맞춘 열을 map 에 실어 다시 부르고 반영에도 싣는다', () => {
    assert.match(src, /\?map=\$\{encodeURIComponent\(JSON\.stringify\(mapPicked\(\)\)\)\}/);
    assert.match(src, /readPreview\(file, q\)/);
    assert.match(src, /excel\/apply\$\{mapQ \?/);
    assert.match(src, /mapSel\.name === ''/); // 이름 열 없이는 못 보낸다
  });
  await tt.test('확인 필요 줄에 초대 코드 안내가 붙는다', () => {
    assert.match(src, /link_line[^\n]*\n?[^\n]*invite_hint|invite_hint/);
    assert.match(src, /roster\.excel_ui\.invite_hint/);
  });
  await tt.test('옛 다른 꼴 길은 되살리지 않았다', () => {
    assert.doesNotMatch(src, /import\/preview|roster\/import|other_upload/);
  });
});
