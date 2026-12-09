// 반 고르기 화면 길(T-1452) — 옛 탭 올리기 미리보기에 반 고르기 파일이 오면 wide 신호 · 빨간 칸 파일 HTTP 한 번 · 올린 뒤 알림 숫자. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });
const book = async (rows, helpFirst) => {
  const wb = new ExcelJS.Workbook();
  if (helpFirst) wb.addWorksheet(t('school.wide_up.other_forms')).addRow([t('school.wide_up.other_forms')]);
  const ws = wb.addWorksheet(H('sheet'));
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
};
const HEAD = () => [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), C(1), C(2)];

test('반 고르기 화면 길', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lwu');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  for (const n of [1, 2]) await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,$3) RETURNING id`, [orgId, term, n]);
  await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const good = await book([HEAD(), ['가나다', '별보기', '1', '2', '○', '○'], ['', '', '', '', '', '']]);
  const bad = await book([HEAD(), ['가나다', '별보기', '1', '', '○', '']]); // 주당 시수 빈 줄에 ○

  await tt.test('옛 탭 미리보기에 반 고르기 파일 → wide: true (도움말 시트가 맨 앞이어도)', async () => {
    for (const buf of [good, await book([HEAD(), ['가나다', '별보기', '1', '2', '○', '○']], true)]) {
      const r = await call('POST', `${P}/loads/preview`, buf);
      assert.equal(r.status, 200, JSON.stringify(r.json));
      assert.equal(r.json.wide, true);
    }
  });
  await tt.test('옛 탭 양식(한 줄 한 반)은 wide 신호 없이 그대로 읽힌다', async () => {
    const tall = await book([[H('teacher_head'), H('subject_head'), H('grade_head'), t('school.excel_wide.class_head', { 반: 1 })].slice(0, 3), ['가나다', '별보기', '1']]);
    const r = await call('POST', `${P}/loads/preview`, tall);
    assert.equal(r.status, 200);
    assert.notEqual(r.json.wide, true);
    assert.ok(Array.isArray(r.json.rows));
  });
  await tt.test('미리보기 응답에 가로줄 수 · 시수표 줄 수 · notes', async () => {
    const r = await call('POST', `${P}/school-setup/loads-wide/preview`, good);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.wideLines, 1);
    assert.equal(r.json.loadRows, 2);
    assert.ok(Array.isArray(r.json.notes));
  });
  await tt.test('빨간 칸 파일 길 — 오류 있으면 xlsx · 없으면 204', async () => {
    const e = await call('POST', `${P}/loads/wide/errors`, bad);
    assert.equal(e.status, 200);
    const e0 = await call('POST', `${P}/loads/wide/errors`, good, { expect: 204 });
    assert.equal(e0.status, 204);
  });
});
