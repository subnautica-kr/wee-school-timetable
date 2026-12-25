import { readFileSync } from 'node:fs';
import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { audit } from '../audit.js';
import { inTx, removeWithCascade } from '../cascade.js';
import { todayKST } from '../applied.js';
import { forced } from '../lastAdmin.js';
import { periodsMax } from '../../shared/periods.js';
import { t, t as tx } from '../../shared/text/index.js'; // tx: 지역 변수 t(학기)에 가려지는 자리용
import { CEIL, dutyWarnings, firstPeriodsOf, semesterCount, limitWarnings, loadConfig, schoolYearOf, semesterOf, withWarnings } from '../orgConfig.js';
import { fail, inputFailer } from '../fail.js';
import { draftParams } from '../draftScope.js';
import { HAS_LOAD_SQL } from '../hasLoadSql.js';
import { lockLoadTerm } from '../export/loadsImport.js';
import { relinkCombined } from './soft-weights.js';
import { TERM_STATUS, PIN_KIND, PIN_TARGET, ROOM_PURPOSE, MEMBER_STATUS, MEMBER_STATUS_LOGIN, DUTY_HOMEROOM, ROLE, DEFAULT_DRAFT_NAME } from '../../shared/codes.js';

// 학교 기본: 학기 · 반 · 학년별 교시·점심 · 기본 교과 14 · 특별실 · 전담·비교과
const id = z.coerce.number().int().positive();
// 기본 교과는 코드가 아니라 server/presets/subjects.json 에 있다(읽을 때마다 파일에서 — 고치면 바로 반영)
const PRESET_FILE = new URL('../presets/subjects.json', import.meta.url);
export function loadSubjectPreset() {
  const j = JSON.parse(readFileSync(PRESET_FILE, 'utf8'));
  // [이름, 줄임말, 열쇠] — 열쇠(preset_key)가 없으면 이름이 열쇠다. 기관이 이름을 바꿔도 열쇠로 같은 교과임을 안다.
  return (j.subjects || []).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && x[0].trim())
    .map(([n, s, k, old]) => [n.trim(), s ?? null, typeof k === 'string' && k.trim() ? k.trim() : n.trim(), Array.isArray(old) ? old.filter((x) => typeof x === 'string').map((x) => x.trim()) : []]);
}

const notFound = (res) => fail(res, 404, 'common.err.not_found');
// 칸 이름 → 문구 키(shared/text/common.js 의 field). 줄 안의 칸은 마지막 토막으로 찾는다.
const LABELS = {
  grade: 'common.field.grade', class_no: 'common.field.class_no', student_count: 'common.field.student_count', classes: 'common.field.classes',
  periods: 'common.field.periods', lunch: 'common.field.lunch', lunchAfter: 'common.field.lunch_after', times: 'common.field.times', start: 'common.field.period_start', end: 'common.field.period_end',
  name: 'common.field.name', short_name: 'common.field.name', purpose: 'common.field.purpose', capacity: 'common.field.capacity', count: 'common.field.classes', room_ids: 'common.field.special_room', homeroom_membership_id: 'common.field.teacher',
};
const bad = inputFailer(LABELS);
const dup = (res) => fail(res, 409, 'common.err.duplicate');
const guard = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (e) { e.code === '23505' ? dup(res) : e.expose ? res.status(e.status).json({ error: e.message, ...e.extra }) : next(e); }
};
// 지우기 — 딸린 것까지 한 묶음으로(server/cascade.js 관계표). 응답 { ok, batchId } · 묶음 번호로 휴지통에서 되살린다
const removeRoute = (pool, kind) => guard(async (req, res) => {
  const p = id.safeParse(req.params.id);
  if (!p.success) return notFound(res);
  const out = await inTx(pool, (c) => removeWithCascade(c, req.orgId, kind, p.data, req.session.userId, forced(req)));
  if (!out) return notFound(res);
  await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: `${kind}.delete`, table: kind, rowId: p.data, after: { name: out.label, batch: out.batchId, ...(forced(req) && { force: true }) } });
  res.json({ ok: true, batchId: out.batchId });
});

// 시계 → 새로 만들 학기의 (학년도·학기). 날짜는 한국 시각 기준(서버가 UTC 여도 3월 1일 한국 0~9시에 새 학기) — 시계를 넣을 수 있게 순수하게 뺐다.
export function termKeyOf(cfg, now = new Date()) {
  const [y, m, d] = todayKST(now).split('-').map(Number);
  return { year: schoolYearOf(cfg, new Date(y, m - 1, d)), semester: semesterOf(cfg, m) }; // 1~2월은 지난 해 학년도 · 학기 시작 달은 기관 설정(기본 3·9월)
}

// 지금 학기(없으면 만든다). 기관 경계: 항상 org_id 로만.
export async function currentTerm(pool, orgId, now = new Date()) {
  const { rows } = await pool.query(`SELECT id, year, semester FROM term WHERE org_id = $1 AND status = '${TERM_STATUS.ACTIVE}' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1`, [orgId]);
  if (rows[0]) return rows[0];
  const { year, semester } = termKeyOf(await loadConfig(pool, orgId), now);
  const ins = await pool.query(
    `INSERT INTO term (org_id, year, semester) VALUES ($1, $2, $3) ON CONFLICT (org_id, year, semester) WHERE deleted_at IS NULL DO UPDATE SET year = EXCLUDED.year RETURNING id, year, semester, (xmax = 0) AS made`,
    [orgId, year, semester],
  );
  const { made, ...term } = ins.rows[0];
  // 새로 만든 학기면 직전 학기의 선생님 피하기만 따라온다(T-1461 · 고정·금지는 지금처럼 안 따라온다)
  if (made) {
    const prev = (await pool.query(`SELECT id FROM term WHERE org_id = $1 AND id <> $2 AND deleted_at IS NULL ORDER BY year DESC, semester DESC, id DESC LIMIT 1`, [orgId, term.id])).rows[0];
    if (prev) await copyAvoidPins(pool, orgId, prev.id, term.id);
  }
  return term;
}

// 선생님 피하기만 학기 사이 복사 — to 학기에 같은 칸 피하기가 없는 것만(T-1461). 학기 넘기기는 copyTermData 가 종류째 복사하므로 이건 저절로 만드는 길 몫.
export async function copyAvoidPins(c, orgId, fromId, toId) {
  return (await c.query(
    `INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind)
     SELECT p.org_id, $2, p.target_kind, p.target_id, p.weekday, p.period, p.kind FROM pin p
      WHERE p.org_id = $1 AND p.term_id = $3 AND p.deleted_at IS NULL AND p.kind = $4 AND p.target_kind = $5
        AND NOT EXISTS (SELECT 1 FROM pin x WHERE x.org_id = p.org_id AND x.term_id = $2 AND x.deleted_at IS NULL AND x.target_kind = p.target_kind AND x.target_id = p.target_id
                          AND x.weekday = p.weekday AND x.period = p.period AND x.kind = p.kind)
      RETURNING id`, [orgId, toId, fromId, PIN_KIND.AVOID, PIN_TARGET.TEACHER])).rows.length;
}

// 학기에 매인 목록의 범위: ?termId= 가 이 기관 학기면 그 학기, 아니면 지금 학기. 학기 딸린 목록 GET 은 모두 이걸로 거른다.
export async function scopeTermId(pool, req) {
  const q = Number(req.query?.termId);
  if (Number.isInteger(q) && q > 0) {
    const { rows } = await pool.query(`SELECT id FROM term WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [q, req.orgId]);
    if (rows[0]) return rows[0].id;
  }
  return (await currentTerm(pool, req.orgId)).id;
}

// 프리셋 교과 — 기관에 교과가 (숨긴 것까지 센) 하나도 없을 때 한 번 넣는다
export async function ensureDefaultSubjects(pool, orgId) {
  const { rows } = await pool.query(`SELECT 1 FROM subject WHERE org_id = $1 LIMIT 1`, [orgId]);
  if (rows[0]) return;
  for (const [name, short, key] of loadSubjectPreset()) {
    await pool.query(`INSERT INTO subject (org_id, name, short_name, is_default, preset_key) VALUES ($1, $2, $3, TRUE, $4) ON CONFLICT DO NOTHING`, [orgId, name, short, key]);
  }
}

const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
// 교시별 시작·끝 시각(겹침 검사가 시각으로 본다) — [{start:'09:00', end:'09:40'}, ...] 1교시부터 차례로
const periodTimes = z.array(z.object({ start: HHMM, end: HHMM }).refine((t) => t.start < t.end).nullable()).max(CEIL.periods);
const periodConfig = z.object({
  grades: z.record(
    z.string().regex(/^([1-9]|1\d|20)$/), // 학년 키: 천장 20
    z.object({
      periods: z.number().int().min(1).max(CEIL.periods),
      lunch: HHMM.nullable().optional(), // 점심 시작 시각 HH:MM
      lunchAfter: z.number().int().min(0).max(CEIL.periods).nullable().optional(), // 몇 교시 뒤 — null 이면 그 키를 지운다(T-1811)
      times: periodTimes.optional(), // 이 학년만 다른 교시 시각
      byDay: z.record(z.string().regex(/^[1-7]$/), z.number().int().min(1).max(CEIL.periods)).nullable().optional(), // 요일(1=월)별 교시 수 — 비운 요일은 periods(T-1205) · null 이면 그 키를 지운다(T-1811)
    }),
  ),
  times: periodTimes.optional(), // 학교 공통 교시 시각(학년 칸이 없으면 이것)
});
const classroomIn = z.object({ grade: z.number().int().min(1).max(CEIL.grades), class_no: z.number().int().min(1).max(CEIL.classNo), student_count: z.number().int().min(0).max(CEIL.students).nullable().optional() });
const subjectIn = z.object({ name: z.string().trim().min(1).max(40), short_name: z.string().trim().max(10).nullable().optional(), color: z.string().max(20).nullable().optional() });
// 정원은 반 수 — 7 이상이면 학생 수로 잘못 넣었을 수 있어 되묻는 알림(저장은 막지 않는다)
const bigCapWarning = (n) => (n >= 7 ? [{ key: 'capacity', msg: t('school.room.capacity_big', { 수: n }) }] : []);
const roomIn = z.object({ name: z.string().trim().min(1).max(40), purpose: z.enum([ROOM_PURPOSE.CLASS, ROOM_PURPOSE.BOOKING]).optional(), capacity: z.number().int().min(0).max(CEIL.capacity).nullable().optional() });

// 학기 사이 복사 — to 학기에 없는 것만 합친다(반 = 학년·반 번호, 시수 = 교사·교과·반, 고정금지 = 대상·요일·교시·종류). 트랜잭션 안에서 부른다.
// 전출·숨김·지운 명단 줄은 사람 칸을 못 넘긴다(T-1704) — 담임은 빈칸, 시수 줄은 건너뛰고(둘째 선생님 칸은 비움), 선생님 대상 고정금지도 건너뛴다.
// SQL 은 `<별칭>.status = ANY($4)` 꼴로 직접 적는다(끼움 금지 정적 검사) — $4 = MEMBER_STATUS_LOGIN.
// 작은 학교 복식 묶음(학교 설정 · 반 번호로 저장)을 받는 학기 반 번호로 다시 잇는다(T-1798) — 반을 위에서 (학년·반)으로 옮겼으니 같은 짝을 쓴다.
// 못 이은 번호는 그대로 둔다 — 설정 화면이 읽을 때 빼고 알린다. 그새 다른 저장이 있었으면 건드리지 않는다(읽을 때 고친다).
async function relinkSmallSchool(c, orgId, toId) {
  const raw = (await c.query(`SELECT small_school FROM org WHERE id = $1`, [orgId])).rows[0]?.small_school;
  if (!raw || !Array.isArray(raw.combined) || !raw.combined.length) return;
  const r = await relinkCombined(c, orgId, toId, raw.combined, { keep: true });
  if (!r.changed) return;
  await c.query(`UPDATE org SET small_school = $2::jsonb WHERE id = $1 AND small_school = $3::jsonb`, [orgId, JSON.stringify({ ...raw, combined: r.combined }), JSON.stringify(raw)]);
}

async function copyTermData(c, orgId, fromId, toId) {
  await lockLoadTerm(c, toId); // 받는 학기 시수 줄의 「없는 것만 넣기」를 낱줄 넣기·엑셀 반영과 같은 학기 잠금 아래서(T-1794)
  // 못 넘기는 선생님 수 — 지난 학기 줄이 가리키는 명단 줄 중 로그인 가능 상태가 아닌 사람(중복 없이)
  const skippedTeachers = (await c.query(
    `SELECT count(DISTINCT m.id)::int AS n FROM membership m WHERE m.org_id = $1 AND NOT (m.id IS NOT NULL AND m.deleted_at IS NULL AND m.status = ANY($3::text[])) AND (
       m.id IN (SELECT homeroom_membership_id FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL)
       OR m.id IN (SELECT membership_id FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL)
       OR m.id IN (SELECT second_membership_id FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL)
       OR m.id IN (SELECT target_id FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND target_kind = '${PIN_TARGET.TEACHER}'))`, [orgId, fromId, MEMBER_STATUS_LOGIN])).rows[0].n;
  const classrooms = (await c.query(
    `INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id, student_count)
     SELECT o.org_id, $2, o.grade, o.class_no, CASE WHEN hm.id IS NOT NULL AND (hm.id IS NOT NULL AND hm.deleted_at IS NULL AND hm.status = ANY($4::text[])) THEN o.homeroom_membership_id END, o.student_count FROM classroom o
      LEFT JOIN membership hm ON hm.id = o.homeroom_membership_id
      WHERE o.org_id = $1 AND o.term_id = $3 AND o.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM classroom n WHERE n.org_id = o.org_id AND n.term_id = $2 AND n.grade = o.grade AND n.class_no = o.class_no AND n.deleted_at IS NULL)
      RETURNING id`, [orgId, toId, fromId, MEMBER_STATUS_LOGIN])).rows.length;
  const loads = (await c.query(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, sync_progress, special_room_id, block, second_membership_id, second_hours, room_group_id, room_hours, gather_singles)
     SELECT l.org_id, $2, l.membership_id, l.subject_id, nc.id, l.weekly_hours, l.sync_progress, l.special_room_id, l.block,
            CASE WHEN (m2.id IS NOT NULL AND m2.deleted_at IS NULL AND m2.status = ANY($4::text[])) THEN l.second_membership_id END, CASE WHEN (m2.id IS NOT NULL AND m2.deleted_at IS NULL AND m2.status = ANY($4::text[])) THEN l.second_hours END, l.room_group_id, l.room_hours, l.gather_singles
       FROM teaching_load l LEFT JOIN classroom oc ON oc.id = l.classroom_id
       LEFT JOIN membership m1 ON m1.id = l.membership_id LEFT JOIN membership m2 ON m2.id = l.second_membership_id
       LEFT JOIN classroom nc ON nc.org_id = l.org_id AND nc.term_id = $2 AND nc.grade = oc.grade AND nc.class_no = oc.class_no AND nc.deleted_at IS NULL
      WHERE l.org_id = $1 AND l.term_id = $3 AND l.deleted_at IS NULL AND (l.classroom_id IS NULL OR nc.id IS NOT NULL)
        AND (l.membership_id IS NULL OR (m1.id IS NOT NULL AND m1.deleted_at IS NULL AND m1.status = ANY($4::text[])))
        AND NOT EXISTS (SELECT 1 FROM teaching_load x WHERE x.org_id = l.org_id AND x.term_id = $2 AND x.deleted_at IS NULL
                          AND x.membership_id IS NOT DISTINCT FROM l.membership_id AND x.subject_id IS NOT DISTINCT FROM l.subject_id AND x.classroom_id IS NOT DISTINCT FROM nc.id)
      RETURNING id`, [orgId, toId, fromId, MEMBER_STATUS_LOGIN])).rows.length;
  const pins = (await c.query(
    `INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id)
     SELECT q.org_id, $2, q.target_kind, q.tid, q.weekday, q.period, q.kind, q.subject_id FROM (
       SELECT p.org_id, p.target_kind, p.weekday, p.period, p.kind, p.subject_id,
              CASE WHEN p.target_kind = '${PIN_TARGET.CLASS}' THEN nc.id ELSE p.target_id END AS tid
         FROM pin p LEFT JOIN classroom oc ON p.target_kind = '${PIN_TARGET.CLASS}' AND oc.id = p.target_id
         LEFT JOIN classroom nc ON nc.org_id = p.org_id AND nc.term_id = $2 AND nc.grade = oc.grade AND nc.class_no = oc.class_no AND nc.deleted_at IS NULL
         LEFT JOIN membership pm ON p.target_kind = '${PIN_TARGET.TEACHER}' AND pm.id = p.target_id
        WHERE p.org_id = $1 AND p.term_id = $3 AND p.deleted_at IS NULL AND (p.target_kind <> '${PIN_TARGET.TEACHER}' OR (pm.id IS NOT NULL AND pm.deleted_at IS NULL AND pm.status = ANY($4::text[])))) q
      WHERE q.tid IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM pin x WHERE x.org_id = q.org_id AND x.term_id = $2 AND x.deleted_at IS NULL AND x.target_kind = q.target_kind AND x.target_id = q.tid
                          AND x.weekday = q.weekday AND x.period = q.period AND x.kind = q.kind)
      RETURNING id`, [orgId, toId, fromId, MEMBER_STATUS_LOGIN])).rows.length;
  await relinkSmallSchool(c, orgId, toId);
  return { classrooms, loads, pins, skippedTeachers };
}

export function schoolRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const manage = requireOrgAction('school.manage');

  // ── 학기 ──
  r.get('/term', view, guard(async (req, res) => res.json(await currentTerm(pool, req.orgId))));

  // 학기 목록(보관 포함) · 보관 학기 개요(읽기 전용) — 기관 경계는 org_id 로만
  r.get('/terms', view, guard(async (req, res) => {
    res.json((await pool.query(`SELECT id, year, semester, status FROM term WHERE org_id = $1 AND deleted_at IS NULL ORDER BY year DESC, semester DESC`, [req.orgId])).rows);
  }));
  r.get('/terms/:termId/overview', view, guard(async (req, res) => {
    const tid = id.safeParse(req.params.termId);
    if (!tid.success) return notFound(res);
    const t = (await pool.query(`SELECT id, year, semester, status FROM term WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [tid.data, req.orgId])).rows[0];
    if (!t) return notFound(res);
    const q = (sql, extra = []) => pool.query(sql, [req.orgId, t.id, ...extra]).then((x) => x.rows);
    res.json({
      term: t,
      classrooms: await q(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY grade, class_no`),
      timetables: await q(`SELECT id, name, status FROM timetable WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND ($3::boolean OR status = $4) ORDER BY id`, draftParams(req)),
      loadCount: (await q(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`))[0].n,
    });
  }));
  // 새 학기 시작: 지난 학기는 '보관', 새 학기는 반·시수표·고정금지를 지난 학기에서 같이 복사해 시작(시간표 칸은 빈 채 · body.copy=false 면 전부 빈 채). 명단(계정·소속)은 학기와 무관해 그대로.
  // 되돌릴 수 없어 confirm 없이는 409 로 되묻는다. 다음 학기 값(연·학기)은 body 로 바꿀 수 있다.
  r.post('/terms/new-semester', manage, guard(async (req, res) => {
    const p = z.object({ confirm: z.boolean().optional(), year: z.number().int().min(2000).max(2200).optional(), semester: z.number().int().min(1).max(12).optional(), copy: z.boolean().optional(), from: z.number().int().positive().optional() }).safeParse(req.body ?? {});
    if (!p.success) return bad(res);
    if ((p.data.year == null) !== (p.data.semester == null)) return bad(res); // 연·학기는 둘 다 있거나 둘 다 없을 때만(한쪽만 오면 말없이 자동 값으로 가던 것)
    const cur = await currentTerm(pool, req.orgId);
    const semN = semesterCount(await loadConfig(pool, req.orgId)); // 학기 수는 기관 설정(학기 시작 달 개수)
    if (p.data.semester != null && p.data.semester > semN) return fail(res, 400, 'school.err.semester_over', { 학기수: semN });
    const next = p.data.year && p.data.semester ? { year: p.data.year, semester: p.data.semester } : cur.semester < semN ? { year: cur.year, semester: cur.semester + 1 } : { year: cur.year + 1, semester: 1 };
    // 확인 요청이 되묻던 때의 지금 학기(from)를 싣고 왔는데 그새 다른 관리자가 넘겼으면 다시 묻는다(두 번 넘어감 막기). from 없는 옛 요청은 그대로 받는다.
    if (p.data.confirm && p.data.from != null && p.data.from !== cur.id) {
      return fail(res, 409, 'school.err.new_semester_moved', { 현재연도: cur.year, 현재학기: cur.semester }, { needConfirm: true, moved: true, current: cur, next });
    }
    const dupQ = (q) => q.query(`SELECT 1 FROM term WHERE org_id = $1 AND year = $2 AND semester = $3 AND deleted_at IS NULL`, [req.orgId, next.year, next.semester]);
    const dupFail = () => fail(res, 409, 'school.err.term_exists', { 연도: next.year, 학기: next.semester });
    if (!p.data.confirm && (await dupQ(pool)).rows[0]) return dupFail(); // 되묻기 단계에서 미리 알린다(확인 단계는 아래 잠금 안에서 — 그새 넘어간 것과 가르려고)
    if (!p.data.confirm) {
      return fail(res, 409, 'school.err.new_semester_confirm', { 현재연도: cur.year, 현재학기: cur.semester, 다음연도: next.year, 다음학기: next.semester }, { needConfirm: true, current: cur, next });
    }
    const c = await pool.connect();
    let made;
    let copied = null;
    try {
      await c.query('BEGIN');
      // 위 from 대조는 트랜잭션 밖이라 동시 확인이 둘 다 통과한다 — 지금 학기 줄을 잠그고 다시 읽어 그새 넘어갔으면 409(T-1756)
      const lock = (await c.query(`SELECT id FROM term WHERE org_id = $1 AND status = '${TERM_STATUS.ACTIVE}' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1 FOR UPDATE`, [req.orgId])).rows[0];
      if (!lock || lock.id !== cur.id) {
        await c.query('ROLLBACK');
        const now = await currentTerm(pool, req.orgId);
        return fail(res, 409, 'school.err.new_semester_moved', { 현재연도: now.year, 현재학기: now.semester }, { needConfirm: true, moved: true, current: now, next });
      }
      if ((await dupQ(c)).rows[0]) { await c.query('ROLLBACK'); return dupFail(); }
      await c.query(`UPDATE term SET status = '${TERM_STATUS.ARCHIVED}' WHERE org_id = $1 AND status = '${TERM_STATUS.ACTIVE}' AND deleted_at IS NULL`, [req.orgId]);
      made = (await c.query(`INSERT INTO term (org_id, year, semester) VALUES ($1,$2,$3) RETURNING id, year, semester, status`, [req.orgId, next.year, next.semester])).rows[0];
      if (p.data.copy !== false) copied = await copyTermData(c, req.orgId, cur.id, made.id); // 반·시수·고정금지를 한 번에(끄려면 copy:false)
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'term.new_semester', table: 'term', rowId: made.id, before: cur, after: made });
    res.json({ archived: cur, term: made, copied });
  }));

  // 지난 학기 반·시수표·고정금지 가져오기(선택) — 지금 학기에 없는 것만 합친다(있는 것은 그대로). 가장 최근 보관 학기에서 복사한다.
  r.post('/terms/import-previous', manage, guard(async (req, res) => {
    const cur = await currentTerm(pool, req.orgId);
    const prev = (await pool.query(`SELECT id FROM term WHERE org_id = $1 AND id <> $2 AND status = '${TERM_STATUS.ARCHIVED}' AND deleted_at IS NULL ORDER BY year DESC, semester DESC LIMIT 1`, [req.orgId, cur.id])).rows[0];
    if (!prev) return fail(res, 404, 'school.err.no_prev_term');
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const { classrooms: cls, loads, pins, skippedTeachers } = await copyTermData(c, req.orgId, prev.id, cur.id); // 지금 학기에 없는 것만 합친다
      await c.query('COMMIT');
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'term.import_previous', table: 'term', rowId: cur.id, after: { from: prev.id, classrooms: cls, loads, pins, skippedTeachers } });
      res.json({ classrooms: cls, loads, pins, skippedTeachers });
    } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
  }));

  // 빠른 시작: 학기(없으면) · 학년별 반 · 학년별 교시 수 · 빈 시안 하나를 한 번에. 이미 반이 있으면 409(아무것도 안 바꿈).
  r.post('/quick-start', manage, guard(async (req, res) => {
    const gk = z.string().regex(/^\d+$/).refine((g) => Number(g) >= 1 && Number(g) <= CEIL.grades); // 학년은 1~물리 천장(학교마다 다름)
    const p = z.object({
      classes: z.record(gk, z.number().int().min(0).max(CEIL.classNo)).optional(),
      periods: z.record(gk, z.number().int().min(1).max(CEIL.periods)).optional(),
    }).safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    const boxed = !!p.data.classes; // 상자 값을 보냈나 — 안 보냈으면 학교 기본의 반·교시로 빈 시안만 만든다(T-1305)
    if (boxed && !Object.values(p.data.classes).some((n) => n > 0)) return bad(res);
    const t = await currentTerm(pool, req.orgId);
    const hasClasses = !!(await pool.query(`SELECT 1 FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL LIMIT 1`, [req.orgId, t.id])).rows[0];
    if (!boxed && !hasClasses) return bad(res);
    if (boxed && hasClasses) {
      return fail(res, 409, 'school.err.quick_start_exists', undefined, { exists: true });
    }
    await ensureDefaultSubjects(pool, req.orgId);
    const grades = Object.entries(p.data.classes ?? {}).filter(([, n]) => n > 0).map(([g, n]) => [Number(g), n]);
    const cfg = (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [req.orgId])).rows[0]?.period_config ?? {};
    const pc = { ...cfg, grades: { ...(cfg.grades ?? {}) } };
    const keptPeriods = []; // 상자에 적었는데 학교에 저장된 교시 수가 먼저라 버려진 학년
    for (const [g] of grades) if (periodsMax(cfg, g, 0) > 0 && p.data.periods?.[g] != null && periodsMax(cfg, g, 0) !== p.data.periods[g]) keptPeriods.push(tx('school.err.quick_start_kept_item', { 학년: g, 교시: periodsMax(cfg, g, 0) }));
    for (const [g] of grades) pc.grades[g] = { ...(pc.grades[g] ?? {}), periods: pc.grades[g]?.periods ?? p.data.periods?.[g] ?? firstPeriodsOf(await loadConfig(pool, req.orgId), g) }; // 학교에 저장된 기본이 먼저 — 있는 값은 안 덮는다
    const c = await pool.connect();
    let tt;
    try {
      await c.query('BEGIN');
      await c.query(`SELECT 1 FROM org WHERE id = $1 FOR UPDATE`, [req.orgId]); // 「시작」 두 번 누르기를 줄 세운다 — 아래 검사를 잠금 안에서 다시 한다(T-1756)
      if (boxed && (await c.query(`SELECT 1 FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL LIMIT 1`, [req.orgId, t.id])).rows[0]) {
        await c.query('ROLLBACK');
        return fail(res, 409, 'school.err.quick_start_exists', undefined, { exists: true });
      }
      for (const [g, n] of grades) for (let k = 1; k <= n; k++) await c.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`, [req.orgId, t.id, g, k]);
      await c.query(`UPDATE org SET period_config = $2 WHERE id = $1`, [req.orgId, JSON.stringify(pc)]);
      const me = (await c.query(`SELECT id FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0];
      // 시안이 이미 있으면 새로 만들지 않고 그것을 쓴다
      tt = (await c.query(`SELECT id, name, status FROM timetable WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id LIMIT 1`, [req.orgId, t.id])).rows[0]
        ?? (await c.query(`INSERT INTO timetable (org_id, term_id, name, created_by) VALUES ($1,$2,$3,$4) RETURNING id, name, status`, [req.orgId, t.id, DEFAULT_DRAFT_NAME, me?.id ?? null])).rows[0];
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'school.quick_start', table: 'timetable', rowId: tt.id, after: { classes: p.data.classes, periods: pc.grades } });
    res.status(201).json(withWarnings({ timetable: tt, term: t }, keptPeriods.length ? [{ key: 'periods', msg: tx('school.err.quick_start_periods_kept', { 목록: keptPeriods.join(', ') }) }] : []));
  }));

  // ── 학년별 교시·점심 ──
  r.get('/school/periods', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT period_config FROM org WHERE id = $1 AND deleted_at IS NULL`, [req.orgId]);
    res.json(rows[0]?.period_config ?? {});
  }));
  r.put('/school/periods', manage, guard(async (req, res) => {
    const p = periodConfig.safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    // 몸통에 없는 키는 지금 저장된 값을 유지한다(바뀐 칸만 최신 값 위에 얹기) — 학년 칸 안의 키도 같다. lunch 의 null 은 값으로 얹고 lunchAfter·byDay 의 null 은 키를 지운다.
    const c = await pool.connect();
    let merged;
    try {
      await c.query('BEGIN');
      const cur = (await c.query(`SELECT period_config FROM org WHERE id = $1 FOR UPDATE`, [req.orgId])).rows[0]?.period_config ?? {};
      merged = { ...cur, ...p.data, grades: { ...(cur.grades ?? {}) } };
      for (const [g, v] of Object.entries(p.data.grades)) {
        merged.grades[g] = { ...(merged.grades[g] ?? {}), ...v };
        // 비우기(T-1811): lunchAfter·byDay 의 null 은 옛 값을 남기지 않고 키를 지운다
        for (const k of ['lunchAfter', 'byDay']) if (merged.grades[g][k] === null) delete merged.grades[g][k];
      }
      await c.query(`UPDATE org SET period_config = $2 WHERE id = $1`, [req.orgId, JSON.stringify(merged)]);
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
    const cfg = await loadConfig(pool, req.orgId);
    const gs = Object.keys(merged.grades);
    const w = limitWarnings(cfg, { periods: Math.max(0, ...gs.map((g) => periodsMax(merged, g))), grades: Math.max(0, ...gs.map(Number)) });
    res.json(withWarnings(merged, w));
  }));

  // ── 반 ──
  r.post('/classrooms', manage, guard(async (req, res) => {
    const p = classroomIn.safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    const t = await currentTerm(pool, req.orgId);
    const { rows } = await pool.query(
      `INSERT INTO classroom (org_id, term_id, grade, class_no, student_count) VALUES ($1,$2,$3,$4,$5) RETURNING id, term_id, grade, class_no, student_count`,
      [req.orgId, t.id, p.data.grade, p.data.class_no, p.data.student_count ?? null],
    );
    const cfg = await loadConfig(pool, req.orgId);
    res.status(201).json(withWarnings(rows[0], limitWarnings(cfg, { grades: p.data.grade, classNo: p.data.class_no, students: p.data.student_count ?? 0 })));
  }));
  // 한 학년 반을 한꺼번에: {grade, count}  (이미 있는 반은 건너뜀)
  r.post('/classrooms/bulk', manage, guard(async (req, res) => {
    const p = z.object({ grade: z.number().int().min(1).max(CEIL.grades), count: z.number().int().min(1).max(CEIL.classNo) }).safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    const t = await currentTerm(pool, req.orgId);
    for (let n = 1; n <= p.data.count; n++) {
      await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`, [req.orgId, t.id, p.data.grade, n]);
    }
    const { rows } = await pool.query(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND grade = $3 AND deleted_at IS NULL ORDER BY class_no`, [req.orgId, t.id, p.data.grade]);
    // 응답은 배열 그대로 — 경고는 머리 X-Warnings(JSON 을 URI 인코딩)로 싣는다
    const w = limitWarnings(await loadConfig(pool, req.orgId), { grades: p.data.grade, classNo: p.data.count });
    if (w.length) res.set('X-Warnings', encodeURIComponent(JSON.stringify(w)));
    res.status(201).json(rows);
  }));
  r.patch('/classrooms/:id', manage, guard(async (req, res) => {
    const cid = id.safeParse(req.params.id);
    const p = z.object({ student_count: z.number().int().min(0).max(CEIL.students).nullable().optional(), homeroom_membership_id: z.union([z.null(), z.coerce.number().int().positive()]).optional() }).safeParse(req.body);
    if (!cid.success) return notFound(res);
    if (!p.success) return bad(res, p.error);
    if (p.data.homeroom_membership_id) {
      const m = await pool.query(`SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND status = ANY($3::text[])`, [p.data.homeroom_membership_id, req.orgId, MEMBER_STATUS_LOGIN]);
      if (!m.rows[0]) return notFound(res);
    }
    const sets = [];
    const vals = [cid.data, req.orgId];
    for (const k of ['student_count', 'homeroom_membership_id']) {
      if (k in p.data) { vals.push(p.data[k]); sets.push(`${k} = $${vals.length}`); }
    }
    if (!sets.length) return bad(res);
    const { rows } = await pool.query(`UPDATE classroom SET ${sets.join(', ')} WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id, grade, class_no, student_count, homeroom_membership_id`, vals);
    rows[0] ? res.json(withWarnings(rows[0], limitWarnings(await loadConfig(pool, req.orgId), { students: p.data.student_count ?? 0 }))) : notFound(res);
  }));
  r.delete('/classrooms/:id', manage, removeRoute(pool, 'classroom'));

  // ── 교과 ──
  r.get('/subjects', view, guard(async (req, res) => {
    await ensureDefaultSubjects(pool, req.orgId);
    // ?hidden=1 이면 숨긴 교과(hidden: true)까지 — 관리 화면용
    const all = req.query.hidden === '1';
    const { rows } = await pool.query(`SELECT id, name, short_name, color, is_default, (deleted_at IS NOT NULL) AS hidden FROM subject WHERE org_id = $1 AND ($2::boolean OR deleted_at IS NULL) ORDER BY (deleted_at IS NOT NULL), is_default DESC, id`, [req.orgId, all]);
    res.json(rows);
  }));
  // 프리셋 다시 불러오기 — 열쇠(preset_key)로 맞춘다. 이 기관에 그 열쇠가 없을 때만 더한다
  // (숨긴 것·이름 바꾼 것은 열쇠가 남아 있어 건드리지 않는다). 열쇠 없는 옛 줄은 같은 이름이면 열쇠를 달아 준다.
  r.post('/subjects/preset-reload', manage, guard(async (req, res) => {
    const rows = (await pool.query(`SELECT id, name, preset_key, is_default, deleted_at IS NULL AS live FROM subject WHERE org_id = $1 ORDER BY id`, [req.orgId])).rows;
    const keys = new Set(rows.map((x) => x.preset_key).filter(Boolean));
    const preset = loadSubjectPreset();
    // 열쇠 없는 기본 교과: 이름 → 프리셋 옛 이름 → 기본 교과 순서(프리셋 n번째 = 기본 교과 n번째) 로 맞춘다
    const defaults = rows.filter((x) => x.is_default);
    const added = [];
    const linked = [];
    const needsCheck = [];
    const link = async (row, key, name) => {
      await pool.query(`UPDATE subject SET preset_key = $3 WHERE id = $1 AND org_id = $2 AND preset_key IS NULL`, [row.id, req.orgId, key]);
      row.preset_key = key;
      keys.add(key);
      linked.push(name);
    };
    for (const [i, [name, short, key, old]] of preset.entries()) {
      if (keys.has(key)) continue;
      const names = [name, ...old];
      const same = rows.find((x) => names.includes(x.name) && (!x.preset_key || !preset.some((p) => p[2] === x.preset_key)));
      if (same && !same.preset_key) { await link(same, key, name); continue; }
      if (same) { keys.add(key); continue; } // 같은 이름 자리가 다른 열쇠로 막혀 더하지 않는다
      const byOrder = defaults[i];
      if (byOrder && !byOrder.preset_key) { await link(byOrder, key, name); continue; }
      // 열쇠 없는 기본 교과가 남아 있는데 맞는 것을 못 찾음 — 새로 만들지 않고 돌려준다
      if (defaults.some((x) => !x.preset_key)) { needsCheck.push(name); continue; }
      await pool.query(`INSERT INTO subject (org_id, name, short_name, is_default, preset_key) VALUES ($1,$2,$3,TRUE,$4)`, [req.orgId, name, short, key]);
      rows.push({ name, preset_key: key, live: true });
      keys.add(key);
      added.push(name);
    }
    res.json({ added, linked, needs_check: needsCheck });
  }));
  r.post('/subjects', manage, guard(async (req, res) => {
    const p = subjectIn.safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    await ensureDefaultSubjects(pool, req.orgId);
    const { rows } = await pool.query(`INSERT INTO subject (org_id, name, short_name, color) VALUES ($1,$2,$3,$4) RETURNING id, name, short_name, color, is_default`, [req.orgId, p.data.name, p.data.short_name ?? null, p.data.color ?? null]);
    res.status(201).json(rows[0]);
  }));
  r.patch('/subjects/:id', manage, guard(async (req, res) => {
    const sid = id.safeParse(req.params.id);
    const p = subjectIn.partial().extend({ hidden: z.boolean().optional() }).safeParse(req.body);
    if (!sid.success || !p.success) return notFound(res);
    // hidden: true 숨김 · false 되살림(숨긴 줄도 이름·줄임말은 고칠 수 있다)
    const h = p.data.hidden;
    const { rows } = await pool.query(
      `UPDATE subject SET name = COALESCE($3, name), short_name = CASE WHEN $6::boolean THEN $4 ELSE short_name END, color = COALESCE($5, color),
              deleted_at = CASE WHEN $7::boolean IS NULL THEN deleted_at WHEN $7::boolean THEN COALESCE(deleted_at, now()) ELSE NULL END
        WHERE id = $1 AND org_id = $2 AND (deleted_at IS NULL OR $7::boolean IS NOT NULL)
        RETURNING id, name, short_name, color, is_default, (deleted_at IS NOT NULL) AS hidden`,
      [sid.data, req.orgId, p.data.name ?? null, p.data.short_name || null, p.data.color ?? null, 'short_name' in p.data, h ?? null],
    );
    rows[0] ? res.json(rows[0]) : notFound(res);
  }));
  r.delete('/subjects/:id', manage, removeRoute(pool, 'subject'));

  // ── 특별실(수업용/예약용) ──
  r.get('/special-rooms', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT id, name, purpose, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [req.orgId]);
    res.json(rows);
  }));
  r.post('/special-rooms', manage, guard(async (req, res) => {
    const p = roomIn.safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    const { rows } = await pool.query(`INSERT INTO special_room (org_id, name, purpose, capacity) VALUES ($1,$2,$3,$4) RETURNING id, name, purpose, capacity`, [req.orgId, p.data.name, p.data.purpose ?? ROOM_PURPOSE.CLASS, p.data.capacity ?? null]);
    res.status(201).json(withWarnings(rows[0], [...limitWarnings(await loadConfig(pool, req.orgId), { capacity: p.data.capacity ?? 0 }), ...bigCapWarning(p.data.capacity)]));
  }));
  r.patch('/special-rooms/:id', manage, guard(async (req, res) => {
    const rid = id.safeParse(req.params.id);
    const p = roomIn.partial().safeParse(req.body);
    if (!rid.success) return notFound(res);
    if (!p.success) return bad(res, p.error);
    const { rows } = await pool.query(
      `UPDATE special_room SET name = COALESCE($3, name), purpose = COALESCE($4, purpose), capacity = CASE WHEN $6::boolean THEN $5 ELSE capacity END WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id, name, purpose, capacity`,
      [rid.data, req.orgId, p.data.name ?? null, p.data.purpose ?? null, p.data.capacity ?? null, 'capacity' in p.data], // 정원 null 을 보내면 비운다(= 1반으로 셈)
    );
    rows[0] ? res.json(withWarnings(rows[0], [...limitWarnings(await loadConfig(pool, req.orgId), { capacity: p.data.capacity ?? 0 }), ...bigCapWarning(p.data.capacity)])) : notFound(res);
  }));
  r.delete('/special-rooms/:id', manage, removeRoute(pool, 'special_room'));

  // ── 특별실 묶음(015) — 「과학실 아무 방」. 시수표 줄이 방 하나 대신 묶음을 가리키면 생성기가 비는 방 하나를 고른다 ──
  const groupIn = z.object({ name: z.string().trim().min(1).max(40), room_ids: z.array(id).max(50) });
  const GSEL = `SELECT g.id, g.name, COALESCE((SELECT array_agg(s.id ORDER BY s.id) FROM special_room s WHERE s.id = ANY(g.room_ids) AND s.org_id = g.org_id AND s.deleted_at IS NULL), '{}') AS room_ids FROM special_room_group g`;
  const gq = (sql) => sql.replaceAll('{GSEL}', GSEL);
  const groupOut = (g) => ({ ...g, id: Number(g.id), room_ids: g.room_ids.map(Number) });
  // 살아 있는 이 기관의 방만 남긴다 — 못 찾은 번호는 버리고 알림
  const liveRooms = async (orgId, ids) => (await pool.query(`SELECT id FROM special_room WHERE org_id = $1 AND deleted_at IS NULL AND id = ANY($2::bigint[]) ORDER BY id`, [orgId, ids])).rows.map((x) => Number(x.id));
  const groupWarn = (want, got) => [
    ...(got.length < want.length ? [{ key: 'group_missing', msg: t('school.special.warn_group_missing') }] : []),
    ...(got.length === 0 ? [{ key: 'group_empty', msg: t('school.special.warn_group_empty') }] : got.length === 1 ? [{ key: 'group_one', msg: t('school.special.warn_group_one') }] : []),
  ];
  r.get('/special-room-groups', view, guard(async (req, res) => {
    const { rows } = await pool.query(gq(`{GSEL} WHERE g.org_id = $1 AND g.deleted_at IS NULL ORDER BY g.id`), [req.orgId]);
    res.json(rows.map(groupOut));
  }));
  r.post('/special-room-groups', manage, guard(async (req, res) => {
    const p = groupIn.safeParse(req.body);
    if (!p.success) return bad(res, p.error);
    const got = await liveRooms(req.orgId, p.data.room_ids);
    const ins = await pool.query(`INSERT INTO special_room_group (org_id, name, room_ids) VALUES ($1,$2,$3) RETURNING id`, [req.orgId, p.data.name, got]);
    const { rows } = await pool.query(gq(`{GSEL} WHERE g.id = $1`), [ins.rows[0].id]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_group.create', table: 'special_room_group', rowId: rows[0].id, after: { name: p.data.name } });
    res.status(201).json(withWarnings(groupOut(rows[0]), groupWarn([...new Set(p.data.room_ids)], got)));
  }));
  r.patch('/special-room-groups/:id', manage, guard(async (req, res) => {
    const gid = id.safeParse(req.params.id);
    const p = groupIn.partial().safeParse(req.body);
    if (!gid.success) return notFound(res);
    if (!p.success) return bad(res, p.error);
    const got = p.data.room_ids ? await liveRooms(req.orgId, p.data.room_ids) : null;
    const up = await pool.query(
      `UPDATE special_room_group SET name = COALESCE($3, name), room_ids = COALESCE($4::bigint[], room_ids) WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id`,
      [gid.data, req.orgId, p.data.name ?? null, got]);
    if (!up.rows[0]) return notFound(res);
    const { rows } = await pool.query(gq(`{GSEL} WHERE g.id = $1`), [gid.data]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_group.update', table: 'special_room_group', rowId: gid.data, after: { name: rows[0].name } });
    res.json(withWarnings(groupOut(rows[0]), got ? groupWarn([...new Set(p.data.room_ids)], got) : []));
  }));
  // 지우기 — 묶음을 가리키던 시수표 줄은 남기고 묶음 칸만 비운다
  r.delete('/special-room-groups/:id', manage, guard(async (req, res) => {
    const gid = id.safeParse(req.params.id);
    if (!gid.success) return notFound(res);
    const out = await inTx(pool, async (c) => {
      const d = await c.query(`UPDATE special_room_group SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING name`, [gid.data, req.orgId]);
      if (!d.rows[0]) return null;
      const n = await c.query(`UPDATE teaching_load SET room_group_id = NULL WHERE room_group_id = $1 AND org_id = $2`, [gid.data, req.orgId]);
      return { name: d.rows[0].name, loads: n.rowCount };
    });
    if (!out) return notFound(res);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_group.delete', table: 'special_room_group', rowId: gid.data, after: out });
    res.json({ ok: true, loads: out.loads });
  }));

  // ── 특별실 규칙(019 · T-1389w) — 「이 방은 몇 학년 무슨 교과가 쓴다」. 시수표 줄에 써 넣지 않고 읽을 때 shared/roomRules.js 로 맞댄다 ──
  //   grade 비움 = 전 학년 · classes 비움(또는 빈 목록) = 그 학년 전체 반 · hours 비움 = 그 줄 시수 전부
  //   classes 는 반 번호 목록(엑셀 반 칸 「4,6」「3~6」을 parseClassCell 로 푼 nums 꼴)
  //   방을 지우면 cascade.js 관계표가 규칙도 같은 묶음으로 지우고, 휴지통에서 방을 되살리면 같이 돌아온다.
  const ruleIn = z.object({
    special_room_id: id,
    subject_id: id,
    grade: z.number().int().min(1).max(CEIL.grades).nullable().optional(),
    classes: z.array(z.number().int().min(1).max(CEIL.classNo)).max(CEIL.classNo).nullable().optional(),
    hours: z.number().int().min(1).max(CEIL.loadPerWeek).nullable().optional(), // 0 은 받지 않는다 — 생성기가 방 사용 0시간 = 방 안 씀으로 읽어(core.js roomLeft) 규칙이 아무 일도 못 한다. 비움(null) = 전부
  });
  const badRule = inputFailer({ ...LABELS, special_room_id: 'common.field.special_room', subject_id: 'common.field.subject', classes: 'common.field.class_list', hours: 'common.field.room_hours' });
  // 읽기: 살아 있는 방·교과의 규칙만(기관 지우기처럼 방만 죽는 다른 길도 거른다)
  const RSEL = `SELECT r.id, r.special_room_id, r.subject_id, r.grade, r.classes, r.hours, r.created_at FROM special_room_rule r
     JOIN special_room s ON s.id = r.special_room_id AND s.org_id = r.org_id AND s.deleted_at IS NULL
     JOIN subject j ON j.id = r.subject_id AND j.org_id = r.org_id AND j.deleted_at IS NULL`;
  const rq = (sql) => sql.replaceAll('{RSEL}', RSEL);
  const ruleOut = (x) => ({ ...x, id: Number(x.id), special_room_id: Number(x.special_room_id), subject_id: Number(x.subject_id), classes: x.classes?.length ? x.classes.map(Number) : null });
  const cleanClasses = (v) => (Array.isArray(v) && v.length ? [...new Set(v)].sort((a, b) => a - b) : null);
  const ruleAfter = (x) => ({ grade: x.grade, classes: x.classes, hours: x.hours });
  // 이 기관의 살아 있는 방·교과인가(남의 기관 번호는 404 — 없는 것과 똑같이)
  const ruleRefsOk = async (orgId, d) => {
    if (d.special_room_id != null && !(await pool.query(`SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.special_room_id, orgId])).rows[0]) return false;
    if (d.subject_id != null && !(await pool.query(`SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.subject_id, orgId])).rows[0]) return false;
    return true;
  };
  r.get('/special-room-rules', view, guard(async (req, res) => {
    const room = req.query.room == null ? null : id.safeParse(req.query.room);
    if (room && !room.success) return notFound(res);
    const { rows } = await pool.query(rq(`{RSEL} WHERE r.org_id = $1 AND r.deleted_at IS NULL AND ($2::bigint IS NULL OR r.special_room_id = $2) ORDER BY r.special_room_id, r.id`), [req.orgId, room?.data ?? null]);
    res.json(rows.map(ruleOut));
  }));
  r.post('/special-room-rules', manage, guard(async (req, res) => {
    const p = ruleIn.safeParse(req.body);
    if (!p.success) return badRule(res, p.error);
    if (!(await ruleRefsOk(req.orgId, p.data))) return notFound(res);
    const ins = await pool.query(
      `INSERT INTO special_room_rule (org_id, special_room_id, subject_id, grade, classes, hours) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [req.orgId, p.data.special_room_id, p.data.subject_id, p.data.grade ?? null, cleanClasses(p.data.classes), p.data.hours ?? null],
    );
    const out = ruleOut((await pool.query(rq(`{RSEL} WHERE r.id = $1`), [ins.rows[0].id])).rows[0]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_rule.create', table: 'special_room_rule', rowId: out.id, after: ruleAfter(out) });
    res.status(201).json(out);
  }));
  r.patch('/special-room-rules/:id', manage, guard(async (req, res) => {
    const rid = id.safeParse(req.params.id);
    const p = ruleIn.partial().safeParse(req.body);
    if (!rid.success) return notFound(res);
    if (!p.success) return badRule(res, p.error);
    if (!(await ruleRefsOk(req.orgId, p.data))) return notFound(res);
    const d = p.data;
    // 보낸 칸만 바꾼다 — 학년·반·시수는 null 을 보내면 비운다
    const up = await pool.query(
      `UPDATE special_room_rule SET special_room_id = COALESCE($3, special_room_id), subject_id = COALESCE($4, subject_id),
              grade = CASE WHEN $8::boolean THEN $5 ELSE grade END, classes = CASE WHEN $9::boolean THEN $6::int[] ELSE classes END, hours = CASE WHEN $10::boolean THEN $7 ELSE hours END
        WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id`,
      [rid.data, req.orgId, d.special_room_id ?? null, d.subject_id ?? null, d.grade ?? null, cleanClasses(d.classes), d.hours ?? null, 'grade' in d, 'classes' in d, 'hours' in d],
    );
    if (!up.rows[0]) return notFound(res);
    const row = (await pool.query(rq(`{RSEL} WHERE r.id = $1`), [rid.data])).rows[0];
    if (!row) return notFound(res);
    const out = ruleOut(row);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_rule.update', table: 'special_room_rule', rowId: out.id, after: ruleAfter(out) });
    res.json(out);
  }));
  r.delete('/special-room-rules/:id', manage, guard(async (req, res) => {
    const rid = id.safeParse(req.params.id);
    if (!rid.success) return notFound(res);
    const d = (await pool.query(`UPDATE special_room_rule SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id, grade, classes, hours`, [rid.data, req.orgId])).rows[0];
    if (!d) return notFound(res);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'special_room_rule.delete', table: 'special_room_rule', rowId: rid.data, after: ruleAfter(d) });
    res.json({ ok: true });
  }));

  // ── 「전담·비교과」 탭: 담당 구분이 전담·비교과인 소속 ──
  r.get('/specialists', view, guard(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT m.id AS membership_id, m.name, m.duty, ${HAS_LOAD_SQL} AS "hasLoad" FROM membership m
       WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.role IN ('${ROLE.ORG_ADMIN}','${ROLE.STAFF}') ORDER BY (m.duty IS NOT NULL AND m.duty <> '${DUTY_HOMEROOM}') DESC, m.name`,
      [req.orgId],
    );
    res.json(rows);
  }));
  r.patch('/specialists/:mid', manage, guard(async (req, res) => {
    const mid = id.safeParse(req.params.mid);
    const p = z.object({ duty: z.string().trim().min(1).max(20).nullable() }).safeParse(req.body);
    if (!mid.success || !p.success) return notFound(res);
    const { rows } = await pool.query(`UPDATE membership SET duty = $3 WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id AS membership_id, duty`, [mid.data, req.orgId, p.data.duty]);
    rows[0] ? res.json(withWarnings(rows[0], dutyWarnings(await loadConfig(pool, req.orgId), p.data.duty))) : notFound(res);
  }));

  return r;
}
