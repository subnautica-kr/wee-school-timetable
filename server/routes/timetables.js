import express from 'express';
import { z } from 'zod';
import { isRealDate } from '../concurrent.js';
import { requireOrgAction } from '../guard.js';
import { applyLevels, getRuleLevels } from '../rules.js';
import { findOverlapsFor } from '../violations.js';
import { appliedTimetable, todayKST } from '../applied.js';
import { currentTerm, scopeTermId, ensureDefaultSubjects } from './school.js';
import { CEIL, limitWarnings, loadConfig, withWarnings } from '../orgConfig.js';
import { audit } from '../audit.js';
import { generateRouter } from './generate.js';
import { inactiveMembers } from './loads.js';
import { fail } from '../fail.js';
import { draftParams } from '../draftScope.js';
import { t } from '../../shared/text/index.js';
import { TIMETABLE_STATUS, MEMBER_STATUS, ROLE, SUBSTITUTE_STATUS } from '../../shared/codes.js';

// 시간표(시안) 만들기 · 칸 저장 · 내 시간표. 겹침은 거부하지 않고 목록으로 저장한다.
const id = z.coerce.number().int().positive();
const ref = z.union([z.null(), z.coerce.number().int().positive()]).optional();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const cellIn = z.object({
  classroom_id: z.coerce.number().int().positive(),
  weekday: z.number().int().min(1).max(7),
  period: z.number().int().min(1).max(CEIL.periods),
  subject_id: ref,
  membership_id: ref,
  second_membership_id: ref, // 둘째 교사(선택) — 안 보내면 칸의 둘째 교사를 그대로 둔다 · null 이면 뗀다
  special_room_id: ref,
});
// 칸 하나 저장 — 값이 모두 비면 칸을 비운다. db 는 pool 이거나 트랜잭션 중인 client.
async function saveCell(db, orgId, ttId, d) {
  const empty = !d.subject_id && !d.membership_id && !d.special_room_id && !d.second_membership_id;
  const where = `org_id = $1 AND timetable_id = $2 AND classroom_id = $3 AND weekday = $4 AND period = $5 AND deleted_at IS NULL`;
  const key = [orgId, ttId, d.classroom_id, d.weekday, d.period];
  if (empty) {
    await db.query(`UPDATE cell SET deleted_at = now() WHERE ${where}`, key);
    return;
  }
  const v = [d.subject_id ?? null, d.membership_id ?? null, d.special_room_id ?? null];
  const keep2 = d.second_membership_id === undefined;
  // 한 문장 넣기-또는-고치기 — 칸 유일 색인 cell_slot_uq(schema.sql) 에 기대 동시에 두 번 와도 산 줄은 하나(T-1769)
  await db.query(
    `INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id, special_room_id, second_membership_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (timetable_id, classroom_id, weekday, period) WHERE deleted_at IS NULL
     DO UPDATE SET subject_id = EXCLUDED.subject_id, membership_id = EXCLUDED.membership_id, special_room_id = EXCLUDED.special_room_id,
                   second_membership_id = CASE WHEN $10::boolean THEN cell.second_membership_id ELSE EXCLUDED.second_membership_id END
     WHERE cell.org_id = EXCLUDED.org_id`,
    [...key, ...v, d.second_membership_id ?? null, keep2],
  );
}
const slotIn = z.object({ classroom_id: z.coerce.number().int().positive(), weekday: z.number().int().min(1).max(7), period: z.number().int().min(1).max(CEIL.periods) });
const pairIn = z.object({ from: slotIn, to: slotIn });
// 옛 꼴 {from,to}(한 쌍) 도 새 꼴 {pairs:[…]}(최대 둘 — 이 선생님의 두 수업 서로 바꾸기) 도 받는다
const swapIn = z.union([pairIn, z.object({ pairs: z.array(pairIn).min(1).max(2) })]).transform((v) => ({ pairs: 'pairs' in v ? v.pairs : [v] }));
const CELL_COLS = 'classroom_id, weekday, period, subject_id, membership_id, second_membership_id, special_room_id';
const REFS = {
  classroom_id: `SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  subject_id: `SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  membership_id: `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  second_membership_id: `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  special_room_id: `SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
};

// 칸이 가리키는 값이 이 기관 것인가 — 반은 시안의 학기 것만(T-1476 · 런15)
const refOk = async (db, k, id, orgId, tt) => (await db.query(k === 'classroom_id' ? `${REFS[k]} AND term_id = $3` : REFS[k], k === 'classroom_id' ? [id, orgId, tt.term_id] : [id, orgId])).rows[0];

export function timetablesRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const edit = requireOrgAction('timetable.edit');
  // 생성 재료 · 생성 시안 저장 · 복제 · 삭제 · 확정 (/:tid 보다 먼저 — /timetables/generated 를 잡게)
  r.use(generateRouter(pool));

  const myMembership = async (req) =>
    (await pool.query(`SELECT id, guide_done FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0];
  const teacherOk = async (mid, orgId, tt) => (await pool.query(
    `SELECT 1 FROM membership m WHERE m.id = $1 AND m.org_id = $2 AND m.deleted_at IS NULL AND m.role <> $5
        AND (m.status = $6
          OR EXISTS (SELECT 1 FROM cell c WHERE c.timetable_id = $3 AND c.deleted_at IS NULL AND $1 IN (c.membership_id, c.second_membership_id))
          OR EXISTS (SELECT 1 FROM teaching_load l WHERE l.org_id = $2 AND l.term_id = $4 AND l.deleted_at IS NULL AND $1 IN (l.membership_id, l.second_membership_id)))`,
    [mid, orgId, tt.id, tt.term_id, ROLE.SYSADMIN, MEMBER_STATUS.ACTIVE])).rowCount > 0;
  const getTt = async (req) => {
    const tid = id.safeParse(req.params.tid);
    if (!tid.success) return null;
    return (await pool.query(`SELECT id, term_id, name, status FROM timetable WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND ($3::boolean OR status = $4)`, [tid.data, req.orgId, ...draftParams(req)])).rows[0] ?? null;
  };
  const cellsOf = async (orgId, ttId) =>
    (await pool.query(`SELECT ${CELL_COLS} FROM cell WHERE org_id = $1 AND timetable_id = $2 AND deleted_at IS NULL`, [orgId, ttId])).rows;
  async function mineOf(req, tt) {
    const me = await myMembership(req);
    return (await pool.query(
      `SELECT c.weekday, c.period, c.classroom_id, cl.grade, cl.class_no, s.name AS subject, sr.name AS room,
              (c.membership_id IS DISTINCT FROM $3) AS second
         FROM cell c JOIN classroom cl ON cl.id = c.classroom_id
         LEFT JOIN subject s ON s.id = c.subject_id LEFT JOIN special_room sr ON sr.id = c.special_room_id
        WHERE c.org_id = $1 AND c.timetable_id = $2 AND (c.membership_id = $3::bigint OR c.second_membership_id = $3::bigint) AND c.deleted_at IS NULL ORDER BY c.weekday, c.period`,
      [req.orgId, tt.id, me?.id ?? -1],
    )).rows;
  }
  const hasRoomsOf = async (req) => (await pool.query(`SELECT 1 FROM special_room WHERE org_id = $1 AND deleted_at IS NULL LIMIT 1`, [req.orgId])).rowCount > 0; // 내 시간표 장소 줄 — 특별실이 하나도 없는 학교는 안 보임
  // 내가 맡은 보결(오늘부터) — 내 시간표에 그 날·교시 칸으로 보인다
  // ?weekFrom=&weekTo=(YYYY-MM-DD)가 오면 그 범위(지난 주 포함), 없으면 오늘부터 — 화면이 다른 주로 넘겨 볼 때 그 주의 보결을 받는다
  const dayQ = (v) => (isRealDate(v) ? String(v) : null);
  // 주 범위 상한(T-1769) — 바른 weekFrom 엔 바른 weekTo 가 있어야 하고 6주(42일) 안. 끝 없는 범위·날짜마다 질의(N+1)를 막는다.
  // 틀린 꼴 날짜(2026-13-45·abc)는 「오늘」로 떨구지 않고 400 으로 거절한다(T-1782 메인 판정) — 둘 다 안 오면 오늘부터
  const SPAN_DAYS = 42;
  const badDates = (q) => {
    if (q.weekFrom === undefined && q.weekTo === undefined) return false;
    if (!isRealDate(q.weekFrom)) return true;
    if (!isRealDate(q.weekTo)) return true;
    const span = (Date.parse(`${q.weekTo}T00:00:00Z`) - Date.parse(`${q.weekFrom}T00:00:00Z`)) / 86400000;
    return span < 0 || span > SPAN_DAYS;
  };
  const dateGuard = (req, res, next) => (badDates(req.query) ? fail(res, 400, 'common.err.bad_input') : next());
  async function takenSubsOf(req) {
    const me = await myMembership(req);
    if (!me) return [];
    const from = dayQ(req.query.weekFrom) ?? todayKST();
    const to = dayQ(req.query.weekTo);
    const rows = (await pool.query(
      `SELECT s.id, to_char(s.on_date,'YYYY-MM-DD') AS on_date, s.period, s.classroom_id, cl.grade, cl.class_no, am.name AS absent_name
         FROM substitute s JOIN membership am ON am.id = s.absent_membership_id LEFT JOIN classroom cl ON cl.id = s.classroom_id
        WHERE s.org_id = $1 AND s.taken_membership_id = $2 AND s.status = '${SUBSTITUTE_STATUS.TAKEN}' AND s.deleted_at IS NULL AND s.on_date >= $3::date AND ($4::date IS NULL OR s.on_date <= $4::date)
        ORDER BY s.on_date, s.period, s.id`, [req.orgId, me.id, from, to])).rows;
    const subjects = new Map();
    for (const date of new Set(rows.map((x) => x.on_date))) {
      const att = await appliedTimetable(pool, req.orgId, date);
      if (!att) continue;
      const wd = ((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
      for (const c of (await pool.query(`SELECT c.classroom_id, c.period, sj.name FROM cell c LEFT JOIN subject sj ON sj.id = c.subject_id WHERE c.org_id = $1 AND c.timetable_id = $2 AND c.weekday = $3 AND c.deleted_at IS NULL`, [req.orgId, att.id, wd])).rows) subjects.set(`${date}:${c.classroom_id}:${c.period}`, c.name);
    }
    return rows.map((x) => ({ ...x, subject: subjects.get(`${x.on_date}:${x.classroom_id}:${x.period}`) ?? null }));
  }
  // 위반을 다시 세어 저장하고, 수위를 붙여 돌려준다
  async function recheck(orgId, tt) {
    const raw = await findOverlapsFor(pool, orgId, await cellsOf(orgId, tt.id));
    await pool.query(`UPDATE timetable SET violations = $3 WHERE id = $1 AND org_id = $2`, [tt.id, orgId, JSON.stringify(raw)]);
    const levels = await getRuleLevels(pool, orgId);
    const extra = tt.status === TIMETABLE_STATUS.CONFIRMED ? [{ rule: 'edit_confirmed', detail: t('operations.sub_warn.edit_confirmed') }] : [];
    return { levels, violations: applyLevels(levels, [...raw, ...extra]) };
  }

  r.get('/timetables', view, async (req, res, next) => {
    try {
      const { rows } = await pool.query(`SELECT id, name, status, starts_on, ends_on, created_at FROM timetable WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND ($3::boolean OR status = $4) ORDER BY id DESC`, [req.orgId, await scopeTermId(pool, req), ...draftParams(req)]);
      res.json(rows);
    } catch (e) { next(e); }
  });

  r.post('/timetables', edit, async (req, res, next) => {
    try {
      const p = z.object({ name: z.string().trim().min(1).max(60) }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const t = await currentTerm(pool, req.orgId);
      const me = await myMembership(req);
      const { rows } = await pool.query(
        `INSERT INTO timetable (org_id, term_id, name, created_by) VALUES ($1,$2,$3,$4) RETURNING id, name, status`,
        [req.orgId, t.id, p.data.name, me?.id ?? null],
      );
      res.status(201).json(rows[0]);
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  // 오늘(또는 ?date=) 적용 중인 확정본 — 규칙은 server/applied.js 한 곳(/:tid 보다 먼저)
  const dateQ = (req) => (isRealDate(req.query.date) ? req.query.date : undefined);
  r.get('/timetables/applied', view, dateGuard, async (req, res, next) => {
    try { res.json({ timetable: await appliedTimetable(pool, req.orgId, dateQ(req)) }); } catch (e) { next(e); }
  });
  // 내 시간표(적용 중인 확정본 기준) — 확정본이 없으면 timetable: null · 칸 없음
  r.get('/timetables/applied/mine', view, dateGuard, async (req, res, next) => {
    try {
      const tt = await appliedTimetable(pool, req.orgId, dateQ(req));
      const substitutes = await takenSubsOf(req);
      if (!tt) return res.json({ timetable: null, cells: [], substitutes });
      res.json({ timetable: tt, cells: await mineOf(req, tt), substitutes });
    } catch (e) { next(e); }
  });

  // 격자에 필요한 것 한 번에: 시간표 · 칸 · 반 · 교과 · 교사 · 특별실 · 교시 · 위반
  r.get('/timetables/:tid', view, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const o = req.orgId;
      const q = async (sql, p = [o]) => (await pool.query(sql, p)).rows;
      await ensureDefaultSubjects(pool, o); // 교과 탭을 안 거쳐도 격자 목록에 기본 교과가 있게
      const levels = await getRuleLevels(pool, o);
      const raw = await findOverlapsFor(pool, o, await cellsOf(o, tt.id));
      res.json({
        timetable: tt,
        cells: await cellsOf(o, tt.id),
        classrooms: await q(`SELECT id, grade, class_no, student_count FROM classroom WHERE org_id = $1 AND term_id = ${Number(tt.term_id)} AND deleted_at IS NULL ORDER BY grade, class_no`),
        subjects: await q(`SELECT id, name, short_name FROM subject WHERE org_id = $1 AND deleted_at IS NULL ORDER BY is_default DESC, id`),
        teachers: await q(`SELECT m.id, m.name FROM membership m WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.role <> '${ROLE.SYSADMIN}' ORDER BY m.name`),
        inactive_teachers: await inactiveMembers(pool, o, req), // 재직 아닌 소속(이름·상태) — 담당 비었음 표시용
        rooms: await q(`SELECT id, name, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
        periods: (await q(`SELECT period_config FROM org WHERE id = $1`))[0]?.period_config ?? {},
        levels,
        violations: applyLevels(levels, raw),
      });
    } catch (e) { next(e); }
  });

  // 칸 하나 저장 — 세 값이 모두 비면 칸을 비운다(되돌리기도 이 경로). 겹쳐도 저장한다.
  r.put('/timetables/:tid/cells', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const p = cellIn.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const d = p.data;
      for (const k of Object.keys(REFS)) {
        if (d[k] && !(await refOk(pool, k, d[k], req.orgId, tt))) return notFound(res);
      }
      // 교사는 격자 목록과 같게 — 시스템관리자 ⛔ · 재직 아님은 이 시안 칸이나 이 학기 시수 줄에 이미 걸린 사람만(되돌리기·담당 비었음 칸 고치기, T-1769)
      for (const k of ['membership_id', 'second_membership_id']) {
        if (d[k] && !(await teacherOk(d[k], req.orgId, tt))) return notFound(res);
      }
      const cfg = await loadConfig(pool, req.orgId);
      const empty = !d.subject_id && !d.membership_id && !d.special_room_id && !d.second_membership_id;
      if (!empty && d.weekday > cfg.weekdays.length) return fail(res, 400, 'common.err.bad_input'); // 학교 요일 밖 칸은 비우기만 된다
      await saveCell(pool, req.orgId, tt.id, d);
      if (tt.status === TIMETABLE_STATUS.CONFIRMED) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.edit_confirmed', table: 'timetable', rowId: tt.id, after: { name: tt.name, classroom_id: d.classroom_id, weekday: d.weekday, period: d.period } });
      const w = limitWarnings(cfg, { periods: d.period });
      res.json(withWarnings({ ok: true, ...(await recheck(req.orgId, tt)) }, w));
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  // 두 칸 맞바꾸기 — 트랜잭션 한 번(중간에 끊겨도 한 칸만 옮겨지지 않는다)
  r.post('/timetables/:tid/cells/swap', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const p = swapIn.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const { pairs } = p.data;
      for (const x of pairs.flatMap((q) => [q.from, q.to])) {
        if (!(await refOk(pool, 'classroom_id', x.classroom_id, req.orgId, tt))) return notFound(res);
      }
      const db = await pool.connect();
      try {
        await db.query('BEGIN');
        const read = async (x) =>
          (await db.query(
            `SELECT subject_id, membership_id, second_membership_id, special_room_id FROM cell
              WHERE org_id = $1 AND timetable_id = $2 AND classroom_id = $3 AND weekday = $4 AND period = $5 AND deleted_at IS NULL FOR UPDATE`,
            [req.orgId, tt.id, x.classroom_id, x.weekday, x.period],
          )).rows[0] ?? {};
        for (const { from, to } of pairs) { // 한 거래 안에서 쌍을 차례로 — 어느 하나가 실패하면 롤백으로 전부 안 바뀐다
          const a = await read(from);
          const b = await read(to);
          await saveCell(db, req.orgId, tt.id, { ...to, subject_id: a.subject_id, membership_id: a.membership_id, second_membership_id: a.second_membership_id ?? null, special_room_id: a.special_room_id });
          await saveCell(db, req.orgId, tt.id, { ...from, subject_id: b.subject_id, membership_id: b.membership_id, second_membership_id: b.second_membership_id ?? null, special_room_id: b.special_room_id });
        }
        await db.query('COMMIT');
      } catch (e) {
        await db.query('ROLLBACK').catch(() => {});
        throw e;
      } finally {
        db.release();
      }
      if (tt.status === TIMETABLE_STATUS.CONFIRMED) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.edit_confirmed', table: 'timetable', rowId: tt.id, after: { name: tt.name, swap: true } });
      const w = limitWarnings(await loadConfig(pool, req.orgId), { periods: Math.max(...pairs.flatMap((q) => [q.from.period, q.to.period])) });
      res.json(withWarnings({ ok: true, ...(await recheck(req.orgId, tt)) }, w));
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  // 내 시간표 — 내 칸만(교직원)
  r.get('/timetables/:tid/mine', view, dateGuard, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      res.json({ timetable: tt, cells: await mineOf(req, tt), substitutes: await takenSubsOf(req), has_rooms: await hasRoomsOf(req) });
    } catch (e) { next(e); }
  });

  // 처음 안내 — 닫았는지 읽고 쓰기(본인 것만)
  r.get('/me/guide', view, async (req, res, next) => {
    try { res.json({ done: !!(await myMembership(req))?.guide_done }); } catch (e) { next(e); }
  });
  r.put('/me/guide', view, async (req, res, next) => {
    try {
      const done = req.body?.done !== false;
      await pool.query(`UPDATE membership SET guide_done = $3 WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId, done]);
      res.json({ done });
    } catch (e) { next(e); }
  });
  return r;
}
