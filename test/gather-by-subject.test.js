// T-1400w 명단 선생님 줄 「교과별로 따로 모으기」 칸 — 기본 꺼짐 · 켜고 읽기 · 생성기 입력 · 낱개 모으기 켠 학교에만 엑셀 열·화면 스위치 · 올릴 땐 열이 있으면 언제나 읽음. DB 필요. 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { rosterSpec } from '../server/export/import.js';
import { wholeWorkbook } from '../server/export/wholeFile.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const gcol = () => rosterSpec.cols.find((c) => c.key === 'gather');
const headsOf = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb.getWorksheet(rosterSpec.sheet).getRow(1).values.slice(1); };

test('교과별로 따로 모으기 칸', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'gs');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 2, '진행') RETURNING id`, [orgId]);
  const mem = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const cls = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 1, 1) RETURNING id`, [orgId, term]);
  const val = async () => (await pool.query(`SELECT gather_by_subject AS g FROM membership WHERE id = $1`, [mem])).rows[0].g;
  const rowOf = async () => (await call('GET', `${P}/roster`)).json.find((x) => Number(x.id) === mem);

  await tt.test('기본 꺼짐 · 켜고 읽으면 true · 안 보낸 고치기는 값 그대로', async () => {
    assert.equal((await rowOf()).gatherBySubject, false);
    const on = await call('PATCH', `${P}/roster/${mem}`, { gatherBySubject: true });
    assert.equal(on.status, 200, JSON.stringify(on.json));
    assert.equal((await rowOf()).gatherBySubject, true);
    await call('PATCH', `${P}/roster/${mem}`, { duty: '교과' });
    assert.equal(await val(), true, '칸 안 보낸 고치기는 값 그대로');
    await call('PATCH', `${P}/roster/${mem}`, { gatherBySubject: 'yes' }, { expect: 400 });
  });

  await tt.test('생성기 입력의 선생님마다 gather_by_subject 가 실린다', async () => {
    const gi = await call('GET', `${P}/gen/input`);
    assert.equal(gi.status, 200, JSON.stringify(gi.json));
    assert.equal(gi.json.teachers.find((x) => Number(x.id) === mem).gather_by_subject, true);
    await call('PATCH', `${P}/roster/${mem}`, { gatherBySubject: false });
    assert.equal((await call('GET', `${P}/gen/input`)).json.teachers.find((x) => Number(x.id) === mem).gather_by_subject, false);
  });

  await tt.test('낱개 모으기 0 학교 = 화면 스위치 꺼짐 · 엑셀 받기에 열 없음', async () => {
    assert.equal((await call('GET', `${P}/roster/gather-on`)).json.gatherOn, false);
    const heads = await headsOf(await wholeWorkbook(pool, orgId, { path: 'board' }));
    assert.ok(!heads.includes(gcol().head), JSON.stringify(heads));
  });

  await tt.test('1줄이라도 켜면 화면 스위치 · 엑셀 열이 생긴다', async () => {
    const ln = await call('POST', `${P}/loads`, { membership_id: mem, subject_id: sub, classroom_id: cls, weekly_hours: 3, block: 2, gather_singles: true });
    assert.equal(ln.status, 201, JSON.stringify(ln.json));
    assert.equal((await call('GET', `${P}/roster/gather-on`)).json.gatherOn, true);
    const heads = await headsOf(await wholeWorkbook(pool, orgId, { path: 'board' }));
    assert.ok(heads.includes(gcol().head), JSON.stringify(heads));
  });

  const upload = async (mk) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(rosterSpec.sheet);
    mk(ws);
    return Buffer.from(await wb.xlsx.writeBuffer());
  };
  await tt.test('열 있는 파일을 올리면 읽는다(낱개 모으기 0 학교여도)', async () => {
    await pool.query(`UPDATE teaching_load SET gather_singles = false WHERE org_id = $1`, [orgId]);
    assert.equal((await call('GET', `${P}/roster/gather-on`)).json.gatherOn, false);
    const buf = await upload((ws) => { ws.addRow([rosterSpec.cols[0].head, gcol().head, t('school.excel.key_name')]); ws.addRow(['가나다', '○', mem]); ws.addRow(['새샘', '○']); });
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(await val(), true);
    assert.equal((await pool.query(`SELECT gather_by_subject AS g FROM membership WHERE org_id = $1 AND name = '새샘'`, [orgId])).rows[0].g, true, '새 줄도');
    const off = await upload((ws) => { ws.addRow([rosterSpec.cols[0].head, gcol().head, t('school.excel.key_name')]); ws.addRow(['가나다', '', mem]); });
    await call('POST', `${P}/roster/excel/apply`, off);
    assert.equal(await val(), false, '비운 칸 = 끔');
  });

  await tt.test('열 없는 옛 파일 = 값 그대로', async () => {
    await call('PATCH', `${P}/roster/${mem}`, { gatherBySubject: true });
    const buf = await upload((ws) => { ws.addRow([rosterSpec.cols[0].head, rosterSpec.cols[1].head, t('school.excel.key_name')]); ws.addRow(['가나다', '교과', mem]); });
    const ap = await call('POST', `${P}/roster/excel/apply`, buf);
    assert.equal(ap.status, 200, JSON.stringify(ap.json));
    assert.equal(await val(), true);
  });
});
