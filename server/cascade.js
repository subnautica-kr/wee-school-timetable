// 지우기 뼈대(T-1211) — 「무엇을 지우면 무엇이 딸려 가나」를 이 파일 한 곳(관계표 RELATIONS)에 둔다.
// 지우기는 표시 삭제(deleted_at)다. 딸린 것을 같이 지우거나 칸을 비운 것을 묶음(delete_batch) 한 번호로 적고, 그 번호로 되살린다.
// 손대지 않는 것: audit_log(기록) · 보관 학기 자료(학기 status='보관') · 지난 날짜의 보결·예약·근태(기록).

import { ROLE, MEMBER_STATUS_LOGIN } from '../shared/codes.js';
import { t } from '../shared/text/index.js';
import { todayKST } from './applied.js';
// 저장 값 — 보결 상태(맡음 → 열림) · 고정·금지 대상 종류
const SUB_TAKEN = '맡음'; // 문구-예외: 저장 값
const SUB_OPEN = '열림'; // 문구-예외: 저장 값
const PIN_CLASS = `target_kind = '반'`; // 문구-예외: 저장 값
const PIN_TEACHER = `target_kind = '교사'`; // 문구-예외: 저장 값
const PIN_ROOM = `target_kind = '특별실'`; // 문구-예외: 저장 값
const TT_CONFIRMED = '확정'; // 문구-예외: 저장 값(시간표 상태)
// 앞날 = 앱의 오늘(한국 시각) 이후. DB 시계(CURRENT_DATE)는 UTC 일 수 있어 안 쓴다 — 자리표 {TODAY} 는 whereOf 가 `$n` 으로 바꾸고 todayArgs 가 값을 붙인다(T-1677)
export const FUTURE = `on_date >= {TODAY}::date`;
// 보관 학기 자료는 건드리지 않는다 — 학기 딸린 표는 term_id 로, 칸은 시간표의 학기로 거른다($2 = 기관)
const LIVE_TERM = `term_id NOT IN (SELECT id FROM term WHERE org_id = $2 AND status = '보관')`; // 문구-예외: 저장 값
const LIVE_TT = `timetable_id NOT IN (SELECT tt.id FROM timetable tt JOIN term t ON t.id = tt.term_id WHERE tt.org_id = $2 AND t.status = '보관')`; // 문구-예외: 저장 값
const SCOPE = { teaching_load: LIVE_TERM, pin: LIVE_TERM, substitute: LIVE_TERM, attendance: LIVE_TERM, classroom: LIVE_TERM, timetable: LIVE_TERM, cell: LIVE_TT };

// 관계표. 한 줄 = 딸린 표 하나의 처리.
//   col: 대상 id 를 가리키는 칸($1) · match: col 대신 쓰는 조건 · extra: 더 거르는 조건
//   how: 'delete' = 행을 같이 지움 · 'null' = 그 칸만 비움(행은 남김) · also: 칸을 비울 때 같이 바꾸는 칸 { 칸: [원래, 바꿀 값] }
export const RELATIONS = {
  classroom: [
    { table: 'teaching_load', col: 'classroom_id', how: 'delete', get label() { return t('admin.cascade_rel.load_row'); } },
    { table: 'cell', col: 'classroom_id', how: 'delete', get label() { return t('admin.cascade_rel.cell'); } },
    { table: 'pin', col: 'target_id', extra: PIN_CLASS, how: 'delete', get label() { return t('admin.cascade_rel.pin'); } },
    { table: 'substitute', col: 'classroom_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.substitute'); } },
    { table: 'booking', col: 'classroom_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.booking'); } },
  ],
  membership: [
    { table: 'teaching_load', col: 'membership_id', how: 'null', get label() { return t('admin.cascade_rel.load_teacher'); } },
    { table: 'teaching_load', col: 'second_membership_id', how: 'null', get label() { return t('admin.cascade_rel.load_teacher2'); } },
    { table: 'cell', col: 'membership_id', how: 'null', get label() { return t('admin.cascade_rel.cell_teacher'); } },
    { table: 'cell', col: 'second_membership_id', how: 'null', get label() { return t('admin.cascade_rel.cell_teacher2'); } },
    { table: 'classroom', col: 'homeroom_membership_id', how: 'null', get label() { return t('admin.cascade_rel.homeroom'); } },
    { table: 'pin', col: 'target_id', extra: PIN_TEACHER, how: 'delete', get label() { return t('admin.cascade_rel.pin'); } },
    { table: 'substitute', col: 'absent_membership_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.sub_absent'); } },
    { table: 'substitute', col: 'taken_membership_id', extra: FUTURE, how: 'null', also: { status: [SUB_TAKEN, SUB_OPEN] }, get label() { return t('admin.cascade_rel.sub_taken'); } },
    { table: 'booking', col: 'membership_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.booking_future'); } },
    { table: 'attendance', col: 'membership_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.attendance_future'); } },
    { table: 'attendance_allowed', col: 'membership_id', how: 'delete', get label() { return t('admin.cascade_rel.allowed'); } },
  ],
  subject: [
    { table: 'teaching_load', col: 'subject_id', how: 'delete', get label() { return t('admin.cascade_rel.load_row'); } },
    { table: 'cell', col: 'subject_id', how: 'null', get label() { return t('admin.cascade_rel.cell_subject'); } },
    { table: 'pin', col: 'subject_id', how: 'delete', get label() { return t('admin.cascade_rel.pin_fixed'); } },
    { table: 'attendance_allowed', col: 'subject_id', how: 'delete', get label() { return t('admin.cascade_rel.allowed'); } },
    { table: 'special_room_rule', col: 'subject_id', how: 'delete', get label() { return t('admin.cascade_rel.room_rule'); } }, // 019(T-1389w) — 되살리면 같이 돌아온다
  ],
  special_room: [
    { table: 'teaching_load', col: 'special_room_id', how: 'null', get label() { return t('admin.cascade_rel.load_room'); } },
    { table: 'cell', col: 'special_room_id', how: 'null', get label() { return t('admin.cascade_rel.cell_room'); } },
    { table: 'pin', col: 'target_id', extra: PIN_ROOM, how: 'delete', get label() { return t('admin.cascade_rel.pin'); } },
    { table: 'booking', col: 'special_room_id', extra: FUTURE, how: 'delete', get label() { return t('admin.cascade_rel.room_booking_future'); } },
    { table: 'room_lock', col: 'special_room_id', how: 'delete', get label() { return t('admin.cascade_rel.room_lock'); } },
    { table: 'special_room_rule', col: 'special_room_id', how: 'delete', get label() { return t('admin.cascade_rel.room_rule'); } }, // 019(T-1389w) — 되살리면 같이 돌아온다
  ],
  timetable: [
    { table: 'cell', col: 'timetable_id', how: 'delete', get label() { return t('admin.cascade_rel.cell'); } },
  ],
  teaching_load: [], // 시수 줄 하나 — 딸린 것은 없고 줄 자체만 묶음에 적어 휴지통에서 되살린다(T-1665)
  term: [
    { table: 'timetable', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.timetable'); } },
    { table: 'cell', match: `timetable_id IN (SELECT id FROM timetable WHERE term_id = $1)`, how: 'delete', get label() { return t('admin.cascade_rel.cell'); } },
    { table: 'teaching_load', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.load_row'); } },
    { table: 'pin', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.pin'); } },
    { table: 'substitute', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.substitute'); } },
    { table: 'attendance', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.attendance'); } },
    { table: 'booking', match: `classroom_id IN (SELECT id FROM classroom WHERE term_id = $1)`, how: 'delete', get label() { return t('admin.cascade_rel.class_booking'); } },
    { table: 'classroom', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.classroom'); } },
  ],
};

// 대상 자체: 표 · 보이는 이름 · 학기(보관 학기 거부용)
const TARGET = {
  classroom: { table: 'classroom', name: `x.grade || '학년 ' || x.class_no || '반'`, term: 'x.term_id' }, // 문구-예외: SQL 이름표 조합(저장된 묶음 이름·확인 글자와 같아야 함)
  membership: { table: 'membership', name: 'x.name', term: 'NULL::bigint' }, // 이름은 줄에 있다(계정 없는 줄도 이름표가 선다)
  subject: { table: 'subject', name: 'x.name', term: 'NULL::bigint' },
  special_room: { table: 'special_room', name: 'x.name', term: 'NULL::bigint' },
  timetable: { table: 'timetable', name: 'x.name', term: 'x.term_id' },
  teaching_load: { table: 'teaching_load', name: `concat_ws(' ', (SELECT c.grade || '학년 ' || c.class_no || '반' FROM classroom c WHERE c.id = x.classroom_id), (SELECT s.name FROM subject s WHERE s.id = x.subject_id), (SELECT m.name FROM membership m WHERE m.id = x.membership_id))`, term: 'x.term_id' }, // 시수 줄 이름표 = 반 교과 선생님 // 문구-예외: SQL 이름표 조합(반 이름표와 같은 꼴)
  term: { table: 'term', name: `x.year || '년 ' || x.semester || '학기'`, term: 'x.id' }, // 문구-예외: SQL 이름표 조합(저장된 묶음 이름·확인 글자와 같아야 함)
  term_clear: { table: 'term', name: `x.year || '년 ' || x.semester || '학기'`, term: 'x.id' }, // 학기 비우기 묶음(학기 자체는 안 지운다) // 문구-예외: SQL 이름표 조합(저장된 묶음 이름·확인 글자와 같아야 함)
};
// 개별 지우기·미리보기 대상(관계표가 있는 것만)
export const KINDS = Object.keys(RELATIONS);

// 되살리기가 쓰는 칸 이름은 DB 에서 읽으므로 이 목록 밖이면 거부한다(SQL 에 끼우는 이름의 허용 목록)
const TABLES = new Set([...Object.values(TARGET).map((t) => t.table), ...Object.values(RELATIONS).flat().map((r) => r.table)]);
const COLUMNS = new Set(Object.values(RELATIONS).flat().filter((r) => r.how === 'null').flatMap((r) => [r.col, ...Object.keys(r.also ?? {})]));
const COL_TYPE = (c) => (c === 'status' ? 'text' : 'bigint');
// 되살릴 줄이 가리키는 부모(반·선생님·교과·특별실·시간표·학기) — 관계표에서 뽑는다(T-1678 나6). 표 → 「부모가 지워져 있다」 조건 목록(x = 되살릴 줄)
const deadParent = (table, col, extra) => [extra, `EXISTS (SELECT 1 FROM ${table} p WHERE p.id = x.${col} AND p.deleted_at IS NOT NULL)`].filter(Boolean).join(' AND ');
export const PARENTS = {};
// 앞날 조건이 붙은 관계(지난 날짜 보결·예약·근태는 기록이라 부모가 지워져도 남긴다)인지 PARENTS 와 같은 자리에 적는다(T-1777 3번)
const PARENT_DATED = {};
for (const [kind, rels] of Object.entries(RELATIONS)) {
  for (const r of rels) {
    if (!r.col) continue;
    const dated = !!r.extra?.includes('{TODAY}');
    (PARENTS[r.table] ??= []).push(deadParent(TARGET[kind].table, r.col, dated ? null : r.extra)); // 앞날 조건은 지우기 범위일 뿐 부모 관계와 무관
    (PARENT_DATED[r.table] ??= []).push(dated);
  }
}
// 되살리기의 「부모가 지워져 있다」 조건 — 앞날 관계는 오늘 이후 줄에만 건다($4 = 오늘). 돌려줌 { where, args }
const parentWhere = (table) => {
  const dated = PARENT_DATED[table];
  const where = PARENTS[table].map((c, i) => (dated[i] ? `(x.on_date >= $4::date AND ${c})` : c)).join(' OR ');
  return { where, args: dated.some(Boolean) ? [todayKST()] : [] };
};
// 보관 학기의 반은 지우지 않는다 — 보관을 풀고 지운다(T-1678 나5 · 확인(force)해도 거절, 미리보기도 같은 오류)
const archivedClass = (kind, tg) => kind === 'classroom' && tg.archived;

export function httpError(status, message) {
  return Object.assign(new Error(message), { status, expose: true });
}

// scoped=false: 지난 학기를 확인받고 비울 때만 — 보관 학기 자료도 대상에 넣는다(T-1371)
export const whereOf = (rel, scoped = true, nArgs = 2) => [rel.match ?? [rel.col, '= $1'].join(' '), `org_id = $2`, `deleted_at IS NULL`, rel.extra?.replace('{TODAY}', `$${nArgs + 1}`), scoped ? SCOPE[rel.table] : null].filter(Boolean).join(' AND ');
// 그 줄이 앞날 조건을 쓰면 오늘 값을 인자 끝에 붙인다(안 쓰는 줄에 붙이면 pg 가 자리 없는 인자를 거부한다)
const todayArgs = (rel) => (rel.extra?.includes('{TODAY}') ? [todayKST()] : []);

// 지운 시각 = 묶음 시각($3 = 묶음 번호). 되살리기는 이 시각과 같은 것만 푼다.
const STAMP = `(SELECT created_at FROM delete_batch WHERE id = $3)`;

// 대상 찾기(기관 경계: org_id 로만). deleted=true 면 지운 것도(되살리기용).
async function findTarget(db, orgId, kind, id, { deleted = false, lock = false } = {}) {
  const t = TARGET[kind];
  if (!t) return null;
  // 끼우는 조각은 전부 TARGET 상수에서 나온 지역 이름이다(sec-injection 시험의 허용 이름)
  const { table } = t;
  const nameSql = t.name;
  const termSql = t.term;
  const guard = [deleted ? '' : 'AND x.deleted_at IS NULL', lock ? 'FOR UPDATE OF x' : ''].join(' ');
  const { rows } = await db.query(
    `SELECT x.id, ${nameSql} AS label, ${termSql} AS term_id, x.deleted_at, (SELECT status = '보관' FROM term WHERE id = ${termSql}) AS archived FROM ${table} x WHERE x.id = $1 AND x.org_id = $2 ${guard}`, // 문구-예외: 저장 값
    [id, orgId],
  );
  return rows[0] ?? null;
}

// 확정 시간표가 걸리는가(칸을 지우거나 비우는 경우 · 시간표 자체를 지우는 경우)
async function confirmedHits(db, orgId, kind, id) {
  const ids = new Set();
  if (kind === 'timetable' || kind === 'term') {
    const col = kind === 'timetable' ? 'id' : 'term_id';
    for (const r of (await db.query(`SELECT id FROM timetable WHERE ${col} = $1 AND org_id = $2 AND deleted_at IS NULL AND status = '확정'`, [id, orgId])).rows) ids.add(r.id); // 문구-예외: 저장 값
  }
  for (const rel of RELATIONS[kind].filter((x) => x.table === 'cell')) {
    const where = whereOf(rel);
    const { rows } = await db.query(
      `SELECT DISTINCT timetable_id FROM cell WHERE ${where} AND timetable_id IN (SELECT id FROM timetable WHERE org_id = $2 AND status = '확정' AND deleted_at IS NULL)`, // 문구-예외: 저장 값
      [id, orgId],
    );
    for (const r of rows) ids.add(r.timetable_id);
  }
  return ids.size;
}

// 영향 세기 — 지우기 전에 「무엇이 몇 개 같이 가나」. 없거나 남의 기관이면 null(→ 404).
export async function preview(db, orgId, kind, id) {
  const tg = await findTarget(db, orgId, kind, id);
  if (!tg) return null;
  if (archivedClass(kind, tg)) throw httpError(409, t('admin.cascade_err.archived_class'));
  const effects = [];
  for (const rel of RELATIONS[kind]) {
    const { table } = rel;
    const where = whereOf(rel, !tg.archived);
    const n = (await db.query(`SELECT count(*)::int AS n FROM ${table} WHERE ${where}`, [id, orgId, ...todayArgs(rel)])).rows[0].n;
    if (n) effects.push({ table: rel.table, label: rel.label, count: n, action: rel.how });
  }
  const warnings = [];
  if (tg.archived) warnings.push(t('admin.cascade_err.archived_data'));
  const hit = await confirmedHits(db, orgId, kind, id);
  if (hit) warnings.push(t('admin.cascade_err.confirmed_hit', { 수: hit }));
  return { target: { kind, id: Number(tg.id), label: tg.label }, effects, warnings };
}

async function addItems(db, batchId, table, rows) {
  if (!rows.length) return;
  await db.query(
    `INSERT INTO delete_batch_item (batch_id, table_name, row_id, column_name, old_value, new_value)
     SELECT $1, $2, r.row_id, r.col, r.old, r.new FROM unnest($3::bigint[], $4::text[], $5::text[], $6::text[]) AS r(row_id, col, old, new)`,
    [batchId, table, rows.map((r) => r.id), rows.map((r) => r.col ?? null), rows.map((r) => r.old ?? null), rows.map((r) => r.new ?? null)],
  );
}

// 관계 줄들을 차례로 적용(지움·칸 비움) — 묶음 번호(batchId)로 적는다. $1 = id(대상 또는 학기)
async function applyRelations(client, orgId, rels, id, batchId, scoped = true) {
  const effects = [];
  for (const rel of rels) {
    let items;
    const { table } = rel;
    const where = whereOf(rel, scoped, rel.how === 'delete' ? 3 : 2);
    if (rel.how === 'delete') {
      const { rows } = await client.query(`UPDATE ${table} SET deleted_at = ${STAMP} WHERE ${where} RETURNING id`, [id, orgId, batchId, ...todayArgs(rel)]);
      items = rows.map((r) => ({ id: r.id }));
    } else {
      const also = Object.entries(rel.also ?? {});
      const pickCols = also.map(([c]) => ', ' + c).join('');
      const { rows } = await client.query(`SELECT id${pickCols} FROM ${table} WHERE ${where} FOR UPDATE`, [id, orgId, ...todayArgs(rel)]);
      if (rows.length) {
        const sets = [`${rel.col} = NULL`, ...also.map(([c, [from, to]]) => `${c} = CASE WHEN ${c} = '${from}' THEN '${to}' ELSE ${c} END`)];
        await client.query(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = ANY($1::bigint[]) AND org_id = $2`, [rows.map((r) => r.id), orgId]);
      }
      items = rows.flatMap((r) => [
        { id: r.id, col: rel.col, old: String(id), new: null },
        ...also.filter(([c, [from]]) => r[c] === from).map(([c, [from, to]]) => ({ id: r.id, col: c, old: from, new: to })),
      ]);
    }
    await addItems(client, batchId, rel.table, items);
    if (items.length) effects.push({ table: rel.table, label: rel.label, count: rel.how === 'delete' ? items.length : items.filter((x) => x.col === rel.col).length, action: rel.how });
  }
  return effects;
}

// 묶음 지우기 — 트랜잭션 안에서 부른다(inTx). 대상과 딸린 것을 표시 삭제·칸 비움하고 같은 묶음 번호로 적는다.
// 돌려줌: null(없음·남의 기관) | { batchId, label, effects }. 보관 학기는 force 가 없으면 409(needConfirm)를 던진다.
// 지난(보관) 학기를 고치기 전 되묻는 409 — 화면이 force 를 실어 다시 보내면 허용
const askConfirm = (code) => Object.assign(httpError(409, t(code)), { code, extra: { code, needConfirm: true, archived: true } });
export async function removeWithCascade(client, orgId, kind, id, userId, force = false) {
  const tg = await findTarget(client, orgId, kind, id, { lock: true });
  if (!tg) return null;
  if (archivedClass(kind, tg)) throw httpError(409, t('admin.cascade_err.archived_class'));
  if (tg.archived && !force) throw Object.assign(httpError(409, t('admin.srv_app.archived')), { code: 'admin.srv_app.archived', extra: { code: 'admin.srv_app.archived', needConfirm: true, archived: true } }); // 되묻고 force 로 허용
  const batchId = (await client.query(
    `INSERT INTO delete_batch (org_id, kind, target_id, label, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [orgId, kind, id, tg.label, userId ?? null],
  )).rows[0].id;
  const effects = await applyRelations(client, orgId, RELATIONS[kind], id, batchId, !tg.archived); // 보관 학기 시간표·학기를 되묻고 지울 때는 그 학기 자료도 같이(T-1777 4번 · clearTerm 과 같은 꼴)
  // 선생님 줄을 지우면 그 줄의 살아 있는 초대 코드도 무효로(invite.js 와 같은 질의 · 되살리면 새 코드를 낸다 · T-1679)
  if (kind === 'membership') await client.query(`UPDATE invite_code SET revoked_at = now() WHERE membership_id = $1 AND used_at IS NULL AND revoked_at IS NULL`, [id]);
  const table = TARGET[kind].table;
  await client.query(`UPDATE ${table} SET deleted_at = ${STAMP} WHERE id = $1 AND org_id = $2`, [id, orgId, batchId]);
  await addItems(client, batchId, TARGET[kind].table, [{ id }]);
  await client.query(`UPDATE delete_batch SET summary = $2 WHERE id = $1`, [batchId, JSON.stringify(effects)]);
  return { batchId: Number(batchId), label: tg.label, effects };
}

// 되살릴 때 「같은 것이 이미 있나」 — 유일 인덱스(classroom_uq 등)와 같은 조건을 먼저 보고 이유를 한국어로
const CONFLICT = {
  classroom: [`SELECT 1 FROM classroom o, classroom x WHERE x.id = $1 AND o.term_id = x.term_id AND o.grade = x.grade AND o.class_no = x.class_no AND o.deleted_at IS NULL AND o.id <> x.id`, (l) => t('admin.cascade_err.restore_class', { 이름: l })],
  subject: [`SELECT 1 FROM subject o, subject x WHERE x.id = $1 AND o.org_id = x.org_id AND o.name = x.name AND o.deleted_at IS NULL AND o.id <> x.id`, (l) => t('admin.cascade_err.restore_subject', { 이름: l })],
  special_room: [`SELECT 1 FROM special_room o, special_room x WHERE x.id = $1 AND o.org_id = x.org_id AND o.name = x.name AND o.deleted_at IS NULL AND o.id <> x.id`, (l) => t('admin.cascade_err.restore_room', { 이름: l })],
  timetable: [`SELECT 1 FROM timetable o, timetable x WHERE x.id = $1 AND o.org_id = x.org_id AND o.term_id = x.term_id AND o.name = x.name AND o.deleted_at IS NULL AND o.id <> x.id`, (l) => t('admin.cascade_err.restore_timetable', { 이름: l })],
  // 시수 줄은 유일 색인이 없다 — 시수 화면이 「이미 있는 줄」로 막는 조건(loads.js · T-1679)과 같게 본다(T-1777 5번)
  teaching_load: [`SELECT 1 FROM teaching_load o, teaching_load x WHERE x.id = $1 AND o.org_id = x.org_id AND o.term_id = x.term_id AND o.deleted_at IS NULL AND o.id <> x.id AND o.membership_id IS NOT DISTINCT FROM x.membership_id AND o.subject_id IS NOT DISTINCT FROM x.subject_id AND o.classroom_id IS NOT DISTINCT FROM x.classroom_id AND o.special_room_id IS NOT DISTINCT FROM x.special_room_id AND o.block = x.block AND o.second_membership_id IS NOT DISTINCT FROM x.second_membership_id`, (l) => t('admin.cascade_err.restore_load', { 이름: l })],
  term: [`SELECT 1 FROM term o, term x WHERE x.id = $1 AND o.org_id = x.org_id AND o.deleted_at IS NULL AND o.id <> x.id AND ((o.year = x.year AND o.semester = x.semester) OR (x.status = '진행' AND o.status = '진행'))`, (l) => t('admin.cascade_err.restore_term', { 이름: l })], // 문구-예외: 저장 값
};

// 묶음 되살리기 — 트랜잭션 안에서 부른다. 표시 삭제를 풀고 비운 칸을 되돌린다(그 사이 누가 바꾼 칸은 그대로 둔다).
// 돌려줌: null(없음·남의 기관) | { batchId, label, restored }. 이미 되살렸거나 같은 것이 있으면 409 를 던진다.
export async function restoreBatch(client, orgId, batchId, force = false) {
  const b = (await client.query(`SELECT id, kind, target_id, label, restored_at FROM delete_batch WHERE id = $1 AND org_id = $2 FOR UPDATE`, [batchId, orgId])).rows[0];
  if (!b) return null;
  if (b.restored_at) throw httpError(409, t('admin.cascade_err.already_restored'));
  const tg = await findTarget(client, orgId, b.kind, b.target_id, { deleted: true });
  if (!tg) return null;
  if (tg.archived && !force) throw askConfirm('admin.srv_app.archived_restore_ask'); // 되묻고 force 로 허용(T-1371)
  const c = CONFLICT[b.kind];
  if (c && (await client.query(c[0], [b.target_id])).rows[0]) throw httpError(409, c[1](b.label));
  const items = (await client.query(`SELECT table_name, row_id, column_name, old_value, new_value FROM delete_batch_item WHERE batch_id = $1 ORDER BY id`, [b.id])).rows;
  let restored = 0;
  let skipped = 0;
  const teacherCells = [];
  const notices = [];
  try {
    // 행: 이 묶음이 지운 시각(같은 트랜잭션의 now() = 묶음 created_at)과 같은 것만 푼다
    const byTable = new Map();
    for (const it of items.filter((x) => x.column_name == null)) byTable.set(it.table_name, [...(byTable.get(it.table_name) ?? []), it.row_id]);
    // 명단 줄: 지운 사이 같은 계정이 이 기관에 새 줄로 들어왔으면 되살리는 줄의 계정 칸을 비운다(줄은 계정 없는 줄로 선다)
    if (byTable.has('membership')) {
      await client.query(
        `UPDATE membership x SET user_id = NULL
          WHERE x.id = ANY($1::bigint[]) AND x.org_id = $2 AND x.user_id IS NOT NULL AND x.deleted_at = (SELECT created_at FROM delete_batch WHERE id = $3)
            AND EXISTS (SELECT 1 FROM membership o WHERE o.user_id = x.user_id AND o.org_id = x.org_id AND o.deleted_at IS NULL AND o.id <> x.id)`,
        [byTable.get('membership'), orgId, b.id],
      );
      // 되살릴 줄이 본 소속이 되려는데 그 계정에 다른 본 소속이 있으면 겸임으로 세운다(013 트리거 대신 · T-1322b②)
      await client.query(
        `UPDATE membership x SET is_concurrent = TRUE
          WHERE x.id = ANY($1::bigint[]) AND x.org_id = $2 AND x.user_id IS NOT NULL AND x.deleted_at = (SELECT created_at FROM delete_batch WHERE id = $3)
            AND NOT x.is_concurrent AND x.status = ANY($4::text[]) AND x.role <> $5
            AND EXISTS (SELECT 1 FROM membership o WHERE o.user_id = x.user_id AND o.id <> x.id AND o.deleted_at IS NULL AND NOT o.is_concurrent
                          AND o.status = ANY($4::text[]) AND o.role <> $5)`,
        [byTable.get('membership'), orgId, b.id, MEMBER_STATUS_LOGIN, ROLE.SYSADMIN],
      );
    }
    for (const [table, ids] of byTable) {
      if (!TABLES.has(table)) continue;
      // 시각은 SQL 안에서 비교한다(JS Date 는 밀리초까지라 마이크로초가 잘린다)
      const back = (await client.query(`UPDATE ${table} SET deleted_at = NULL WHERE id = ANY($1::bigint[]) AND org_id = $2 AND deleted_at = (SELECT created_at FROM delete_batch WHERE id = $3) RETURNING id`, [ids, orgId, b.id])).rows.map((r) => r.id);
      restored += back.length;
      byTable.set(table, back);
    }
    // 가리키는 부모가 (다른 묶음에서) 지워져 있으면 그 줄은 지운 채로 둔다 — 같은 묶음에서 함께 살아난 부모는 위에서 이미 살았다(T-1678 나6)
    // 다시 지운 줄을 부모로 삼는 줄이 있을 수 있어 더 바뀌지 않을 때까지 돈다
    for (let changed = true; changed;) {
      changed = false;
      for (const [table, ids] of byTable) {
        if (!TABLES.has(table) || !PARENTS[table] || !ids.length) continue;
        const { where, args } = parentWhere(table);
        const n = (await client.query(`UPDATE ${table} x SET deleted_at = (SELECT created_at FROM delete_batch WHERE id = $3) WHERE x.id = ANY($1::bigint[]) AND x.org_id = $2 AND x.deleted_at IS NULL AND (${where})`, [ids, orgId, b.id, ...args])).rowCount;
        if (n) { skipped += n; restored -= n; changed = true; }
      }
    }
    // 대상 자신이 부모 없음으로 다시 지워졌으면 되살린 게 아니다 — 409 로 되감고 묶음을 닫지 않는다(부모를 되살린 뒤 다시 누르면 된다 · T-1777 1번)
    {
      const { table } = TARGET[b.kind];
      if (byTable.has(table) && items.some((x) => x.column_name == null && x.table_name === table && String(x.row_id) === String(b.target_id))
        && (await client.query(`SELECT 1 FROM ${table} WHERE id = $1 AND org_id = $2 AND deleted_at IS NOT NULL`, [b.target_id, orgId])).rows[0]) {
        throw httpError(409, t('admin.cascade_err.restore_parent_first', { 이름: b.label }));
      }
    }
    // 칸: 비운 뒤 그대로(지금 값 = 바꾼 값)인 것만 원래 값으로
    const byCol = new Map();
    for (const it of items.filter((x) => x.column_name != null)) {
      const k = `${it.table_name}.${it.column_name}`;
      byCol.set(k, [...(byCol.get(k) ?? []), it]);
    }
    for (const [k, list] of byCol) {
      const [table, col] = k.split('.');
      if (!TABLES.has(table) || !COLUMNS.has(col)) continue;
      const colType = COL_TYPE(col);
      const back = (await client.query(
        `UPDATE ${table} t SET ${col} = v.old::${colType}
           FROM unnest($1::bigint[], $2::text[], $3::text[]) AS v(id, old, new)
          WHERE t.id = v.id AND t.org_id = $4 AND t.${col}::text IS NOT DISTINCT FROM v.new RETURNING t.id`,
        [list.map((x) => x.row_id), list.map((x) => x.old_value), list.map((x) => x.new_value), orgId],
      )).rows;
      restored += back.length;
      if (table === 'cell' && /membership_id$/.test(col)) teacherCells.push(...back.map((r) => r.id));
    }
    // 선생님을 도로 넣은 칸 — 그사이 확정된 시간표 칸이거나 같은 교시에 그 선생님이 다른 반을 맡았으면 알린다(T-1777 6번)
    if (teacherCells.length) {
      const w = (await client.query(
        `SELECT count(*) FILTER (WHERE tt.status = $3)::int AS confirmed,
                count(*) FILTER (WHERE EXISTS (SELECT 1 FROM cell o WHERE o.timetable_id = c.timetable_id AND o.weekday = c.weekday AND o.period = c.period AND o.id <> c.id AND o.classroom_id <> c.classroom_id AND o.deleted_at IS NULL
                                               AND (o.membership_id IN (c.membership_id, c.second_membership_id) OR o.second_membership_id IN (c.membership_id, c.second_membership_id))))::int AS clash
           FROM cell c JOIN timetable tt ON tt.id = c.timetable_id
          WHERE c.id = ANY($1::bigint[]) AND c.org_id = $2 AND c.deleted_at IS NULL AND tt.deleted_at IS NULL`,
        [teacherCells, orgId, TT_CONFIRMED],
      )).rows[0];
      if (w.confirmed) notices.push(t('admin.cascade_err.restore_confirmed', { 수: w.confirmed }));
      if (w.clash) notices.push(t('admin.cascade_err.restore_clash', { 수: w.clash }));
    }
  } catch (e) {
    if (e.code === '23505') throw httpError(409, t('admin.cascade_err.restore_dup'));
    throw e;
  }
  // 못 살린 줄이 남으면 묶음을 닫지 않는다(restored_at 은 비운 채 = 휴지통에 되살리기 단추가 남는다) — 부모를 되살린 뒤 다시 누르면 남은 줄만 마저 산다(T-1777 1·2번)
  if (skipped) notices.unshift(t('admin.cascade_err.restore_orphan', { 수: skipped }));
  else await client.query(`UPDATE delete_batch SET restored_at = now() WHERE id = $1`, [b.id]);
  return { batchId: Number(b.id), label: b.label, restored, ...(skipped && { skipped, partial: true }), ...(notices.length && { notice: notices.join(' ') }) };
}

// 트랜잭션 한 겹 — removeWithCascade·restoreBatch 를 이걸로 감싸 부른다
export async function inTx(pool, fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

// ── 학기 비우기(T-1212) — 세 단계. 학기 자체·보관 학기·감사 기록은 남긴다. ──
const TT_RELS = [
  { table: 'timetable', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.timetable'); } },
  { table: 'cell', match: `timetable_id IN (SELECT id FROM timetable WHERE term_id = $1)`, how: 'delete', get label() { return t('admin.cascade_rel.cell'); } },
];
const HOURS_RELS = [...TT_RELS,
  { table: 'teaching_load', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.load_row'); } },
  { table: 'pin', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.pin'); } },
];
const IN_TERM_CLASS = `classroom_id IN (SELECT id FROM classroom WHERE term_id = $1)`;
const CLEAR_RELATIONS = {
  timetable: TT_RELS,
  hours: HOURS_RELS,
  classes: [...HOURS_RELS,
    { table: 'substitute', match: IN_TERM_CLASS, how: 'delete', get label() { return t('admin.cascade_rel.class_sub'); } },
    { table: 'booking', match: IN_TERM_CLASS, how: 'delete', get label() { return t('admin.cascade_rel.class_booking'); } },
    { table: 'classroom', col: 'term_id', how: 'delete', get label() { return t('admin.cascade_rel.classroom'); } },
  ],
};
export const CLEAR_LEVELS = Object.keys(CLEAR_RELATIONS);
const levelName = (level) => (Object.hasOwn(CLEAR_RELATIONS, level) ? t(`admin.clear_level.${level}`) : undefined);

// 비우기 미리보기 — 없거나 남의 기관 학기면 null(→ 404)
export async function previewClear(db, orgId, termId, level) {
  const tg = await findTarget(db, orgId, 'term_clear', termId);
  if (!tg || !CLEAR_RELATIONS[level]) return null;
  const effects = [];
  for (const rel of CLEAR_RELATIONS[level]) {
    const { table } = rel;
    const where = whereOf(rel, !tg.archived);
    const n = (await db.query(`SELECT count(*)::int AS n FROM ${table} WHERE ${where}`, [termId, orgId, ...todayArgs(rel)])).rows[0].n;
    if (n) effects.push({ table: rel.table, label: rel.label, count: n, action: rel.how });
  }
  const warnings = [];
  if (tg.archived) warnings.push(t('admin.cascade_err.archived_clear'));
  const hit = (await db.query(`SELECT count(*)::int AS n FROM timetable WHERE term_id = $1 AND org_id = $2 AND deleted_at IS NULL AND status = '확정'`, [termId, orgId])).rows[0].n; // 문구-예외: 저장 값
  if (hit) warnings.push(t('admin.cascade_err.confirmed_clear', { 수: hit }));
  return { target: { kind: 'term', id: Number(tg.id), label: tg.label }, level, levelName: levelName(level), effects, warnings, confirmText: tg.label };
}

// 학기 비우기 — 트랜잭션 안에서 부른다. confirm 이 학기 이름과 다르면 400, 보관 학기·비울 것 없음은 409.
export async function clearTerm(client, orgId, termId, level, confirm, userId, force = false) {
  const rels = CLEAR_RELATIONS[level];
  const tg = rels && await findTarget(client, orgId, 'term_clear', termId, { lock: true });
  if (!tg) return null;
  if (tg.archived && !force) throw askConfirm('admin.srv_app.archived_clear_ask'); // 되묻고 force 로 허용(T-1371)
  if (confirm !== tg.label) throw httpError(400, t('admin.cascade_err.confirm_mismatch', { 이름: tg.label }));
  const batchId = (await client.query(
    `INSERT INTO delete_batch (org_id, kind, target_id, label, created_by) VALUES ($1, 'term_clear', $2, $3, $4) RETURNING id`,
    [orgId, termId, t('admin.clear_level.batch_label', { 이름: tg.label, 범위: levelName(level) }), userId ?? null],
  )).rows[0].id;
  const effects = await applyRelations(client, orgId, rels, termId, batchId, !tg.archived);
  if (!effects.length) throw httpError(409, t('admin.cascade_err.nothing_clear'));
  await client.query(`UPDATE delete_batch SET summary = $2 WHERE id = $1`, [batchId, JSON.stringify(effects)]);
  return { batchId: Number(batchId), label: tg.label, level, effects };
}

// 방금 연 학기 되돌리기 — 가능한지 따진다. 돌려줌 { ok, reason?, current?, previous? }
// 새 학기를 연 기록(audit_log 의 term.new_semester)에서 지난 학기를 찾는다 — 그 기록은 읽기만 한다.
export async function undoNewSemesterCheck(db, orgId, { lock = false } = {}) {
  const no = (reason) => ({ ok: false, reason });
  const guard = lock ? 'FOR UPDATE' : '';
  const cur = (await db.query(`SELECT id, year, semester FROM term WHERE org_id = $1 AND status = '진행' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1 ${guard}`, [orgId])).rows[0]; // 문구-예외: 저장 값
  if (!cur) return no(t('admin.undo_term.no_term'));
  const log = (await db.query(`SELECT before FROM audit_log WHERE org_id = $1 AND action = 'term.new_semester' AND after->>'id' = $2 ORDER BY id DESC LIMIT 1`, [orgId, String(cur.id)])).rows[0];
  if (!log?.before?.id) return no(t('admin.undo_term.not_new'));
  const prev = (await db.query(`SELECT id, year, semester FROM term WHERE id = $1 AND org_id = $2 AND status = '보관' AND deleted_at IS NULL`, [log.before.id, orgId])).rows[0]; // 문구-예외: 저장 값
  if (!prev) return no(t('admin.undo_term.prev_gone'));
  const used = (await db.query(
    `SELECT EXISTS (SELECT 1 FROM timetable WHERE term_id = $1 AND org_id = $2 AND status = '확정' AND deleted_at IS NULL) AS confirmed, EXISTS (SELECT 1 FROM substitute WHERE term_id = $1 AND org_id = $2 AND deleted_at IS NULL) AS sub, EXISTS (SELECT 1 FROM attendance WHERE term_id = $1 AND org_id = $2 AND deleted_at IS NULL) AS att`, // 문구-예외: 저장 값
    [cur.id, orgId],
  )).rows[0];
  if (used.confirmed) return no(t('admin.undo_term.has_confirmed'));
  if (used.sub) return no(t('admin.undo_term.has_sub'));
  if (used.att) return no(t('admin.undo_term.has_att'));
  return { ok: true, current: cur, previous: prev };
}

// 되돌리기 실행 — 트랜잭션 안에서. 새 학기를 딸린 것과 함께 지우고(휴지통에 묶음으로 남음) 지난 학기 보관을 푼다. 안 되면 409.
export async function undoNewSemester(client, orgId, userId) {
  const chk = await undoNewSemesterCheck(client, orgId, { lock: true });
  if (!chk.ok) throw httpError(409, chk.reason);
  const removed = await removeWithCascade(client, orgId, 'term', chk.current.id, userId);
  await client.query(`UPDATE term SET status = '진행' WHERE id = $1 AND org_id = $2`, [chk.previous.id, orgId]); // 문구-예외: 저장 값
  return { removed, current: chk.current, reopened: chk.previous };
}
