// 시수표 가로표 내려받기(T-1383w · 3차 설계 7번) — loadsWide.js 가 읽는 꼴 그대로 쓴다.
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
const BLANK_CLASSES = 4; // 반이 하나도 없는 학교의 빈 양식 반 열 수
const DB = ['weekly_hours', 'block', 'second_membership_id', 'second_hours', 'special_room_id', 'room_group_id', 'room_hours'];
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
  const ctx = await wideSpec.context(db, orgId);
  const roomOf = new Map(ctx.rooms.map((c) => [Number(c.id), { grade: Number(c.grade), no: Number(c.class_no) }]));
  const has = new Set([...roomOf.values()].map((c) => `${c.grade}-${c.no}`));
  const maxNo = Math.max(0, ...[...roomOf.values()].map((c) => c.no));
  const nos = Array.from({ length: maxNo || BLANK_CLASSES }, (_, i) => i + 1);
  const cur = blank || !ctx.term ? [] : (await db.query(
    `SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_group_id, room_hours FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`,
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
    if (rows.some((x) => DB.some((c) => x.r[c] !== rows[0].r[c]))) { for (const x of rows) spill.push({ r: x.r, why: 'ref_why_dup' }); continue; }
    const { r, p } = rows[0];
    const lk = [r.membership_id, r.subject_id, p.grade ?? '-', ...DB.filter((c) => c !== 'weekly_hours').map((c) => r[c] ?? '')].join('|');
    const ln = lines.get(lk) ?? { p, r, cells: new Map(), all: null };
    if (p.no == null) ln.all = r.weekly_hours; else ln.cells.set(p.no, r.weekly_hours);
    lines.set(lk, ln);
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(t(`${W}.sheet`));
  const hd = (k) => t(`${W}.${k}`);
  ws.addRow([hd('teacher_head'), hd('subject_head'), hd('grade_head'), hd('block_head'), hd('second_head'), hd('second_hours_head'), hd('room_head'), hd('room_hours_head'),
    ...nos.map((n) => t(`${W}.class_head`, { 반: n })), hd('all_head')]).font = { bold: true };
  const put = (grade, vals, cellOf, all) => {
    const row = ws.addRow([...vals, ...nos.map((n) => cellOf(n) ?? ''), all ?? '']);
    nos.forEach((n, i) => { if (grade == null || !has.has(`${grade}-${n}`)) row.getCell(vals.length + i + 1).fill = GRAY; });
  };
  const sorted = [...lines.values()].sort((a, b) => a.p.who.localeCompare(b.p.who, 'ko') || a.p.sub.localeCompare(b.p.sub, 'ko') || (a.p.grade ?? 0) - (b.p.grade ?? 0) || a.r.id - b.r.id);
  for (const { p, r, cells, all } of sorted) {
    put(p.grade, [p.who, p.sub, p.grade ?? '', r.block > 1 ? r.block : '', p.second, r.second_hours ?? '', p.room, r.room_hours ?? ''], (n) => cells.get(n), all);
  }
  if (!sorted.length) { // 보기 줄(「예)」 — 올릴 때 건너뛴다)
    const o = (k) => t(`output.load_head.${k}`);
    put(1, [o('ex_teacher_a'), o('ex_subject_a'), 1, '', '', '', '', ''], (n) => (n <= 2 ? 2 : ''), '');
    put(2, [o('ex_teacher_c'), o('ex_subject_c'), 2, 2, o('ex_teacher2_c'), 1, '', ''], (n) => (n === 1 ? 3 : ''), '');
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
  return Buffer.from(await wb.xlsx.writeBuffer());
}
