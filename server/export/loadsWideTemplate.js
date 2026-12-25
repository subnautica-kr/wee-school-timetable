// 시수표 「반 고르기」 양식 내려받기(T-1447 · 4차 설계 2·4번, 앞서 T-1383w 가로표) — loadsWide.js 가 읽는 꼴로 쓴다.
// 열 차례: 선생님·교과·학년·주당 시수·연강·낱개 모으기·특별실·특별실 쓰는 시수·N반…·둘째 선생님·함께 시수·전체 시수.
// 반 칸: 그 가로줄 반들의 시수가 같으면 ○ · 다른 반만 숫자(주당 시수 = 가장 많은 반의 값, 같으면 작은 값). 낱개 모으기: ○ / 비움 / 일부.
// 맨 앞 도움말 시트 · 머리 칸 메모 · 고르기 목록을 단다(makeWorkbook 과 같은 틀 — 그 함수는 한 줄 한 반 열 모양에 묶여 있어 여기서 따로 짠다).
// 줄 = 선생님·교과·학년(+연강·둘째·특별실 같은 줄 값) · 열 = 그 학교 반 번호 · 칸 = 주당 시수 · 없는 학년·반 조합 칸은 회색.
// 반이 없는 「학교 전체」 줄은 「전체 시수」 열로 담는다. 가로표로 못 옮기는 줄(이름이 겹쳐 못 찾음·같은 칸이 다른 값으로 두 줄·덜 채운 줄 …)은
// 같은 파일 둘째 시트(참고)에 모두 적는다 — 다시 올릴 때 둘째 시트는 읽지 않으니 그 줄은 손 안 댄 채 남는다.
// 내려받은 파일을 그대로 올리면 planWide 가 바뀜 0 · 지움 0 이 되는 것(왕복 무손실)이 이 파일의 약속이다.
import ExcelJS from 'exceljs';
import { CEIL } from '../orgConfig.js';
import { t } from '../../shared/text/index.js';
import { EXAMPLE_ROW } from './sheetHead.js';
import { wideSpec } from './loadsWide.js';

const W = 'school.excel_wide';
const GRAY = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
const HEAD_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
const LIST_ROWS = 1000; // 목록을 거는 줄 수(머리 아래) — makeWorkbook 과 같다
const INLINE_MAX = 250; // 엑셀 목록 글자 한도(255) 안쪽
const BLANK_CLASSES = 4; // 반이 하나도 없는 학교의 빈 양식 반 열 수
const DB = ['weekly_hours', 'block', 'second_membership_id', 'second_hours', 'special_room_id', 'room_group_id', 'room_hours'];
const SAME = [...DB, 'gather_singles', 'sync_progress']; // 같은 칸이 여러 줄이면 이 값이 모두 같아야 한 칸
const inRange = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

// 이 줄을 가로표 한 칸으로 옮겨도 다시 읽으면 같은 줄로 돌아오는가(이름 → 번호가 한 사람·한 교과·한 방으로 떨어지는가)
function plainOf(r, ctx, roomOf) {
  const name = (s) => s && s === s.trim() && !EXAMPLE_ROW.test(s);
  const person = (id) => { const s = ctx.personText(id); const hit = name(s) ? ctx.findPerson(s) : []; return hit.length === 1 && hit[0].id === id ? s : null; };
  if (!r.membership_id || !r.subject_id) return null;
  const who = person(r.membership_id);
  if (!who) return null;
  const sub = ctx.subjects.find((x) => Number(x.id) === r.subject_id)?.name ?? '';
  if (!name(sub) || Number(ctx.subjects.find((x) => x.name === sub).id) !== r.subject_id) return null;
  if (!inRange(r.weekly_hours, 0, CEIL.loadPerWeek) || !inRange(r.block, 1, CEIL.block)) return null;
  let second = '';
  if (r.second_membership_id) { second = person(r.second_membership_id); if (!second) return null; }
  if (r.second_hours != null && !inRange(r.second_hours, 0, CEIL.loadPerWeek)) return null;
  if (r.room_hours != null && !inRange(r.room_hours, 0, CEIL.loadPerWeek)) return null;
  let room = '';
  if (r.special_room_id && r.room_group_id) return null;
  if (r.special_room_id) {
    room = ctx.special.find((x) => Number(x.id) === r.special_room_id)?.name ?? '';
    if (!name(room) || Number(ctx.special.find((x) => x.name === room).id) !== r.special_room_id) return null;
  } else if (r.room_group_id) {
    room = ctx.groups.find((x) => Number(x.id) === r.room_group_id)?.name ?? '';
    if (!name(room) || ctx.special.some((x) => x.name === room) || Number(ctx.groups.find((x) => x.name === room).id) !== r.room_group_id) return null;
  }
  let grade = null;
  let no = null;
  if (r.classroom_id != null) {
    const c = roomOf.get(r.classroom_id);
    if (!c || !inRange(c.grade, 1, CEIL.grades) || !inRange(c.no, 1, CEIL.classNo)) return null;
    ({ grade, no } = c);
  }
  return { who, sub, second, room, grade, no };
}

// 가로표 엑셀. blank=true 면 지금 자료를 안 싣고 보기 줄만 둔 빈 양식(자료가 없는 학교도 같다).
export async function makeLoadsWide(db, orgId, { blank = false } = {}) {
  const wb = new ExcelJS.Workbook();
  await fillLoadsWide(wb, db, orgId, { blank });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// 도움말 줄(공통 줄 빼고) — 한 파일(wholeFile)은 이 줄들을 자기 도움말 시트에 잇는다
export const wideHelpLines = () => ['help_what', 'help_hours', 'help_gather', 'help_sync', 'help_all', 'help_example'].map((k) => t(`${W}.${k}`));

// 통합문서 wb 에 가로표 시트(+둘째 참고 시트·고르기 목록)를 단다. help=false 면 도움말 시트는 안 단다(한 파일이 이미 가짐).
// 목록 시트 이름은 한 파일의 다른 목록 시트와 안 겹치게 따로 둔다(listSheet).
export async function fillLoadsWide(wb, db, orgId, { blank = false, help: withHelp = true, listSheet = t('school.excel.list_sheet') } = {}) {
  const ctx = await wideSpec.context(db, orgId);
  const roomOf = new Map(ctx.rooms.map((c) => [Number(c.id), { grade: Number(c.grade), no: Number(c.class_no) }]));
  const has = new Set([...roomOf.values()].map((c) => `${c.grade}-${c.no}`));
  const maxNo = Math.max(0, ...[...roomOf.values()].map((c) => c.no));
  const nos = Array.from({ length: maxNo || BLANK_CLASSES }, (_, i) => i + 1);
  const cur = blank || !ctx.term ? [] : (await db.query(
    `SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block, gather_singles, sync_progress, second_membership_id, second_hours, special_room_id, room_group_id, room_hours FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`,
    [orgId, ctx.term.id],
  )).rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v == null ? null : Number(v)])));

  // 같은 칸(선생님·교과·반)이 여러 줄이면: 모든 값이 같을 때만 한 칸으로, 아니면 못 담는 줄로
  const groups = new Map();
  const spill = []; // { r, why }
  for (const r of cur) {
    const p = plainOf(r, ctx, roomOf);
    if (!p) { spill.push({ r, why: 'ref_why_name' }); continue; }
    const k = `${r.membership_id}|${r.subject_id}|${r.classroom_id ?? '-'}`;
    groups.set(k, [...(groups.get(k) ?? []), { r, p }]);
  }
  const lines = new Map(); // 「선생님|교과|학년|줄 값」 → { p, r, cells: Map(반 번호 → 시수), all }
  for (const rows of groups.values()) {
    if (rows.some((x) => SAME.some((c) => x.r[c] !== rows[0].r[c]))) { for (const x of rows) spill.push({ r: x.r, why: 'ref_why_dup' }); continue; }
    const { r, p } = rows[0];
    const lk = [r.membership_id, r.subject_id, p.grade ?? '-', ...DB.filter((c) => c !== 'weekly_hours').map((c) => r[c] ?? '')].join('|');
    const ln = lines.get(lk) ?? { p, r, cells: new Map(), all: null, allG: 0, allS: 0 };
    if (p.no == null) { ln.all = r.weekly_hours; ln.allG = r.gather_singles; ln.allS = r.sync_progress; } else ln.cells.set(p.no, { h: r.weekly_hours, g: r.gather_singles, s: r.sync_progress });
    lines.set(lk, ln);
  }

  const hd = (k) => t(`${W}.${k}`);
  const yes = t('school.excel.yes_mark');
  if (withHelp) {
    const help = wb.addWorksheet(t('school.excel.help_sheet'));
    [t('school.excel.help_common'), ...wideHelpLines()].forEach((x, i) => { help.addRow([x]).font = { bold: i === 0 }; });
    help.getColumn(1).width = 120;
  }
  const ws = wb.addWorksheet(t(`${W}.sheet`));
  const heads = [
    ['teacher', hd('teacher_head')], ['subject', hd('subject_head')], ['grade', hd('grade_head')], ['hours', hd('hours_head')], ['block', hd('block_head')],
    ['gather', hd('gather_head')], ['sync', hd('sync_head')], ['room', hd('room_head')], ['room_hours', hd('room_hours_head')],
    ...nos.map((n) => ['class', t(`${W}.class_head`, { 반: n })]),
    ['second', hd('second_head')], ['second_hours', hd('second_hours_head')], ['all', hd('all_head')],
  ];
  const at = Object.fromEntries(heads.map(([k], i) => [k, i + 1]));
  const firstClass = at.room_hours + 1; // 반 칸 시작 열
  const colName = (n) => { let x = ''; for (let m = n; m > 0; m = Math.floor((m - 1) / 26)) x = String.fromCharCode(65 + ((m - 1) % 26)) + x; return x; };
  ws.addRow(heads.map(([, h]) => h));
  ws.getRow(1).eachCell((c, i) => { c.font = { bold: true }; c.fill = HEAD_FILL; c.note = hd(`${heads[i - 1][0]}_note`); });
  let listWs = null;
  const listRef = (items) => {
    const inline = items.join(',');
    if (inline.length <= INLINE_MAX && !items.some((x) => /[,"]/.test(x))) return `"${inline}"`;
    listWs ??= Object.assign(wb.addWorksheet(listSheet), { state: 'hidden' });
    const c = listWs.columnCount + 1;
    items.forEach((x, i) => { listWs.getCell(i + 1, c).value = x; });
    return `'${listWs.name.replace(/'/g, "''")}'!$${colName(c)}$1:$${colName(c)}$${items.length}`;
  };
  const dropdown = (col, items) => { // 경고 꼴 — 목록 밖 글자도 「예」를 누르면 들어간다
    if (!items.length) return;
    ws.dataValidations.add(`${colName(col)}2:${colName(col)}${LIST_ROWS + 1}`, {
      type: 'list', allowBlank: true, formulae: [listRef(items)], showErrorMessage: true, errorStyle: 'warning', error: t('school.excel.list_warn'),
    });
  };
  const uniq = (xs) => [...new Set(xs.filter(Boolean).map(String))];
  const people = uniq(ctx.people.map((x) => ctx.personText(x.id)));
  dropdown(at.teacher, people);
  dropdown(at.second, people);
  dropdown(at.subject, uniq(ctx.subjects.map((x) => x.name)));
  dropdown(at.room, uniq([...ctx.special.map((x) => x.name), ...(ctx.groups ?? []).map((x) => x.name)]));
  dropdown(at.gather, [yes]);
  dropdown(at.sync, [yes]);
  nos.forEach((_, i) => dropdown(firstClass + i, [yes]));

  const put = (ln) => {
    const { p, r, cells } = ln;
    const vals = [...cells.values()].map((c) => c.h);
    // 주당 시수 = 가장 많은 반이 쓰는 값(반 수가 같으면 작은 값) · 학교 전체 줄은 그 줄 시수
    let base = ln.all;
    if (vals.length) {
      const cnt = new Map();
      for (const v of vals) cnt.set(v, (cnt.get(v) ?? 0) + 1);
      base = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    }
    const markOf = (xs) => (xs.every(Boolean) ? yes : xs.some(Boolean) ? hd('some_mark') : ''); // 모두 켬 ○ · 섞임 「일부」 · 모두 끔 비움
    const gather = markOf(vals.length ? [...cells.values()].map((c) => c.g) : [ln.allG]);
    const sync = markOf(vals.length ? [...cells.values()].map((c) => c.s) : [ln.allS]);
    const sum = vals.length ? vals.reduce((a, b) => a + b, 0) : ln.all; // 전체 시수 — 보기용
    const row = ws.addRow([
      p.who, p.sub, p.grade ?? '', base ?? '', r.block > 1 ? r.block : '', gather, sync, p.room, r.room_hours ?? '',
      ...nos.map((n) => { const c = cells.get(n); return c == null ? '' : (c.h === base ? yes : c.h); }),
      p.second, r.second_hours ?? '', sum ?? '',
    ]);
    nos.forEach((n, i) => { if (p.grade == null || !has.has(`${p.grade}-${n}`)) row.getCell(firstClass + i).fill = GRAY; });
  };
  const sorted = [...lines.values()].sort((a, b) => a.p.who.localeCompare(b.p.who, 'ko') || a.p.sub.localeCompare(b.p.sub, 'ko') || (a.p.grade ?? 0) - (b.p.grade ?? 0) || a.r.id - b.r.id);
  for (const ln of sorted) put(ln);
  if (!sorted.length) { // 보기 줄 둘(「예)」 — 올릴 때 건너뛴다)
    const o = (k) => t(`output.load_head.${k}`);
    const ex = (grade, who, sub, base, block, second, secondHours, marks, gather = '') => {
      const row = ws.addRow([who, sub, grade, base, block, gather, '', '', '', ...nos.map((n) => marks(n) ?? ''), second, secondHours, '']);
      nos.forEach((n, i) => { if (!has.has(`${grade}-${n}`)) row.getCell(firstClass + i).fill = GRAY; });
    };
    ex(1, o('ex_teacher_a'), o('ex_subject_a'), 2, '', '', '', (n) => (n <= 2 ? yes : ''), yes);
    ex(2, o('ex_teacher_c'), o('ex_subject_c'), 2, 2, o('ex_teacher2_c'), 1, (n) => (n === 1 ? 3 : n === 2 ? yes : ''));
  }
  ws.columns.forEach((c) => { c.width = 12; });

  if (spill.length) { // 둘째 시트 — 읽지 않는다(머리가 달라 가로표로 안 읽힘). 잃지 않게 적어 둘 뿐이다.
    const rs = wb.addWorksheet(hd('ref_sheet'));
    rs.addRow([hd('ref_teacher_head'), hd('ref_subject_head'), hd('ref_class_head'), hd('ref_hours_head'), hd('ref_why_head')]).font = { bold: true };
    for (const { r, why } of spill) {
      const c = roomOf.get(r.classroom_id);
      rs.addRow([r.membership_id ? ctx.personText(r.membership_id) : '', ctx.subjects.find((x) => Number(x.id) === r.subject_id)?.name ?? '', c ? `${c.grade}-${c.no}` : '', r.weekly_hours ?? '', hd(why)]);
    }
    rs.columns.forEach((c) => { c.width = 16; });
  }
}
