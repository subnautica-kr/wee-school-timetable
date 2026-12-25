import ExcelJS from 'exceljs';
import { CEIL, firstPeriodsOf, loadConfig } from '../orgConfig.js';
import { bulkPinCells, pinKindFits } from '../routes/pins.js';
import { parsePeriodRange } from '../../shared/periodRange.js';
import { slotMisfit, buildSchool } from './slotFits.js';
import { t, 값이름, liveText } from '../../shared/text/index.js';
import { EXAMPLE_ROW, headed } from './sheetHead.js';
import { loadPairCheck, findSubject } from './loadPair.js';
import { likelySamePairs, pairText, nameKey } from '../../shared/sameName.js';
import { PIN_TARGETS, PIN_KIND, PIN_KINDS, MEMBER_STATUS_LOGIN } from '../../shared/codes.js';

// 시수표 올리기 — 양식 · 표 읽기. 못 읽은 줄은 버리지 않고 사유와 함께 돌려준다(미리보기가 빨강으로 보인다).
// 열: 교사(이름 또는 로그인 ID) · 교과 · 학년 · 반 · 주당 시수 · 연강 · 둘째 교사 · 함께 시수. 새 열은 전부 선택 항목 — 연강·둘째 교사 열이 없어도 읽힌다.
// 머리 글자는 문구 파일 output.load_head 한 곳 — 올리면 parseLoadRows 가 이 낱말(교사·교과·학년·반·시수·연강·둘째·함께)로 열을 다시 찾는다
export const LOAD_TEMPLATE_HEADER = liveText(() => ['teacher', 'subject', 'grade', 'cls', 'hours', 'block', 'teacher2', 'hours2'].map((k) => t(`output.load_head.${k}`))); // 요청 학교의 낱말로(T-1364)

// 반 칸 풀이: '' → 전체(null) · '1,3,5' · '1~4' · '1-4'. 읽지 못하면 { bad }.
export function parseClassCell(raw) {
  const v = String(raw ?? '').replace(/반/g, '').replace(/\s+/g, '').replace(/[∼～―–—]/g, '~');
  if (!v) return { all: true, nums: [] };
  const nums = new Set();
  for (const part of v.split(/[,，、·]/)) {
    if (!part) continue;
    const m = /^(\d+)(?:[~-](\d+))?$/.exec(part);
    if (!m) return { bad: t('output.load_err.class_bad', { 값: raw }) };
    const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
    if (b < a || b - a > CEIL.classNo) return { bad: t('output.load_err.class_range', { 값: raw }) };
    for (let i = a; i <= b; i++) nums.add(i);
  }
  return nums.size ? { all: false, nums: [...nums].sort((x, y) => x - y) } : { all: true, nums: [] };
}

// 연강 칸: 비움·아니오·0 → 1(낱개) · ○ 예 Y 연강 → 2 · 숫자 → 그 시수
const YES = /^(o|y|yes|true|○|◯|✓|v|예|네|연강|있음)$/i;
const NO = /^(x|n|no|false|×|아니오|아니요|없음|-)$/i;
export function parseBlock(raw) {
  const v = String(raw ?? '').trim();
  if (!v || NO.test(v)) return { block: 1 };
  if (YES.test(v)) return { block: 2 };
  const m = /^(\d+)\s*(시수|시간)?$/.exec(v);
  if (!m) return { bad: t('output.load_err.block_bad', { 값: raw }) };
  const n = Number(m[1]);
  if (n > CEIL.block) return { bad: t('output.load_err.block_ceil', { 한도: CEIL.block }) };
  return { block: Math.max(1, n) };
}

const norm = (s) => String(s ?? '').trim().toLowerCase();

// 시수 칸 읽기(T-1673 가2·가3) — 정수만. 빈칸 null · 「3」「3시간」 → 3 · 「3.5」「-2」「2~3」 같은 꼴은 NaN(조용히 자르지 않는다 — 부르는 쪽이 그 줄 오류로)
export const wholeNum = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const m = /^(\d+)\s*(?:시수|시간)?$/.exec(s);
  return m ? Number(m[1]) : NaN;
};

// table: 문자열 2차원 배열(readTable). people: [{membership_id,name,login_id}] · classrooms · subjects
export function parseLoadRows(table, { people, classrooms, subjects }) {
  const hi = table.findIndex((r) => r.some((c) => /교과|과목/.test(c)) && r.some((c) => /교사|선생|시수/.test(c)));
  const head = hi >= 0 ? table[hi] : null;
  const col = (re, dflt, not = null) => { const i = head ? head.findIndex((c) => re.test(c) && !(not && not.test(c))) : -1; return i >= 0 ? i : (head ? -1 : dflt); };
  const SECOND = /둘째|함께|보조|협력/; // 둘째 교사 열 머리 — 「교사」·「시수」 열 찾기에서 뺀다
  const ci = { who: col(/교사|선생/, 0, SECOND), sub: col(/교과|과목/, 1), grade: col(/^학년/, 2), cls: col(/^반/, 3), hours: col(/시수|시간/, 4, SECOND), block: col(/연강/, 5),
    who2: col(/둘째|협력|보조/, 6, /시수|시간/), hours2: col(/함께.*(시수|시간)|둘째.*(시수|시간)/, 7) };
  const at = (r, k) => (ci[k] >= 0 ? (r[ci[k]] ?? '') : '');
  const out = [];
  table.forEach((r, i) => {
    if (i === hi || !r.some((c) => c)) return;
    if (hi < 0 && i === 0 && !/\d/.test(`${at(r, 'grade')}${at(r, 'hours')}`)) return; // 머리 없는 파일의 제목 줄
    const who = String(at(r, 'who')).trim();
    if (EXAMPLE_ROW.test(who)) return; // 양식 보기 줄 — 조용히 건너뛴다(못 읽음으로 세지 않음)
    const subName = String(at(r, 'sub')).trim();
    // 학년 칸은 정수 하나만(「3」「3학년」) — 「1~2」「5,6」「3.5」를 첫 숫자로 줄이지 않고 그 줄 오류로(T-1794 17)
    const num = (v) => { const m = /^(\d{1,2})\s*(?:학년)?$/.exec(String(v ?? '').trim()); return m ? Number(m[1]) : null; };
    let gradeRaw = String(at(r, 'grade')).trim();
    let clsRaw = String(at(r, 'cls')).trim();
    // 학년 칸이 비었는데 반 칸에 학년이 든 꼴(「1학년 1반」·「1학년 1·2반」·「1학년 전체」·「3-1」) — 반 칸에서 학년을 뗀다
    if (!gradeRaw && clsRaw) {
      const g = /^(\d{1,2})\s*학년\s*(.*)$/.exec(clsRaw) ?? /^(\d{1,2})\s*-\s*(\d{1,3})\s*(?:반)?$/.exec(clsRaw); // 문구-예외: 올린 칸 읽기
      if (g) { gradeRaw = g[1]; clsRaw = String(g[2] ?? '').replace(/전체/g, '').trim(); } // 문구-예외: 올린 칸 읽기
    }
    const grade = gradeRaw ? num(gradeRaw) : null;
    const hours = wholeNum(at(r, 'hours'));
    const why = [];
    // 처음 보는 이름(T-1373) — 학교 자료 넣기와 같은 꼴 { kind, value[, grade, class_no] }. 이것만 걸린 줄은 만들어 넣으면 읽힌다.
    const names = [];
    const soft = [];
    const unknown = (u, reason) => { names.push(u); soft.push(reason); };
    let teacherMissing = false;
    let membership_id = null;
    const findPerson = (name) => {
      const hit = people.filter((p) => norm(p.login_id) === norm(name));
      return hit.length ? hit : people.filter((p) => nameKey(p.name) === nameKey(name)); // 이름은 칸 편집과 같은 맞대기(T-1794 19)
    };
    if (!who) { why.push(t('output.load_err.teacher_empty')); teacherMissing = true; } else {
      const byName = findPerson(who);
      if (byName.length === 1) membership_id = Number(byName[0].membership_id);
      else if (byName.length > 1) { why.push(t('output.load_err.teacher_dup')); teacherMissing = true; } else { unknown({ kind: 'teacher', value: who }, t('output.load_err.teacher_none')); teacherMissing = true; }
    }
    // 둘째 교사(선택 · 명단의 누구나) · 함께 시수(비우면 전부)
    const who2 = String(at(r, 'who2')).trim();
    let second_membership_id = null;
    let second_hours = null;
    if (who2) {
      const p2 = findPerson(who2);
      if (p2.length === 1) second_membership_id = Number(p2[0].membership_id);
      else if (p2.length > 1) why.push(t('output.load_err.second_dup'));
      else unknown({ kind: 'teacher', value: who2 }, t('output.load_err.second_none'));
    }
    const h2raw = String(at(r, 'hours2')).trim();
    if (h2raw) {
      const h2 = wholeNum(h2raw);
      if (h2 == null || Number.isNaN(h2) || h2 < 1) why.push(t('output.load_err.hours2_bad'));
      else second_hours = h2;
    }
    const secondSame = !!who2 && (nameKey(who2) === nameKey(who) || (second_membership_id != null && second_membership_id === membership_id));
    const sb = findSubject(subjects, subName);
    if (!sb) { if (subName) unknown({ kind: 'subject', value: subName }, t('output.load_err.subject_none')); else why.push(t('output.load_err.subject_empty')); }
    if (hours == null || Number.isNaN(hours)) why.push(t('output.load_err.hours_bad'));
    else if (hours > CEIL.loadPerWeek) why.push(t('output.load_err.hours_ceil', { 한도: CEIL.loadPerWeek }));
    const blk = parseBlock(at(r, 'block'));
    if (blk.bad) why.push(blk.bad);
    // 맞댐 검사 넷(세 길 공용 · loadPair.js) — 둘째 선생님을 못 찾은 줄(만들 후보)은 「없음」으로 세지 않는다
    const pairErrs = loadPairCheck({ hours, block: blk.block, secondSame, hasSecond: who2 ? (second_membership_id != null || undefined) : false, secondHours: second_hours });
    for (const e of pairErrs) why.push(e.msg);
    if (secondSame) second_membership_id = null;
    if (pairErrs.some((e) => e.key === 'second_hours')) second_hours = null;
    // 반: 학년·반 모두 비움 = 학교 전체(classroom_id 비움) · 학년만 = 그 학년 전체 · 학년+반 목록
    // 없는 반은 반 칸에 적힌 번호로 만들어 메운다(T-1373). 「그 학년 전체」인데 반이 하나도 없으면 몇 반인지 셀 수 없어 그 줄만 못 읽음.
    const pc = parseClassCell(clsRaw);
    let classroom_ids = null; // null = 학교 전체
    let target = t('output.load_target.school');
    if (pc.bad) why.push(pc.bad);
    else if (gradeRaw && grade == null) why.push(t('output.load_err.grade_bad'));
    else if (grade == null) {
      if (!pc.all) why.push(t('output.load_err.class_no_grade'));
    } else {
      const inGrade = classrooms.filter((c) => c.grade === grade);
      const picked = pc.all ? inGrade : inGrade.filter((c) => pc.nums.includes(c.class_no));
      const lost = pc.all ? [] : pc.nums.filter((n) => !inGrade.some((c) => c.class_no === n));
      const fits = grade >= 1 && grade <= CEIL.grades;
      if (pc.all && !inGrade.length) why.push(t('output.load_err.grade_empty', { 학년: grade }));
      else if (lost.length && !fits) why.push(t('output.load_err.class_lost', { 학년: grade, 반: lost.join('·') }));
      else if (lost.length) {
        for (const n of lost) names.push({ kind: 'classroom', value: `${grade}-${n}`, grade, class_no: n });
        soft.push(inGrade.length ? t('output.load_err.class_lost', { 학년: grade, 반: lost.join('·') }) : t('output.load_err.grade_empty', { 학년: grade }));
      }
      classroom_ids = picked.map((c) => Number(c.id));
      target = pc.all ? t('output.load_target.grade_all', { 학년: grade, 수: picked.length }) : t('output.load_target.grade_cls', { 학년: grade, 반: pc.nums.join('·') });
    }
    // 교사만 못 맞춘 줄(다른 건 다 읽힘)은 「교사 빈 줄로 받기」로 고를 수 있다
    const all = [...why, ...soft];
    const onlyTeacher = teacherMissing && all.length === 1;
    out.push({
      line: i + 1, teacher: who, subject: subName, grade, cls: clsRaw, hours, block: blk.block ?? 1, target,
      membership_id, ...(who2 ? { second_teacher: who2, second_membership_id, second_hours } : {}), subject_id: sb ? Number(sb.id) : null, classroom_ids,
      ok: !all.length, blank_teacher_ok: onlyTeacher, reason: all.join(' · '),
      ...(names.length ? { names, fill: !why.length } : {}), // fill: 처음 보는 이름만 만들면 읽히는 줄
    });
  });
  return out;
}

export async function makeLoadTemplate() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(t('output.load_head.sheet'));
  ws.addRow([...LOAD_TEMPLATE_HEADER]).font = { bold: true };
  const h = (k) => t(`output.load_head.${k}`);
  ws.addRow([h('ex_teacher_a'), h('ex_subject_a'), 3, '1~4', 2, '○', '', '']);
  ws.addRow([h('ex_teacher_a'), h('ex_subject_b'), 4, '', 2, '', '', '']);
  ws.addRow([h('ex_teacher_c'), h('ex_subject_c'), '', '', 2, '', h('ex_teacher2_c'), 1]);
  ws.columns.forEach((c) => { c.width = 18; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// ───────── 엑셀 바닥(T-1301b③) — 시수표·고정금지 스펙. 학교(기관) 단위 줄만, 현재 학기 ─────────
// 스펙 꼴은 import.js 의 설명을 본다. 칸 글자는 지금 저장 값에서 만들고, 올린 글은 목록(이름·반·교과)에서 찾는다.
const STRICT_NUM = /^\d+$/;
const classText = (c) => `${c.grade}-${c.class_no}`;
const parseClass = (s) => { const m = /^(\d{1,2})\s*(?:학년|-|\s)\s*(\d{1,2})\s*(?:반)?$/.exec(s); return m ? [Number(m[1]), Number(m[2])] : null; };
const numIn = (s, head, min, max) => (STRICT_NUM.test(s) && Number(s) >= min && Number(s) <= max ? { value: Number(s) } : { error: t('school.excel_err.number', { 칸: head, 최소: min, 최대: max }) });

async function schoolCtx(db, orgId) {
  const term = (await db.query(`SELECT id FROM term WHERE org_id = $1 AND status = '진행' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1`, [orgId])).rows[0] ?? null; // 문구-예외: 저장 값
  const people = (await db.query(
    `SELECT m.id, m.name, m.status, u.login_id FROM membership m LEFT JOIN app_user u ON u.id = m.user_id AND u.deleted_at IS NULL WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.role <> '시스템관리자' ORDER BY m.name, m.id`, [orgId], // 문구-예외: 저장 값
  )).rows.map((p) => ({ id: Number(p.id), name: p.name ?? '', login: p.login_id ?? '', live: MEMBER_STATUS_LOGIN.includes(p.status) }));
  // 사람 찾기(T-1794 18) — 아이디 먼저, 없으면 이름(칸 편집과 같은 맞대기). 재직·휴직이 있으면 그 사람들만 후보 — 전출·숨김 사람과 이름이 같은 재직자가 「같은 이름」 오류가 되지 않게.
  // 재직·휴직이 없으면 전출·숨김도 본다(그 사람 줄을 내려받아 그대로 올리는 길). 그래도 둘 이상이면 부르는 쪽이 그 줄 오류로.
  const liveFirst = (hit) => { const live = hit.filter((p) => p.live); return live.length ? live : hit; };
  const findPerson = (s) => { const byLogin = people.filter((p) => p.login && norm(p.login) === norm(s)); return liveFirst(byLogin.length ? byLogin : people.filter((p) => nameKey(p.name) === nameKey(s))); };
  // 내려받을 칸 글자 — 이름으로 그 사람 하나가 찾아지면 이름, 아니면 아이디(그것으로 찾아질 때). 둘 다 안 되면 이름(올리면 그 줄이 「같은 이름」 오류)
  const only = (s, id) => { const h = findPerson(s); return h.length === 1 && h[0].id === id; };
  const personText = (id) => { const p = people.find((x) => x.id === Number(id)); if (!p) return ''; return only(p.name, p.id) || !p.login || !only(p.login, p.id) ? p.name : p.login; };
  const rooms = (await db.query(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, term?.id ?? 0])).rows;
  const subjects = (await db.query(`SELECT id, name, short_name FROM subject WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows;
  const special = (await db.query(`SELECT id, name FROM special_room WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows;
  return { term, people, personText, findPerson, rooms, subjects, special };
}
// 이름으로 사람 찾기 → { id } | { error[, unknown] } — unknown 은 「목록에 처음 나온 이름」(T-1369 · 만들어 넣을 후보)
const notFound = (s, kind, extra = {}) => ({ error: t('school.excel_err.not_found', { 값: s }), unknown: { kind, value: s, ...extra } });
const pickPerson = (ctx, s) => {
  const hit = ctx.findPerson(s);
  if (hit.length === 1) return { id: hit[0].id };
  return hit.length ? { error: t('school.excel_err.same_name', { 값: s }) } : notFound(s, 'teacher');
};
export const pickSubject = (ctx, s) => { const h = findSubject(ctx.subjects, s); return h ? { id: Number(h.id) } : notFound(s, 'subject'); };
// 반 「학년-반」 찾기 — 학년·반 번호가 상한 안이면 만들 후보(unknown)
const pickRoom = (ctx, s) => {
  const g = parseClass(s);
  if (!g) return { error: t('school.excel_err.class_cell') };
  const c = ctx.rooms.find((x) => x.grade === g[0] && x.class_no === g[1]);
  if (c) return { id: Number(c.id) };
  const fits = g[0] >= 1 && g[0] <= CEIL.grades && g[1] >= 1 && g[1] <= CEIL.classNo;
  return fits ? notFound(s, 'classroom', { value: `${g[0]}-${g[1]}`, grade: g[0], class_no: g[1] }) : { error: t('school.excel_err.not_found', { 값: s }) };
};
// 시수 줄 쓰기를 학기 하나씩 줄 세운다(거래 끝에 풀림) — routes/loads.js lockTerm 과 같은 열쇠라 탭 반영·낱줄 넣기와 서로 기다린다(T-1794 · 부르는 쪽이 거래 안)
export const lockLoadTerm = (db, termId) => db.query(`SELECT pg_advisory_xact_lock(hashtext('teaching_load:' || $1::text))`, [termId]);
const needTerm = (ctx) => { if (!ctx.term) throw Object.assign(new Error(t('school.excel_err.no_term')), { status: 409, expose: true, code: 'school.excel_err.no_term' }); return ctx.term.id; };

// 세로 시수표 한 줄의 맞댐 검사 — 칸 글자(cells)에서 값을 뽑아 loadPairCheck 에 넘긴다 · 읽지 못한 칸은 그 칸 오류가 따로 있으니 건너뜀 · [{ key, error }]
function specPair(ctx, cells) {
  const num = (v) => (STRICT_NUM.test(String(v ?? '').trim()) ? Number(v) : null);
  const t1 = cells.teacher ? pickPerson(ctx, cells.teacher) : {};
  const t2 = cells.second ? pickPerson(ctx, cells.second) : {};
  const secondSame = !!cells.second && (cells.second === cells.teacher || (t1.id != null && t1.id === t2.id));
  const b = cells.block ? numIn(cells.block, '', 1, CEIL.block) : { value: 1 };
  return loadPairCheck({ hours: num(cells.hours), block: b.error ? null : b.value, secondSame, hasSecond: !!cells.second, secondHours: num(cells.second_hours) }).map((e) => ({ key: e.key, error: e.msg }));
}

const LG = 'school.excel_loads';
const PG = 'school.excel_pins';
export const loadsSpec = {
  name: 'loads',
  get sheet() { return t('school.excel_loads.sheet'); },
  get help() { return t('school.excel_loads.help'); },
  table: 'teaching_load',
  removable: true,
  undo: { subject: ['name'], teaching_load: ['special_room_id', 'room_group_id', 'room_hours', 'gather_singles', 'sync_progress'] }, // 처음 보는 교과를 만들어 넣은 기록(T-1369) — 명단·반은 명단·학교 기본 스펙이 이미 허용 · 방 칸은 가로표(loadsWide.js, T-1380w)가 쓴다
  cols: [
    headed(LG, 'teacher', true, { dbcols: ['membership_id'], required: true,
      read: (s, ctx) => { const p = pickPerson(ctx, s); return p.error ? p : { set: { membership_id: p.id } }; } }),
    headed(LG, 'subject', false, { dbcols: ['subject_id'], required: true,
      read: (s, ctx) => { const p = pickSubject(ctx, s); return p.error ? p : { set: { subject_id: p.id } }; } }),
    headed(LG, 'classroom', true, { dbcols: ['classroom_id'],
      read: (s, ctx) => {
        if (!s) return { set: { classroom_id: null } };
        const p = pickRoom(ctx, s);
        return p.error ? p : { set: { classroom_id: p.id } };
      } }),
    headed(LG, 'hours', false, { dbcols: ['weekly_hours'], required: true,
      read(s) { const n = numIn(s, this.head, 0, CEIL.loadPerWeek); return n.error ? n : { set: { weekly_hours: n.value } }; } }),
    headed(LG, 'block', true, { dbcols: ['block'],
      read(s, ctx, cells) { if (!s) return { set: { block: 1 } }; const n = numIn(s, this.head, 1, CEIL.block); return n.error ? n : (specPair(ctx, cells).find((e) => e.key === 'block') ?? { set: { block: n.value } }); } }),
    headed(LG, 'gather', true, { dbcols: ['gather_singles'], // 낱개 모으기(T-1398w) — ○ = 켬 · 비움 = 끔 · 열이 없는 옛 파일은 손 안 댐
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} };
        const v = String(s ?? '').trim();
        if (!v || NO.test(v)) return { set: { gather_singles: false } };
        if (YES.test(v)) return { set: { gather_singles: true } };
        return { error: t('output.load_err.gather_bad', { 값: s }) };
      } }),
    headed(LG, 'sync', true, { dbcols: ['sync_progress'], // 진도 맞춤(T-1638 · 넓은 꼴 T-1619 와 같은 규칙) — ○ = 켬 · 비움 = 끔 · 「일부」 = 손 안 댐 · 그 밖 글자는 그 칸만 오류 · 열이 없는 옛 파일은 손 안 댐
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} };
        const v = String(s ?? '').trim();
        if (!v) return { set: { sync_progress: false } };
        if (YES.test(v)) return { set: { sync_progress: true } };
        if (v === t('school.excel_wide.some_mark')) return { set: {} };
        return { error: t(`${LG}.sync_bad`, { 값: s }), keep: true };
      } }),
    headed(LG, 'second', true, { dbcols: ['second_membership_id'],
      read: (s, ctx, cells) => { if (!s) return { set: { second_membership_id: null } }; const p = pickPerson(ctx, s); return p.error ? p : (specPair(ctx, cells).find((e) => e.key === 'second') ?? { set: { second_membership_id: p.id } }); } }),
    headed(LG, 'second_hours', true, { dbcols: ['second_hours'],
      read(s, ctx, cells) { if (!s) return { set: { second_hours: null } }; const n = numIn(s, this.head, 1, CEIL.loadPerWeek); return n.error ? n : (specPair(ctx, cells).find((e) => e.key === 'second_hours') ?? { set: { second_hours: n.value } }); } }),
  ],
  context: schoolCtx,
  rows: async (db, orgId, ctx) => (await db.query(
    `SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block, gather_singles, sync_progress, second_membership_id, second_hours FROM teaching_load
      WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`,
    [orgId, ctx.term?.id ?? 0],
  )).rows.map((r) => {
    const room = ctx.rooms.find((x) => Number(x.id) === Number(r.classroom_id));
    return {
      id: Number(r.id),
      text: {
        teacher: r.membership_id ? ctx.personText(r.membership_id) : '',
        subject: ctx.subjects.find((x) => Number(x.id) === Number(r.subject_id))?.name ?? '',
        classroom: room ? classText(room) : '',
        hours: String(r.weekly_hours ?? 0),
        block: r.block > 1 ? String(r.block) : '',
        gather: r.gather_singles ? '○' : '',
        sync: r.sync_progress ? '○' : '',
        second: r.second_membership_id ? ctx.personText(r.second_membership_id) : '',
        second_hours: r.second_hours == null ? '' : String(r.second_hours),
      },
      set: {},
    };
  }),
  insert: async (db, orgId, set, ctx) => (await lockLoadTerm(db, needTerm(ctx)), Number((await db.query(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, gather_singles, sync_progress, second_membership_id, second_hours) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [orgId, needTerm(ctx), set.membership_id ?? null, set.subject_id ?? null, set.classroom_id ?? null, set.weekly_hours ?? 0, set.block ?? 1, set.gather_singles ?? false, set.sync_progress ?? false, set.second_membership_id ?? null, set.second_hours ?? null],
  )).rows[0].id)),
};

const TARGET_KINDS = PIN_TARGETS; // 교사·반·특별실 차례 — 아래 [0]·[1] 이 이 차례를 쓴다
const J = (v) => JSON.stringify(v);
const KIND_OF = (word) => TARGET_KINDS.find((k) => 값이름('pin.target_kind', k) === word || k === word);
const PIN_KIND_OF = (word) => PIN_KINDS.find((x) => 값이름('pin.kind', x) === word || x === word);
// 피하기는 선생님 줄만(T-1456) — 대상 종류와 종류를 맞대 봐야 알아서 줄 단위로 본다. 틀리면 그 줄만 오류, 오류는 종류 칸 한 곳에만 찍는다(T-1460).
const avoidMisfit = (cells) => { const tk = KIND_OF(cells.target_kind); const k = PIN_KIND_OF(cells.kind); return !!(tk && k && !pinKindFits(k, tk)); };
const dayChars = () => [...t('school.excel_pins.weekdays')];
const pickTarget = (ctx, kind, s) => {
  if (kind === TARGET_KINDS[0]) return pickPerson(ctx, s);
  if (kind === TARGET_KINDS[1]) return pickRoom(ctx, s);
  // 특별실 이름은 만들 후보로 안 올린다(쓰임·정원을 모른다 — 특별실 단계가 맡는다)
  const sp = ctx.special.find((x) => x.name === s);
  return sp ? { id: Number(sp.id) } : { error: t('school.excel_err.not_found', { 값: s }) };
};
// 「대상 종류」·「대상」 두 칸은 얽혀 있어 어느 쪽을 고쳐도 종류와 번호를 같이 다시 정한다 — 짝이 어긋나지 않는다
const readTarget = (cells, ctx) => {
  const kind = KIND_OF(cells.target_kind);
  if (!kind) return { error: t('school.excel_err.pin_target_kind') };
  const p = pickTarget(ctx, kind, cells.target);
  return p.error ? p : { set: { target_kind: kind, target_id: p.id } };
};
const targetText = (ctx, kind, id) => {
  if (kind === TARGET_KINDS[0]) return ctx.personText(id);
  if (kind === TARGET_KINDS[1]) { const c = ctx.rooms.find((x) => Number(x.id) === Number(id)); return c ? classText(c) : ''; }
  return ctx.special.find((x) => Number(x.id) === Number(id))?.name ?? '';
};

export const pinsSpec = {
  name: 'pins',
  get sheet() { return t('school.excel_pins.sheet'); },
  get oldSheet() { return t('school.excel_pins.sheet_old'); }, // 옛 이름 시트로 받은 파일도 읽는다(T-1714)
  get help() { return t('school.excel_pins.help'); },
  table: 'pin',
  removable: true,
  undo: { subject: ['name'] },
  cols: [
    headed(PG, 'target_kind', true, { dbcols: ['target_kind', 'target_id'], required: true, list: () => TARGET_KINDS.map((k) => 값이름('pin.target_kind', k)), read: (s, ctx, cells) => readTarget(cells, ctx) }),
    headed(PG, 'target', true, { dbcols: ['target_kind', 'target_id'], required: true, read: (s, ctx, cells) => readTarget(cells, ctx) }),
    // 요일·교시 칸(T-1381w): 교시는 「3」 「1~3」 「5,6」 「1~3,5」 · 비우면 그 요일 종일. 요일을 비우면 그 교시 모든 요일. 둘 다 비면 그 줄만 못 읽음.
    // 읽은 값은 set.wd(요일 목록 · null = 모든 요일) · set.pr(교시 목록 · null = 종일)로 두고 write() 가 칸으로 편다.
    headed(PG, 'weekday', false, { dbcols: ['weekday'],
      read: (s, ctx, cells) => {
        if (!s) return cells.period ? { set: { wd: null, wdOne: false } } : { error: t('school.excel_err.pin_blank_both') };
        const i = s.length === 1 ? dayChars().indexOf(s) : -1;
        if (i < 0) return { error: t('school.excel_err.weekday') };
        return ctx.pinSch && !ctx.pinSch.days.includes(i + 1) ? { error: t('school.excel_err.pin_day_off', { 요일: s }) } : { set: { wd: [i + 1], wdOne: true } };
      } }),
    headed(PG, 'period', false, { dbcols: ['period'],
      read(s, ctx, cells) {
        const r = parsePeriodRange(s, CEIL.periods);
        if (r.bad) return { error: t('school.excel_err.pin_period') };
        // 요일 하나 · 교시 하나인 한 칸 줄은 그 학교 그 날 교시 밖이면 막는다(여러 칸 줄은 write 가 밖을 잘라 알린다)
        if (!r.all && r.one && !r.cut && ctx.pinSch) {
          const wd = (cells.weekday ?? '').length === 1 ? dayChars().indexOf(cells.weekday) + 1 : 0;
          const tg = wd > 0 ? readTarget(cells, ctx).set ?? null : null;
          const grade = tg && tg.target_kind === TARGET_KINDS[1] ? ctx.rooms.find((x) => Number(x.id) === Number(tg.target_id))?.grade : null;
          const bad = tg ? slotMisfit(ctx.pinSch, grade, wd, r.list[0]) : null;
          if (bad?.why === 'period') return { error: t('school.excel_err.pin_period_off', { 교시: r.list[0], 마지막: bad.last }) };
        }
        return r.all ? { set: { pr: null, prOne: false } } : { set: { pr: r.list, prOne: r.one && !r.cut, prCut: r.cut } };
      } }),
    // 고르기 목록은 고정·금지·피하기 셋(T-1460) — 피하기는 선생님 줄만이라 반·특별실 줄에 적으면 이 칸에만 오류
    headed(PG, 'kind', false, { get oldHead() { return t('school.excel_pins.kind_old'); }, dbcols: ['kind'], required: true, list: () => PIN_KINDS.map((k) => 값이름('pin.kind', k)),
      read: (s, ctx, cells) => { const k = PIN_KIND_OF(s); if (!k) return { error: t('school.excel_err.pin_kind') }; return avoidMisfit(cells) ? { error: t('school.excel_err.pin_avoid_target') } : { set: { kind: k } }; } }),
    headed(PG, 'subject', true, { dbcols: ['subject_id'],
      read: (s, ctx) => { if (!s) return { set: { subject_id: null } }; const p = pickSubject(ctx, s); return p.error ? p : { set: { subject_id: p.id } }; } }),
  ],
  context: async (db, orgId) => { const ctx = await schoolCtx(db, orgId); await pinSchool(db, orgId, ctx); return ctx; }, // 학교 요일·교시를 읽는 쪽(read)이 쓰게 미리 둔다(T-1675)
  rows: async (db, orgId, ctx) => (await db.query(
    `SELECT id, target_kind, target_id, weekday, period, kind, subject_id FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY target_kind, target_id, weekday, period, id`,
    [orgId, ctx.term?.id ?? 0],
  )).rows.map((r) => ({
    id: Number(r.id),
    text: {
      target_kind: 값이름('pin.target_kind', r.target_kind),
      target: targetText(ctx, r.target_kind, r.target_id),
      weekday: dayChars()[r.weekday - 1] ?? '',
      period: String(r.period),
      kind: 값이름('pin.kind', r.kind),
      subject: ctx.subjects.find((x) => Number(x.id) === Number(r.subject_id))?.name ?? '',
    },
    set: {},
  })),
  // 한 줄이 칸 여럿으로 펴질 수 있어 insert 대신 write 를 쓴다 — 칸은 서버의 여러 칸 길(routes/pins.js bulkPinCells)로 넣는다. 이미 있는 칸은 「그대로」.
  async write(db, orgId, x, ctx, item) {
    const pin = (rowId, col, o, n) => item('pin', rowId, col, o, n);
    const set = x.set;
    if (!set) { // 지움 줄(엔진이 지움 줄에도 write 를 부른다) — 엔진의 지움과 같은 기록. 세는 건 after 가 「바꿈」에서 「지움」으로 바로잡는다
      const was = (await db.query(`SELECT deleted_at::text AS v FROM pin WHERE id = $1`, [x.id])).rows[0]?.v ?? null;
      await db.query(`UPDATE pin SET deleted_at = now() WHERE id = $1 AND org_id = $2`, [x.id, orgId]);
      await pin(x.id, 'deleted_at', J(was), J((await db.query(`SELECT deleted_at::text AS v FROM pin WHERE id = $1`, [x.id])).rows[0].v));
      x.pinRemoved = true;
      return;
    }
    const old = x.id ? (await db.query(`SELECT target_kind, target_id::text AS target_id, weekday, period, kind, subject_id::text AS subject_id FROM pin WHERE id = $1 AND org_id = $2`, [x.id, orgId])).rows[0] : null;
    const targetKind = set.target_kind ?? old.target_kind;
    const targetId = Number(set.target_id ?? old.target_id);
    const kind = set.kind ?? old.kind;
    const subjectId = 'subject_id' in set ? set.subject_id : (old ? (old.subject_id == null ? null : Number(old.subject_id)) : null);
    const moves = 'wd' in set || 'pr' in set;
    const one = (!('wd' in set) || set.wdOne) && (!('pr' in set) || set.prOne); // 요일 하나 · 교시 숫자 하나 — 지금까지와 같은 한 칸 줄
    if (old && (!moves || one)) { // 줄 하나를 그 자리에서 고친다(지금과 같은 길)
      const want = { target_kind: targetKind, target_id: targetId, kind, subject_id: subjectId, weekday: set.wd ? set.wd[0] : old.weekday, period: set.pr ? set.pr[0] : old.period };
      // 고쳐 갈 칸에 같은 종류가 이미 있으면(다른 줄) 건너뜀 — 겹침 오류(pin_uq) 대신 「그대로」 · 바뀜 0(T-1456 · 피하기 포함)
      const dup = (await db.query(
        `SELECT 1 FROM pin p JOIN pin me ON me.id = $1 WHERE p.org_id = $2 AND p.term_id = me.term_id AND p.id <> me.id AND p.deleted_at IS NULL
            AND p.target_kind = $3 AND p.target_id = $4 AND p.weekday = $5 AND p.period = $6 AND p.kind = $7`,
        [x.id, orgId, want.target_kind, want.target_id, want.weekday, want.period, want.kind],
      )).rowCount;
      if (dup) { x.pin = { cells: 0, same: 1, cut: [] }; x.pinSkipped = true; return; }
      for (const [col, v] of Object.entries(want)) {
        const was = (await db.query(`SELECT ${col}::text AS v FROM pin WHERE id = $1`, [x.id])).rows[0].v;
        if (was === (v == null ? null : String(v))) continue;
        await db.query(`UPDATE pin SET ${col} = $2 WHERE id = $1 AND org_id = $3`, [x.id, v, orgId]);
        await pin(x.id, col, J(was), J((await db.query(`SELECT ${col}::text AS v FROM pin WHERE id = $1`, [x.id])).rows[0].v));
      }
      x.pin = { cells: 1, same: 0, cut: [] };
      return;
    }
    const sch = await pinSchool(db, orgId, ctx);
    const days = (set.wd === undefined ? [old.weekday] : set.wd ?? sch.days);
    const grade = targetKind === TARGET_KINDS[1] ? ctx.rooms.find((r) => Number(r.id) === targetId)?.grade : null;
    const lastOf = (wd) => sch.last(grade, wd);
    const cells = [];
    const cut = [];
    for (const wd of days) {
      const last = lastOf(wd);
      const list = set.pr === undefined ? [old.period] : set.pr ?? Array.from({ length: last }, (_, i) => i + 1);
      for (const p of list) {
        if (p > last && !(days.length === 1 && one)) cut.push({ weekday: wd, period: p }); else cells.push({ weekday: wd, period: p });
      }
    }
    if (old && !cells.some((c) => c.weekday === old.weekday && c.period === old.period && targetKind === old.target_kind && targetId === Number(old.target_id) && kind === old.kind)) { // 옮겨 간 줄은 옛 칸을 풀고 새 칸으로 편다
      const now = (await db.query(`UPDATE pin SET deleted_at = now() WHERE id = $1 AND org_id = $2 RETURNING deleted_at::text AS v`, [x.id, orgId])).rows[0].v; // 학교 조건은 위 두 UPDATE 와 같은 방어선(T-1794 21)
      await pin(x.id, 'deleted_at', J(null), J(now));
    }
    const out = await bulkPinCells(db, { orgId, termId: needTerm(ctx), targetKind, targetId, action: kind, subjectId: kind === PIN_KIND.FIXED ? subjectId : null, cells, item: pin });
    x.pin = { cells: out.added, same: out.same, cut, cutNum: set.prCut ?? 0 };
  },
  // 반영 뒤 알림 — 「n줄 → 칸 m개」 · 학교 교시 수를 넘어 뺀 칸. 응답(out)에 실려 화면이 보인다.
  async after(db, orgId, p, item, out) {
    const gone = p.remove.filter((x) => x.pinRemoved).length;
    out.changed -= gone; out.removed += gone;
    out.changed -= p.change.filter((x) => x.pinSkipped).length; // 이미 있어 건너뛴 줄은 바뀜이 아니다
    const lines = [...p.add, ...p.change].filter((x) => x.pin);
    if (!lines.length) return;
    const cells = lines.reduce((a, x) => a + x.pin.cells, 0);
    const same = lines.reduce((a, x) => a + x.pin.same, 0);
    out.pinNotice = t('school.excel_pins.expanded', { 줄: lines.length, 칸: cells, 그대로: same });
    const notes = lines.filter((x) => x.pin.cut.length || x.pin.cutNum).map((x) => t('school.excel_pins.cut', { 줄: x.line, 개수: x.pin.cut.length + (x.pin.cutNum ?? 0) }));
    if (notes.length) out.pinNotes = notes;
  },
};
// 학교 요일·요일별 마지막 교시(그 반 학년 · 선생님·특별실은 모든 학년 중 가장 긴 것) — 줄을 펼 때만 읽고 ctx 에 둔다
async function pinSchool(db, orgId, ctx) {
  if (ctx.pinSch) return ctx.pinSch;
  const cfg = await loadConfig(db, orgId);
  const pc = (await db.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0]?.period_config ?? {};
  const days = cfg.weekdays.map((n) => dayChars().indexOf(n) + 1).filter((n) => n > 0);
  const grades = [...new Set([...ctx.rooms.map((r) => Number(r.grade)), ...Object.keys(pc.grades ?? {}).map(Number).filter((g) => g > 0)])];
  const sch = buildSchool(pc, days.length ? days : [1, 2, 3, 4, 5], grades, (g) => firstPeriodsOf(cfg, g));
  return (ctx.pinSch = sch);
}

// ───────── 처음 보는 이름(T-1369) — 시수표·고정금지에 처음 나온 선생님·교과·반을 만들어 넣는다 ─────────
// 그 종류가 비었으면 묻지 않고 만든다 · 이미 있으면 오타일 수 있어 한 번 묻는다(ask). 특별실은 안 만든다(pickTarget).
// 「비었다」를 셀 때 올린 사람 자기 줄(관리자 줄)과 기본 교과(is_default)는 세지 않는다 — 새 학교에도 늘 있다.
export const NAME_KINDS = ['teacher', 'subject', 'classroom'];
export async function newNames(db, orgId, plan, userId) {
  const list = Object.fromEntries(NAME_KINDS.map((k) => [k, []]));
  for (const e of plan.errors) {
    const u = e.unknown;
    if (u && !list[u.kind].some((x) => x.value === u.value)) list[u.kind].push(u);
  }
  const kinds = NAME_KINDS.filter((k) => list[k].length);
  if (!kinds.length) return null;
  const term = (await db.query(`SELECT id FROM term WHERE org_id = $1 AND status = '진행' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1`, [orgId])).rows[0] ?? null; // 문구-예외: 저장 값
  const count = async (sql, args) => (await db.query(sql, args)).rows[0].n;
  const has = {
    teacher: () => count(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND role <> '시스템관리자' AND user_id IS DISTINCT FROM $2`, [orgId, userId ?? null]), // 문구-예외: 저장 값
    subject: () => count(`SELECT count(*)::int AS n FROM subject WHERE org_id = $1 AND deleted_at IS NULL AND NOT is_default`, [orgId]),
    classroom: () => count(`SELECT count(*)::int AS n FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, term?.id ?? 0]),
  };
  const empty = {};
  for (const k of kinds) empty[k] = (await has[k]()) === 0;
  // 혹시 같은 사람?(T-1378w) — 새 선생님 이름이 명단의 이름·같은 파일의 다른 새 이름과 한 글자만 다르면 짚는다(막지 않는다)
  const similar = list.teacher.length
    ? likelySamePairs(list.teacher.map((x) => x.value), (await db.query(`SELECT name FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND role <> '시스템관리자' AND name IS NOT NULL`, [orgId])).rows.map((x) => x.name)) // 문구-예외: 저장 값
    : [];
  return { term, list: Object.fromEntries(kinds.map((k) => [k, list[k]])), empty, ask: kinds.filter((k) => !empty[k]), similar };
}
// 짚은 쌍을 문장으로(되묻는 상자·결과 알림 끝에 붙인다) — 없으면 빈 글
export const similarText = (pairs = []) => (pairs.length ? t('school.setup_names.maybe_same', { 쌍: pairText(pairs) }) : '');
// 만든 선생님과 얽힌 쌍만(결과 알림용) — 건너뛴 이름은 만들지 않았으니 뺀다
export const similarMade = (fresh, created = {}) => (fresh?.similar ?? []).filter(([a]) => (created.teacher ?? []).includes(a));
// 시수표 탭 미리보기 줄(parseLoadRows) → newNames 가 읽는 꼴. 만들면 읽히는 줄(fill)의 이름만 센다.
export const rowNames = (rows) => ({ errors: rows.filter((x) => x.fill).flatMap((x) => x.names.map((unknown) => ({ unknown }))) });
// 이름 목록만(화면·응답용) — { teacher: ['…'], classroom: ['3-1'] }
export const nameText = (list) => Object.fromEntries(Object.entries(list).map(([k, xs]) => [k, xs.map((x) => x.value)]));

// 만들어 넣기 — all 이면 물은 종류까지, 아니면 빈 종류만. 되돌리기 기록 거리(made)와 만든 이름(created)을 돌려준다.
export async function addNames(db, orgId, fresh, all) {
  const made = [];
  const created = {};
  if (!fresh) return { made, created };
  for (const k of Object.keys(fresh.list)) {
    if (!fresh.empty[k] && !all) continue;
    for (const u of fresh.list[k]) {
      let row = null;
      if (k === 'teacher') {
        row = (await db.query(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, u.value])).rows[0]; // 문구-예외: 저장 값
        if (row) made.push({ table: 'membership', id: Number(row.id), now: { name: u.value } });
      } else if (k === 'subject') {
        row = (await db.query(`INSERT INTO subject (org_id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id`, [orgId, u.value])).rows[0];
        if (row) made.push({ table: 'subject', id: Number(row.id), now: { name: u.value } });
      } else {
        if (!fresh.term) continue;
        row = (await db.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id`, [orgId, fresh.term.id, u.grade, u.class_no])).rows[0];
        if (row) made.push({ table: 'classroom', id: Number(row.id), now: { grade: String(u.grade), class_no: String(u.class_no) } });
      }
      if (row) (created[k] ??= []).push(u.value);
    }
  }
  return { made, created };
}
