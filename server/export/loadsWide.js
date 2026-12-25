import { CEIL } from '../orgConfig.js';
import { t, bothWords } from '../../shared/text/index.js';
import { EXAMPLE_ROW } from './sheetHead.js';
import { loadsSpec, parseClassCell, pickSubject, lockLoadTerm } from './loadsImport.js';
import { loadPairCheck } from './loadPair.js';
import { applyPlans, markErrors, readWorkbook } from './import.js';

// 시수표 가로표(T-1380w · 3차 설계 7번) — 줄 = 선생님·교과(·학년), 열 = 반, 칸 = 그 반 주당 시수. 「한 칸 = DB 한 줄」이라
// 관리 번호 틀(import.js planSheet)과 안 맞아 따로 푼다. 칸은 「선생님·교과·반」 열쇠로 지금 줄과 맞댄다.
//   · 숫자를 바꾸면 고침 · 새로 채우면 넣음 · 파일에 나온 줄(선생님·교과·학년)의 빈 반 칸 = 지움(drop 으로 센다 — 화면이 한 번 묻는다)
//   · 파일에 아예 없는 줄은 건드리지 않고 untouched 로 센다(지운 건지 안 내려받은 건지 앱은 모른다)
//   · 같은 칸을 두 줄이 채우면 그 두 칸만 오류(나머지 칸은 들어간다) · 지금 자료에 같은 열쇠가 두 줄이면 그 칸은 못 고친다(지우지도 않는다)
//   · 반이 없는 「학교 전체」 줄(classroom_id NULL)은 「전체 시수」 열 — 학년을 비운 줄의 그 칸이 맞댄다(학년 줄의 빈 전체 칸은 지우지 않는다)
// 「한 줄 한 반」 꼴(지금 세로 꼴 · 반 열 「3-1」 또는 학년+반)도 같은 열쇠로 읽는다 — 세로 꼴은 빈칸으로 지우지 않는다(「지움」 ○ 만).
// 열은 자리가 아니라 머리 낱말로 찾는다(가로표·세로 꼴·탭 양식의 머리, 학교 낱말 바꾸기 전 낱말까지). 못 찾은 열은 「손 안 댐」.
// 결과 plan 은 applyPlans 가 그대로 먹는 꼴(add·change·remove·errors + 숨은 spec) — 되돌리기 기록도 같은 길로 남는다.
// 처음 보는 이름은 errors[].unknown 으로 싣는다 → newNames·addNames(loadsImport.js) 가 만들고, 부르는 쪽이 다시 plan 을 짠다.

const W = 'school.excel_wide';
const L = 'school.excel_loads';
const O = 'output.load_head';
const words = (...keys) => keys.flatMap((k) => bothWords(() => t(k))).filter(Boolean);
// 열 key → 받아 주는 머리 낱말(가로표 · 세로 꼴 짧은·긴 머리 · 시수표 탭 양식)
const HEADS = () => ({
  teacher: words(`${W}.teacher_head`, `${L}.teacher_head`, `${L}.teacher`, `${O}.teacher`),
  subject: words(`${W}.subject_head`, `${L}.subject`, `${O}.subject`),
  grade: words(`${W}.grade_head`, `${O}.grade`),
  classroom: words(`${L}.classroom_head`, `${L}.classroom`, `${O}.cls`),
  hours: words(`${W}.hours_head`, `${L}.hours`, `${O}.hours`),
  block: words(`${W}.block_head`, `${L}.block_head`, `${L}.block`, `${O}.block`),
  second: words(`${W}.second_head`, `${L}.second_head`, `${L}.second`, `${O}.teacher2`),
  second_hours: words(`${W}.second_hours_head`, `${L}.second_hours_head`, `${L}.second_hours`, `${O}.hours2`),
  gather: words(`${W}.gather_head`, `${L}.gather_head`, `${L}.gather`),
  sync: words(`${W}.sync_head`),
  room: words(`${W}.room_head`),
  room_hours: words(`${W}.room_hours_head`),
  all: words(`${W}.all_head`),
  remove: words('school.excel.remove_name', 'school.excel.remove_head'),
});
// 반 칸·낱개 모으기 칸의 「맡음」 표시 — ○ 와 같게 읽는 글자(T-1446 · 내려받을 땐 ○)
export const MARK = /^[○Oo◯●Vv✓]$/u;
const cellOf = (r, i) => (i >= 0 ? String(r?.[i] ?? '').trim() : '');

// 머리줄 → { cols:{key: 열 번호|-1}, classCols:[{ at, no }], wide }. 반 열(「1반」…)이 하나라도 있으면 가로표.
export function wideCols(head = []) {
  const h = head.map((c) => String(c ?? '').trim());
  const cols = Object.fromEntries(Object.entries(HEADS()).map(([k, ws]) => [k, h.findIndex((x) => x && ws.includes(x))]));
  const classWord = new Map();
  for (let n = 1; n <= CEIL.classNo; n++) for (const w of bothWords(() => t(`${W}.class_head`, { 반: n }))) classWord.set(w, n);
  const classCols = h.map((x, at) => ({ at, no: classWord.get(x) })).filter((c) => c.no);
  return { cols, classCols, wide: classCols.length > 0 };
}
// 머리줄 자리 — 위에서 열 줄 안에 선생님·교과 열이 둘 다 있는 첫 줄
export function findHead(rows) {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const { cols } = wideCols(rows[i] ?? []);
    if (cols.teacher >= 0 && cols.subject >= 0) return i;
  }
  return -1;
}

// 시트 줄[][] 이 반 고르기(가로표) 꼴인가 — 머리줄(선생님·교과)에 반 열이 있으면 예. 두 길(단계 올리기 · 한 파일)이 이 한 곳에서 가른다(T-1449)
export const isWideRows = (rows) => { const i = findHead(rows ?? []); return i >= 0 && wideCols(rows[i]).wide; };

const err = (status, key) => Object.assign(new Error(t(key)), { status, expose: true, code: key });
const notFound = (s, kind, extra = {}) => ({ error: t('school.excel_err.not_found', { 값: s }), unknown: { kind, value: s, ...extra } });
const numIn = (s, head, min, max) => (/^\d+$/.test(s) && Number(s) >= min && Number(s) <= max ? { value: Number(s) } : { error: t('school.excel_err.number', { 칸: head, 최소: min, 최대: max }) });
const pickPerson = (ctx, s) => {
  const hit = ctx.findPerson(s);
  if (hit.length === 1) return { id: hit[0].id };
  return hit.length ? { error: t('school.excel_err.same_name', { 값: s }) } : notFound(s, 'teacher');
};
const pickRoom = (ctx, grade, no) => {
  const c = ctx.rooms.find((x) => Number(x.grade) === grade && Number(x.class_no) === no);
  if (c) return { id: Number(c.id) };
  const value = `${grade}-${no}`;
  const fits = grade >= 1 && grade <= CEIL.grades && no >= 1 && no <= CEIL.classNo;
  return fits ? notFound(value, 'classroom', { grade, class_no: no }) : { error: t('school.excel_err.not_found', { 값: value }) };
};
// 특별실 칸 — 방 이름이면 그 방(묶음 비움) · 묶음 이름이면 그 묶음(방 비움) · 비우면 둘 다 비움(규칙을 따른다)
const pickSpecial = (ctx, s) => {
  if (!s) return { set: { special_room_id: null, room_group_id: null } };
  const r = ctx.special.find((x) => x.name === s);
  if (r) return { set: { special_room_id: Number(r.id), room_group_id: null } };
  const g = ctx.groups.find((x) => x.name === s);
  return g ? { set: { special_room_id: null, room_group_id: Number(g.id) } } : { error: t('school.excel_err.not_found', { 값: s }) };
};

const DBCOLS = ['membership_id', 'subject_id', 'classroom_id', 'weekly_hours', 'block', 'second_membership_id', 'second_hours', 'special_room_id', 'room_group_id', 'room_hours', 'gather_singles', 'sync_progress'];
const DBCOLS_SQL = DBCOLS.join(', '); // SQL 에 끼우는 코드 상수(열 이름 고정 목록)
const DBMARKS_SQL = DBCOLS.map((_, i) => `$${i + 3}`).join(', '); // 자리표 $3.. 상수
const ATTRS = DBCOLS.slice(4); // 줄(선생님·교과·학년)에 딸려 그 줄의 칸 모두에 같이 들어가는 값
const keyOf = (mid, sid, cid) => `${mid}|${sid}|${cid ?? '-'}`;

// applyPlans 가 먹는 스펙 — 표·칸 이름은 고정 값뿐
export const wideSpec = {
  name: 'loads_wide',
  get sheet() { return t(`${W}.sheet`); },
  table: 'teaching_load',
  removable: true,
  cols: [{ key: 'cell', dbcols: DBCOLS }],
  async context(db, orgId) {
    const ctx = await loadsSpec.context(db, orgId);
    ctx.groups = (await db.query(`SELECT id, name FROM special_room_group WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows;
    return ctx;
  },
  insert: async (db, orgId, set, ctx) => {
    if (!ctx.term) throw err(409, 'school.excel_err.no_term');
    await lockLoadTerm(db, ctx.term.id); // 세로표·탭 반영과 같은 학기 잠금(T-1794)
    return Number((await db.query(
      `INSERT INTO teaching_load (org_id, term_id, ${DBCOLS_SQL}) VALUES ($1, $2, ${DBMARKS_SQL}) RETURNING id`,
      [orgId, ctx.term.id, ...DBCOLS.map((c) => set[c] ?? (c === 'block' ? 1 : c === 'weekly_hours' ? 0 : c === 'gather_singles' || c === 'sync_progress' ? false : null))],
    )).rows[0].id);
  },
};

// 시트 줄[][] → 반영 계획. errors 의 line·col 은 엑셀 줄·열(1부터).
// 더 싣는 것: notes(오류 아닌 알림 — 반을 고르지 않은 새 가로줄) · form('wide'|'tall') · drop(지울 칸 수 — 「시수 n칸이 지워집니다」) · untouched({ lines, rows } — 파일에 없어 그대로 둔 줄)
export async function planWide(db, orgId, rows) {
  const hi = findHead(rows);
  if (hi < 0) throw err(400, `${W}.no_head`);
  const ctx = await wideSpec.context(db, orgId);
  const { cols: ci, classCols, wide } = wideCols(rows[hi]);
  const cur = (await db.query(
    `SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_group_id, room_hours, gather_singles, sync_progress FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`,
    [orgId, ctx.term?.id ?? 0],
  )).rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v == null || typeof v === 'boolean' ? v : Number(v)])));
  const byKey = new Map();
  for (const r of cur) if (r.membership_id && r.subject_id) { const k = keyOf(r.membership_id, r.subject_id, r.classroom_id); byKey.set(k, [...(byKey.get(k) ?? []), r]); }
  const gradeOf = new Map(ctx.rooms.map((c) => [Number(c.id), { grade: Number(c.grade), no: Number(c.class_no) }]));

  const plan = { sheet: wideSpec.sheet, form: wide ? 'wide' : 'tall', add: [], change: [], same: [], remove: [], errors: [], notes: [], drop: 0, untouched: { lines: 0, rows: 0 } };
  Object.defineProperty(plan, 'spec', { value: wideSpec });
  const bad = (line, at, key, msg, unknown) => plan.errors.push({ line, col: at >= 0 ? at + 1 : 1, key, msg, ...(unknown ? { unknown } : {}) });
  const head = (k) => cellOf(rows[hi], ci[k]);

  const want = new Map(); // 열쇠 → { line, at, mid, sid, cid, hours, attrs }
  const twice = new Set(); // 두 줄이 채운 열쇠 — 넣지도 지우지도 않는다
  const touched = new Set(); // 오류로 못 읽었어도 파일이 부른 열쇠 — 지우지 않는다
  const shown = new Set(); // 파일에 나온 줄 「선생님|교과|학년」(가로표 빈칸 = 지움의 범위) · 학년 빈 줄은 「…|-」
  const dropKeys = new Set(); // 세로 꼴 「지움」 ○
  const pairSeen = new Set(); // 맞댐 오류를 이미 찍은 「줄|칸」
  const first = new Map(); // 열쇠 → 처음 채운 줄
  const put = (line, at, mid, sid, cid, hours, attrs) => {
    const k = keyOf(mid, sid, cid);
    touched.add(k);
    // 맞댐 검사 넷(세 길 공용) — 오류는 그 줄 칸마다 한 번만 찍고 이 칸은 넣지 않는다
    const pair = loadPairCheck({ hours, block: attrs.block, secondSame: attrs.second_membership_id != null && attrs.second_membership_id === mid,
      hasSecond: 'second_membership_id' in attrs ? attrs.second_membership_id != null : undefined, secondHours: attrs.second_hours });
    if (pair.length) { for (const e of pair) if (!pairSeen.has(`${line}|${e.key}`)) { pairSeen.add(`${line}|${e.key}`); bad(line, ci[e.key], e.key, e.msg); } return; }
    const prev = want.get(k);
    if (prev) { bad(prev.line, prev.at, 'cell', t(`${W}.cell_twice`, { 줄: line })); want.delete(k); twice.add(k); }
    if (twice.has(k)) { bad(line, at, 'cell', t(`${W}.cell_twice`, { 줄: first.get(k) })); return; }
    first.set(k, line);
    want.set(k, { line, at, mid, sid, cid, hours, attrs });
  };

  for (let li = hi + 1; li < rows.length; li++) {
    const r = rows[li] ?? [];
    if (!r.some((c) => String(c ?? '').trim())) continue;
    const line = li + 1;
    const who = cellOf(r, ci.teacher);
    if (EXAMPLE_ROW.test(who)) continue; // 양식 보기 줄
    // 선생님·교과 — 못 찾으면 그 줄은 못 읽는다(처음 보는 이름은 unknown 으로 실어 만들 후보)
    let hard = false;
    const need = (k, s, pick) => {
      if (!s) { hard = true; bad(line, ci[k], k, t('school.excel_err.required', { 칸: head(k) })); return null; }
      const p = pick(ctx, s);
      if (p.error) { hard = true; bad(line, ci[k], k, p.error, p.unknown); return null; }
      return p.id;
    };
    const mid = need('teacher', who, pickPerson);
    const sid = need('subject', cellOf(r, ci.subject), pickSubject);
    // 줄 값(연강·둘째·함께 시수·특별실) — 열이 있으면 그 글자가 참값(비움 포함) · 열이 없으면 손 안 댐 · 못 읽은 칸은 그 칸만 오류
    const attrs = {};
    const attr = (k, read) => { if (ci[k] < 0) return; const got = read(cellOf(r, ci[k])); if (got.error) bad(line, ci[k], k, got.error, got.unknown); else Object.assign(attrs, got.set); };
    attr('block', (s) => { if (!s) return { set: { block: 1 } }; const n = numIn(s, head('block'), 1, CEIL.block); return n.error ? n : { set: { block: n.value } }; });
    attr('second', (s) => { if (!s) return { set: { second_membership_id: null } }; const p = pickPerson(ctx, s); return p.error ? p : { set: { second_membership_id: p.id } }; });
    attr('second_hours', (s) => { if (!s) return { set: { second_hours: null } }; const n = numIn(s, head('second_hours'), 1, CEIL.loadPerWeek); return n.error ? n : { set: { second_hours: n.value } }; });
    attr('room', (s) => pickSpecial(ctx, s));
    // 낱개 모으기(T-1446 · 가로표만) — ○ = 그 가로줄의 반 줄 모두 켬 · 비움 = 모두 끔 · 「일부」 = 손 안 댐 · 그 밖은 그 칸만 오류(시수는 들인다)
    if (wide) attr('gather', (s) => (!s ? { set: { gather_singles: false } } : MARK.test(s) ? { set: { gather_singles: true } } : s === t(`${W}.some_mark`) ? { set: {} } : { error: t(`${W}.gather_bad`, { 값: s }) }));
    // 진도 맞춤(T-1619 · 가로표만) — 낱개 모으기와 같은 규칙 · 열이 없는 옛 파일은 손 안 댐
    if (wide) attr('sync', (s) => (!s ? { set: { sync_progress: false } } : MARK.test(s) ? { set: { sync_progress: true } } : s === t(`${W}.some_mark`) ? { set: {} } : { error: t(`${W}.sync_bad`, { 값: s }) }));
    attr('room_hours', (s) => { if (!s) return { set: { room_hours: null } }; const n = numIn(s, head('room_hours'), 1, CEIL.loadPerWeek); return n.error ? n : { set: { room_hours: n.value } }; });
    const hoursOf = (s, at, hd) => { const n = numIn(s, hd, 0, CEIL.loadPerWeek); if (n.error) bad(line, at, 'hours', n.error); return n.error ? null : n.value; };
    const gradeText = cellOf(r, ci.grade);
    const g = gradeText ? numIn(gradeText, head('grade'), 1, CEIL.grades) : { value: null };
    if (g.error) bad(line, ci.grade, 'grade', g.error);

    if (wide) {
      const grade = g.error ? undefined : g.value;
      // 「주당 시수」 열(T-1446 · 반 고르기 양식) — 반 칸 ○ 가 이 값을 쓴다 · 옛 숫자 가로표엔 이 열이 없다
      const hs = cellOf(r, ci.hours);
      const base = hs ? hoursOf(hs, ci.hours, head('hours')) : null;
      const marks = classCols.filter(({ at }) => MARK.test(cellOf(r, at)));
      if (marks.length && base == null) {
        // 시수 없이 ○ — 그 가로줄만 오류 한 건 · 지움 범위(shown)에 안 넣고 그 줄 칸 열쇠를 「건드림」에 넣는다(지우지도 넣지도 않는다)
        if (!hs) bad(line, ci.hours >= 0 ? ci.hours : marks[0].at, 'hours', t(`${W}.mark_need_hours`));
        if (grade != null) for (const { no } of classCols) { const room = pickRoom(ctx, grade, no); if (!room.error) touched.add(keyOf(mid, sid, room.id)); }
        touched.add(keyOf(mid, sid, null));
        continue;
      }
      if (mid && sid && grade !== undefined) shown.add(`${mid}|${sid}|${grade ?? '-'}`);
      // 반 칸이 다 빈 새 가로줄 — 넣을 것이 없으니 알림 한 줄(있는 줄이면 지금처럼 빈칸 = 지움)
      if (base != null && grade != null && !hard && classCols.every(({ at }) => !cellOf(r, at))
        && !cur.some((o) => o.membership_id === mid && o.subject_id === sid && gradeOf.get(o.classroom_id)?.grade === grade)) {
        plan.notes.push({ line, col: ci.hours + 1, key: 'cell', msg: t(`${W}.no_class`) });
      }
      for (const { at, no } of classCols) {
        const s = cellOf(r, at);
        if (!s) continue;
        if (grade == null) { if (grade === null) bad(line, at, 'cell', t(`${W}.need_grade`)); continue; }
        const room = pickRoom(ctx, grade, no);
        if (room.error) { bad(line, at, 'cell', room.error, room.unknown); continue; } // 없는 반 — 지금 줄도 없으니 지울 것도 없다
        if (hard) { touched.add(keyOf(mid, sid, room.id)); continue; }
        const h = MARK.test(s) ? base : hoursOf(s, at, cellOf(rows[hi], at));
        if (h == null) { touched.add(keyOf(mid, sid, room.id)); continue; }
        put(line, at, mid, sid, room.id, h, attrs);
      }
      // 학교 전체 줄(반 없음) — 반 고르기 양식(「주당 시수」 열 있음)은 학년 빈 가로줄의 「주당 시수」로 읽고 「전체 시수」는 보기용이라 안 읽는다(T-1446)
      //   · 옛 숫자 가로표(「주당 시수」 열 없음)는 지금처럼 「전체 시수」 칸으로 읽는다
      if (ci.hours >= 0) {
        if (grade === null && !hard && hs) { if (base == null) touched.add(keyOf(mid, sid, null)); else put(line, ci.hours, mid, sid, null, base, attrs); }
        continue;
      }
      const all = cellOf(r, ci.all);
      if (all && !hard) {
        const h = hoursOf(all, ci.all, head('all'));
        if (h == null) touched.add(keyOf(mid, sid, null)); else put(line, ci.all, mid, sid, null, h, attrs);
      }
      continue;
    }

    // 세로 꼴 — 반 칸 「3-1」 · 학년+반(「1~4」 꼴이면 여러 반) · 둘 다 비면 학교 전체
    const clsText = cellOf(r, ci.classroom);
    let targets = [];
    let at = ci.classroom >= 0 ? ci.classroom : ci.grade;
    const m = /^(\d{1,2})\s*(?:학년|-|\s)\s*(\d{1,3})\s*(?:반)?$/.exec(clsText); // 문구-예외: 올린 칸 읽기(「3-1」·「3학년 1반」)
    if (g.error) continue;
    if (m) targets = [[Number(m[1]), Number(m[2])]];
    else if (!clsText && g.value == null) targets = [null];
    else if (g.value != null) {
      const pc = parseClassCell(clsText);
      if (pc.bad) { bad(line, at, 'classroom', pc.bad); continue; }
      const nos = pc.all ? ctx.rooms.filter((c) => Number(c.grade) === g.value).map((c) => Number(c.class_no)) : pc.nums;
      if (!nos.length) { bad(line, at, 'classroom', t('output.load_err.grade_empty', { 학년: g.value })); continue; }
      targets = nos.map((no) => [g.value, no]);
    } else { bad(line, at, 'classroom', t('school.excel_err.class_cell')); continue; }
    const cids = [];
    for (const tg of targets) {
      if (!tg) { cids.push(null); continue; }
      const room = pickRoom(ctx, tg[0], tg[1]);
      if (room.error) bad(line, at, 'classroom', room.error, room.unknown); else cids.push(room.id);
    }
    if (hard) continue;
    if (ci.remove >= 0 && cellOf(r, ci.remove) === t('school.excel.yes_mark')) { for (const cid of cids) { dropKeys.add(keyOf(mid, sid, cid)); touched.add(keyOf(mid, sid, cid)); } continue; }
    at = ci.hours;
    const hs = cellOf(r, ci.hours);
    if (!hs) { bad(line, at, 'hours', t(`${W}.need_hours`)); for (const cid of cids) touched.add(keyOf(mid, sid, cid)); continue; }
    const h = hoursOf(hs, at, head('hours'));
    for (const cid of cids) { if (h == null) touched.add(keyOf(mid, sid, cid)); else put(line, at, mid, sid, cid, h, attrs); }
  }

  // 바라는 칸 → 넣음·고침·같음 — 지금 자료에 같은 열쇠가 두 줄이면 그 칸은 못 고친다(같으면 같음)
  for (const [k, w] of want) {
    const has = byKey.get(k) ?? [];
    const set = { weekly_hours: w.hours, ...w.attrs };
    const diff = (o) => Object.keys(set).filter((c) => o[c] !== set[c]);
    if (!has.length) { plan.add.push({ line: w.line, set: { membership_id: w.mid, subject_id: w.sid, classroom_id: w.cid, ...set } }); continue; }
    const same = has.find((o) => !diff(o).length);
    if (same) { plan.same.push(same.id); continue; }
    if (has.length > 1) { bad(w.line, w.at, 'cell', t(`${W}.dup_rows`)); continue; }
    plan.change.push({ line: w.line, id: has[0].id, set: Object.fromEntries(diff(has[0]).map((c) => [c, set[c]])) });
  }
  // 지움 — 가로표: 파일에 나온 줄의, 파일에 열이 있는 반 칸이 비었을 때 · 학교 전체 줄은 학년 빈 줄의 「전체 시수」 칸이 비었을 때
  //        세로 꼴: 「지움」 ○ 만. 같은 열쇠 두 줄 자료는 어느 쪽이든 지우지 않는다.
  const fileNos = new Set(classCols.map((c) => c.no));
  const lines = new Set();
  for (const r of cur) {
    const k = r.membership_id && r.subject_id ? keyOf(r.membership_id, r.subject_id, r.classroom_id) : null;
    if (k && (want.has(k) || twice.has(k))) continue;
    const single = k && byKey.get(k).length === 1;
    let gone = false;
    let line = null;
    if (k && !touched.has(k)) {
      if (wide && r.classroom_id != null) {
        const c = gradeOf.get(r.classroom_id);
        line = c ? `${r.membership_id}|${r.subject_id}|${c.grade}` : null;
        gone = !!c && shown.has(line) && fileNos.has(c.no);
      } else if (wide) {
        line = `${r.membership_id}|${r.subject_id}|-`;
        gone = (ci.hours >= 0 || ci.all >= 0) && shown.has(line);
      }
    }
    if (k && dropKeys.has(k)) gone = true;
    if (gone && single) { plan.remove.push({ line: 0, id: r.id }); continue; }
    if (k && touched.has(k)) continue; // 파일이 부른 칸(오류로 못 읽음) — 「없는 줄」로 세지 않는다
    if (gone) continue; // 같은 열쇠 두 줄 자료의 빈칸 — 지우지 않고 그대로(가로표가 못 담는 줄)
    if (wide && line && shown.has(line)) continue; // 나온 줄이지만 파일에 그 반 열이 없음 — 손 안 댐
    plan.untouched.rows++;
    lines.add(wide && line ? line : `row|${r.id}`);
  }
  plan.untouched.lines = lines.size;
  plan.drop = plan.remove.length;
  return plan;
}

// 엑셀 파일 → 계획. 머리줄(선생님·교과)이 있는 첫 시트를 읽는다.
export async function planWideFile(db, orgId, buf) {
  const book = await readWorkbook(buf);
  const name = Object.keys(book).find((n) => findHead(book[n]) >= 0);
  if (!name) throw err(400, `${W}.no_head`);
  const plan = await planWide(db, orgId, book[name]);
  plan.sheet = name; // 올린 파일의 시트 이름 — 빨간 칸 파일이 그 시트를 찾는다
  return plan;
}

// 올린 반 고르기 파일 → 빨간 칸 파일(T-1450) — 틀린 칸 빨강 + 메모 + 맨 앞 「오류」 시트 · 오류가 없으면 file 은 null(안 만든다)
// 틀은 import.js markErrors 를 꺼내 쓴다. 「오류」 시트의 칸 이름은 올린 파일 머리줄의 그 칸 글자.
export async function wideErrorFile(db, orgId, buf) {
  const book = await readWorkbook(buf);
  const plan = await planWideFile(db, orgId, buf);
  if (!plan.errors.length) return { plan, file: null };
  const rows = book[plan.sheet];
  const headRow = rows[findHead(rows)] ?? [];
  const errors = plan.errors.map((e) => ({ ...e, head: String(headRow[e.col - 1] ?? '').trim() }));
  return { plan, file: await markErrors(buf, [{ sheet: plan.sheet, errors, spec: wideSpec }]) };
}

// 계획 → DB(트랜잭션 안의 client · 부르는 쪽이 inTx). 지움까지 반영한다 — 지울 칸이 있으면 화면이 plan.drop 으로 먼저 한 번 묻는다.
// made: 처음 보는 이름을 만들어 넣은 기록(addNames) — 같은 되돌리기 묶음에 싣는다.
export const applyWide = (client, orgId, userId, plan, { made = [] } = {}) => applyPlans(client, orgId, userId, [plan], { remove: true, made });
