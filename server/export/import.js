import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import { t, liveText, bothWords } from '../../shared/text/index.js';
import { CEIL, DUTY, dutyFromText, loadConfig } from '../orgConfig.js';
import { loadsSpec, pinsSpec, wholeNum } from './loadsImport.js';
import { gradeSpec, roomsSpec } from './schoolImport.js';
import { EXAMPLE_ROW, headed } from './sheetHead.js';
import { DAY_MODE } from '../../shared/codes.js';
import { likelySamePairs } from '../../shared/sameName.js';
import { PARENTS } from '../cascade.js';

// 담임 과목 취합본 읽기 — 엑셀(.xlsx) · 한글(.hwpx). 못 읽은 줄은 버리지 않고 ok:false 로 돌려 화면이 빨강으로 보인다.
// 머리 글자는 문구 파일 output.import_head 한 곳 — 올리면 parseRows 가 이 낱말(학년·반·교과·시수)로 열을 다시 찾는다
export const TEMPLATE_HEADER = liveText(() => ['grade', 'cls', 'subject', 'hours'].map((k) => t(`output.import_head.${k}`))); // 요청 학교의 낱말로(T-1364)

const text = (v) => {
  if (v == null) return '';
  if (typeof v === 'object' && v.result && typeof v.result === 'object' && v.result.error) return ''; // 수식 오류 칸(#N/A 등) — 「[object Object]」로 읽지 않는다(T-1673 가10)
  if (typeof v === 'object') return String(v.text ?? v.result ?? (v.richText ? v.richText.map((x) => x.text).join('') : '')).trim();
  return String(v).trim();
};

export async function readXlsx(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  const rows = [];
  ws?.eachRow({ includeEmpty: false }, (row) => rows.push(row.values.slice(1).map(text)));
  return rows;
}

const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// hwpx: zip 안 Contents/section*.xml 의 표(<hp:tr>/<hp:tc>)에서 글자만 뽑는다
export async function readHwpx(buf) {
  const zip = await JSZip.loadAsync(buf);
  const names = Object.keys(zip.files).filter((n) => /^Contents\/section\d+\.xml$/.test(n)).sort();
  if (!names.length) throw Object.assign(new Error(t('output.import_err.not_hwpx')), { status: 400 });
  const rows = [];
  for (const n of names) {
    const xml = await zip.files[n].async('string');
    for (const tr of xml.match(/<hp:tr[\s>][\s\S]*?<\/hp:tr>/g) ?? []) {
      // 칸 안의 표(중첩 <hp:tr>) — 정규식은 첫 </hp:tr> 에서 끊겨 열이 밀린다. 잘못 읽느니 엑셀로 올리라고 알린다(T-1778 13)
      if ((tr.match(/<hp:tr[\s>]/g) ?? []).length > 1) throw Object.assign(new Error(t('output.import_err.nested_table')), { status: 400 });
      // <hp:t …속성> 꼴도 읽고, 글자 안의 <hp:tab/>·<hp:lineBreak/> 같은 태그는 걷는다
      rows.push((tr.match(/<hp:tc[\s>][\s\S]*?<\/hp:tc>/g) ?? []).map((tc) => unesc((tc.match(/<hp:t(?:\s[^>]*)?>[\s\S]*?<\/hp:t>/g) ?? []).map((x) => x.replace(/<[^>]*>/g, '')).join(' ').trim())));
    }
  }
  return rows;
}

export async function readTable(buf) {
  // zip 시그니처(PK)만 확인한다 — xlsx 와 hwpx 둘 다 zip 이라 안의 파일로 가른다
  if (!(buf?.length > 4 && buf[0] === 0x50 && buf[1] === 0x4b)) throw Object.assign(new Error(t('output.import_err.not_table')), { status: 400 });
  const zip = await JSZip.loadAsync(buf);
  if (zip.file('mimetype') || Object.keys(zip.files).some((n) => n.startsWith('Contents/section'))) return readHwpx(buf);
  return readXlsx(buf);
}

// 표 → 줄. 머리 줄에서 열을 찾고(이름이 달라도 학년·반·교과·시수가 든 낱말), 없으면 앞 네 열 순서로 본다.
export function parseRows(table, { classrooms, subjects }) {
  const hi = table.findIndex((r) => r.some((c) => /학년/.test(c)) && r.some((c) => /교과|과목/.test(c)));
  const head = hi >= 0 ? table[hi] : null;
  const col = (re, dflt) => { const i = head ? head.findIndex((c) => re.test(c)) : -1; return i >= 0 ? i : dflt; };
  const ci = { grade: col(/학년/, 0), cls: col(/^반|반$/, 1), sub: col(/교과|과목/, 2), hours: col(/시수|시간/, 3) };
  const bySub = new Map(subjects.map((s) => [s.name, s]).concat(subjects.filter((s) => s.short_name).map((s) => [s.short_name, s])));
  const out = [];
  const seenKey = new Map();
  table.forEach((r, i) => {
    if (i === hi || !r.some((c) => c)) return;
    if (hi < 0 && i === 0 && !/\d/.test(r[ci.grade] ?? '')) return; // 머리 없는 파일의 제목 줄
    const num = (v) => { const m = /\d+/.exec(v ?? ''); return m ? Number(m[0]) : null; };
    const grade = num(r[ci.grade]); const cls = num(r[ci.cls]); const hours = wholeNum(r[ci.hours]); // 시수는 정수만(「3.5」→3 으로 자르지 않음 · T-1673 가2)
    const subName = (r[ci.sub] ?? '').trim();
    const cl = classrooms.find((c) => c.grade === grade && c.class_no === cls);
    const sb = bySub.get(subName);
    const why = [];
    if (!cl) why.push(t('output.import_err.no_class'));
    if (!sb) why.push(t('output.import_err.no_subject'));
    if (!(hours > 0)) why.push(t('output.import_err.no_hours'));
    else if (hours > CEIL.loadPerWeek) why.push(t('output.import_err.hours_ceil', { 한도: CEIL.loadPerWeek }));
    if (cl && sb && !why.length) { // (읽힌 줄끼리만) 같은 반·교과가 두 줄이면 둘째 줄부터 겹침 — 뒤 줄이 앞 줄을 말없이 덮지 않게
      const k = `${cl.id}:${sb.id}`;
      if (seenKey.has(k)) why.push(t('output.import_err.dup', { 줄: seenKey.get(k) })); else seenKey.set(k, i + 1);
    }
    out.push({ line: i + 1, grade, class_no: cls, subject: subName, hours, classroom_id: cl?.id ?? null, subject_id: sb?.id ?? null, ok: !why.length, reason: why.join(' · ') });
  });
  return out;
}

export async function makeTemplate() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(t('output.import_head.sheet'));
  ws.addRow([...TEMPLATE_HEADER]).font = { bold: true };
  ws.addRow([3, 1, t('output.import_head.ex_subject'), 3]);
  ws.columns.forEach((c) => { c.width = 12; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// ───────── 엑셀 바닥(T-1301b) — 표 하나 = 스펙 하나. 내려받기 → 고쳐 올리기 → 미리 보기 → 반영 → 되돌리기 ─────────
// 스펙: { name, sheet, table, removable, cols:[{ key, head, dbcols, dep?, required?, list?, max?, read(text, ctx, cells) → {set}|{error} }],
//         context(db, orgId) → ctx, rows(db, orgId, ctx) → [{ id, text:{key:글자}, set:{dbcol:값} }], insert(db, orgId, set, ctx) → id }
// 비교는 칸 글자로 한다 — 손 안 댄 칸은 다시 읽지 않는다(지금 저장 값 그대로). 줄은 관리 번호(줄 id) 열로 맞댄다 — 열은 자리가 아니라 머리 이름으로 찾는다(T-1366).
// 열 꼴(T-1366): 머리줄은 짧은 낱말(head) + 머리 칸 메모(note) · 옛 긴 머리(old)도 읽는다 · list 는 드롭다운(경고 꼴 — 목록 밖 글자도 넣을 수 있다).
// SQL 에 끼우는 표·칸 이름은 스펙의 고정 값(table·dbcols)뿐이고, 되돌리기가 DB 에서 읽은 이름은 EXCEL_SPECS 허용 집합에 든 것만 쓴다.
// 엑셀 시각 값(1900 년 앞 날짜로 읽힘)은 「HH:MM」 — 점심 시각 칸이 쓴다. 날짜 값은 그대로 「YYYY-MM-DD」.
const cellText = (v) => (v instanceof Date ? (v.getUTCFullYear() < 1901 ? v.toISOString().slice(11, 16) : v.toISOString().slice(0, 10)) : text(v));
const err = (status, key, vars) => Object.assign(new Error(t(key, vars)), { status, expose: true, code: key });
const RED = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const HEAD_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
const J = (v) => JSON.stringify(v ?? null);

// 명단 스펙 — 이름·담당·생년월일·아이디. 줄은 계정이 없을 수 있다(이름은 membership.name).
// 아이디 열은 DB 칸이 없다(dbcols 빈 칸 — 값 반영·되돌리기에 안 든다). 연결은 명단 길목(roster.js)이 이 열을 읽어 따로 한다.
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const readBirth = (s) => {
  if (!s) return { set: { birth_date: null } };
  const m = DATE_RE.exec(s);
  const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d && d.getUTCDate() === +m[3] && d.getUTCMonth() === +m[2] - 1 ? { set: { birth_date: s } } : { error: t('roster.excel_err.birth') };
};
// 담임 반(T-1376w) — 「3-1」 꼴, 쉼표로 여러 반. 담임은 반 표의 칸(classroom.homeroom_membership_id)이라 줄 값(dbcols)이 아니고,
// 반영 뒤 after() 가 같은 거래 안에서 쓴다(되돌리기 기록도 거기서). 비우면 안 바꾼다 · 이미 담임이 있는 반은 바꾼다.
const HOME_SPLIT = /[,，、]/;
const parseHomeCell = (s) => String(s ?? '').split(HOME_SPLIT).map((x) => x.trim()).filter(Boolean).map((x) => {
  const m = /^(\d{1,2})\s*(?:학년|-)\s*(\d{1,2})\s*(?:반)?$/.exec(x);
  return m ? [Number(m[1]), Number(m[2])] : null;
});
const homeCanon = (s) => { // 같은 뜻의 글자(「3-1,3-2」·「3-2, 3-1」)는 한 꼴로 — 손 안 댄 칸 판정용
  const g = parseHomeCell(s);
  return g.length && g.every(Boolean) ? g.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => `${x[0]}-${x[1]}`).join(', ') : String(s ?? '').trim();
};
const homeFromDuty = (s) => { const g = parseHomeCell(s); return g.length && g.every(Boolean) ? g : null; }; // 담당 칸이 통째로 반 번호 꼴이면 그 반들
const TERM_LIVE = '진행'; // 문구-예외: 저장 값
const homeRooms = async (db, orgId) => (await db.query(
  `SELECT c.id, c.grade, c.class_no, c.homeroom_membership_id AS home FROM classroom c
     WHERE c.org_id = $1 AND c.deleted_at IS NULL
       AND c.term_id = (SELECT id FROM term WHERE org_id = $1 AND status = $2 AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1)
     ORDER BY c.grade, c.class_no`, [orgId, TERM_LIVE],
)).rows.map((r) => ({ id: Number(r.id), grade: r.grade, class_no: r.class_no, home: r.home == null ? null : Number(r.home) }));
const RO = 'roster.excel';
// 「교과별로 따로 모으기」(T-1400w) — 낱개 모으기(teaching_load.gather_singles)를 한 줄이라도 켠 학교인가. 화면 스위치·엑셀 열이 이 학교에만 보인다.
export const gatherOn = async (db, orgId) => !!(await db.query(`SELECT 1 FROM teaching_load WHERE org_id = $1 AND gather_singles AND deleted_at IS NULL LIMIT 1`, [orgId])).rows[0];
const GATHER_YES = /^(○|예|y|yes|o|1|true|켬)$/i;
const GATHER_NO = /^(×|x|n|no|0|false|끔|아니요|아니오)$/i;
const readGather = (s) => (!s || GATHER_NO.test(s) ? { set: { gather_by_subject: false } } : GATHER_YES.test(s) ? { set: { gather_by_subject: true } } : { error: t('roster.excel_err.gather') });
// 선생님마다 다른 생성 세부값 넷(T-1457) — 칸이 하나라도 찬 학교인가. 엑셀 열이 이 학교 파일에만 나온다(읽기는 열이 있으면 언제나).
export const genPrefsOn = async (db, orgId) => !!(await db.query(
  `SELECT 1 FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND (gen_max_consec IS NOT NULL OR gen_max_per_day IS NOT NULL OR gen_day_mode IS NOT NULL OR gen_one_subject_day IS NOT NULL OR tier IS NOT NULL) LIMIT 1`, [orgId])).rows[0];
// 빈칸 = NULL(학교 기본) · 열이 아예 없는 옛 파일(noColumn)은 새 줄에도 손 안 댐 · 틀린 값은 keep — 그 칸만 오류로 하고 줄의 나머지는 들어간다
const readGenNum = (col, labelKey) => (s, ctx, cells, noColumn) => {
  if (noColumn) return { set: {} };
  if (!s) return { set: { [col]: null } };
  const n = /^\d+$/.test(s) ? Number(s) : 0;
  return n >= 1 && n <= CEIL.periods ? { set: { [col]: n } } : { error: t('roster.excel_err.gen_num', { 칸: t(labelKey), 최대: CEIL.periods }), keep: true };
};
const DAY_MODES = Object.values(DAY_MODE);
const readGenMode = (s, ctx, cells, noColumn) => (noColumn ? { set: {} } : !s ? { set: { gen_day_mode: null } } : DAY_MODES.includes(s) ? { set: { gen_day_mode: s } } : { error: t('roster.excel_err.gen_day_mode'), keep: true });
const readGenOne = (s, ctx, cells, noColumn) => (noColumn ? { set: {} } : !s ? { set: { gen_one_subject_day: null } } : GATHER_YES.test(s) ? { set: { gen_one_subject_day: true } } : GATHER_NO.test(s) ? { set: { gen_one_subject_day: false } } : { error: t('roster.excel_err.gen_one_subject'), keep: true });
// 교사 티어(T-1465) — 1·2·3 · 빈칸 = 미정(NULL) · 열이 없는 옛 파일은 새 줄에도 손 안 댐 · 틀린 값은 그 칸만 오류
const readTier = (s, ctx, cells, noColumn) => (noColumn ? { set: {} } : !s ? { set: { tier: null } } : /^[123]$/.test(s) ? { set: { tier: Number(s) } } : { error: t('roster.excel_err.tier'), keep: true });
const GEN_KEYS = ['genConsec', 'genPerDay', 'genDayMode', 'genOneSubject', 'tier'];
// 사람 이름 길이 상한 — 명단 화면 길(routes/roster.js personBody·patchBody 의 max)과 같은 값(T-1778 12)
export const NAME_MAX = 50;
export const rosterSpec = {
  name: 'roster',
  similarKey: 'name', // 새 줄 이름이 살아 있는 줄과 같거나 한 글자 차이면 미리보기에 plan.similar 로 짚는다(T-1778 11)
  get sheet() { return t('roster.excel.sheet'); },
  get help() { return `${t('roster.excel.help')} ${t('roster.excel.help_gen')}`; }, // 도움말 시트엔 새 열 이름을 늘 적는다(값 없는 학교도 열을 더해 적을 수 있게)
  table: 'membership',
  ignoreHeads: ['roster.legacy_sheet.h_role', 'roster.legacy_sheet.read_role_old'], // 옛 「다른 꼴」 양식의 권한·역할 열 — 읽고 버린다(T-1834 · 이 길은 계정·권한을 안 건드린다) · 별칭·버림 낱말은 옛 양식 문구 키(legacy_sheet.*)를 그대로 쓴다 — 옛 길을 걷어도 그 키는 남길 것
  removable: false, // 명단 줄 지우기는 관리자 잠김 위험이 있어 엑셀로는 안 연다(명단 탭 지우기 길이 맡는다)
  cols: [
    headed(RO, 'name', false, { alias: ['roster.legacy_sheet.read_name_alt'], dbcols: ['name'], required: true, max: NAME_MAX, read: (s) => ({ set: { name: s } }) }),
    headed(RO, 'duty', false, { alias: ['roster.legacy_sheet.h_duty', 'roster.legacy_sheet.read_duty_a', 'roster.legacy_sheet.read_duty_b'], dbcols: ['duty'], list: (ctx) => ctx?.cfg?.duties ?? [],
      read: (s, ctx, cells) => {
        // 담당 칸에 반 번호(「2-1」 · 다른 프로그램 명단의 「담임」 머리) — 담당 = 담임, 담임 반 = 그 값. 담임 반 열에 값이 있으면 그쪽이 반을 정한다(담당만 담임). 미리 보기·반영이 같은 길.
        const g = homeFromDuty(s);
        if (g) {
          if (cells?.homeroom) return { set: { duty: DUTY.HOMEROOM } };
          const ids = g.map(([gr, no]) => ctx.rooms?.find((r) => r.grade === gr && r.class_no === no)?.id);
          if (ids.some((x) => x == null)) return { error: t('roster.excel_err.homeroom_none'), keep: true };
          return { set: { duty: DUTY.HOMEROOM, homeroom: [...new Set(ids)] } };
        }
        const d = dutyFromText(ctx.cfg, s); return d === undefined ? { error: t('roster.excel_err.duty') } : { set: { duty: d } };
      } }),
    headed(RO, 'birth', true, { dbcols: ['birth_date'], read: readBirth }),
    headed(RO, 'loginId', true, { alias: ['roster.legacy_sheet.h_id', 'roster.legacy_sheet.read_id_lower'], dbcols: [], read: () => ({ set: {} }) }, 'login'),
    headed(RO, 'homeroom', true, { alias: ['roster.legacy_sheet.h_class'], dbcols: [], keepBlank: true, norm: homeCanon,
      read: (s, ctx) => {
        if (!s) return { set: {} };
        const g = parseHomeCell(s);
        if (!g.length || g.some((x) => !x)) return { error: t('roster.excel_err.homeroom_form'), keep: true };
        const ids = g.map(([gr, no]) => ctx.rooms?.find((r) => r.grade === gr && r.class_no === no)?.id);
        if (ids.some((x) => x == null)) return { error: t('roster.excel_err.homeroom_none'), keep: true };
        return { set: { homeroom: [...new Set(ids)] } };
      } }),
    // 맨 끝 열 — 읽을 땐 늘 있다(열이 있으면 어느 학교든 읽음). 내려받기엔 colsFor 가 낱개 모으기 켠 학교에만 낸다.
    headed(RO, 'gather', true, { dbcols: ['gather_by_subject'], read: readGather }),
    // 선생님마다 다른 생성 세부값 넷(T-1457) — 맨 끝 · 값이 하나라도 있는 학교의 파일에만 내려받기 열이 나온다
    headed(RO, 'genConsec', true, { dbcols: ['gen_max_consec'], read: readGenNum('gen_max_consec', 'roster.gen_field.max_consec') }, 'gen_consec'),
    headed(RO, 'genPerDay', true, { dbcols: ['gen_max_per_day'], read: readGenNum('gen_max_per_day', 'roster.gen_field.max_per_day') }, 'gen_per_day'),
    headed(RO, 'genDayMode', true, { dbcols: ['gen_day_mode'], list: () => DAY_MODES, read: readGenMode }, 'gen_day_mode'),
    headed(RO, 'genOneSubject', true, { dbcols: ['gen_one_subject_day'], list: () => [t('school.excel.yes_mark'), '×'], read: readGenOne }, 'gen_one_subject'),
    headed(RO, 'tier', true, { dbcols: ['tier'], list: () => ['1', '2', '3'], read: readTier }),
  ],
  colsFor(ctx) { return this.cols.filter((c) => (c.key === 'gather' ? ctx?.gatherOn : !GEN_KEYS.includes(c.key) || ctx?.genPrefsOn)); },
  context: async (db, orgId) => ({ cfg: await loadConfig(db, orgId), rooms: await homeRooms(db, orgId), gatherOn: await gatherOn(db, orgId), genPrefsOn: await genPrefsOn(db, orgId) }),
  // 같은 반을 두 줄 이상이 적었으면 그 줄들의 담임 반 칸만 오류(한 칸에 둘 = 물리) — { 줄 → { homeroom: 사유 } } · 다른 칸·다른 반은 그대로 들어간다
  scan: (ctx, rows, cols) => {
    const at = cols.homeroom;
    const du = cols.duty;
    const by = new Map();
    if (at >= 0 || du >= 0) rows.forEach((r, li) => {
      if (li === 0 || !r) return;
      const hc = at >= 0 ? String(r[at] ?? '').trim() : '';
      const dc = du >= 0 ? String(r[du] ?? '').trim() : '';
      const txt = hc || (homeFromDuty(dc) ? dc : ''); // 담임 반 열이 비면 담당 칸의 반 번호가 반을 정한다
      const ids = new Set(parseHomeCell(txt).filter(Boolean).map(([gr, no]) => ctx.rooms.find((x) => x.grade === gr && x.class_no === no)?.id).filter((x) => x != null));
      for (const id of ids) by.set(id, [...(by.get(id) ?? []), li + 1]);
    });
    const out = new Map();
    for (const [id, lines] of by) {
      if (lines.length < 2) continue;
      const r = ctx.rooms.find((x) => x.id === id);
      for (const l of lines) out.set(l, { homeroom: t('roster.excel_err.homeroom_dup', { 반: `${r.grade}-${r.class_no}` }) });
    }
    return out;
  },
  undo: { classroom: ['homeroom_membership_id'] },
  // 반영 뒤(같은 거래) 담임 쓰기 — 새 줄은 applyPlans 가 적은 id 로. 바뀐 반(옛 담임이 있던 반)은 out.homeroomChanged 로 센다.
  after: async (client, orgId, plan, item, out) => {
    out.homeroomSet ??= 0; out.homeroomChanged ??= 0;
    for (const x of [...plan.add, ...plan.change]) {
      if (!x.id || !x.set.homeroom?.length) continue;
      for (const cid of x.set.homeroom) {
        const cur = (await client.query(`SELECT homeroom_membership_id::text AS h FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [cid, orgId])).rows[0];
        if (!cur || cur.h === String(x.id)) continue;
        await client.query(`UPDATE classroom SET homeroom_membership_id = $3 WHERE id = $1 AND org_id = $2`, [cid, orgId, x.id]);
        await item('classroom', cid, 'homeroom_membership_id', J(cur.h), J(String(x.id)));
        out.homeroomSet++;
        if (cur.h != null) out.homeroomChanged++;
      }
    }
  },
  rows: async (db, orgId) => {
    const rooms = await homeRooms(db, orgId);
    const homeOf = (id) => rooms.filter((r) => r.home === id).map((r) => `${r.grade}-${r.class_no}`).join(', ');
    return (await db.query(
    `SELECT m.id, m.name, m.duty, to_char(m.birth_date, 'YYYY-MM-DD') AS birth, u.login_id, m.gather_by_subject AS gather, m.gen_max_consec, m.gen_max_per_day, m.gen_day_mode, m.gen_one_subject_day, m.tier FROM membership m LEFT JOIN app_user u ON u.id = m.user_id AND u.deleted_at IS NULL WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.role <> '시스템관리자' ORDER BY m.name, m.id`, // 문구-예외: 저장 값
    [orgId],
  )).rows.map((r) => ({ id: Number(r.id), text: { name: r.name ?? '', duty: r.duty ?? '', homeroom: homeOf(Number(r.id)), birth: r.birth ?? '', loginId: r.login_id ?? '', gather: r.gather ? t('school.excel.yes_mark') : '',
    genConsec: r.gen_max_consec == null ? '' : String(r.gen_max_consec), genPerDay: r.gen_max_per_day == null ? '' : String(r.gen_max_per_day), genDayMode: r.gen_day_mode ?? '',
    genOneSubject: r.gen_one_subject_day == null ? '' : r.gen_one_subject_day ? t('school.excel.yes_mark') : '×', tier: r.tier == null ? '' : String(r.tier) },
    set: { name: r.name, duty: r.duty, birth_date: r.birth, gather_by_subject: !!r.gather, gen_max_consec: r.gen_max_consec, gen_max_per_day: r.gen_max_per_day, gen_day_mode: r.gen_day_mode, gen_one_subject_day: r.gen_one_subject_day, tier: r.tier } }));
  },
  insert: async (db, orgId, set) => Number((await db.query(
    `INSERT INTO membership (org_id, role, name, duty, birth_date, gather_by_subject, gen_max_consec, gen_max_per_day, gen_day_mode, gen_one_subject_day, tier) VALUES ($1, '교직원', $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`, // 문구-예외: 저장 값
    [orgId, set.name, set.duty ?? null, set.birth_date ?? null, set.gather_by_subject ?? false, set.gen_max_consec ?? null, set.gen_max_per_day ?? null, set.gen_day_mode ?? null, set.gen_one_subject_day ?? null, set.tier ?? null],
  )).rows[0].id),
};

export const GRID_CELL_COLS = ['subject_id', 'membership_id', 'second_membership_id', 'special_room_id'];
// 되돌리기 허용 집합의 출처 — 명단·시수표·고정금지(앞 둘은 loadsImport.js)
export { gradeSpec, roomsSpec };
export const EXCEL_SPECS = [rosterSpec, loadsSpec, pinsSpec, gradeSpec, roomsSpec];
// 스펙의 undo({ 표: [칸] })는 write() 가 남긴 기록을 되돌릴 때만 더 허용하는 표·칸이다
const allowedCols = () => {
  const m = new Map(EXCEL_SPECS.map((s) => [s.table, new Set([...s.cols.flatMap((c) => c.dbcols), 'deleted_at'])]));
  for (const sp of EXCEL_SPECS) for (const [tb, cols] of Object.entries(sp.undo ?? {})) m.set(tb, new Set([...(m.get(tb) ?? ['deleted_at']), ...cols]));
  m.set('cell', new Set([...GRID_CELL_COLS, 'deleted_at'])); // 시간표 격자 엑셀(T-1304b, gridExcel.js)이 남긴 칸 기록
  return m;
};

// 머리 이름으로 열 찾기(T-1366) — { cols:[스펙 열마다 0부터 번호|-1], key, remove }. 자리는 안 본다(옛 양식은 관리 번호가 맨 앞).
// 지금 낱말·기본 낱말(T-1364) · 짧은 머리·옛 긴 머리를 다 읽는다. 못 찾은 열은 -1(그 칸은 「손 안 댐」으로 본다).
export function sheetCols(spec, head = []) {
  const find = (...gets) => {
    const names = new Set(gets.flatMap((g) => bothWords(g)).filter((n) => n != null && n !== ''));
    return head.findIndex((h) => names.has(String(h ?? '').trim()));
  };
  return {
    cols: spec.cols.map((c) => find(() => c.head, ...(c.old != null ? [() => c.old] : []), ...(c.oldHead ? [() => c.oldHead] : []), ...(c.alias ?? []).map((k) => () => t(k)))), // oldHead: 이름을 바꾼 열 머리의 옛 이름(T-1714) · alias: 옛 양식 머리 문구 키(T-1834)
    key: find(() => t('school.excel.key_name'), () => t('school.excel.key_head')),
    remove: spec.removable ? find(() => t('school.excel.remove_name'), () => t('school.excel.remove_head')) : -1,
  };
}

// 명단 열 맞추기(T-1834) — 명단 시트 머리줄을 못 알아보면 미리 보기가 { needMap } 을 돌려주고, 화면이 ?map= 으로 다시 부른다.
// 명단 시트 = 「명단」 시트 · 아는 시트가 하나도 없으면 첫 시트(옛 양식·다른 프로그램 파일).
const MAP_ROWS = 5; // needMap 에 실어 보내는 보기 줄 수(머리줄 아래)
const rosterSheetName = (book) => (book[rosterSpec.sheet] ? rosterSpec.sheet : EXCEL_SPECS.some((s) => book[s.sheet]) ? null : Object.keys(book)[0] ?? null);
// 머리줄 검사 — 이름 열을 못 찾았거나, 비지 않은 머리 칸 중 아무 열(별칭·관리 번호·지움·버리는 열)에도 안 맞는 칸이 있으면 needMap
export function rosterNeedMap(book) {
  const name = rosterSheetName(book);
  const rows = name ? book[name] : null;
  if (!rows || !rows.slice(1).some((r) => (r ?? []).some((c) => String(c ?? '').trim()))) return null;
  const headers = (rows[0] ?? []).map((h) => String(h ?? '').trim());
  const sc = sheetCols(rosterSpec, headers);
  const drop = new Set(rosterSpec.ignoreHeads.flatMap((k) => bothWords(() => t(k))));
  const known = new Set([...sc.cols, sc.key, sc.remove].filter((i) => i >= 0));
  const unknown = headers.map((h, i) => (h && !known.has(i) && !drop.has(h) ? i : -1)).filter((i) => i >= 0);
  if (name === rosterSpec.sheet && sc.cols[0] >= 0 && !unknown.length) return null; // 시트 이름을 모르는 파일은 늘 한 번 맞춘다
  return {
    needMap: true,
    sheet: name,
    headers,
    rows: rows.slice(1).filter((r) => (r ?? []).some((c) => String(c ?? '').trim())).slice(0, MAP_ROWS).map((r) => headers.map((_, i) => String(r[i] ?? '').trim())),
    guess: Object.fromEntries(rosterSpec.cols.map((c, i) => [c.key, sc.cols[i]]).filter(([, i]) => i >= 0)),
    unknown,
    fields: rosterSpec.cols.map((c) => ({ key: c.key, head: c.head, required: !!c.required })),
  };
}
// ?map= 글자 → { 열 key: 0부터 열 번호 } · 틀리면 400(모르는 key · 번호 겹침 · 이름 열 없음)
export function parseRosterMap(text) {
  let m;
  try { m = JSON.parse(String(text)); } catch { throw err(400, 'roster.excel_err.bad_map'); }
  const keys = new Set(rosterSpec.cols.map((c) => c.key));
  if (!m || typeof m !== 'object' || Array.isArray(m)) throw err(400, 'roster.excel_err.bad_map');
  const ent = Object.entries(m).filter(([, v]) => v != null && v !== -1);
  if (ent.some(([k, v]) => !keys.has(k) || !Number.isInteger(v) || v < 0 || v > 200) || new Set(ent.map(([, v]) => v)).size !== ent.length || !ent.some(([k]) => k === 'name')) throw err(400, 'roster.excel_err.bad_map');
  return Object.fromEntries(ent);
}
// 열 맞춤 적용 — 명단 시트 머리줄만 바꿔 쓴다: 맞춘 열은 그 열 머리로, 관리 번호·지움은 그대로, 나머지 칸은 비운다(읽지 않음). 줄 값은 안 건드린다.
export function applyRosterMap(book, map) {
  const name = rosterSheetName(book);
  if (!name) throw err(400, 'roster.excel_err.bad_map');
  const rows = book[name];
  const head = rows[0] ?? [];
  const sc = sheetCols(rosterSpec, head);
  const at = new Map(Object.entries(map).map(([k, i]) => [i, rosterSpec.cols.find((c) => c.key === k).head]));
  const width = Math.max(head.length, ...at.keys()) + 1;
  const newHead = Array.from({ length: width }, (_, i) => (at.has(i) ? at.get(i) : i === sc.key || i === sc.remove ? head[i] : ''));
  const out = { ...book, [rosterSpec.sheet]: [newHead, ...rows.slice(1)] };
  return out;
}

const KEY_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
const KEY_FONT = { color: { argb: 'FF7F7F7F' } };
const LIST_ROWS = 1000; // 드롭다운을 거는 줄 수(머리 아래) — 새 줄을 적을 자리까지
const INLINE_MAX = 250; // 엑셀 목록 글자 한도(255) 안쪽 — 넘거나 쉼표가 든 목록은 「목록」 시트로
const colName = (n) => { let s = ''; for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s; return s; };

// specs·data → 엑셀. data[spec.name] = spec.rows() 결과 · ctx[spec.name] = spec.context() 결과(드롭다운 목록용 · 없으면 그 목록만 빠진다).
// path: 'setup'(학교 자료 넣기 — 올리면 바로 저장) · 'board'(명단 탭 — 미리 보기 → 반영). 도움말 셋째 줄이 길마다 다르다.
// 열: 스펙 열 → (지울 수 있으면 「지움」) → 맨 끝 「관리 번호」(회색 · 머리 메모만 — 잠그지 않는다).
// custom: { 스펙 이름: { help: 도움말 줄[] , fill: async (wb) => 그 스펙의 시트를 직접 단다 } } — 한 파일의 시수표 시트를 반 고르기 꼴로(T-1451)
export async function makeWorkbook(specs, data, { ctx = {}, path = 'board', custom = {} } = {}) {
  const wb = new ExcelJS.Workbook();
  const help = wb.addWorksheet(t('school.excel.help_sheet'));
  const setup = path === 'setup';
  const rmLine = specs.some((s) => s.removable) ? [t(setup ? 'school.excel.help_remove_apply' : 'school.excel.help_remove_board')] : [];
  [t('school.excel.help_common'), ...specs.flatMap((s) => custom[s.name]?.help ?? [`${s.sheet} — ${s.help}`]), [t(setup ? 'school.excel.help_preview' : 'school.excel.help_board'), ...rmLine, ...(setup ? [t('school.excel.help_order')] : [])].join(' ')]
    .forEach((s, i) => { help.addRow([s]).font = { bold: i === 0 }; });
  help.getColumn(1).width = 120;
  let listWs = null;
  const listRef = (items) => {
    const inline = items.join(',');
    if (inline.length <= INLINE_MAX && !items.some((x) => /[,"]/.test(x))) return `"${inline}"`;
    listWs ??= Object.assign(wb.addWorksheet(t('school.excel.list_sheet')), { state: 'hidden' });
    const c = listWs.columnCount + 1;
    items.forEach((x, i) => { listWs.getCell(i + 1, c).value = x; });
    return `'${listWs.name.replace(/'/g, "''")}'!$${colName(c)}$1:$${colName(c)}$${items.length}`;
  };
  const dropdown = (ws, col, items) => {
    if (!items.length) return;
    ws.dataValidations.add(`${colName(col)}2:${colName(col)}${LIST_ROWS + 1}`, {
      type: 'list', allowBlank: true, formulae: [listRef(items)],
      showErrorMessage: true, errorStyle: 'warning', error: t('school.excel.list_warn'), // 경고 꼴 — 「예」를 누르면 목록 밖 글자도 들어간다
    });
  };
  for (const spec of specs) {
    if (custom[spec.name]) { await custom[spec.name].fill(wb); continue; }
    const ws = wb.addWorksheet(spec.sheet);
    const cols = spec.colsFor?.(ctx[spec.name]) ?? spec.cols; // 학교마다 열 수가 갈리는 양식(요일 열)
    const n = cols.length;
    const rmAt = spec.removable ? n + 1 : 0;
    const keyAt = n + (spec.removable ? 2 : 1);
    ws.addRow([...cols.map((c) => c.head), ...(rmAt ? [t('school.excel.remove_name')] : []), t('school.excel.key_name')]);
    for (const r of data[spec.name] ?? []) ws.addRow([...cols.map((c) => r.text[c.key] ?? ''), ...(rmAt ? [''] : []), r.id]);
    for (let i = 1; i < keyAt; i++) Object.assign(ws.getColumn(i), { width: 16 });
    Object.assign(ws.getColumn(keyAt), { width: 10, fill: KEY_FILL, font: KEY_FONT });
    ws.getRow(1).eachCell((c, i) => { c.font = { bold: true, ...(i === keyAt ? KEY_FONT : {}) }; c.fill = i === keyAt ? KEY_FILL : HEAD_FILL; });
    cols.forEach((c, i) => { ws.getCell(1, i + 1).note = c.note; dropdown(ws, i + 1, (c.list?.(ctx[spec.name]) ?? []).filter(Boolean).map(String)); });
    if (rmAt) { ws.getCell(1, rmAt).note = t('school.excel.remove_note'); dropdown(ws, rmAt, [t('school.excel.yes_mark')]); }
    ws.getCell(1, keyAt).note = t('school.excel.key_note');
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// 엑셀 → { 시트 이름: 줄[][] } (칸은 글자로)
export async function readWorkbook(buf) {
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buf); } catch (e) {
    // log only the original error kind (name + first 120 chars of message) before it is folded into not_xlsx; never file content or school names (T-1492)
    console.warn(`[readWorkbook] xlsx.load failed: ${e?.name ?? typeof e}: ${String(e?.message ?? '').slice(0, 120)}`);
    throw err(400, 'school.excel_err.not_xlsx');
  }
  const out = {};
  for (const ws of wb.worksheets) {
    const rows = [];
    ws.eachRow({ includeEmpty: true }, (row, n) => { rows[n - 1] = row.values.slice(1).map(cellText); });
    for (let i = 0; i < rows.length; i++) rows[i] ??= [];
    out[ws.name] = rows;
  }
  // 학교가 낱말을 바꾸기 전에 받은 양식(시트 이름이 기본 낱말)도 지금 이름으로 찾게 한다(T-1364)
  for (const s of EXCEL_SPECS) if (!out[s.sheet]) { const old = [...bothWords(() => s.sheet), ...(s.oldSheet ? [s.oldSheet] : [])].find((n) => out[n]); if (old) out[s.sheet] = out[old]; } // oldSheet: 이름을 바꾼 시트의 옛 이름(T-1714 고정·금지 → 고정·금지·피하기)
  return out;
}

// 시트 줄[][] → 반영 계획. errors 의 line·col 은 엑셀 줄·열 번호(1부터). plan.spec 은 숨은 칸(JSON 에 안 실림).
export async function planSheet(db, orgId, spec, rows) {
  const ctx = await spec.context(db, orgId);
  const cur = new Map((await spec.rows(db, orgId, ctx)).map((r) => [r.id, r]));
  const plan = { sheet: spec.sheet, add: [], change: [], same: [], remove: [], errors: [] };
  Object.defineProperty(plan, 'spec', { value: spec });
  const lineId = new Map(); // 엑셀 줄 → 맞댄 줄 id(관리 번호 또는 내용으로) — 명단 아이디 연결이 쓴다
  Object.defineProperty(plan, 'lineId', { value: lineId });
  const { cols: ci, key: ki, remove: rmi } = sheetCols(spec, rows[0] ?? []);
  const cellAt = (r, i) => (i >= 0 ? String(r[i] ?? '').trim() : '');
  const colNo = (i) => (i >= 0 ? i + 1 : 0); // 오류 칸(1부터) — 못 찾은 열은 0 = 머리줄에 표시(bad 가 바꾼다 · T-1673 가10)
  // 관리 번호가 빈 줄은 내용으로 맞춰 본다 — 이 파일의 어느 줄도 번호로 부르지 않은 줄 중, 찾은 열 글자가 모두 같은 줄(못 맞추면 새 줄)
  const keyed = new Set();
  for (let li = 1; li < rows.length; li++) { const id = Number(cellAt(rows[li] ?? [], ki)); if (cur.has(id)) keyed.add(id); }
  const sameText = (r, o) => ci.some((i) => i >= 0 && cellAt(r, i)) && spec.cols.every((c, i) => ci[i] < 0 || (c.keepBlank && !cellAt(r, ci[i])) || cellAt(r, ci[i]) === (o.text[c.key] ?? ''));
  // 줄끼리 맞춰 봐야 아는 칸 오류(스펙 scan) — { 줄 → { 열 key: 사유 } }. 그 칸만 오류로 하고 줄의 나머지는 그대로 반영한다.
  const flags = spec.scan?.(ctx, rows, Object.fromEntries(spec.cols.map((c, i) => [c.key, ci[i]]))) ?? new Map();
  const seen = new Set();
  for (let li = 1; li < rows.length; li++) {
    const r = rows[li] ?? [];
    if (!r.some((c) => c)) continue;
    if (EXAMPLE_ROW.test(cellAt(r, ci[0]))) continue; // 양식 보기 줄(「예) 가나다」) — 못 읽음으로 세지 않는다
    const line = li + 1;
    const bad = (col, key, msg, unknown) => plan.errors.push({ line: col > 0 ? line : 1, col: col > 0 ? col : 1, key, msg, ...(unknown ? { unknown } : {}) }); // unknown: 처음 보는 이름(T-1369)
    const keyText = cellAt(r, ki);
    let old = null;
    if (keyText) {
      const id = Number(keyText);
      old = cur.get(id);
      if (!old) { bad(colNo(ki), 'key', t('school.excel_err.key_unknown', { 번호: keyText })); continue; }
      if (seen.has(id)) { bad(colNo(ki), 'key', t('school.excel_err.key_dup', { 번호: keyText })); continue; }
    } else {
      old = [...cur.values()].find((o) => !keyed.has(o.id) && !seen.has(o.id) && sameText(r, o)) ?? null;
    }
    if (old) {
      seen.add(old.id);
      lineId.set(line, old.id);
      // T-1821 scan 이 건너뛴 줄(앵커 밀림)의 지움 ○ 는 무시 — 그 번호가 지금 가리키는 다른 규칙을 지우지 않는다(줄 오류만 남음)
      if (rmi >= 0 && !flags.has(line) && cellAt(r, rmi) === t('school.excel.yes_mark')) { plan.remove.push({ line, id: old.id }); continue; }
    }
    // 못 찾은 열: 있는 줄은 지금 값 그대로(손 안 댐), 새 줄은 빈칸
    const cells = Object.fromEntries(spec.cols.map((c, i) => [c.key, ci[i] < 0 ? (old?.text[c.key] ?? '') : cellAt(r, ci[i])]));
    const set = {};
    let hard = 0; // 줄을 통째로 막는 오류 수 — 칸만 막는 오류(keep · scan)는 세지 않는다
    spec.cols.forEach((c, i) => {
      const s = cells[c.key];
      const flag = flags.get(line)?.[c.key];
      if (flag) return bad(colNo(ci[i]), c.key, flag);
      const same = (x) => (c.norm ? c.norm(x) : x);
      if (old && same(s) === same(old.text[c.key] ?? '')) return; // 손 안 댄 칸 — 다시 읽지 않는다
      if (c.required && !s) { hard++; return bad(colNo(ci[i]), c.key, t('school.excel_err.required', { 칸: c.head })); }
      if (c.max && [...s].length > c.max) { hard++; return bad(colNo(ci[i]), c.key, t('school.excel_err.too_long', { 칸: c.head, 최대: c.max })); } // 칸 스펙의 max(T-1673 가6)
      const got = c.read(s, ctx, cells, ci[i] < 0); // 넷째 값: 이 파일에 그 열이 아예 없음(옛 양식) — 빈칸과 다르게 다뤄야 하는 열이 쓴다
      if (got.error) { if (!got.keep) hard++; return bad(colNo(ci[i]), c.key, got.error, got.unknown); }
      Object.assign(set, got.set);
    });
    if (hard) continue;
    if (!old) plan.add.push({ line, set });
    else if (Object.keys(set).length) plan.change.push({ line, id: old.id, set });
    else plan.same.push(old.id);
  }
  // 관리 번호 없이 내용 맞춤이 빗나가면 고침이 새 줄로 들어간다 — 「혹시 같은 사람?」 쌍(막지 않는다 · 같은 이름도 쌍으로)
  if (spec.similarKey) {
    const fresh = plan.add.map((x) => x.set[spec.similarKey]).filter(Boolean);
    const olds = [...cur.values()].map((o) => o.text[spec.similarKey]).filter(Boolean);
    plan.similar = [...[...new Set(fresh)].filter((n) => olds.includes(n)).map((n) => [n, n]), ...likelySamePairs(fresh, olds)];
  }
  return plan;
}

// 계획 → DB. 트랜잭션 안의 client 를 받는다(부르는 쪽이 inTx). 줄마다 SAVEPOINT — 유일 색인 위반(23505)은 그 줄만 failed.
// remove: true(모든 시트) 또는 지울 시트 이름 배열. 되돌리기 기록은 delete_batch(kind='excel') + delete_batch_item(값은 ::text 를 JSON 글자로).
// made: 반영 전에 따로 만들어 넣은 줄 [{ table, id, now }](처음 보는 이름 · T-1369) — 같은 묶음에 「넣은 줄」로 적어 함께 되돌린다
// 되돌리기 묶음 열기·이름 달기 — 한 파일 길(wholeFile.js)은 시트마다 applyPlans 를 부르되 묶음은 하나로 쓴다(batchId 를 넘김)
const batchText = (plans) => {
  const sheets = plans.map((p) => p.sheet).join(', ');
  return { label: t('school.excel.batch_label', { 시트: sheets }), summary: JSON.stringify(plans.map((p) => ({ table: p.spec.table, label: p.sheet, add: p.add.length, change: p.change.length, remove: p.remove.length }))) };
};
export async function openBatch(client, orgId, userId, plans = []) {
  const { label, summary } = batchText(plans);
  return Number((await client.query(
    `INSERT INTO delete_batch (org_id, kind, target_id, label, summary, created_by) VALUES ($1, 'excel', 0, $2, $3, $4) RETURNING id`,
    [orgId, label, summary, userId ?? null],
  )).rows[0].id);
}
export async function labelBatch(client, batchId, plans) {
  const { label, summary } = batchText(plans);
  await client.query(`UPDATE delete_batch SET label = $2, summary = $3 WHERE id = $1`, [batchId, label, summary]);
}
// DB 오류 → 그 줄만 건너뛸 까닭 문구 키(아니면 null = 거래째 던진다)
const ROW_REJECT = { 23505: 'school.excel_err.duplicate', 23503: 'school.excel_err.row_ref', 23514: 'school.excel_err.row_check', 23502: 'school.excel_err.row_check', 22001: 'school.excel_err.row_long' };
const rowReject = (e) => (typeof e?.code === 'string' && /^2[23]/.test(e.code) ? ROW_REJECT[e.code] ?? 'school.excel_err.row_bad' : null);
export async function applyPlans(client, orgId, userId, plans, { remove = false, made = [], batchId: given = null } = {}) {
  const batchId = given ?? await openBatch(client, orgId, userId, plans);
  const item = (table, rowId, col, oldV, newV) => client.query(
    `INSERT INTO delete_batch_item (batch_id, table_name, row_id, column_name, old_value, new_value) VALUES ($1, $2, $3, $4, $5, $6)`,
    [batchId, table, rowId, col, oldV, newV],
  );
  const out = { batchId, added: 0, changed: 0, removed: 0, failed: [], homeroomChanged: 0 };
  for (const m of made) await item(m.table, m.id, null, null, J(m.now));
  for (const p of plans) {
    const { table } = p.spec;
    const dbcols = [...new Set(p.spec.cols.flatMap((c) => c.dbcols))];
    const ctx = await p.spec.context(client, orgId);
    const doRemove = p.spec.removable && (remove === true || (Array.isArray(remove) && remove.includes(p.sheet)));
    const readCol = async (id, col) => (await client.query(`SELECT ${col}::text AS v FROM ${table} WHERE id = $1`, [id])).rows[0]?.v ?? null;
    const steps = [...p.add.map((x) => ['add', x]), ...p.change.map((x) => ['change', x]), ...(doRemove ? p.remove.map((x) => ['remove', x]) : [])];
    for (const [kind, x] of steps) {
      await client.query('SAVEPOINT excel_row');
      try {
        if (p.spec.write) {
          await p.spec.write(client, orgId, x, ctx, item);
          out[kind === 'add' ? 'added' : 'changed']++;
        } else if (kind === 'add') {
          const id = await p.spec.insert(client, orgId, x.set, ctx);
          x.id = id; // 넣은 줄 번호 — 부른 쪽이 같은 줄에 뒷일(명단 아이디 연결)을 붙인다
          const now = {};
          for (const col of dbcols) now[col] = await readCol(id, col);
          await item(table, id, null, null, J(now));
          out.added++;
        } else if (kind === 'remove') {
          const was = await readCol(x.id, 'deleted_at');
          await client.query(`UPDATE ${table} SET deleted_at = now() WHERE id = $1 AND org_id = $2`, [x.id, orgId]);
          await item(table, x.id, 'deleted_at', J(was), J(await readCol(x.id, 'deleted_at')));
          out.removed++;
        } else {
          const keys = dbcols.filter((k) => k in x.set);
          if (!keys.length) { await client.query('RELEASE SAVEPOINT excel_row'); out.changed++; continue; } // 줄 값 칸은 안 바뀜 — 반 표 칸만 바뀌는 줄(담임 반 · after 가 쓴다)
          const was = {};
          for (const col of keys) was[col] = await readCol(x.id, col);
          const sets = keys.map((col, i) => `${col} = $${i + 3}`);
          await client.query(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = $1 AND org_id = $2`, [x.id, orgId, ...keys.map((k) => x.set[k])]);
          for (const col of keys) await item(table, x.id, col, J(was[col]), J(await readCol(x.id, col)));
          out.changed++;
        }
        await client.query('RELEASE SAVEPOINT excel_row');
      } catch (e) {
        await client.query('ROLLBACK TO SAVEPOINT excel_row');
        // DB 제약(23xxx 무결성 · 22xxx 값)에 걸린 줄만 failed — 나머지 줄은 계속 들어간다(T-1778 10)
        const why = rowReject(e);
        if (!why) throw e;
        console.warn(`[applyPlans] row rejected: table=${table} line=${x.line} code=${e.code}`);
        out.failed.push({ sheet: p.sheet, line: x.line, msg: t(why) });
      }
    }
    if (p.spec.after) await p.spec.after(client, orgId, p, item, out);
  }
  return out;
}

// 되살릴 줄과 「같은 줄」을 가르는 칸 — 유일 색인(pin_uq·cell_slot_uq·special_room_uq·classroom_uq·subject_uq)과 같은 열쇠 ·
// 시수 줄은 유일 색인이 없어 넓은 시수표(loadsWide.js)가 맞대는 열쇠(학기·선생님·교과·반)로 본다
const SAME_ROW = {
  teaching_load: ['term_id', 'membership_id', 'subject_id', 'classroom_id'],
  pin: ['term_id', 'target_kind', 'target_id', 'weekday', 'period', 'kind'],
  cell: ['timetable_id', 'classroom_id', 'weekday', 'period'],
  special_room: ['name'],
  special_room_rule: ['special_room_id', 'subject_id', 'grade', 'classes'],
  classroom: ['term_id', 'grade', 'class_no'],
  subject: ['name'],
};
// 칸 → 그 칸이 가리키는 표(되돌릴 옛값이 지운 줄을 가리키나 볼 때)
const REF_OF = { homeroom_membership_id: 'membership', membership_id: 'membership', second_membership_id: 'membership', subject_id: 'subject', special_room_id: 'special_room', classroom_id: 'classroom', timetable_id: 'timetable', term_id: 'term' };
// 반영 되돌리기 — 그 사이 값이 바뀐 칸(지금 값 ≠ 반영 때 넣은 값)은 덮지 않고 skipped 로 돌려준다.
export async function undoExcel(client, orgId, batchId) {
  const b = (await client.query(`SELECT id, restored_at FROM delete_batch WHERE id = $1 AND org_id = $2 AND kind = 'excel' FOR UPDATE`, [batchId, orgId])).rows[0];
  if (!b) throw err(404, 'school.excel_err.batch_missing');
  if (b.restored_at) throw err(409, 'school.excel_err.batch_done');
  const allow = allowedCols();
  const items = (await client.query(`SELECT table_name, row_id, column_name, old_value, new_value FROM delete_batch_item WHERE batch_id = $1 ORDER BY id DESC`, [batchId])).rows;
  const out = { batchId: Number(batchId), undone: 0, skipped: [] };
  // 이 묶음이 새로 넣은 줄(표별) — 딸린 줄 셈에서 같은 묶음이 넣은 것은 뺀다
  const mine = new Map();
  for (const it of items) if (it.column_name == null) mine.set(it.table_name, [...(mine.get(it.table_name) ?? []), Number(it.row_id)]);
  const refsOf = new Map(); // 표 → 그 표 id 를 가리키는 살아 있는 줄을 셀 수 있는 { 표, 칸 } (deleted_at 있는 표만)
  const refs = async (table) => {
    if (!refsOf.has(table)) refsOf.set(table, (await client.query(
      `SELECT c.conrelid::regclass::text AS tb, a.attname AS col
         FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
        WHERE c.contype = 'f' AND c.confrelid = $1::regclass AND array_length(c.conkey, 1) = 1
          AND EXISTS (SELECT 1 FROM pg_attribute d WHERE d.attrelid = c.conrelid AND d.attname = 'deleted_at' AND NOT d.attisdropped)`, [table])).rows);
    return refsOf.get(table);
  };
  // 그 뒤 다른 데서 이 줄을 가리키는 살아 있는 줄(시수·칸·고정 등)이 있나
  // 가리키는 표는 되돌리기 허용 집합(코드 상수)에 든 것만 본다 — 카탈로그에서 읽은 이름을 SQL 에 그대로 끼우지 않는다
  const hasLiveChild = async (parent, id) => {
    for (const r of await refs(parent)) {
      const table = [...allow.keys()].find((k) => k === r.tb);
      const col = /^[a-z_][a-z0-9_]*$/.test(r.col) ? r.col : null;
      if (!table || !col) continue;
      const q = await client.query(`SELECT 1 FROM ${table} WHERE ${col} = $1 AND deleted_at IS NULL AND NOT (id = ANY($2::bigint[])) LIMIT 1`, [id, mine.get(table) ?? []]);
      if (q.rowCount) return true;
    }
    return false;
  };
  // 지웠던 줄 되살리기 전 — 휴지통 되살리기처럼 부모가 지워져 있나(T-1778 8)
  const orphan = async ({ it, table }) => {
    if (!PARENTS[table]) return false;
    const where = PARENTS[table].join(' OR '); // cascade.js 관계표 상수에서 만든 조각(x = 되살릴 줄)
    return (await client.query(`SELECT 1 FROM ${table} x WHERE x.id = $1 AND (${where})`, [it.row_id])).rowCount > 0;
  };
  // 옛값이 가리키는 줄이 지워져 있나 — table 은 REF_OF 상수 값
  const refGone = async (table, id) => (await client.query(`SELECT 1 FROM ${table} WHERE id = $1::bigint AND deleted_at IS NOT NULL`, [id])).rowCount > 0;
  // 칸 하나 되돌리기 — 되살릴 줄은 같은 줄이 그사이 새로 생겼나, 다른 칸은 옛값이 가리키는 줄이 지워졌나 보고 쓴다
  const put = async ({ it, table, col, oldV, isOrg, keep }) => {
    if (!isOrg && col === 'deleted_at' && oldV == null) {
      const same = SAME_ROW[table];
      if (same && (await client.query(`SELECT 1 FROM ${table} o, ${table} x WHERE x.id = $1 AND o.org_id = x.org_id AND o.deleted_at IS NULL AND o.id <> x.id AND ${same.map((k) => `o.${k} IS NOT DISTINCT FROM x.${k}`).join(' AND ')} LIMIT 1`, [it.row_id])).rowCount) return keep('dup');
    } else if (!isOrg && oldV != null && REF_OF[col]) {
      // 옛값이 가리키는 줄이 그사이 지워졌으면 지운 줄을 가리키게 두지 않는다(T-1778 9)
      if (await refGone(REF_OF[col], oldV)) return keep('gone');
    }
    await client.query('SAVEPOINT excel_undo_row');
    try {
      await client.query(isOrg ? `UPDATE org SET ${col} = $1 WHERE id = $2 AND id = $3` : `UPDATE ${table} SET ${col} = $1 WHERE id = $2 AND org_id = $3`, [oldV, it.row_id, orgId]);
      await client.query('RELEASE SAVEPOINT excel_undo_row');
    } catch (e) {
      await client.query('ROLLBACK TO SAVEPOINT excel_undo_row');
      if (e.code !== '23505') throw e; // 유일 색인 — 그 줄만 두고 나머지는 되돌린다(전에는 거래째 500 으로 되감겨 그 묶음을 영영 못 되돌렸다)
      console.warn(`[undoExcel] unique conflict kept: table=${table} row=${it.row_id} col=${col}`);
      return keep('dup');
    }
    out.undone++;
  };
  const later = [];
  for (const it of items) {
    const table = [...allow.keys()].find((k) => k === it.table_name);
    if (!table) continue;
    const okCols = [...allow.get(table)];
    const isOrg = table === 'org'; // 기관 표는 줄 번호가 곧 기관 번호 — 기관 칸이 따로 없다
    const readCol = async (col) => (await client.query(isOrg ? `SELECT ${col}::text AS v FROM org WHERE id = $1 AND id = $2` : `SELECT ${col}::text AS v FROM ${table} WHERE id = $1 AND org_id = $2`, [it.row_id, orgId])).rows[0]?.v ?? null;
    const skip = (column) => out.skipped.push({ table, rowId: Number(it.row_id), column });
    if (it.column_name == null) {
      // 넣은 줄 — 넣은 뒤 그대로면 표시 삭제, 그사이 누가 고쳤으면 둔다
      let same = (await readCol('deleted_at')) == null;
      for (const [k, v] of Object.entries(JSON.parse(it.new_value ?? '{}'))) {
        const col = okCols.find((c) => c === k);
        if (same && col) same = (await readCol(col)) === v;
      }
      if (!same) { skip(null); continue; }
      // 그사이 계정이 연결된 명단 줄(가입한 선생님 소속)은 안 지운다 — 계정·소속은 묶음 것이 아니다
      if (table === 'membership' && (await readCol('user_id')) != null) { out.skipped.push({ table, rowId: Number(it.row_id), column: null, linked: true }); continue; }
      // 그 뒤 시수·칸·고정이 이 줄에 달렸으면 둔다(지우면 지운 줄을 가리키는 것이 남는다)
      if (!isOrg && (await hasLiveChild(table, it.row_id))) { out.skipped.push({ table, rowId: Number(it.row_id), column: null, used: true }); continue; }
      await client.query(`UPDATE ${table} SET deleted_at = now() WHERE id = $1 AND org_id = $2`, [it.row_id, orgId]);
      out.undone++;
      continue;
    }
    const col = okCols.find((c) => c === it.column_name);
    if (!col) continue;
    if ((await readCol(col)) !== JSON.parse(it.new_value)) { skip(col); continue; }
    const oldV = JSON.parse(it.old_value);
    const keep = (why) => out.skipped.push({ table, rowId: Number(it.row_id), column: col, [why]: true });
    const row = { it, table, col, oldV, isOrg, keep };
    if (!isOrg && col === 'deleted_at' && oldV == null && (await orphan(row))) { later.push(row); continue; } // 같은 묶음의 부모가 뒤에 살아날 수 있어 고리 끝에 다시 본다
    await put(row);
  }
  // 부모를 기다린 줄 — 더 살아나는 것이 없을 때까지 돈다(묶음 기록은 거꾸로 읽어 딸린 줄이 부모보다 먼저 나온다)
  for (let moved = true; moved && later.length;) {
    moved = false;
    for (const row of [...later]) if (!(await orphan(row))) { later.splice(later.indexOf(row), 1); await put(row); moved = true; }
  }
  for (const row of later) row.keep('orphan');
  await client.query(`UPDATE delete_batch SET restored_at = now() WHERE id = $1`, [batchId]);
  // 반쯤만 되돌렸으면 까닭을 알린다
  const linked = out.skipped.filter((x) => x.linked).length;
  const used = out.skipped.filter((x) => x.used).length;
  out.dup = out.skipped.filter((x) => x.dup).length;
  out.orphan = out.skipped.filter((x) => x.orphan).length;
  out.gone = out.skipped.filter((x) => x.gone).length;
  const notes = [];
  if (linked) notes.push(t('school.excel.undo_kept_linked', { 수: linked }));
  if (used) notes.push(t('school.excel.undo_kept_used', { 수: used }));
  if (out.dup) notes.push(t('school.excel.undo_kept_dup', { 수: out.dup }));
  if (out.orphan) notes.push(t('school.excel.undo_kept_orphan', { 수: out.orphan }));
  if (out.gone) notes.push(t('school.excel.undo_kept_gone', { 수: out.gone }));
  if (notes.length) out.notice = notes.join(' ');
  return out;
}

// 오류 칸을 빨강으로 칠하고 메모를 단 파일 + 맨 앞 「오류」 시트
export async function markErrors(buf, plans) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const all = plans.flatMap((p) => p.errors.map((e) => ({ ...e, sheet: p.sheet, spec: p.spec })));
  for (const e of all) {
    const ws = wb.getWorksheet(e.sheet);
    if (!ws) continue;
    const c = ws.getCell(e.line, e.col);
    c.fill = RED;
    c.note = t('school.excel.error_note', { 사유: e.msg });
  }
  const name = t('school.excel.error_sheet');
  const old = wb.getWorksheet(name);
  if (old) wb.removeWorksheet(old.id);
  const es = wb.addWorksheet(name);
  es.orderNo = -1;
  es.addRow([t('school.excel.error_intro')]).font = { bold: true };
  es.addRow([t('school.excel.error_col_sheet'), t('school.excel.error_col_line'), t('school.excel.error_col_head'), t('school.excel.error_col_why')]).eachCell((c) => { c.font = { bold: true }; c.fill = HEAD_FILL; });
  for (const e of all) es.addRow([e.sheet, e.line, e.key === 'key' ? t('school.excel.key_name') : e.head ?? e.spec?.cols.find((c) => c.key === e.key)?.head ?? '', e.msg]);
  es.getColumn(4).width = 80;
  return Buffer.from(await wb.xlsx.writeBuffer());
}
