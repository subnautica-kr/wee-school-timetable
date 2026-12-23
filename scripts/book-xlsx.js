// 설명서 사진용 견본 엑셀 두 장을 만든다(T-1572) — book-shots.js 의 `올림=` 이 올리는 파일.
//   node scripts/book-xlsx.js   → scripts/책견본/시수표 올리기.xlsx · scripts/책견본/명단 고치기.xlsx
// 머리줄은 앱 코드에서 받는다(시수표 = makeLoadTemplate 양식 · 명단 = rosterSpec 열 이름) — 앱이 열 이름을 바꿔도 다시 돌리면 맞는다.
// 이름은 전부 지어낸 것(seed-screen.js 한빛중 사람). 빨간 줄이 하나씩 나오게 틀린 줄을 일부러 넣는다.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { makeLoadTemplate } from '../server/export/loadsImport.js';
import { rosterSpec } from '../server/export/import.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const XLSX_DIR = path.join(ROOT, 'scripts', '책견본');
const ExcelJS = createRequire(path.join(ROOT, 'x.js'))('exceljs');

// 시수표 — 한빛중 1학년 줄(이미 있는 줄은 「고침」) · 새 교과 줄 하나 · 틀린 줄 둘(시수 글자 · 없는 학년)
const LOADS = [
  ['문이슬', '국어', 1, '', 4, '', '', ''],
  ['나라온', '수학', 1, '', 5, '○', '', ''],
  ['서하람', '영어', 1, '', 3, '', '', ''],
  ['채소율', '과학', 1, '', 3, '', '', ''],
  ['채소율', '기술', 1, 1, 1, '', '', ''],
  ['나라온', '수학', 1, 2, '다섯', '', '', ''], // 틀림 — 시수가 숫자가 아님
  ['문이슬', '국어', 9, '', 2, '', '', ''], // 틀림 — 없는 학년
];
// 명단 — 새 선생님 한 줄 · 틀린 줄 하나(없는 담임 반)
const ROSTER = [
  ['하늘빛', '전담·비교과', '', '', ''],
  ['바름이', '담임', '', '', '9-9'], // 틀림 — 없는 반
];

async function loadsBook() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeLoadTemplate());
  const ws = wb.worksheets[0];
  for (let r = ws.rowCount; r >= 2; r--) ws.spliceRows(r, 1); // 양식의 「예)」 줄은 뺀다
  for (const row of LOADS) ws.addRow(row);
  return wb.xlsx.writeBuffer();
}

async function rosterBook() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(rosterSpec.sheet);
  ws.addRow(rosterSpec.cols.slice(0, 5).map((c) => c.head));
  for (const row of ROSTER) ws.addRow(row);
  return wb.xlsx.writeBuffer();
}

export async function makeBookXlsx() {
  fs.mkdirSync(XLSX_DIR, { recursive: true });
  const out = { '시수표 올리기.xlsx': await loadsBook(), '명단 고치기.xlsx': await rosterBook() };
  for (const [name, buf] of Object.entries(out)) fs.writeFileSync(path.join(XLSX_DIR, name), Buffer.from(buf));
  return Object.keys(out);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(`만듦: ${(await makeBookXlsx()).join(' · ')} → ${XLSX_DIR}`);
