// 출력(엑셀·PDF)의 칸 장소 글자(T-1422w) — 화면과 같은 shared/sheetCalc.js 의 placeView 를 buildSheets 로 거쳐 온다.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { mergeSettings } from '../server/export/settings.js';
import { buildSheets } from '../server/export/data.js';
import { makeXlsx } from '../server/export/xlsx.js';
import { makePdf } from '../server/export/pdf.js';
import { t } from '../shared/text/index.js';

const st = mergeSettings({});
const mk = (rooms) => ({
  tt: { id: 1, term_id: 1, name: '확정', status: '확정' },
  classrooms: [{ id: 1, grade: 3, class_no: 1 }],
  subjects: [{ id: 1, name: '과학' }, { id: 2, name: '국어' }],
  teachers: [{ id: 7, name: '김선생' }],
  rooms,
  cells: [
    { classroom_id: 1, weekday: 1, period: 1, subject_id: 1, membership_id: 7, special_room_id: rooms.length ? 5 : null },
    { classroom_id: 1, weekday: 1, period: 2, subject_id: 2, membership_id: 7, special_room_id: null },
  ],
  periodConfig: { grades: { 3: { periods: 6, lunch: '12:00' } } },
});
const texts = async (buf) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const out = [];
  wb.worksheets.forEach((ws) => ws.eachRow((r) => r.eachCell((c) => out.push(String(c.value ?? '')))));
  return out;
};

test('엑셀 — 특별실 칸에 방 이름 · 교실 칸에 「교실」(특별실 있는 학교)', async () => {
  const d = mk([{ id: 5, name: '과학실' }]);
  const all = await texts(await makeXlsx(buildSheets(d, st, { view: 'class' }), st, '시간표'));
  assert.ok(all.includes('과학\n김선생\n과학실'), JSON.stringify(all.filter(Boolean)));
  assert.ok(all.includes(`국어\n김선생\n${t('grid.cell.classroom')}`));
});

test('엑셀 — 특별실이 없는 학교는 장소 글자가 없다', async () => {
  const all = await texts(await makeXlsx(buildSheets(mk([]), st, { view: 'class' }), st, '시간표'));
  assert.ok(all.includes('국어\n김선생'));
  assert.ok(!all.some((x) => x.includes(t('grid.cell.classroom'))));
});

test('PDF — 같은 시트로 만들어진다(특별실 칸 포함)', async () => {
  const sheets = buildSheets(mk([{ id: 5, name: '과학실' }]), st, { view: 'class' });
  assert.ok(sheets[0].rows.flat().some((c) => c.text.endsWith('과학실') && c.special));
  const pdf = await makePdf(sheets, st, '시간표');
  assert.equal(Buffer.from(pdf).subarray(0, 4).toString(), '%PDF');
});
