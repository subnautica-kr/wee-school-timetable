import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { can } from '../../shared/permissions.js';
import { applyLevels, getRuleLevels } from '../rules.js';
import { currentTerm } from './school.js';
import { CEIL, limitWarnings, loadConfig, withWarnings } from '../orgConfig.js';
import { addNames, loadsSpec, makeLoadTemplate, nameText, newNames, parseLoadRows, rowNames, similarMade, similarText } from '../export/loadsImport.js';
import { isWideRows, wideErrorFile } from '../export/loadsWide.js';
import { makeLoadsWide } from '../export/loadsWideTemplate.js';
import { audit } from '../audit.js';
import { inTx, removeWithCascade } from '../cascade.js';
import { forced } from '../lastAdmin.js';
import { readTable, readWorkbook } from '../export/import.js';
import { t } from '../../shared/text/index.js';
import { teachersOf } from '../../shared/cellTeachers.js';
import { MEMBER_STATUS, ROLE } from '../../shared/codes.js';
import { roomForLine } from '../../shared/roomRules.js';
import { fail, inputFailer } from '../fail.js';

// 시수표. 거부하지 않는다 — 덜 채운 줄(교사·교과·시수가 빈 줄)도 그대로 보관하고 목록으로 알린다.
// 반 칸이 비면(classroom_id NULL) 「전체 마스터」: 모든 반에 적용된다.
const id = z.coerce.number().int().positive();
// bigint 는 문자열로 오므로 숫자로 바꿔 받는다
const ref = z.union([z.null(), z.coerce.number().int().positive()]).optional();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
// 칸 이름 → 문구 키(shared/text/common.js 의 field). 줄 안의 칸(rows.hours)은 마지막 토막으로 찾는다.
const LABELS = {
  membership_id: 'common.field.teacher', second_membership_id: 'common.field.teacher2', second_hours: 'common.field.second_hours', subject_id: 'common.field.subject', classroom_id: 'common.field.classroom', classroom_ids: 'common.field.classroom',
  special_room_id: 'common.field.special_room', room_group_id: 'common.field.room_group', room_hours: 'common.field.room_hours', weekly_hours: 'common.field.weekly_hours', hours: 'common.field.weekly_hours', block: 'common.field.block', gather_singles: 'common.field.gather_singles',
};
const bad = inputFailer(LABELS);
const body = z.object({
  membership_id: ref,
  second_membership_id: ref, // 둘째 교사(선택 · 명단의 누구나)
  second_hours: z.union([z.null(), z.number().int().min(1).max(CEIL.loadPerWeek)]).optional(), // 함께 들어가는 시수(비우면 전부 · 0 은 받지 않는다 — 생성기(core.js)가 0 을 둘째 교사 안 붙임으로 읽는다, T-1753)
  subject_id: ref,
  classroom_id: ref,
  special_room_id: ref,
  room_group_id: ref, // 방 하나 대신 「아무 방」 묶음(특별실 묶음). 방과 묶음을 함께 보내면 묶음을 비운다
  room_hours: z.union([z.null(), z.number().int().min(1).max(CEIL.loadPerWeek)]).optional(), // 방을 쓰는 시수(비우면 전부 · 0 은 받지 않는다 — 생성기(core.js roomLeft)가 방 안 씀으로 읽는다, T-1753)
  weekly_hours: z.number().int().min(0).max(CEIL.loadPerWeek).optional(),
  sync_progress: z.boolean().optional(),
  gather_singles: z.boolean().optional(), // 낱개 모으기(연강 줄의 낱개를 한 요일에 · 기본 꺼짐). 안 보내면 값 그대로
  block: z.number().int().min(1).max(CEIL.block).optional(), // 연강: 한 번에 붙여 놓을 시수(1 낱개). 기관 limits.block(기본 3)을 넘으면 경고
});
// 줄에 다는 선생님은 재직 · 시스템 관리자 아님만(격자 칸 저장과 같은 거름, T-1782)
const LIVE_TEACHER = `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND status = '${MEMBER_STATUS.ACTIVE}' AND role <> '${ROLE.SYSADMIN}'`;
// 둘째 교사 = 첫째 교사는 받지 않는다(T-1782)
const sameTwo = (d) => d.membership_id != null && d.second_membership_id != null && Number(d.membership_id) === Number(d.second_membership_id);
const REFS = [
  ['membership_id', LIVE_TEACHER],
  ['second_membership_id', LIVE_TEACHER],
  ['subject_id', `SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`],
  ['classroom_id', `SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`],
  ['special_room_id', `SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`],
  ['room_group_id', `SELECT 1 FROM special_room_group WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`],
];
const COLS = 'id, term_id, membership_id, second_membership_id, second_hours, subject_id, classroom_id, special_room_id, room_group_id, room_hours, weekly_hours, sync_progress, block, gather_singles';

// 순수 함수: 시수표 줄 → 덜 채운 줄 표시
export const isIncomplete = (l) => !l.membership_id || !l.subject_id || !(l.weekly_hours > 0);

// 순수 함수: 「전체」 마스터를 반마다 펼친다. 같은 교사·교과로 그 반에 직접 적은 줄이 있으면 그쪽이 이긴다.
export function expandMaster(lines, classrooms) {
  const out = lines.filter((l) => l.classroom_id);
  for (const m of lines.filter((l) => !l.classroom_id)) {
    for (const c of classrooms) {
      const own = out.some((l) => l.classroom_id === c.id && l.membership_id === m.membership_id && l.subject_id === m.subject_id);
      if (!own) out.push({ ...m, classroom_id: c.id, from_master: m.id });
    }
  }
  return out;
}

// ── 특별실 규칙을 읽을 때 합친다(T-1390w · 설계 2절 나) — 줄에 써 넣지 않고, 줄을 읽는 세 자리(생성기 입력·시수표 목록·넣은 것 확인)가 부른다 ──
// 살아 있는 방·교과의 규칙만(school.js 규칙 목록과 같은 거름). 규칙이 없는 학교는 빈 목록 → 아무 변화 없음
export async function roomRulesOf(db, orgId) {
  return (await db.query(
    `SELECT r.id, r.special_room_id, r.subject_id, r.grade, r.classes, r.hours FROM special_room_rule r
     JOIN special_room s ON s.id = r.special_room_id AND s.org_id = r.org_id AND s.deleted_at IS NULL
     JOIN subject j ON j.id = r.subject_id AND j.org_id = r.org_id AND j.deleted_at IS NULL
     WHERE r.org_id = $1 AND r.deleted_at IS NULL ORDER BY r.id`,
    [orgId],
  )).rows.map((x) => ({ ...x, id: Number(x.id), special_room_id: Number(x.special_room_id), subject_id: Number(x.subject_id), classes: x.classes?.length ? x.classes.map(Number) : null }));
}

// 순수 함수: 줄 하나를 roomForLine 재료 꼴로(반 번호 → 학년·반). 「전체」 줄은 학년·반이 비어 전 학년 규칙만 맞는다
const classMap = (classrooms) => new Map((classrooms || []).map((c) => [Number(c.id), c]));
const ruleLine = (l, byId) => {
  const c = l.classroom_id == null ? null : byId.get(Number(l.classroom_id));
  return { ...l, grade: c?.grade ?? null, class_no: c?.class_no ?? null };
};
const ruled = (got) => got.source === 'rule' || got.source === 'rules';

// 순수 함수(시수표 목록용): 줄 자체는 그대로 두고 규칙으로 붙는 방을 딴 칸으로 싣는다 — 화면이 흐리게 보인다.
//   rule_source 'rule'(방 하나 · rule_room) · 'rules'(맞는 방 둘 이상 · rule_rooms) · null(붙는 방 없음 또는 줄에서 직접 고름)
//   rule_hours: 규칙이 정한 쓰는 시수(비면 전부)
export function withRuleRooms(lines, rules, classrooms) {
  const byId = classMap(classrooms);
  return lines.map((l) => {
    const got = roomForLine(ruleLine(l, byId), rules);
    const on = ruled(got);
    return {
      ...l,
      rule_source: on ? got.source : null,
      rule_room: got.source === 'rule' ? got.special_room_id : null,
      rule_rooms: got.source === 'rules' ? got.temp_group.room_ids : null,
      rule_hours: on ? got.room_hours : null,
    };
  });
}

// 순수 함수(생성기 입력·넣은 것 확인용): 펼친 줄(expandMaster 뒤)에 규칙 방을 합친다. 줄에서 직접 고른 방·묶음이 이긴다.
//   방 하나 → special_room_id · 둘 이상 → 저장 없는 임시 묶음 id 를 room_group_id 로, 묶음은 temp_groups 로 돌려준다(room_groups 에 더한다)
//   합친 줄에는 room_rule('rule'·'rules')을 남겨 어디서 온 방인지 보인다. 규칙이 없으면 줄 그대로
export function mergeRuleRooms(lines, rules, classrooms) {
  if (!rules?.length) return { lines, temp_groups: [] };
  const byId = classMap(classrooms);
  const groups = new Map();
  const out = lines.map((l) => {
    const got = roomForLine(ruleLine(l, byId), rules);
    if (!ruled(got)) return l;
    if (got.temp_group) groups.set(got.temp_group.id, got.temp_group);
    return { ...l, special_room_id: got.special_room_id, room_group_id: got.room_group_id, room_hours: got.room_hours, room_rule: got.source };
  });
  return { lines: out, temp_groups: [...groups.values()] };
}

// 순수 함수: 빠진 교사 — 명단에 있는 담임/전담 교사가 시수표에 한 줄도 없다
export function missingTeachers(teachers, lines) {
  const have = new Set(lines.flatMap(teachersOf).map(String)); // 둘째 교사로만 든 사람도 「시수표에 있음」
  const hasT = (id) => have.has(String(id));
  return teachers.filter((t) => !hasT(t.membership_id)).map((t) => ({ rule: 'load_missing_teacher', detail: { membership_id: t.membership_id, name: t.name } }));
}

// 순수 함수: 방 사용 시수 알림(막지 않는다). row = 저장된 줄(없으면 요청 본문) · d = 이번에 보낸 칸
export function roomWarnings(row, d = row) {
  const out = [];
  const used = row.room_hours;
  const weekly = row.weekly_hours ?? 0;
  if (d.special_room_id && d.room_group_id) out.push({ key: 'room_both', msg: t('school.special.warn_both') });
  if (used != null && weekly > 0 && used > weekly) out.push({ key: 'room_hours_over', msg: t('school.special.warn_hours_over', { 사용: used, 주당: weekly }) });
  const block = row.block ?? 1;
  if (used != null && block > 1 && used < weekly && used % block !== 0) out.push({ key: 'room_block_whole', msg: t('school.special.warn_block_whole', { 연강: block, 사용: used }) });
  return out;
}

// 재직 아닌 소속(전출·휴직·퇴직) — 이름·상태를 딴 칸으로 내려 준다. 기존 teachers 목록(재직만)은 그대로 둔다.
// 시수 줄 넣기·고치기를 학기 하나씩 줄 세운다(거래 끝에 풀림) — 「보고 넣기」가 동시에 두 번 통과하지 않게(T-1769)
const lockTerm = (c, termId) => c.query(`SELECT pg_advisory_xact_lock(hashtext('teaching_load:' || $1::text))`, [termId]);
// 같은 학기·반·교과·선생님·방·블록·둘째 교사 산 줄(selfId 는 뺀다)
const dupLine = async (c, orgId, termId, d, selfId) => (await c.query(
  `SELECT 1 FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND membership_id IS NOT DISTINCT FROM $3 AND subject_id IS NOT DISTINCT FROM $4 AND classroom_id IS NOT DISTINCT FROM $5 AND special_room_id IS NOT DISTINCT FROM $6 AND block = $7 AND second_membership_id IS NOT DISTINCT FROM $8 AND ($9::bigint IS NULL OR id <> $9) LIMIT 1`,
  [orgId, termId, d.membership_id ?? null, d.subject_id ?? null, d.classroom_id ?? null, d.special_room_id ?? null, d.block ?? 1, d.second_membership_id ?? null, selfId])).rowCount > 0;

// req 를 주면 학교 관리자(school.manage)가 아닐 때 상태(휴직·퇴직 등)는 빼고 이름만 — 일반 교직원 보기에 실려 가지 않게(T-1769)
export async function inactiveMembers(db, orgId, req) {
  const rows = (await db.query(
    `SELECT m.id, m.name, m.status FROM membership m WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status <> $2 AND m.role <> $3 ORDER BY m.name`,
    [orgId, MEMBER_STATUS.ACTIVE, ROLE.SYSADMIN],
  )).rows;
  return req && !can(req.session?.role, 'school.manage') ? rows.map(({ status, ...x }) => x) : rows;
}

// 담당 빈 담임·수업 — 담당 소속이 재직이 아닌 줄(이름·상태 함께)
export async function vacantOf(db, orgId, termId) {
  const homerooms = (await db.query(
    `SELECT c.id AS classroom_id, c.grade, c.class_no, m.id AS membership_id, m.name, m.status FROM classroom c JOIN membership m ON m.id = c.homeroom_membership_id AND m.org_id = c.org_id
     WHERE c.org_id = $1 AND c.term_id = $2 AND c.deleted_at IS NULL AND m.deleted_at IS NULL AND m.status <> $3 ORDER BY c.grade, c.class_no`,
    [orgId, termId, MEMBER_STATUS.ACTIVE],
  )).rows;
  const loads = (await db.query(
    `SELECT l.id AS load_id, l.classroom_id, c.grade, c.class_no, l.subject_id, s.name AS subject_name, l.weekly_hours, m.id AS membership_id, m.name, m.status
     FROM teaching_load l JOIN membership m ON m.id = l.membership_id AND m.org_id = l.org_id
     LEFT JOIN classroom c ON c.id = l.classroom_id LEFT JOIN subject s ON s.id = l.subject_id
     WHERE l.org_id = $1 AND l.term_id = $2 AND l.deleted_at IS NULL AND m.deleted_at IS NULL AND m.status <> $3 ORDER BY c.grade, c.class_no, l.id`,
    [orgId, termId, MEMBER_STATUS.ACTIVE],
  )).rows;
  return { homerooms, loads, count: loads.length };
}

// 한 번에 넣는 시수 줄 수(파일·JSON 반영 둘 다) — 넘는 뒤쪽은 못 넣은 줄로 알린다(T-1665)
export const APPLY_MAX = 500;
const overText = (read, cut) => t('school.load_upload.over_max', { 읽음: read, 상한: APPLY_MAX, 개수: cut }); // 반영 처리기 안엔 학기 변수 t 가 있어 밖에서 만든다
// 읽힌 줄을 넣는다. 교사·교과·반(학년)이 같은 줄이 이미 있으면 시수·연강만 고친다(같은 파일을 또 올려도 두 배가 되지 않음).
// x.block 이 null 이면(담임 과목 취합본 길) 있던 줄의 연강은 그대로 · 새 줄은 1(T-1665)
// rec: 되돌리기 기록 거리를 모으는 배열(탭 반영 길 · T-1378w) — { id, col|null, old, now } · 없으면 기록하지 않는다
// opts.fillVacant: 선생님을 단 줄을 넣을 때 같은 학기·반·교과의 「선생님 빈 줄」이 있으면 새 줄 대신 그 줄을 채운다(담임 과목 길 · T-1782 — 담임 없이 넣었다가 담임을 정해 다시 넣으면 두 벌이 되던 것)
export async function writeRows(db, orgId, termId, rows, rec = null, opts = {}) {
  await lockTerm(db, termId); // 낱줄 넣기·고치기와 같은 학기 잠금 — 「같은 줄 있나 보고 넣기」가 동시에 두 번 통과하지 않게(T-1790 · 부르는 쪽이 거래 안)
  const okCls = new Set((await db.query(`SELECT id FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, termId])).rows.map((x) => Number(x.id)));
  let created = 0; let updated = 0; let skipped = 0; let filled = 0;
  const skippedRows = []; // 못 넣은 줄의 줄 번호·이유(개수만 알려 주지 않는다 · T-1411w)
  for (const [ri, x] of rows.entries()) {
    const mem = x.membership_id ?? null;
    const sb = (await db.query(`SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [x.subject_id, orgId])).rows[0];
    const mm = mem ? (await db.query(LIVE_TEACHER, [mem, orgId])).rows[0] : true;
    const sec = x.second_membership_id ?? null;
    const m2 = sec ? (await db.query(LIVE_TEACHER, [sec, orgId])).rows[0] : true;
    const h2 = sec ? (x.second_hours ?? null) : null;
    const targets = x.classroom_ids ?? [null];
    const why = !sb ? 'subject' : !mm || !m2 ? 'teacher' : sameTwo({ membership_id: mem, second_membership_id: sec }) ? 'second_same' : !targets.length || targets.some((c) => c !== null && !okCls.has(c)) ? 'class' : null;
    if (why) { skipped++; skippedRows.push({ line: x.line ?? ri + 1, reason: t(`school.load_upload.skip_why_${why}`) }); continue; }
    for (const c of targets) {
      const where = `WHERE org_id = $1 AND term_id = $2 AND classroom_id IS NOT DISTINCT FROM $3::bigint AND subject_id = $4 AND membership_id IS NOT DISTINCT FROM $5::bigint AND deleted_at IS NULL`;
      const key = [orgId, termId, c, x.subject_id, mem];
      const CH = ['weekly_hours', 'block', 'second_membership_id', 'second_hours'];
      const was = rec ? (await db.query(`SELECT id, weekly_hours::text AS weekly_hours, block::text AS block, second_membership_id::text AS second_membership_id, second_hours::text AS second_hours FROM teaching_load ${where}`, key)).rows : [];
      const up = await db.query(
        `UPDATE teaching_load SET weekly_hours = $6, block = COALESCE($7::int, block),
                second_membership_id = COALESCE($8::bigint, second_membership_id), second_hours = CASE WHEN $8::bigint IS NULL THEN second_hours ELSE $9::int END
          ${where} RETURNING id, weekly_hours::text AS weekly_hours, block::text AS block, second_membership_id::text AS second_membership_id, second_hours::text AS second_hours`,
        [...key, x.hours, x.block, sec, h2]);
      if (up.rowCount) {
        updated++;
        for (const n of up.rows) {
          const o = was.find((w) => w.id === n.id);
          if (o) for (const col of CH) if (o[col] !== n[col]) rec.push({ id: Number(n.id), col, old: o[col], now: n[col] });
        }
        continue;
      }
      if (opts.fillVacant && mem && c !== null) {
        const blank = (await db.query(`SELECT id, weekly_hours::text AS weekly_hours, block::text AS block, second_membership_id::text AS second_membership_id, second_hours::text AS second_hours FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND classroom_id = $3::bigint AND subject_id = $4 AND membership_id IS NULL AND deleted_at IS NULL ORDER BY id LIMIT 1`, [orgId, termId, c, x.subject_id])).rows[0];
        if (blank) {
          const n = (await db.query(
            `UPDATE teaching_load SET membership_id = $2, weekly_hours = $3, block = COALESCE($4::int, block),
                    second_membership_id = COALESCE($5::bigint, second_membership_id), second_hours = CASE WHEN $5::bigint IS NULL THEN second_hours ELSE $6::int END
              WHERE id = $1 RETURNING weekly_hours::text AS weekly_hours, block::text AS block, second_membership_id::text AS second_membership_id, second_hours::text AS second_hours`,
            [blank.id, mem, x.hours, x.block, sec, h2])).rows[0];
          updated++; filled++;
          if (rec) {
            rec.push({ id: Number(blank.id), col: 'membership_id', old: null, now: String(mem) });
            for (const col of CH) if (blank[col] !== n[col]) rec.push({ id: Number(blank.id), col, old: blank[col], now: n[col] });
          }
          continue;
        }
      }
      const ins = (await db.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours) VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7::int, 1),$8,$9) RETURNING id, membership_id::text AS membership_id, subject_id::text AS subject_id, classroom_id::text AS classroom_id, weekly_hours::text AS weekly_hours, block::text AS block, second_membership_id::text AS second_membership_id, second_hours::text AS second_hours`, [orgId, termId, mem, x.subject_id, c, x.hours, x.block, sec, h2])).rows[0];
      created++;
      if (rec) { const { id: nid, ...now } = ins; rec.push({ id: Number(nid), col: null, old: null, now }); }
    }
  }
  return { created, updated, skipped, skippedRows, filled };
}
// 탭 길도 학교 자료 넣기와 같은 되돌리기 묶음(delete_batch · kind 'excel')을 남긴다(T-1378w) — 만든 이름·넣은 줄·고친 칸. school-setup/undo 가 그대로 걷는다.
const J = (v) => JSON.stringify(v ?? null);
export async function saveBatch(c, orgId, userId, made, rec, done, sheet = loadsSpec.sheet) {
  if (!made.length && !rec.length) return null;
  const summary = [{ table: loadsSpec.table, label: sheet, add: done.created, change: done.updated, remove: 0 }];
  const batchId = Number((await c.query(`INSERT INTO delete_batch (org_id, kind, target_id, label, summary, created_by) VALUES ($1, 'excel', 0, $2, $3, $4) RETURNING id`, [orgId, t('school.excel.batch_label', { 시트: sheet }), JSON.stringify(summary), userId ?? null])).rows[0].id);
  const item = (table, rowId, col, oldV, newV) => c.query(`INSERT INTO delete_batch_item (batch_id, table_name, row_id, column_name, old_value, new_value) VALUES ($1,$2,$3,$4,$5,$6)`, [batchId, table, rowId, col, oldV, newV]);
  for (const m of made) await item(m.table, m.id, null, null, J(m.now)); // 만든 이름이 먼저 — 되돌릴 땐 거꾸로라 줄이 먼저 걷히고 이름이 나중에 걷힌다
  for (const x of rec) await item('teaching_load', x.id, x.col, x.col ? J(x.old) : null, J(x.now));
  return batchId;
}

export function loadsRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const edit = requireOrgAction('timetable.edit');

  async function check(req, data) {
    for (const [k, sql] of REFS) {
      if (data[k]) {
        const { rows } = await pool.query(sql, [data[k], req.orgId]);
        if (!rows[0]) return false;
      }
    }
    // 반은 지금 학기 것만 — 지난 학기의 같은 이름 반을 잇지 않는다(T-1476 · 런15)
    if (data.classroom_id) {
      const t = await currentTerm(pool, req.orgId);
      if (!(await pool.query(`SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND term_id = $3 AND deleted_at IS NULL`, [data.classroom_id, req.orgId, t.id])).rows[0]) return false;
    }
    return true;
  }
  const loadWarn = async (req, d, row = null) => [...limitWarnings(await loadConfig(pool, req.orgId), { loadPerWeek: d.weekly_hours ?? 0, block: d.block ?? 0 }), ...roomWarnings(row ?? d, d)];
  const classesOf = async (termId, orgId) => (await pool.query(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY grade, class_no`, [orgId, termId])).rows;
  async function snapshot(req) {
    const t = await currentTerm(pool, req.orgId);
    const lines = (await pool.query(`SELECT ${COLS} FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`, [req.orgId, t.id])).rows;
    const teachers = (await pool.query(
      `SELECT m.id AS membership_id, m.name FROM membership m WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.duty IS NOT NULL`,
      [req.orgId],
    )).rows;
    const levels = await getRuleLevels(pool, req.orgId);
    // 빠진 교사는 사람마다 하나가 아니라 한 상자 — detail 에 사람 수와 이름 목록
    const miss = missingTeachers(teachers, lines);
    const grouped = miss.length ? [{ rule: 'load_missing_teacher', detail: { count: miss.length, people: miss.map((x) => x.detail) } }] : [];
    const alerts = applyLevels(levels, grouped);
    const v = await vacantOf(pool, req.orgId, t.id);
    // 규칙으로 붙는 방은 딴 칸(rule_*)으로만 — 줄의 special_room_id·room_group_id 는 그대로(T-1390w)
    const cls = await classesOf(t.id, req.orgId);
    const rules = await roomRulesOf(pool, req.orgId);
    return { term: t, cls, lines: withRuleRooms(lines, rules, cls).map((l) => ({ ...l, incomplete: isIncomplete(l) })), rules, alerts, vacant: { count: v.count, homerooms: v.homerooms.length }, inactive_teachers: await inactiveMembers(pool, req.orgId, req) }; // 담당 빈 n건 · 재직 아닌 소속(이름·상태)
  }

  r.get('/loads', view, async (req, res, next) => {
    try { const s = await snapshot(req); delete s.cls; delete s.rules; res.json(s); } catch (e) { next(e); } // 반·규칙 재료는 안 내린다
  });

  // 담당 빈 담임·수업 목록(재직 아닌 담당)
  r.get('/loads/vacant', view, async (req, res, next) => {
    try { const term = await currentTerm(pool, req.orgId); res.json({ term, ...(await vacantOf(pool, req.orgId, term.id)) }); } catch (e) { next(e); }
  });

  // 반마다 펼친 모습(마스터 적용). 이후 격자·자동 생성이 읽는다.
  r.get('/loads/effective', view, async (req, res, next) => {
    try {
      const s = await snapshot(req);
      // 펼친 반 줄로 규칙을 다시 맞댄다(「전체」 줄의 학년 규칙은 펼친 뒤에야 맞는다)
      res.json({ term: s.term, lines: withRuleRooms(expandMaster(s.lines, s.cls), s.rules, s.cls) });
    } catch (e) { next(e); }
  });

  // ── 엑셀 올리기: 양식 · 미리보기(쓰지 않음) · 반영. 담임 과목 올리기(homeroom-subjects)와 같은 흐름 ──
  r.get('/loads/template', edit, async (req, res, next) => {
    try {
      res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(t('school.excel.file_loads_template'))}`);
      // ?shape=wide — 가로표(T-1383w · 지금 자료로 채움, &blank=1 이면 빈 양식) · 권한은 기존 양식과 같다
      if (req.query.shape === 'wide') {
        res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(t('school.excel.file_wide'))}`);
        res.send(await makeLoadsWide(pool, req.orgId, { blank: req.query.blank === '1' }));
        return;
      }
      res.send(await makeLoadTemplate());
    } catch (e) { next(e); }
  });
  const raw = express.raw({ type: 'application/octet-stream', limit: '5mb' });
  // 미리보기·반영이 함께 읽는 목록 — 지금 학기 반 · 교과 · 재직 명단
  const listsOf = async (db, orgId, termId) => ({
    classrooms: (await db.query(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, termId])).rows,
    subjects: (await db.query(`SELECT id, name, short_name FROM subject WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows,
    people: (await db.query(
      `SELECT m.id AS membership_id, m.name, u.login_id FROM membership m LEFT JOIN app_user u ON u.id = m.user_id WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}'`,
      [orgId],
    )).rows,
  });
  const tableOf = async (req, res) => {
    if (!Buffer.isBuffer(req.body) || !req.body.length) { fail(res, 400, 'common.err.bad_file'); return null; }
    try { return await readTable(req.body); } catch (e) {
      if (e.status === 400) res.status(400).json({ error: e.message }); else fail(res, 400, 'common.err.file_unreadable');
      return null;
    }
  };
  // 반 고르기 파일의 틀린 칸 — 올린 파일을 그대로 돌려주되 빨강·메모·「오류」 시트(T-1450). 오류가 없으면 204(파일을 안 만든다). 쓰지 않는다.
  r.post('/loads/wide/errors', edit, raw, async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'common.err.bad_file');
      const { file } = await wideErrorFile(pool, req.orgId, req.body).catch((e) => { if (e.status === 400) throw e; throw Object.assign(new Error(t('common.err.file_unreadable')), { status: 400, expose: true }); });
      if (!file) { res.status(204).end(); return; }
      res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(t('school.excel.file_marked'))}`);
      res.send(file);
    } catch (e) { next(e); }
  });
  // 도움말 시트가 맨 앞이어도 가른다 — 어느 시트든 머리줄에 반 열이 있으면 반 고르기 양식(hwpx 면 시트가 없어 거짓)
  const wideBook = async (buf) => { try { return Object.values(await readWorkbook(buf)).some((rows) => isWideRows(rows)); } catch { return false; } };
  const read = (x) => x.ok || x.fill;
  // 미리보기: 처음 보는 선생님·교과·반만 걸린 줄(fill)은 「새로 만들 이름」으로 읽은 줄에 센다(T-1373 · 학교 자료 넣기와 같은 규칙).
  // ask: 이미 자료가 있는 종류 — 반영할 때 한 번 묻는다.
  r.post('/loads/preview', edit, raw, async (req, res, next) => {
    try {
      const table = await tableOf(req, res);
      if (!table) return;
      // 반 고르기 양식이 들어오면 거부하지 않고 신호만 싣는다 — 화면이 /school-setup/loads-wide/preview 로 다시 보낸다(T-1452 · 판별은 loadsWide.isWideRows 하나)
      if (isWideRows(table) || await wideBook(req.body)) { res.json({ wide: true, rows: [], ok: 0, unread: 0, blankTeacher: 0, names: {}, ask: [], similar: [] }); return; }
      const term = await currentTerm(pool, req.orgId);
      const rows = parseLoadRows(table, await listsOf(pool, req.orgId, term.id));
      const fresh = await newNames(pool, req.orgId, rowNames(rows), req.session.userId);
      res.json({
        rows, ok: rows.filter(read).length, unread: rows.filter((x) => !read(x)).length, blankTeacher: rows.filter((x) => !read(x) && x.blank_teacher_ok).length,
        names: fresh ? nameText(fresh.list) : {}, ask: fresh?.ask ?? [], similar: fresh?.similar ?? [], // similar: 혹시 같은 사람 쌍(T-1378w)
      });
    } catch (e) { next(e); }
  });
  const warnOf = async (orgId, rows) => limitWarnings(await loadConfig(pool, orgId), { loadPerWeek: Math.max(0, ...rows.map((x) => x.hours)), block: Math.max(0, ...rows.map((x) => x.block)) });
  // membership_id 가 null 인 줄은 「교사 빈 줄」 — 화면이 「교사 빈 줄로 받기」를 켰을 때만 보낸다.
  const applyBody = z.object({ rows: z.array(z.object({
    membership_id: ref,
    second_membership_id: ref, // 둘째 교사 열(선택) — 비면 있던 둘째 교사를 그대로 둔다
    second_hours: z.number().int().min(0).max(CEIL.loadPerWeek).nullable().optional(),
    subject_id: id,
    classroom_ids: z.array(id).max(CEIL.classNo).nullable(),
    hours: z.number().int().min(1).max(CEIL.loadPerWeek),
    block: z.number().int().min(1).max(CEIL.block).default(1),
  })).max(APPLY_MAX) });
  // 반영 두 꼴: JSON { rows }(id 로 고른 줄) · 파일 그대로(application/octet-stream — 화면이 쓰는 길)
  // 파일 꼴은 처음 보는 선생님·교과·반을 만들어 넣는다(T-1373) — 학교 자료 넣기와 같은 newNames·addNames.
  //   그 종류가 비었으면 묻지 않고 만든다 · 이미 있으면 409 needNames 로 한 번 묻는다 → ?names=add(만들고 반영) | skip(그 줄만 빼고 반영)
  //   ?blank=1 이면 선생님만 못 맞춘 줄을 선생님 칸을 비운 채 넣는다.
  r.post('/loads/apply', edit, raw, async (req, res, next) => {
    try {
      if (Buffer.isBuffer(req.body)) {
        const table = await tableOf(req, res);
        if (!table) return;
        const term = await currentTerm(pool, req.orgId);
        const pick = ['add', 'skip'].includes(req.query.names) ? req.query.names : null;
        const blank = req.query.blank === '1';
        let ask = null;
        const out = await inTx(pool, async (c) => {
          let rows = parseLoadRows(table, await listsOf(c, req.orgId, term.id));
          const fresh = await newNames(c, req.orgId, rowNames(rows), req.session.userId);
          if (fresh?.ask.length && !pick) { ask = fresh; return null; }
          const { made, created: madeNames } = await addNames(c, req.orgId, fresh, pick === 'add');
          if (made.length) rows = parseLoadRows(table, await listsOf(c, req.orgId, term.id)); // 만든 이름으로 다시 읽는다
          const fit = rows.filter((x) => x.ok || (blank && x.blank_teacher_ok));
          const take = fit.slice(0, APPLY_MAX).map((x) => ({ ...x, membership_id: x.ok ? x.membership_id : null }));
          // 한 번에 넣는 줄 수를 넘은 뒤쪽 — 말없이 버리지 않고 못 넣은 줄 맨 앞에 까닭을 싣는다(T-1665 · 화면은 앞 5개만 보인다)
          const cut = fit.slice(APPLY_MAX);
          const over = cut.length ? [{ line: cut[0].line, reason: overText(fit.length, cut.length) }] : [];
          const rec = [];
          const done = await writeRows(c, req.orgId, term.id, take, rec);
          const batchId = await saveBatch(c, req.orgId, req.session.userId, made, rec, done);
          const notTaken = [...over, ...rows.filter((x) => !(x.ok || (blank && x.blank_teacher_ok))).map((x) => ({ line: x.line, reason: x.reason })), ...done.skippedRows].slice(0, 50);
          return { ...done, take, made: madeNames, batchId, similar: similarMade(fresh, madeNames), unread: rows.length - take.length, over: cut.length, notTaken };
        });
        if (ask) {
          const names = nameText(Object.fromEntries(ask.ask.map((k) => [k, ask.list[k]])));
          const all = Object.values(names).flat();
          const list = all.join(', ');
          const maybe = ask.ask.includes('teacher') ? ask.similar : []; // 되묻는 상자 안 한 문장으로 짚는다(상자는 늘리지 않는다)
          return fail(res, 409, 'school.setup_names.ask', { 개수: all.length, 이름: list, 뒷말: maybe.length ? ` ${similarText(maybe)}` : '' }, { needNames: true, names, fill: nameText(ask.list), similar: maybe });
        }
        const { take, ...body } = out;
        if (out.batchId) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'school-setup.loads', table: 'delete_batch', rowId: out.batchId, after: { added: out.created, changed: out.updated, removed: 0, failed: 0, created: out.made } });
        return res.json(withWarnings({ applied: out.created + out.updated, ...body }, await warnOf(req.orgId, take)));
      }
      const p = applyBody.safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      const t = await currentTerm(pool, req.orgId);
      const { created, updated, skipped, skippedRows } = await inTx(pool, (c) => writeRows(c, req.orgId, t.id, p.data.rows)); // 한 거래로 — 중간에 터져도 반쯤 들어가지 않게(T-1679)
      res.json(withWarnings({ applied: created + updated, created, updated, skipped, ...(skippedRows.length && { notTaken: skippedRows.slice(0, 50) }) }, await warnOf(req.orgId, p.data.rows)));
    } catch (e) { next(e); }
  });

  r.post('/loads', edit, async (req, res, next) => {
    try {
      const p = body.safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      if (sameTwo(p.data)) return fail(res, 400, 'school.loads.second_same');
      if (!(await check(req, p.data))) return notFound(res);
      const t = await currentTerm(pool, req.orgId);
      const d = p.data;
      // 같은 학기·반·교과·선생님 줄이 이미 있으면 또 만들지 않는다(T-1679) — 학기 잠금 아래 보고 넣기라 동시에 두 번 와도 하나(T-1769)
      const rows = await inTx(pool, async (c) => {
        await lockTerm(c, t.id);
        if ((d.subject_id || d.classroom_id) && (await dupLine(c, req.orgId, t.id, d, null))) return null;
        return (await c.query(
          `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, special_room_id, weekly_hours, sync_progress, block, second_membership_id, second_hours, room_group_id, room_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING ${COLS}`,
          [req.orgId, t.id, d.membership_id ?? null, d.subject_id ?? null, d.classroom_id ?? null, d.special_room_id ?? null, d.weekly_hours ?? 0, d.sync_progress ?? false, d.block ?? 1, d.second_membership_id ?? null, d.second_hours ?? null, d.special_room_id ? null : (d.room_group_id ?? null), d.room_hours ?? null, d.gather_singles ?? false],
        )).rows;
      });
      if (!rows) return fail(res, 409, 'school.loads.dup_line');
      res.status(201).json(withWarnings({ ...rows[0], incomplete: isIncomplete(rows[0]) }, await loadWarn(req, d, rows[0])));
    } catch (e) { next(e); }
  });

  r.patch('/loads/:id', edit, async (req, res, next) => {
    try {
      const lid = id.safeParse(req.params.id);
      const p = body.safeParse(req.body);
      if (!lid.success) return notFound(res);
      if (!p.success) return bad(res, p.error); // 본문이 틀린 것은 「없다」가 아니라 입력 오류(POST 와 같게)
      if (!(await check(req, p.data))) return notFound(res);
      const sets = [];
      const vals = [lid.data, req.orgId];
      // 방과 묶음은 하나만 — 나중에 보낸 쪽이 이기고(둘 다면 방), 다른 쪽은 비운다
      const both = !!(p.data.special_room_id && p.data.room_group_id);
      const d0 = { ...p.data };
      if (d0.special_room_id) d0.room_group_id = null;
      else if (d0.room_group_id) d0.special_room_id = null;
      p.data = d0;
      for (const k of Object.keys(body.shape)) {
        if (k in p.data) { vals.push(p.data[k]); sets.push(`${k} = $${vals.length}`); }
      }
      if (!sets.length) return fail(res, 400, 'common.err.bad_input');
      // 고친 뒤 값이 같은 학기 다른 줄과 같아지면 되돌리고 409(POST 와 같은 검사, T-1769)
      // 지난 학기 줄은 app.js 보관 관문이 409 로 되묻고 force 로만 들어온다 — 여기서 학기로 막지 않는다
      const DUP = Symbol('dup'); const SAME = Symbol('same');
      const rows = await inTx(pool, async (c) => {
        const got = (await c.query(`UPDATE teaching_load SET ${sets.join(', ')} WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING ${COLS}`, vals)).rows;
        const n = got[0];
        if (n) await lockTerm(c, n.term_id); // 고친 뒤에 잠가도 된다 — 잠근 다음의 검사는 앞서 끝난 거래의 고침을 본다
        if (n && sameTwo(n)) throw SAME; // 고친 뒤 두 교사가 같아지면 되돌린다(한쪽만 보내도 · T-1782)
        if (n && (n.subject_id || n.classroom_id) && (await dupLine(c, req.orgId, n.term_id, n, n.id))) throw DUP;
        return got;
      }).catch((e) => { if (e === DUP || e === SAME) return e; throw e; });
      if (rows === SAME) return fail(res, 400, 'school.loads.second_same');
      if (rows === DUP) return fail(res, 409, 'school.loads.dup_line');
      rows[0] ? res.json(withWarnings({ ...rows[0], incomplete: isIncomplete(rows[0]) }, await loadWarn(req, { ...p.data, ...(both ? { special_room_id: 1, room_group_id: 1 } : {}) }, rows[0]))) : notFound(res);
    } catch (e) { next(e); }
  });

  r.delete('/loads/:id', edit, async (req, res, next) => {
    try {
      const lid = id.safeParse(req.params.id);
      if (!lid.success) return notFound(res);
      // 반·교과 지우기와 같은 길 — 묶음(delete_batch)에 적어 휴지통에서 되살리고, 기록에 한 줄(T-1665)
      const out = await inTx(pool, (c) => removeWithCascade(c, req.orgId, 'teaching_load', lid.data, req.session.userId, forced(req)));
      if (!out) return notFound(res);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'teaching_load.delete', table: 'teaching_load', rowId: lid.data, after: { name: out.label, batch: out.batchId, ...(forced(req) && { force: true }) } });
      res.json({ ok: true, batchId: out.batchId });
    } catch (e) { if (e.expose) return res.status(e.status).json({ error: e.message, ...e.extra }); next(e); }
  });
  return r;
}
