// 엑셀 틀(T-1366) — 관리 번호 맨 끝·회색(잠그지 않음) · 머리 메모 · 드롭다운 · 도움말 세 줄 · 옛 양식(옛 긴 머리·관리 번호 맨 앞) 읽기 · 관리 번호 빈 줄은 내용으로 맞춤 · 못 찾은 열
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeWorkbook, planSheet, readWorkbook, rosterSpec, sheetCols } from '../server/export/import.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const load = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb; };

test('엑셀 틀: 관리 번호 맨 끝·회색 · 메모 · 드롭다운 · 도움말 세 줄', async () => {
  const ctx = { [rosterSpec.name]: { cfg: { duties: ['담임', '전담'] } } };
  const buf = await makeWorkbook([rosterSpec], { [rosterSpec.name]: [{ id: 77, text: { name: '가나다' } }] }, { ctx, path: 'setup' });
  const wb = await load(buf);
  const ws = wb.getWorksheet(rosterSpec.sheet);
  const head = ws.getRow(1).values.slice(1);
  assert.equal(head.at(-1), t('school.excel.key_name'));
  assert.equal(ws.getRow(2).getCell(head.length).value, 77);
  assert.equal(ws.getCell(1, head.length).fill?.fgColor?.argb, 'FFD9D9D9', '회색');
  assert.ok(ws.getCell(1, head.length).note, '관리 번호 머리 메모');
  assert.ok(!ws.sheetProtection, '시트 보호(잠금)를 걸지 않는다');
  // 머리 메모 — 낱말 풀이는 메모로
  rosterSpec.colsFor(ctx[rosterSpec.name]).forEach((c, i) => assert.ok(ws.getCell(1, i + 1).note, `머리 메모 ${c.key}`)); // 이 학교 파일에 나온 열만(값 없는 학교는 선택 열이 빠진다)
  // 드롭다운 — 담당 열에 목록, 경고 꼴
  const dutyAt = rosterSpec.cols.findIndex((c) => c.key === 'duty') + 1;
  const dv = Object.values(ws.dataValidations.model).find((v) => v.type === 'list');
  assert.ok(dv, '목록 검증이 있다');
  assert.equal(dv.errorStyle, 'warning');
  assert.ok(Object.keys(ws.dataValidations.model).some((k) => k.startsWith(String.fromCharCode(64 + dutyAt))), '담당 열에 걸림');
  // 도움말 세 줄(공통·양식별·길별) — 길마다 셋째 줄이 다르다
  const lines = (w) => w.getWorksheet(t('school.excel.help_sheet')).getColumn(1).values.slice(1).filter(Boolean);
  assert.equal(lines(wb).length, 3);
  const board = await load(await makeWorkbook([rosterSpec], { [rosterSpec.name]: [] }, { ctx, path: 'board' }));
  assert.equal(lines(board).length, 3);
  assert.notEqual(lines(board)[2], lines(wb)[2]);
});

test('엑셀 틀: 옛 양식 · 관리 번호 빈 줄 · 못 찾은 열', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'xf');
  const mid = Number((await pool.query(`INSERT INTO membership (org_id, role, name, duty) VALUES ($1, '교직원', '틀시험', '전담') RETURNING id`, [orgId])).rows[0].id);
  const ctx = await rosterSpec.context(pool, orgId);
  const planOf = async (rows) => planSheet(pool, orgId, rosterSpec, rows);

  await tt.test('(가) 옛 양식 — 관리 번호 맨 앞·긴 머리도 같은 열로 읽는다', async () => {
    const old = rosterSpec.cols.map((c) => c.old ?? c.head);
    const rows = [[t('school.excel.key_head'), ...old], [String(mid), '틀시험2', '', '', '']];
    const sc = sheetCols(rosterSpec, rows[0]);
    assert.equal(sc.key, 0);
    assert.ok(sc.cols.every((i) => i >= 1), sc.cols.join(','));
    const p = await planOf(rows);
    assert.deepEqual([p.errors.length, p.change.length, p.change[0]?.id], [0, 1, mid]);
    assert.equal(p.lineId.get(2), mid);
  });

  await tt.test('(나) 관리 번호가 빈 줄 — 내용이 같으면 그 줄로 맞추고 다르면 새 줄', async () => {
    const head = [...rosterSpec.cols.map((c) => c.head), t('school.excel.key_name')];
    const pos = (k) => rosterSpec.cols.findIndex((c) => c.key === k);
    const row = (name) => { const r = new Array(head.length).fill(''); r[pos('name')] = name; r[pos('duty')] = '전담'; return r; };
    const same = await planOf([head, row('틀시험')]);
    assert.equal(same.add.length, 0);
    assert.equal(same.lineId.get(2), mid);
    const fresh = await planOf([head, row('새사람')]);
    assert.equal(fresh.add.length, 1);
    assert.equal(fresh.lineId.get(2), undefined);
  });

  await tt.test('(다) 못 찾은 열 — 있는 줄은 그대로(손 안 댐) · 새 줄은 빈칸', async () => {
    const nameHead = rosterSpec.cols.find((c) => c.key === 'name').head;
    const keyHead = t('school.excel.key_name');
    const upd = await planOf([[nameHead, keyHead], ['틀시험', String(mid)]]); // 담당·생년월일 열이 아예 없음
    assert.deepEqual([upd.errors.length, upd.change.length, upd.add.length], [0, 0, 0], '없는 열은 손 안 댐');
    const add = await planOf([[nameHead], ['완전새줄']]);
    assert.deepEqual([add.errors.length, add.add.length], [0, 1]);
    assert.ok(ctx);
  });
});
