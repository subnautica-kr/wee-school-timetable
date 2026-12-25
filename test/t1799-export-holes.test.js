import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import ExcelJS from 'exceljs';
import { PDFDocument } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { mergeSettings } from '../server/export/settings.js';
import { makeHwpx } from '../server/export/hwpx.js';
import { makeXlsx } from '../server/export/xlsx.js';
import { makePdf, fitCell } from '../server/export/pdf.js';

const st = mergeSettings({});
const sheet = (title, rows) => ({ title, header: [{ text: '교시' }, { text: '월' }], rows });

test('T-1799: hwpx 전담·창체 칸이 과학실이면 색과 밑줄을 같이 찍는다', async () => {
  const rows = [[{ text: '1' }, { text: 'a', kind: 'specialist', shade: true }], [{ text: '2' }, { text: 'b', kind: 'changche', shade: true }], [{ text: '3' }, { text: 'c', shade: true }]];
  const zip = await JSZip.loadAsync(await makeHwpx([sheet('3-1', rows)], st, 't'));
  const xml = await zip.file('Contents/section0.xml').async('string');
  const head = await zip.file('Contents/header.xml').async('string');
  const cpOf = (txt) => new RegExp(`<hp:run charPrIDRef="(\\d+)"><hp:t>${txt}</hp:t>`).exec(xml)[1];
  assert.deepEqual(['a', 'b', 'c'].map(cpOf), ['6', '5', '4']);
  assert.equal((head.match(/<hh:charPr /g) || []).length, 7);
  assert.match(head, /<hh:charProperties itemCnt="7">/);
});

test('T-1799: xlsx 시트 이름 따옴표·History·대소문자 겹침이 있어도 열린다', async () => {
  const names = ["'A'", "'", 'History', 'history', 'Abc', 'abc', 'ABC'];
  const buf = await makeXlsx(names.map((n) => sheet(n, [])), st, 't');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const got = wb.worksheets.map((w) => w.name);
  assert.equal(got.length, names.length);
  assert.equal(new Set(got.map((n) => n.toLowerCase())).size, names.length);
  assert.ok(got.every((n) => !/^'|'$/.test(n) && n.toLowerCase() !== 'history'));
});

test('T-1799: pdf 교시가 12개여도 칸의 넷째 줄까지 다 들어간다', async () => {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(fs.readFileSync('server/fonts/NanumGothic-Regular.ttf'));
  const rh = Math.min(80, (595.28 - 36 - 28 - 24 - 36 - 16) / 12);
  const r = fitCell(font, '김담임\n과학실\n박전담\n3학년 1반', 100, rh);
  assert.equal(r.lines.length, 4);
  assert.ok(!r.lines.some((l) => l.endsWith('…')));
  assert.ok(r.lines.length * (r.size + 2) <= rh - 4);
  const long = fitCell(font, Array(30).fill('가나다라마바사').join('\n'), 100, rh);
  assert.ok(long.lines.at(-1).endsWith('…'));
  const rows = Array.from({ length: 12 }, (_, i) => [{ text: String(i + 1) }, { text: '김담임\n과학실\n박전담\n3학년 1반' }]);
  assert.equal((await makePdf([sheet('x', rows)], st, 't')).subarray(0, 5).toString(), '%PDF-');
});
