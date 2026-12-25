import { CEIL, firstPeriodsOf, loadConfig } from '../orgConfig.js';
import { t, bothWords } from '../../shared/text/index.js';
import { headed } from './sheetHead.js';
import { parseClassCell, pickSubject } from './loadsImport.js';
import { preview as cascadePreview, removeWithCascade } from '../cascade.js';
import { audit } from '../audit.js';

// 엑셀 바닥 스펙 둘(T-1308) — 「학교 기본」(한 줄에 한 학년) · 「특별실」. 틀(스펙 꼴)은 import.js 의 설명을 본다.
// 학년 줄은 표의 한 줄이 아니라 반 여럿 + 교시 설정이라, 스펙에 write(db, orgId, x, ctx, item)를 둔다 — applyPlans 가 insert/UPDATE 대신 이걸 부른다.
// item(table, rowId, column, 옛값JSON, 새값JSON)으로 되돌리기 기록을 남긴다. 되돌릴 표·칸은 undo 에 적는다(허용 집합).
const STRICT_NUM = /^\d+$/;
const numIn = (s, head, min, max) => (STRICT_NUM.test(s) && Number(s) >= min && Number(s) <= max ? { value: Number(s) } : { error: t('school.excel_err.number', { 칸: head, 최소: min, 최대: max }) });
const J = (v) => JSON.stringify(v ?? null);
const expose = (status, key, vars) => Object.assign(new Error(t(key, vars)), { status, expose: true, code: key });

const SG = 'school.excel_school';
async function gradeCtx(db, orgId) {
  const term = (await db.query(`SELECT id FROM term WHERE org_id = $1 AND status = '진행' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1`, [orgId])).rows[0] ?? null; // 문구-예외: 저장 값
  const classes = new Map(); // 학년 → 가장 큰 반 번호
  if (term) {
    for (const r of (await db.query(`SELECT grade, max(class_no)::int AS n FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL GROUP BY grade`, [orgId, term.id])).rows) classes.set(Number(r.grade), r.n);
  }
  const pc = (await db.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0]?.period_config ?? {};
  const weekdays = (await loadConfig(db, orgId)).weekdays.length;
  return { term, classes, pc, weekdays };
}

// 점심 시각 — 글자(12:20 · 12:20:00 · 12시 20분)와 엑셀 숫자(하루의 몇 분의 몇: 0.5069…)를 같이 읽는다. 시각 값 칸은 import.js 의 cellText 가 「HH:MM」 글자로 바꿔 넘긴다.
const TIME_TEXT = /^(\d{1,2})\s*(?::|시)\s*(\d{1,2})(?:\s*(?::\s*\d{1,2}|분))?\s*(?:분)?$/;
const pad2 = (n) => String(n).padStart(2, '0');
export function parseTime(s) {
  const str = String(s ?? '').trim();
  let h; let m;
  const hit = TIME_TEXT.exec(str);
  if (hit) { h = Number(hit[1]); m = Number(hit[2]); } else if (/^0?\.\d+$/.test(str) || str === '0') { const mins = Math.round(Number(str) * 1440); h = Math.floor(mins / 60) % 24; m = mins % 60; } else return null;
  return h <= 23 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null;
}
// 요일 칸 — 「5」·「5교시」 둘 다. 비우면 하루 교시 수를 따른다(null).
const DAY_TEXT = /^(\d+)\s*교시$/; // 문구-예외: 엑셀 칸에 적는 말
const DAYS = [1, 2, 3, 4, 5, 6, 7];
const dayCol = (d) => headed(SG, `day_${d}`, false, { dbcols: [],
  read(s, ctx, cells, noColumn) {
    if (noColumn) return { set: {} }; // 열 자체가 없는 옛 양식은 손 안 댐
    if (!s) return { set: { [`day_${d}`]: null } };
    const n = numIn(DAY_TEXT.exec(s)?.[1] ?? s, this.head, 1, CEIL.periods);
    return n.error ? n : { set: { [`day_${d}`]: n.value } };
  } });

const RG = 'school.excel_rooms';
// 점심 뒤 교시는 하루 교시 수를 넘을 수 없다(교시 칸이 비었거나 숫자가 아니면 비교하지 않는다)
export const lunchAfterFits = (after, periods) => !/^\d+$/.test(String(periods ?? '').trim()) || after <= Number(periods);
export const gradeSpec = {
  name: 'school',
  get sheet() { return t('school.excel_school.sheet'); },
  get help() { return t('school.excel_school.help'); },
  table: 'classroom',
  removable: false, // 반 줄이기·지우기는 반 목록(되살리기 있는 길)이 맡는다
  undo: { classroom: ['grade', 'class_no'], org: ['period_config'] },
  cols: [
    headed(SG, 'grade', false, { dbcols: ['grade', 'class_no'], required: true,
      read(s) { const n = numIn(s, this.head, 1, CEIL.grades); return n.error ? n : { set: { grade: n.value } }; } }),
    headed(SG, 'classes', true, { dbcols: [],
      read(s, ctx, cells) {
        if (!s) return { set: {} };
        const n = numIn(s, this.head, 0, CEIL.classNo);
        if (n.error) return n;
        return { set: { classes: n.value } }; // 지금보다 적으면 줄일 반을 휴지통으로(after) — 올리기 전에 dropCount 가 한 번 묻는다
      } }),
    headed(SG, 'periods', false, { dbcols: [],
      read(s) { if (!s) return { set: {} }; const n = numIn(s, this.head, 1, CEIL.periods); return n.error ? n : { set: { periods: n.value } }; } }),
    headed(SG, 'lunch_after', true, { dbcols: [],
      read(s, ctx, cells) { if (!s) return { set: {} }; const n = numIn(s, this.head, 0, CEIL.periods); return n.error ? n : lunchAfterFits(n.value, cells?.periods) ? { set: { lunch_after: n.value } } : { error: t('school.excel_err.lunch_after_over') }; } }),
    headed(SG, 'lunch', false, { dbcols: [],
      read(s) { if (!s) return { set: {} }; const v = parseTime(s); return v ? { set: { lunch: v } } : { error: t('school.excel_err.time', { 칸: this.head }) }; } }),
    ...DAYS.map(dayCol),
  ],
  // 내려받는 양식 — 요일 열은 그 학교가 쓰는 요일 수만큼(읽을 땐 일곱 열 다 찾고, 없는 열은 손 안 댐)
  colsFor(ctx) { const n = ctx?.weekdays ?? 5; return this.cols.filter((c) => !/^day_\d$/.test(c.key) || Number(c.key.slice(4)) <= n); },
  context: gradeCtx,
  dropAlways: true, // removable 이 아니어도 반 수를 줄이는 줄이 있으면 올리기 전에 묻는다(wholeFile 도 이 값을 본다)
  rows: async (db, orgId, ctx) => {
    const grades = new Set([...ctx.classes.keys(), ...Object.keys(ctx.pc?.grades ?? {}).map(Number).filter((g) => g > 0)]);
    return [...grades].sort((a, b) => a - b).map((g) => {
      const cfg = ctx.pc?.grades?.[g] ?? {};
      return {
        id: g,
        text: { grade: String(g), classes: ctx.classes.has(g) ? String(ctx.classes.get(g)) : '', periods: cfg.periods ? String(cfg.periods) : '', lunch_after: cfg.lunchAfter != null ? String(cfg.lunchAfter) : '', lunch: cfg.lunch ?? '',
          ...Object.fromEntries(DAYS.map((d) => [`day_${d}`, cfg.byDay?.[d] ? String(cfg.byDay[d]) : ''])) },
        set: {},
      };
    });
  },
  async write(db, orgId, x, ctx, item) {
    if (!ctx.term) throw expose(409, 'school.excel_err.no_term');
    const g = x.set.grade ?? x.id;
    if (x.set.classes != null) {
      for (let k = 1; k <= x.set.classes; k++) {
        const ins = await db.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id`, [orgId, ctx.term.id, g, k]);
        if (ins.rows[0]) await item('classroom', Number(ins.rows[0].id), null, null, J({ grade: String(g), class_no: String(k) }));
      }
    }
    const gradeKnown = (await db.query(`SELECT 1 FROM classroom WHERE org_id = $1 AND term_id = $2 AND grade = $3 AND deleted_at IS NULL LIMIT 1`, [orgId, ctx.term.id, g])).rows[0];
    const was = (await db.query(`SELECT period_config::text AS v FROM org WHERE id = $1`, [orgId])).rows[0]?.v ?? null;
    const pc = JSON.parse(was ?? '{}') ?? {};
    pc.grades = { ...(pc.grades ?? {}) };
    const own = { ...(pc.grades[g] ?? {}) };
    // 요일 칸: 값이 있으면 그 요일만 다른 교시 수 · 비웠는데 지금 값이 있으면 하루 교시 수를 따르게 지운다 · 비웠고 지금도 없으면 아무 일 없음
    const dayKeys = DAYS.map((d) => `day_${d}`).filter((k) => k in x.set && (x.set[k] != null || own.byDay?.[k.slice(4)] != null));
    const wantPc = x.set.periods != null || x.set.lunch_after != null || x.set.lunch != null || dayKeys.length > 0 || (gradeKnown && x.set.classes != null);
    if (!wantPc) return;
    if (x.set.periods != null) own.periods = x.set.periods;
    if (x.set.lunch_after != null) own.lunchAfter = x.set.lunch_after;
    if (x.set.lunch != null) own.lunch = x.set.lunch;
    if (dayKeys.length) {
      const by = { ...(own.byDay ?? {}) };
      for (const k of dayKeys) { if (x.set[k] == null) delete by[k.slice(4)]; else by[k.slice(4)] = x.set[k]; }
      if (Object.keys(by).length) own.byDay = by; else delete own.byDay;
    }
    if (!own.periods) own.periods = firstPeriodsOf(await loadConfig(db, orgId), g); // 학교에 저장된 처음 값(빠른 시작과 같은 곳)
    pc.grades[g] = own;
    await db.query(`UPDATE org SET period_config = $2 WHERE id = $1`, [orgId, JSON.stringify(pc)]);
    const now = (await db.query(`SELECT period_config::text AS v FROM org WHERE id = $1`, [orgId])).rows[0].v;
    if (now !== was) await item('org', orgId, 'period_config', J(was), J(now));
  },
  // 파일의 반 수가 지금보다 적은 학년의 줄일 반 — 휴지통(지우기 묶음)으로 간다. 되돌리기(엑셀)로는 안 돌아오고 휴지통에서 되살린다
  async after(client, orgId, plan, item, out) {
    const gone = await shrinkTargets(client, orgId, plan);
    if (!gone.length) return;
    const userId = (await client.query(`SELECT created_by FROM delete_batch WHERE id = $1`, [out.batchId])).rows[0]?.created_by ?? null;
    let n = 0;
    for (const { id } of gone) {
      const done = await removeWithCascade(client, orgId, 'classroom', id, userId, false);
      if (!done) continue;
      n++;
      await audit(client, { orgId, userId, action: 'classroom.delete', table: 'classroom', rowId: id, after: { name: done.label, batch: done.batchId } });
    }
    out.classesDropped = n;
    if (n) out.note = t('school.excel_school.undo_split', { 반: n });
  },
  // 줄일 반 수와 딸린 것 수 — 올리기 전에 한 번 묻는다(409 needDrop)
  async dropCount(db, orgId, plan) {
    const gone = await shrinkTargets(db, orgId, plan);
    let items = 0;
    for (const { id } of gone) for (const e of (await cascadePreview(db, orgId, 'classroom', id))?.effects ?? []) items += e.count;
    return { rooms: 0, items: 0, classes: gone.length, classItems: items };
  },
};

// 줄 값이 지금 반 수보다 적은 학년의 살아 있는 반(번호가 큰 것)
async function shrinkTargets(db, orgId, plan) {
  const ctx = await gradeCtx(db, orgId);
  if (!ctx.term) return [];
  const out = [];
  for (const x of [...plan.add, ...plan.change]) { // 학년 줄은 열쇠가 없어 값이 다르면 「새 줄」로 읽히기도 한다
    const to = x.set?.classes;
    if (to == null) continue;
    const g = x.set.grade ?? x.id;
    const rows = (await db.query(`SELECT id FROM classroom WHERE org_id = $1 AND term_id = $2 AND grade = $3 AND class_no > $4 AND deleted_at IS NULL ORDER BY class_no`, [orgId, ctx.term.id, g, to])).rows;
    for (const r of rows) out.push({ id: Number(r.id), grade: g });
  }
  return out;
}

// 묻는 글 — 방·반 어느 쪽이 지워지는지에 맞춰 한 줄(409 본문과 미리보기가 같이 쓴다)
export const dropAny = (d) => (d?.rooms ?? 0) > 0 || (d?.classes ?? 0) > 0;
export function dropAsk(d) {
  const 방 = d.rooms ?? 0;
  const 반 = d.classes ?? 0;
  const 건 = d.items ?? 0;
  const 반건 = d.classItems ?? 0;
  if (방 > 0 && 반 > 0) return { key: 'school.excel_school.ask_drop_both', vars: { 방, 건, 반, 반건 } };
  if (반 > 0) return { key: 'school.excel_school.ask_drop', vars: { 반, 반건 } };
  return { key: 'school.excel_rooms.ask_drop', vars: { 방, 건 } };
}
export const dropText = (d) => { const { key, vars } = dropAsk(d); return t(key, vars); };

const PURPOSES = ['수업용', '예약용']; // 문구-예외: 저장 값

// ── 「특별실」 시트(T-1391w) — 한 줄 = 방 + 규칙 하나(special_room_rule). 같은 방 이름 여러 줄 = 방 하나에 규칙 여럿 ──
// 관리 번호: 방마다 앵커 줄 = 방 번호(양수 · 그 방의 가장 오래된 규칙, 규칙 없으면 방만) — 옛 양식의 번호와 같다.
//            둘째 규칙부터 = -규칙 번호(음수). 앵커 줄 이름을 고치면 방 이름이 바뀌고, 음수 줄 이름을 고치면 그 규칙이 그 이름의 방으로 옮겨 간다.
// 「지움」 ○: 그 줄의 규칙만 지운다 · 그 방의 줄이 모두 ○ 이면(같은 파일이 그 방에 새 줄·옮김을 안 적었을 때) 방도 지운다 —
//            방은 지우기 길(cascade.removeWithCascade)로 따로 지우니 휴지통에서 되살린다(엑셀 되돌리기와 묶음이 갈린다 · undo_split).
// 옛 양식(쓰는 교과 열 없음)은 지금과 같다 — 새 줄 = 새 방, 있는 이름이면 같은 이름 실패(23505).
const RULE_COLS = ['special_room_id', 'subject_id', 'grade', 'classes', 'hours'];
// 반 번호 목록 → 칸 글자. 연속 셋 이상은 a~b, 나머지는 쉼표(「3,4,5,6」 ≡ 「3~6」)
export function classText(nums) {
  const xs = [...new Set((nums ?? []).map(Number))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length;) {
    let j = i;
    while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++;
    if (j - i >= 2) out.push(`${xs[i]}~${xs[j]}`); else for (let k = i; k <= j; k++) out.push(String(xs[k]));
    i = j + 1;
  }
  return out.join(',');
}
const classNorm = (s) => { const c = parseClassCell(s); return c.bad ? String(s ?? '') : c.all ? '' : classText(c.nums); };
// 규칙 칸(학년·반·시수)은 쓰는 교과가 있어야 뜻이 있다 — 교과가 비었으면 그 칸만 오류
const needSubject = (head, cells) => (!cells.rule_subject ? { error: t('school.excel_rooms.need_subject', { 칸: head }), keep: true } : null);

export async function roomCtx(db, orgId) {
  const subjects = (await db.query(`SELECT id, name FROM subject WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((s) => ({ id: Number(s.id), name: s.name }));
  const rooms = (await db.query(`SELECT id, name, purpose, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => ({ ...r, id: Number(r.id) }));
  const rules = (await db.query(
    `SELECT r.id, r.special_room_id, r.subject_id, r.grade, r.classes, r.hours FROM special_room_rule r
       JOIN special_room s ON s.id = r.special_room_id AND s.org_id = r.org_id AND s.deleted_at IS NULL
       JOIN subject j ON j.id = r.subject_id AND j.org_id = r.org_id AND j.deleted_at IS NULL
      WHERE r.org_id = $1 AND r.deleted_at IS NULL ORDER BY r.special_room_id, r.id`, [orgId],
  )).rows.map((r) => ({ ...r, id: Number(r.id), special_room_id: Number(r.special_room_id), subject_id: Number(r.subject_id) }));
  const lines = new Map(); // 관리 번호 → { room, rule | null, anchor }
  const roomLines = new Map(); // 방 번호 → [관리 번호]
  for (const room of rooms) {
    const mine = rules.filter((r) => r.special_room_id === room.id);
    const nums = [];
    if (!mine.length) { lines.set(room.id, { room, rule: null, anchor: true }); nums.push(room.id); }
    mine.forEach((rule, i) => { const n = i === 0 ? room.id : -rule.id; lines.set(n, { room, rule, anchor: i === 0 }); nums.push(n); });
    roomLines.set(room.id, nums);
  }
  return { subjects, rooms, lines, roomLines };
}
const ctxOf = new WeakMap(); // applyPlans 가 write 전에 부른 context — after 가 다시 쓴다(client 마다)

// 지울 방·규칙 — 방은 그 방 줄이 모두 ○ 이고 같은 파일의 새 줄·옮김이 그 방을 안 건드렸을 때만
export function dropPlan(ctx, plan) {
  const armed = new Set(plan.remove.map((x) => x.id));
  const touched = new Set();
  const byName = (n) => ctx.rooms.find((r) => r.name === n)?.id;
  for (const x of plan.add) { const id = byName(x.set.name); if (id != null) touched.add(id); }
  for (const x of plan.change) {
    const ln = ctx.lines.get(x.id);
    if (ln) touched.add(ln.room.id);
    if (x.set.name != null) { const id = byName(x.set.name); if (id != null) touched.add(id); }
  }
  const rooms = [...ctx.roomLines].filter(([id, nums]) => !touched.has(id) && nums.every((n) => armed.has(n))).map(([id]) => id);
  const gone = new Set(rooms);
  const rules = [...armed].map((n) => ctx.lines.get(n)).filter((ln) => ln?.rule && !gone.has(ln.room.id)).map((ln) => ln.rule.id);
  return { rooms, rules };
}

const roomText = (room) => ({ name: room.name ?? '', purpose: room.purpose ?? '', capacity: room.capacity == null ? '' : String(room.capacity) });
const ruleText = (ctx, rule) => ({
  rule_subject: rule ? ctx.subjects.find((s) => s.id === rule.subject_id)?.name ?? '' : '',
  rule_grade: rule?.grade == null ? '' : String(rule.grade),
  rule_classes: rule?.classes?.length ? classText(rule.classes) : '',
  rule_hours: rule?.hours == null ? '' : String(rule.hours),
});
const ROOM_SEL = `SELECT name::text AS name, purpose::text AS purpose, capacity::text AS capacity FROM special_room WHERE id = $1 AND org_id = $2`;
const RULE_SEL = `SELECT special_room_id::text AS special_room_id, subject_id::text AS subject_id, grade::text AS grade, classes::text AS classes, hours::text AS hours, deleted_at::text AS deleted_at FROM special_room_rule WHERE id = $1 AND org_id = $2`;
const dupErr = () => Object.assign(new Error('duplicate'), { code: '23505' });

// 방 하나 고치기 — 바꾼 칸만(CASE WHEN 꼴 · 칸 이름을 글자로 잇지 않는다) · 칸마다 되돌리기 기록
async function updateRoom(db, orgId, roomId, want, item) {
  const has = (k) => k in want;
  if (!['name', 'purpose', 'capacity'].some(has)) return;
  const was = (await db.query(ROOM_SEL, [roomId, orgId])).rows[0];
  await db.query(
    `UPDATE special_room SET name = CASE WHEN $3::boolean THEN $4 ELSE name END, purpose = CASE WHEN $5::boolean THEN $6 ELSE purpose END,
            capacity = CASE WHEN $7::boolean THEN $8::int ELSE capacity END WHERE id = $1 AND org_id = $2`,
    [roomId, orgId, has('name'), want.name ?? null, has('purpose'), want.purpose ?? PURPOSES[0], has('capacity'), want.capacity ?? null],
  );
  const now = (await db.query(ROOM_SEL, [roomId, orgId])).rows[0];
  for (const k of ['name', 'purpose', 'capacity']) if (was[k] !== now[k]) await item('special_room', roomId, k, J(was[k]), J(now[k]));
}
// 이름으로 방 찾기 — 없으면 만들고 되돌리기에 「넣은 줄」로 적는다
async function roomByName(db, orgId, set, item, { make = true } = {}) {
  const hit = (await db.query(`SELECT id FROM special_room WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, set.name])).rows[0];
  if (hit) return { id: Number(hit.id), made: false };
  if (!make) return null;
  const id = Number((await db.query(
    `INSERT INTO special_room (org_id, name, purpose, capacity) VALUES ($1,$2,$3,$4) RETURNING id`,
    [orgId, set.name, set.purpose ?? PURPOSES[0], set.capacity ?? null],
  )).rows[0].id);
  await item('special_room', id, null, null, J((await db.query(ROOM_SEL, [id, orgId])).rows[0]));
  return { id, made: true };
}
const ruleWant = (set) => ({
  ...('rule_subject' in set ? { subject_id: set.rule_subject } : {}),
  ...('rule_grade' in set ? { grade: set.rule_grade } : {}),
  ...('rule_classes' in set ? { classes: set.rule_classes } : {}),
  ...('rule_hours' in set ? { hours: set.rule_hours } : {}),
});
async function insertRule(db, orgId, roomId, want, item) {
  const id = Number((await db.query(
    `INSERT INTO special_room_rule (org_id, special_room_id, subject_id, grade, classes, hours) VALUES ($1,$2,$3,$4,$5::int[],$6) RETURNING id`,
    [orgId, roomId, want.subject_id, want.grade ?? null, want.classes ?? null, want.hours ?? null],
  )).rows[0].id);
  const { deleted_at: _d, ...now } = (await db.query(RULE_SEL, [id, orgId])).rows[0];
  await item('special_room_rule', id, null, null, J(now));
  return id;
}
async function updateRule(db, orgId, ruleId, want, item) {
  const has = (k) => k in want;
  if (!RULE_COLS.some(has)) return;
  const was = (await db.query(RULE_SEL, [ruleId, orgId])).rows[0];
  await db.query(
    `UPDATE special_room_rule SET special_room_id = CASE WHEN $3::boolean THEN $4::bigint ELSE special_room_id END, subject_id = CASE WHEN $5::boolean THEN $6::bigint ELSE subject_id END,
            grade = CASE WHEN $7::boolean THEN $8::int ELSE grade END, classes = CASE WHEN $9::boolean THEN $10::int[] ELSE classes END, hours = CASE WHEN $11::boolean THEN $12::int ELSE hours END
      WHERE id = $1 AND org_id = $2`,
    [ruleId, orgId, has('special_room_id'), want.special_room_id ?? null, has('subject_id'), want.subject_id ?? null, has('grade'), want.grade ?? null, has('classes'), want.classes ?? null, has('hours'), want.hours ?? null],
  );
  const now = (await db.query(RULE_SEL, [ruleId, orgId])).rows[0];
  for (const k of RULE_COLS) if (was[k] !== now[k]) await item('special_room_rule', ruleId, k, J(was[k]), J(now[k]));
}
async function dropRule(db, orgId, ruleId, item) {
  const up = (await db.query(`UPDATE special_room_rule SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING deleted_at::text AS v`, [ruleId, orgId])).rows[0];
  if (up) await item('special_room_rule', ruleId, 'deleted_at', J(null), J(up.v));
  return !!up;
}

export const roomsSpec = {
  name: 'rooms',
  get sheet() { return t('school.excel_rooms.sheet'); },
  get help() { return t('school.excel_rooms.help'); },
  table: 'special_room',
  removable: true, // ○ = 그 줄의 규칙 · 방의 줄이 모두 ○ = 방도(지우기 길로 · after)
  undo: { special_room_rule: RULE_COLS },
  cols: [
    headed(RG, 'name', false, { dbcols: ['name'], required: true, max: 40,
      read: (s) => (s.length > 40 ? { error: t('school.excel_err.too_long', { 칸: t('school.excel_rooms.name'), 최대: 40 }) } : { set: { name: s } }) }),
    headed(RG, 'purpose', true, { dbcols: ['purpose'], list: () => PURPOSES,
      read: (s) => (!s ? { set: { purpose: PURPOSES[0] } } : PURPOSES.includes(s) ? { set: { purpose: s } } : { error: t('school.excel_err.purpose') }) }),
    headed(RG, 'capacity', true, { dbcols: ['capacity'],
      read(s) { if (!s) return { set: { capacity: null } }; const n = numIn(s, this.head, 0, CEIL.capacity); return n.error ? n : { set: { capacity: n.value } }; } }),
    headed(RG, 'rule_subject', false, { dbcols: [], list: (ctx) => (ctx?.subjects ?? []).map((s) => s.name),
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} }; // 옛 양식 — 규칙은 손 안 댐
        if (!s) return { set: { rule_subject: null } };
        const hit = pickSubject(ctx, s);
        return hit.error ? hit : { set: { rule_subject: hit.id } };
      } }),
    headed(RG, 'rule_grade', false, { dbcols: [],
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} };
        if (!s) return { set: { rule_grade: null } };
        const need = needSubject(this.head, cells); if (need) return need;
        const n = numIn(s, this.head, 1, CEIL.grades); return n.error ? n : { set: { rule_grade: n.value } };
      } }),
    headed(RG, 'rule_classes', false, { dbcols: [], norm: classNorm,
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} };
        const c = parseClassCell(s);
        if (c.bad) return { error: c.bad };
        if (c.all) return { set: { rule_classes: null } };
        const need = needSubject(this.head, cells); if (need) return need;
        const top = c.nums[c.nums.length - 1];
        if (c.nums[0] < 1 || top > CEIL.classNo) return { error: t('school.excel_err.number', { 칸: this.head, 최소: 1, 최대: CEIL.classNo }) };
        return { set: { rule_classes: c.nums } };
      } }),
    headed(RG, 'rule_hours', false, { dbcols: [],
      read(s, ctx, cells, noColumn) {
        if (noColumn) return { set: {} };
        if (!s) return { set: { rule_hours: null } };
        const need = needSubject(this.head, cells); if (need) return need;
        const n = numIn(s, this.head, 0, CEIL.loadPerWeek); return n.error ? n : { set: { rule_hours: n.value } };
      } }),
  ],
  async context(db, orgId) { const ctx = await roomCtx(db, orgId); ctxOf.set(db, ctx); return ctx; },
  // T-1820 앵커 밀림 — 방 번호 줄은 「그 방 첫 규칙」이라, 첫 규칙을 지우면 둘째가 방 번호를 물려받는다.
  // 파일에 「-규칙 번호」 줄로 적힌 규칙이 지금 그 방의 앵커(방 번호 줄)이면 파일은 지우기 전에 받은 것 — 그 방 번호 줄은 다른 규칙을 가리키니 건너뛴다(칸마다 오류 · 줄은 그대로).
  scan(ctx, rows, cols) {
    const out = new Map();
    const keyNames = new Set([() => t('school.excel.key_name'), () => t('school.excel.key_head')].flatMap((g) => bothWords(g)).filter(Boolean)); // 관리 번호 열(sheetCols 와 같은 낱말 · import.js 를 부르면 순환)
    const at = (rows[0] ?? []).findIndex((h) => keyNames.has(String(h ?? '').trim()));
    if (at < 0) return out;
    const nums = rows.map((r, li) => (li === 0 || !r ? null : Number(String(r[at] ?? '').trim()) || null));
    const anchorOf = new Map(); // 앵커가 된 규칙 번호 → 방 번호
    for (const [n, ln] of ctx.lines) if (ln.anchor && ln.rule) anchorOf.set(ln.rule.id, ln.room.id);
    const stale = new Set();
    for (const n of nums) if (n != null && n < 0 && anchorOf.has(-n)) stale.add(anchorOf.get(-n));
    const msg = t('school.excel_rooms.anchor_moved');
    nums.forEach((n, li) => { if (n != null && n > 0 && stale.has(n)) out.set(li + 1, Object.fromEntries(Object.keys(cols).map((k) => [k, msg]))); });
    return out;
  },
  rows: async (db, orgId, ctx) => [...ctx.lines].map(([id, ln]) => ({ id, text: { ...roomText(ln.room), ...ruleText(ctx, ln.rule) }, set: {} })),
  async write(db, orgId, x, ctx, item) {
    if (!x.set) { x.armed = true; return; } // 지움 ○ — 방까지 갈지는 줄을 다 본 뒤 after 가 가른다
    const room = { ...(x.set.purpose !== undefined ? { purpose: x.set.purpose } : {}), ...(x.set.capacity !== undefined ? { capacity: x.set.capacity } : {}) };
    const want = ruleWant(x.set);
    if (x.id == null) { // 새 줄
      const newForm = 'rule_subject' in x.set;
      const got = await roomByName(db, orgId, x.set, item);
      if (!got.made && !newForm) throw dupErr(); // 옛 양식: 있는 이름은 지금처럼 같은 이름 실패
      x.roomId = got.id;
      if (want.subject_id != null) x.ruleId = await insertRule(db, orgId, got.id, want, item);
      return;
    }
    const ln = ctx.lines.get(x.id);
    if (!ln) return;
    let roomId = ln.room.id;
    x.oldRoomId = roomId;
    if (x.set.name != null && ln.anchor) await updateRoom(db, orgId, roomId, { name: x.set.name }, item); // 앵커 줄 = 방 이름 바꾸기
    else if (x.set.name != null) { // 둘째 규칙 줄 = 그 이름의 방으로 옮기기(없으면 만든다)
      const got = await roomByName(db, orgId, { name: x.set.name, purpose: room.purpose ?? ln.room.purpose, capacity: 'capacity' in room ? room.capacity : ln.room.capacity }, item);
      roomId = got.id;
      if (got.made) { delete room.purpose; delete room.capacity; }
      if (ln.rule && roomId !== ln.room.id) want.special_room_id = roomId;
    }
    x.roomId = roomId;
    await updateRoom(db, orgId, roomId, room, item);
    if (ln.rule) {
      if ('subject_id' in want && want.subject_id == null) { await dropRule(db, orgId, ln.rule.id, item); return; } // 교과를 비우면 그 규칙을 지운다
      await updateRule(db, orgId, ln.rule.id, want, item);
    } else if (want.subject_id != null) x.ruleId = await insertRule(db, orgId, roomId, want, item);
  },
  async after(client, orgId, plan, item, out) {
    const armed = plan.remove.filter((x) => x.armed);
    if (!armed.length) return;
    out.changed -= armed.length; // applyPlans 는 write 를 부른 줄을 모두 「바꿈」으로 센다 — 지움 줄은 바로잡는다
    out.removed += armed.length;
    const ctx = ctxOf.get(client) ?? await roomCtx(client, orgId);
    const drop = dropPlan(ctx, plan);
    for (const id of drop.rules) await dropRule(client, orgId, id, item);
    if (!drop.rooms.length) return;
    const userId = (await client.query(`SELECT created_by FROM delete_batch WHERE id = $1`, [out.batchId])).rows[0]?.created_by ?? null;
    out.roomBatches = [];
    for (const id of drop.rooms) {
      const done = await removeWithCascade(client, orgId, 'special_room', id, userId, false);
      if (!done) continue;
      out.roomBatches.push(done.batchId);
      await audit(client, { orgId, userId, action: 'special_room.delete', table: 'special_room', rowId: id, after: { name: done.label, batch: done.batchId } });
    }
    const 방 = out.roomBatches.length;
    out.roomsDropped = 방;
    if (방) out.note = t('school.excel_rooms.undo_split', { 방 });
  },
  // 지울 방 수와 딸린 것 수 — 올리기 전에 한 번 묻는다(409 needDrop)
  async dropCount(db, orgId, plan) {
    const { rooms } = dropPlan(await roomCtx(db, orgId), plan);
    let items = 0;
    for (const id of rooms) for (const e of (await cascadePreview(db, orgId, 'special_room', id))?.effects ?? []) items += e.count;
    return { rooms: rooms.length, items };
  },
};
