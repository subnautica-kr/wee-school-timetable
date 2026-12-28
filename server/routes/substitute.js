import express from 'express';
import { z } from 'zod';
import { isRealDate } from '../concurrent.js';
import { requireOrgAction } from '../guard.js';
import { can } from '../permissions.js';
import { audit } from '../audit.js';
import { seal, unseal } from '../seal.js';
import { rankCandidates, fairness, REASONS } from '../candidates.js';
import { currentTerm, termKeyOf } from './school.js';
import { CEIL, limitWarnings, loadConfig, withWarnings } from '../orgConfig.js';
import { appliedTimetable } from '../applied.js';
import { fail, failInput } from '../fail.js';
import { t } from '../../shared/text/index.js';
import { SUBSTITUTE_STATUS, MEMBER_STATUS, ROLE, PIN_TARGET, PIN_KIND, NOTIFY_KIND } from '../../shared/codes.js';
import { notify } from '../notify.js';
import { recordRows, recordXlsx, rangeOk } from '../export/subRecord.js';

// 보결: 올리기 · 후보(A~D·제외 사유) · 맡기(먼저 누른 한 명) · 형평성 · 관리자 강제 지정·해제.
// 후보 밖 사람이 맡아도 거부하지 않고 경고 목록으로 돌려준다(업무 규칙은 알림·경고).
const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isRealDate);
const idz = z.coerce.number().int().positive();
export const NO_PERIODS = t('operations.err.no_periods');
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const bad = (res, zerr) => (zerr ? failInput(res, zerr, { labels: LABELS }) : fail(res, 400, 'common.err.bad_input'));
// 칸 이름 → 문구 키(칸 라벨)
const LABELS = { on_date: 'common.field.date', absent_membership_id: 'common.field.absent', items: 'common.field.items', period: 'common.field.period', classroom_id: 'common.field.classroom', reason_kind: 'common.field.reason_kind', reason: 'common.field.reason', membership_id: 'common.field.who', outside_name: 'common.field.who' };
const slotKey = (x) => `${x.period}:${x.classroom_id == null ? 0 : Number(x.classroom_id)}`; // 한 교시에 두 반(합반·분반)도 따로 — 유일 색인(substitute_slot_uq)과 같은 꼴
const weekdayOf = (d) => ((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;

const createIn = z.object({
  on_date: DATE,
  absent_membership_id: idz.optional(), // 관리자만 — 없으면 본인
  all_day: z.boolean().optional(),
  items: z.array(z.object({ period: z.number().int().min(1).max(CEIL.periods), classroom_id: idz.nullable().optional() })).max(CEIL.periods).optional(),
  reason_kind: z.string().trim().max(20).nullable().optional(),
  reason: z.string().trim().max(500).nullable().optional(),
});
const assignIn = z.object({ membership_id: idz.optional(), outside_name: z.string().trim().min(1).max(40).optional() })
  .refine((v) => !!v.membership_id !== !!v.outside_name);

export function substituteRouter(pool, opts = {}) {
  const r = express.Router({ mergeParams: true });
  const own = requireOrgAction('substitute.own');

  const me = async (req) =>
    (await pool.query(`SELECT id FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0];
  const isAdmin = (req) => can(req.session.role, 'substitute.force');

  const SEL = `SELECT s.id, to_char(s.on_date,'YYYY-MM-DD') AS on_date, s.period, s.classroom_id, c.grade, c.class_no, s.reason_kind, s.reason_enc,
      s.status, s.all_day, s.grade_ab, s.absent_membership_id, am.name AS absent_name, s.taken_membership_id, tm.name AS taken_name, s.taken_outside_name
    FROM substitute s
    LEFT JOIN classroom c ON c.id = s.classroom_id
    JOIN membership am ON am.id = s.absent_membership_id
    LEFT JOIN membership tm ON tm.id = s.taken_membership_id`;
  // 사유 글은 관리자와 본인만 푼다 — 나머지에게는 열쇠 자체를 안 준다
  const present = (row, admin, myId) => {
    const { reason_enc, ...rest } = row;
    const may = admin || String(row.absent_membership_id) === String(myId);
    return { ...rest, mine: String(row.absent_membership_id) === String(myId), taken_by_me: row.taken_membership_id != null && String(row.taken_membership_id) === String(myId), reason: may ? unseal(reason_enc) : undefined, has_reason: !!reason_enc };
  };
  const getOne = async (req) => {
    const sid = idz.safeParse(req.params.sid);
    if (!sid.success) return null;
    return (await pool.query(`${SEL} WHERE s.id = $1 AND s.org_id = $2 AND s.deleted_at IS NULL`, [sid.data, req.orgId])).rows[0] ?? null;
  };
  const refOk = async (sql, id, orgId) => !id || !!(await pool.query(sql, [id, orgId])).rows[0];
  const MEM = `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND status = '${MEMBER_STATUS.ACTIVE}'`;

  // 그 날 적용되는 확정 시간표
  async function activeTimetable(orgId, date) {
    return appliedTimetable(pool, orgId, date); // 규칙 한 곳: server/applied.js
  }

  // 그 날 그 사람의 수업 칸(적용 중인 확정본 · 둘째 교사 칸은 기관 설정에 따라) — 결강 올리기의 「고를 수 있는 것」
  async function lessonsFor(orgId, membershipId, date) {
    const tt = await activeTimetable(orgId, date);
    if (!tt) return [];
    const withSecond = (await loadConfig(pool, orgId)).secondTeacher.inSubstitute !== false; // 기관 설정: 둘째 교사로만 든 칸도 결강에 넣나
    return (await pool.query(
      `SELECT c.period, c.classroom_id, cl.grade, cl.class_no, sj.name AS subject FROM cell c
         JOIN classroom cl ON cl.id = c.classroom_id LEFT JOIN subject sj ON sj.id = c.subject_id
        WHERE c.org_id = $1 AND c.timetable_id = $2 AND (c.membership_id = $3 OR ($5::boolean AND c.second_membership_id = $3)) AND c.weekday = $4 AND c.deleted_at IS NULL ORDER BY c.period, c.classroom_id`,
      [orgId, tt.id, membershipId, weekdayOf(date), withSecond])).rows.map((x) => ({ ...x, classroom_id: Number(x.classroom_id) }));
  }

  // 결강 줄에 과목을 붙인다 — 그 날 적용 시간표의 같은 반·교시 칸에서
  async function withSubject(orgId, rows) {
    const maps = new Map();
    for (const date of new Set(rows.map((x) => x.on_date))) {
      const tt = await activeTimetable(orgId, date);
      const m = new Map();
      if (tt) {
        for (const c of (await pool.query(`SELECT c.classroom_id, c.period, sj.name FROM cell c LEFT JOIN subject sj ON sj.id = c.subject_id WHERE c.org_id = $1 AND c.timetable_id = $2 AND c.weekday = $3 AND c.deleted_at IS NULL`, [orgId, tt.id, weekdayOf(date)])).rows) m.set(`${c.classroom_id}:${c.period}`, c.name);
      }
      maps.set(date, m);
    }
    return rows.map((x) => ({ ...x, subject: x.classroom_id ? maps.get(x.on_date)?.get(`${x.classroom_id}:${x.period}`) ?? null : null }));
  }

  // 알림 — 받는 사람은 소속 번호로 찾는다(계정이 없으면 건너뜀)
  const userOf = async (membershipId) => (membershipId ? (await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [membershipId])).rows[0]?.user_id ?? null : null);
  const nameOf = async (membershipId) => (await pool.query(`SELECT name FROM membership WHERE id = $1`, [membershipId])).rows[0]?.name ?? '';
  const roomOf = (s) => (s.grade ? `${s.grade}-${s.class_no}` : '');
  const sendTo = async (req, membershipId, kind, key, vars) => {
    const userId = await userOf(membershipId);
    if (userId == null) return;
    await notify(pool, { userId, orgId: req.orgId, kind, text: t(key, vars).replace(/\s+/g, ' ').trim(), link: 'tab:sub' });
  };

  // 그 날짜가 든 학기(학기 시작 달은 기관 설정 · termKeyOf). 그 학기 줄이 아직 없으면 지금 학기 — 미래 학기 줄을 여기서 만들지 않는다(만들면 「지금 학기」가 바뀐다)
  async function termOn(orgId, date) {
    const { year, semester } = termKeyOf(await loadConfig(pool, orgId), new Date(`${date}T12:00:00+09:00`));
    const row = (await pool.query(`SELECT id FROM term WHERE org_id = $1 AND year = $2 AND semester = $3 AND deleted_at IS NULL ORDER BY id DESC LIMIT 1`, [orgId, year, semester])).rows[0];
    return row ?? currentTerm(pool, orgId);
  }

  async function candidatesFor(orgId, s) {
    const tt = await activeTimetable(orgId, s.on_date);
    const weekday = weekdayOf(s.on_date);
    const N = (v) => (v == null ? v : Number(v));
    const cells = tt ? (await pool.query(`SELECT classroom_id, weekday, period, subject_id, membership_id, second_membership_id FROM cell WHERE org_id = $1 AND timetable_id = $2 AND deleted_at IS NULL`, [orgId, tt.id])).rows.map((c) => ({ ...c, classroom_id: N(c.classroom_id), membership_id: N(c.membership_id), second_membership_id: c.second_membership_id == null ? null : N(c.second_membership_id) })) : [];
    const members = (await pool.query(
      `SELECT m.id, m.name, m.duty, (SELECT json_build_object('id', c.id, 'grade', c.grade) FROM classroom c WHERE c.homeroom_membership_id = m.id AND c.deleted_at IS NULL LIMIT 1) AS homeroom
       FROM membership m
       WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.role IN ('${ROLE.ORG_ADMIN}','${ROLE.STAFF}')`, [orgId])).rows.map((m) => ({ ...m, id: N(m.id) }));
    const periodConfig = (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0]?.period_config ?? {};
    const day = (await pool.query(
      `SELECT absent_membership_id AS a, period, all_day, taken_membership_id AS t, status FROM substitute
       WHERE org_id = $1 AND on_date = $2::date AND deleted_at IS NULL AND status <> '${SUBSTITUTE_STATUS.CANCELLED}'`, [orgId, s.on_date])).rows;
    const absentIds = new Set(day.filter((d) => d.all_day || d.period === s.period).map((d) => N(d.a)));
    const takenIds = new Set(day.filter((d) => d.status === SUBSTITUTE_STATUS.TAKEN && d.period === s.period && d.t).map((d) => N(d.t)));
    const pins = (await pool.query(`SELECT target_id, weekday, period FROM pin WHERE org_id = $1 AND target_kind = '${PIN_TARGET.TEACHER}' AND kind = '${PIN_KIND.BAN}' AND term_id = $2 AND deleted_at IS NULL`, [orgId, (await termOn(orgId, s.on_date)).id])).rows.map((p) => ({ ...p, target_id: Number(p.target_id) }));
    return {
      tt: !!tt,
      ...rankCandidates({ config: await loadConfig(pool, orgId), weekday, period: s.period, periodConfig, cells, members, absentIds, pins, takenIds, takeCounts: await termTakeCounts(orgId), exclude: new Set([N(s.absent_membership_id)]) }),
    };
  }

  // 이번 학기에 맡은 횟수(명단 사람별)
  async function termTakeCounts(orgId) {
    const t = await currentTerm(pool, orgId);
    const rows = (await pool.query(
      `SELECT taken_membership_id AS id, count(*)::int AS n FROM substitute WHERE org_id = $1 AND term_id = $2 AND status = '${SUBSTITUTE_STATUS.TAKEN}' AND deleted_at IS NULL AND taken_membership_id IS NOT NULL GROUP BY 1`, [orgId, t.id])).rows;
    return new Map(rows.map((x) => [Number(x.id), x.n]));
  }

  // 목록 — 기간으로 거른다
  r.get('/substitutes', own, async (req, res, next) => {
    try {
      const q = z.object({ from: DATE.optional(), to: DATE.optional(), status: z.enum(Object.values(SUBSTITUTE_STATUS)).optional() }).safeParse(req.query);
      if (!q.success) return bad(res);
      const m = await me(req);
      const { rows } = await pool.query(
        `${SEL} WHERE s.org_id = $1 AND s.deleted_at IS NULL AND ($2::date IS NULL OR s.on_date >= $2::date) AND ($3::date IS NULL OR s.on_date <= $3::date) AND ($4::text IS NULL OR s.status = $4)
         ORDER BY s.on_date DESC, s.period, s.id LIMIT 500`, [req.orgId, q.data.from ?? null, q.data.to ?? null, q.data.status ?? null]);
      res.json({ me: m?.id ?? null, reasons: REASONS, has_timetable: !!(await activeTimetable(req.orgId)), rows: (await withSubject(req.orgId, rows)).map((x) => present(x, isAdmin(req), m?.id)) });
    } catch (e) { next(e); }
  });

  // 기록 — 기간으로 본 보결 표(관리자). 줄 만들기는 export/subRecord.js 한 곳 · 사유 글 없음 · LIMIT 없음
  const flag = z.enum(['1', '0']).optional().transform((v) => v === '1');
  r.get('/substitutes/record', requireOrgAction('substitute.record'), async (req, res, next) => {
    try {
      const q = z.object({ from: DATE, to: DATE, open: flag, cancelled: flag, hide_entered: flag, who: z.string().trim().max(40).optional() }).safeParse(req.query);
      if (!q.success) return bad(res, q.error);
      if (!rangeOk(q.data.from, q.data.to)) return fail(res, 400, 'operations.err.sub_rec_range');
      const rows = await recordRows(pool, req.orgId, { from: q.data.from, to: q.data.to, open: q.data.open, cancelled: q.data.cancelled, hideEntered: q.data.hide_entered, who: q.data.who });
      res.json({ from: q.data.from, to: q.data.to, count: rows.length, rows });
    } catch (e) { next(e); }
  });

  // 같은 쿼리·같은 권한 — 줄은 recordRows 한 곳에서만(화면 응답과 줄 수가 구조로 같다)
  r.get('/substitutes/record.xlsx', requireOrgAction('substitute.record'), async (req, res, next) => {
    try {
      const q = z.object({ from: DATE, to: DATE, open: flag, cancelled: flag, hide_entered: flag, who: z.string().trim().max(40).optional() }).safeParse(req.query);
      if (!q.success) return bad(res, q.error);
      if (!rangeOk(q.data.from, q.data.to)) return fail(res, 400, 'operations.err.sub_rec_range');
      const rows = await recordRows(pool, req.orgId, { from: q.data.from, to: q.data.to, open: q.data.open, cancelled: q.data.cancelled, hideEntered: q.data.hide_entered, who: q.data.who });
      res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(t('operations.sub_rec.xlsx_file', { 시작: q.data.from, 끝: q.data.to }))}`);
      res.send(await recordXlsx(rows));
    } catch (e) { next(e); }
  });

  // 입력함 표시 켜기·풀기 — 이미 그 상태면 아무것도 안 바꾸고 기록도 안 남긴다
  r.post('/substitutes/:sid/entered', requireOrgAction('substitute.record'), async (req, res, next) => {
    try {
      const s = await getOne(req);
      if (!s) return notFound(res); // 남의 기관 줄·없는 번호는 본문 검사보다 먼저 404
      const p = z.object({ on: z.boolean() }).safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      const up = await pool.query(
        p.data.on
          ? `UPDATE substitute SET entered_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND entered_at IS NULL RETURNING entered_at`
          : `UPDATE substitute SET entered_at = NULL WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND entered_at IS NOT NULL RETURNING entered_at`,
        [s.id, req.orgId]);
      // 동작 이름은 리터럴로 — 삼항이면 이름표 검사(audit-labels)가 못 긁는다
      if (up.rowCount && p.data.on) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'substitute.entered', table: 'substitute', rowId: s.id, after: { on_date: s.on_date } });
      if (up.rowCount && !p.data.on) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'substitute.entered_off', table: 'substitute', rowId: s.id, after: { on_date: s.on_date } });
      const now = (await pool.query(`SELECT entered_at FROM substitute WHERE id = $1`, [s.id])).rows[0]?.entered_at ?? null;
      res.json({ ok: true, entered: now != null, entered_at: now ? new Date(now).toISOString() : null });
    } catch (e) { next(e); }
  });

  // 형평성 — 「안 간 사람」부터. 한 번도 안 간 사람도 0 으로
  r.get('/substitutes/fairness', own, async (req, res, next) => {
    try {
      const t = await currentTerm(pool, req.orgId);
      const members = (await pool.query(
        `SELECT m.id, m.name FROM membership m
         WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.role IN ('${ROLE.ORG_ADMIN}','${ROLE.STAFF}') AND m.duty IS NOT NULL`, [req.orgId])).rows;
      const takes = (await pool.query(
        `SELECT taken_membership_id AS membership_id, taken_outside_name AS outside_name, to_char(on_date,'YYYY-MM-DD') AS on_date FROM substitute
         WHERE org_id = $1 AND term_id = $2 AND status = '${SUBSTITUTE_STATUS.TAKEN}' AND deleted_at IS NULL`, [req.orgId, t.id])).rows.map((x) => ({ ...x, membership_id: x.membership_id && Number(x.membership_id) }));
      res.json({ term_id: t.id, rows: fairness(members.map((x) => ({ ...x, id: Number(x.id) })), takes) });
    } catch (e) { next(e); }
  });

  // 그 날 내 수업 칸 — 결강 올리기에서 고르는 목록(이미 올린 교시는 표시). 관리자는 membership_id 로 남의 것도
  r.get('/substitutes/lessons', own, async (req, res, next) => {
    try {
      const q = z.object({ date: DATE, membership_id: idz.optional() }).safeParse(req.query);
      if (!q.success) return bad(res);
      const m = await me(req);
      if (!m) return notFound(res);
      let who = m.id;
      if (q.data.membership_id && Number(q.data.membership_id) !== Number(m.id)) {
        if (!isAdmin(req)) return notFound(res);
        if (!(await refOk(MEM, q.data.membership_id, req.orgId))) return notFound(res);
        who = q.data.membership_id;
      }
      const posted = new Set((await pool.query(
        `SELECT period, classroom_id FROM substitute WHERE org_id = $1 AND absent_membership_id = $2 AND on_date = $3::date AND deleted_at IS NULL AND status <> '${SUBSTITUTE_STATUS.CANCELLED}'`, [req.orgId, who, q.data.date])).rows.map(slotKey));
      res.json({ has_timetable: !!(await activeTimetable(req.orgId, q.data.date)), rows: (await lessonsFor(req.orgId, who, q.data.date)).map((x) => ({ ...x, posted: posted.has(slotKey(x)) })) });
    } catch (e) { next(e); }
  });

  // 올리기 — 본인 결강(관리자는 남의 것도). 종일이면 그 날 그 사람의 칸 전부. 고르는 교시는 그 날 그 사람의 수업이어야 한다
  r.post('/substitutes', own, async (req, res, next) => {
    try {
      const p = createIn.safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      const d = p.data;
      const m = await me(req);
      if (!m) return notFound(res);
      let absent = m.id;
      if (d.absent_membership_id && Number(d.absent_membership_id) !== Number(m.id)) {
        if (!isAdmin(req)) return notFound(res);
        if (!(await refOk(MEM, d.absent_membership_id, req.orgId))) return notFound(res);
        absent = d.absent_membership_id;
      }
      const term = await termOn(req.orgId, d.on_date);
      for (const it of d.items ?? []) {
        if (it.classroom_id && !(await refOk(`SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, it.classroom_id, req.orgId))) return notFound(res); // 남의 기관 반은 404
      }
      const lessons = await lessonsFor(req.orgId, absent, d.on_date);
      const items = [];
      if (d.all_day) items.push(...lessons);
      else {
        for (const it of d.items ?? []) {
          const hit = lessons.find((l) => l.period === it.period && (!it.classroom_id || l.classroom_id === Number(it.classroom_id)));
          if (!hit) return fail(res, 400, 'operations.err.sub_bad_period', { 날짜: d.on_date, 교시: it.period });
          if (!items.includes(hit)) items.push(hit);
        }
      }
      if (!items.length) return fail(res, 400, (await activeTimetable(req.orgId, d.on_date)) ? 'operations.err.no_periods' : 'operations.err.sub_no_timetable');
      const enc = seal(d.reason);
      const made = [];
      const dup = [];
      // 이미 올린 교시(종일·교시 고르기 어느 쪽이든)와 겹치면 두 줄을 만들지 않는다
      const had = new Set((await pool.query(`SELECT period, classroom_id FROM substitute WHERE org_id = $1 AND absent_membership_id = $2 AND on_date = $3::date AND deleted_at IS NULL AND status <> '${SUBSTITUTE_STATUS.CANCELLED}'`, [req.orgId, absent, d.on_date])).rows.map(slotKey));
      for (const it of items) {
        if (had.has(slotKey(it))) { dup.push(it.period); continue; }
        const ins = await pool.query(
          `INSERT INTO substitute (org_id, term_id, absent_membership_id, on_date, period, classroom_id, reason_kind, reason_enc, all_day)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING RETURNING id`,
          [req.orgId, term.id, absent, d.on_date, it.period, it.classroom_id ?? null, d.reason_kind ?? null, enc, !!d.all_day]);
        if (ins.rows[0]) made.push(ins.rows[0].id); else dup.push(it.period);
      }
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'substitute.create', table: 'substitute', rowId: made[0] ?? null, after: { on_date: d.on_date, ids: made, by_membership_id: Number(m.id), for_membership_id: Number(absent) } });
      if (made.length && !isAdmin(req)) await notify(pool, { orgId: req.orgId, kind: NOTIFY_KIND.SUB_POSTED, text: t('notify.sub.posted', { 이름: await nameOf(absent), 날짜: d.on_date, 건수: made.length }), link: 'tab:sub' });
      res.status(made.length ? 201 : 409).json(withWarnings({ ids: made, duplicate_periods: dup, ...(made.length ? {} : { error: t('operations.err.sub_all_posted'), code: 'operations.err.sub_all_posted' }) }, limitWarnings(await loadConfig(pool, req.orgId), { periods: Math.max(0, ...items.map((i) => i.period)) })));
    } catch (e) { next(e); }
  });

  r.get('/substitutes/:sid/candidates', own, async (req, res, next) => {
    try {
      const s = await getOne(req);
      if (!s) return notFound(res);
      const c = await candidatesFor(req.orgId, s);
      const counts = await termTakeCounts(req.orgId);
      res.json({ substitute: present(s, isAdmin(req), (await me(req))?.id), ...c, candidates: c.candidates.map((x) => ({ ...x, take_count: counts.get(Number(x.membership_id)) ?? 0 })) });
    } catch (e) { next(e); }
  });

  // 맡기 — 승인 없이 바로 확정. 한 조각짜리 조건부 UPDATE 라 동시에 눌러도 먼저 든 한 명만 성공한다
  async function claim(req, res, next, { membershipId, outsideName, allowReassign }) {
    try {
      const s = await getOne(req);
      if (!s) return notFound(res);
      if (membershipId && Number(membershipId) === Number(s.absent_membership_id)) return fail(res, 409, 'operations.err.sub_self_take');
      let grade = null;
      let warnings = [];
      if (membershipId) {
        const c = await candidatesFor(req.orgId, s);
        grade = c.candidates.find((x) => x.membership_id === membershipId)?.grade ?? null;
        const ex = c.excluded.find((x) => x.membership_id === membershipId);
        if (ex) warnings.push({ code: ex.code, detail: ex.reason });
        const cand = c.candidates.find((x) => x.membership_id === membershipId);
        if (cand?.warn) warnings.push({ code: cand.warn.code, detail: cand.warn.detail });
        if (c.candidates.find((x) => x.membership_id === membershipId)?.taken) warnings.push({ code: 'taken', detail: t('operations.sub_warn.taken') });
        if (!c.tt) warnings.push({ code: 'no_timetable', detail: t('operations.sub_warn.no_timetable') });
      }
      const up = await pool.query(
        `UPDATE substitute SET status = '${SUBSTITUTE_STATUS.TAKEN}', taken_membership_id = $3, taken_outside_name = $4, grade_ab = $5,
           entered_at = CASE WHEN taken_membership_id IS NOT DISTINCT FROM $3::bigint AND taken_outside_name IS NOT DISTINCT FROM $4::text THEN entered_at ELSE NULL END
         WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND status = ANY($6)
         RETURNING id`,
        [s.id, req.orgId, membershipId ?? null, outsideName ?? null, grade, allowReassign ? [SUBSTITUTE_STATUS.OPEN, SUBSTITUTE_STATUS.TAKEN] : [SUBSTITUTE_STATUS.OPEN]]);
      if (!up.rowCount) {
        const now = (await pool.query(`SELECT status FROM substitute WHERE id = $1 AND org_id = $2`, [s.id, req.orgId])).rows[0]?.status;
        return fail(res, 409, now === SUBSTITUTE_STATUS.CANCELLED ? 'operations.err.sub_cancelled' : 'operations.err.sub_taken');
      }
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: allowReassign ? 'substitute.assign' : 'substitute.take', table: 'substitute', rowId: s.id, before: { status: s.status, taken: s.taken_membership_id ?? s.taken_outside_name }, after: { taken: membershipId ?? outsideName, grade } });
      const when = { 날짜: s.on_date, 교시: s.period, 반: roomOf(s) };
      if (allowReassign) {
        const actor = await me(req);
        const mine = (id) => actor && Number(actor.id) === Number(id);
        if (membershipId) await sendTo(req, membershipId, NOTIFY_KIND.SUB_ASSIGNED, 'notify.sub.assigned', when);
        // 먼저 맡았던 분께(같은 분께 다시 지정이거나 본인이 바꾼 것이면 안 알림)
        if (s.taken_membership_id && Number(s.taken_membership_id) !== Number(membershipId) && !mine(s.taken_membership_id)) await sendTo(req, s.taken_membership_id, NOTIFY_KIND.SUB_RELEASED, 'notify.sub.moved', when);
        // 결강을 올린 분께 누가 오는지(본인이 지정한 것이면 안 알림)
        if (!mine(s.absent_membership_id)) await sendTo(req, s.absent_membership_id, NOTIFY_KIND.SUB_TAKEN, 'notify.sub.taken', { ...when, 이름: membershipId ? await nameOf(membershipId) : outsideName });
      }
      else await sendTo(req, s.absent_membership_id, NOTIFY_KIND.SUB_TAKEN, 'notify.sub.taken', { ...when, 이름: await nameOf(membershipId) });
      res.json({ ok: true, grade, warnings });
    } catch (e) { next(e); }
  }

  r.post('/substitutes/:sid/take', own, async (req, res, next) => {
    try {
      const m = await me(req);
      if (!m) return notFound(res);
      return claim(req, res, next, { membershipId: Number(m.id) });
    } catch (e) { next(e); }
  });

  // 관리자 강제 지정(명단 사람 또는 명단 밖 이름 · 이미 맡은 건도 바꾼다)
  r.post('/substitutes/:sid/assign', requireOrgAction('substitute.force'), async (req, res, next) => {
    try {
      const p = assignIn.safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      if (p.data.membership_id && !(await refOk(MEM, p.data.membership_id, req.orgId))) return notFound(res);
      return claim(req, res, next, { membershipId: p.data.membership_id, outsideName: p.data.outside_name, allowReassign: true });
    } catch (e) { next(e); }
  });

  // 해제 — 관리자 또는 맡은 본인
  r.post('/substitutes/:sid/release', own, async (req, res, next) => {
    try {
      const s = await getOne(req);
      if (!s) return notFound(res);
      const m = await me(req);
      if (!isAdmin(req) && !(m && s.taken_membership_id === m.id)) return notFound(res);
      const up = await pool.query(
        `UPDATE substitute SET status = '${SUBSTITUTE_STATUS.OPEN}', taken_membership_id = NULL, taken_outside_name = NULL, grade_ab = NULL, entered_at = NULL WHERE id = $1 AND org_id = $2 AND status = '${SUBSTITUTE_STATUS.TAKEN}' AND deleted_at IS NULL`, [s.id, req.orgId]);
      if (!up.rowCount) return fail(res, 409, 'operations.err.sub_not_taken');
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'substitute.release', table: 'substitute', rowId: s.id });
      // 결강을 올린 분에게 알린다(본인이 푼 것이면 안 알림)
      if (!(m && Number(m.id) === Number(s.absent_membership_id))) await sendTo(req, s.absent_membership_id, NOTIFY_KIND.SUB_RELEASED, 'notify.sub.released', { 날짜: s.on_date, 교시: s.period, 반: roomOf(s) });
      // 먼저 맡았던 분께(본인이 푼 것이면 안 알림 · 명단 밖 이름이면 받을 분이 없다)
      if (s.taken_membership_id && !(m && Number(m.id) === Number(s.taken_membership_id))) await sendTo(req, s.taken_membership_id, NOTIFY_KIND.SUB_RELEASED, 'notify.sub.unassigned', { 날짜: s.on_date, 교시: s.period, 반: roomOf(s) });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // 취소 — 올린 본인 또는 관리자
  r.post('/substitutes/:sid/cancel', own, async (req, res, next) => {
    try {
      const s = await getOne(req);
      if (!s) return notFound(res);
      const m = await me(req);
      if (!isAdmin(req) && !(m && Number(s.absent_membership_id) === Number(m.id))) return notFound(res);
      const up = await pool.query(`UPDATE substitute SET status = '${SUBSTITUTE_STATUS.CANCELLED}' WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND status <> '${SUBSTITUTE_STATUS.CANCELLED}'`, [s.id, req.orgId]);
      if (!up.rowCount) return res.json({ ok: true });
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'substitute.cancel', table: 'substitute', rowId: s.id });
      if (s.status === SUBSTITUTE_STATUS.TAKEN) await sendTo(req, s.taken_membership_id, NOTIFY_KIND.SUB_CANCELLED, 'notify.sub.cancelled', { 날짜: s.on_date, 교시: s.period, 반: roomOf(s) });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  return r;
}
