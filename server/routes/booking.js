import express from 'express';
import { z } from 'zod';
import { isRealDate } from '../concurrent.js';
import { requireOrgAction } from '../guard.js';
import { can } from '../permissions.js';
import { audit } from '../audit.js';
import { applyLevels, getRuleLevels } from '../rules.js';
import { appliedTimetable, todayKST } from '../applied.js';
import { CEIL, limitWarnings, loadConfig, periodsOf, withWarnings } from '../orgConfig.js';
import { fail, failInput } from '../fail.js';
import { t } from '../../shared/text/index.js';

// 특별실 예약 · 고정 칸 잠금 · 빈 교실 찾기. 겹쳐도 거부하지 않고 저장한다 — 경고 목록만 수위대로 붙인다.
const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isRealDate);
const idz = z.coerce.number().int().positive();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const bad = (res, zerr) => (zerr ? failInput(res, zerr, { labels: LABELS }) : fail(res, 400, 'common.err.bad_input'));
// 칸 이름 → 문구 키(칸 라벨)
const LABELS = { special_room_id: 'common.field.special_room', on_date: 'common.field.date', period: 'common.field.period', classroom_id: 'common.field.classroom', weekday: 'common.field.weekday', note: 'common.field.note' };
const weekdayOf = (d) => ((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;

export function bookingRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const own = requireOrgAction('booking.own');
  const manage = requireOrgAction('booking.manage');
  const me = async (req) =>
    (await pool.query(`SELECT id FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0];

  // 그 날 그 교시에 그 특별실이 쓰이는 근거를 전부 모은다 (시간표 수업 · 고정 잠금 · 다른 예약)
  async function usage(orgId, date, period, roomId = null, cache = null) {
    const key = cache && `${date}|${period}|${roomId ?? ''}`;
    if (cache?.usage.has(key)) return cache.usage.get(key);
    const wd = weekdayOf(date);
    const q = (sql, p) => pool.query(sql, p).then((x) => x.rows);
    const rid = roomId ?? null;
    let tt;
    if (cache?.tt.has(date)) tt = cache.tt.get(date);
    else { tt = await appliedTimetable(pool, orgId, date); cache?.tt.set(date, tt); } // 규칙 한 곳: server/applied.js
    const lessons = tt ? await q(
      `SELECT c.special_room_id AS room, cl.grade, cl.class_no FROM cell c JOIN classroom cl ON cl.id = c.classroom_id
       WHERE c.org_id = $1 AND c.timetable_id = $2 AND c.weekday = $3 AND c.period = $4 AND c.deleted_at IS NULL AND c.special_room_id IS NOT NULL AND ($5::bigint IS NULL OR c.special_room_id = $5)`, [orgId, tt.id, wd, period, rid]) : [];
    const locks = await q(`SELECT special_room_id AS room, note FROM room_lock WHERE org_id = $1 AND weekday = $2 AND period = $3 AND deleted_at IS NULL AND ($4::bigint IS NULL OR special_room_id = $4)`, [orgId, wd, period, rid]);
    const books = await q(
      `SELECT b.id, b.special_room_id AS room, b.membership_id, m.name FROM booking b JOIN membership m ON m.id = b.membership_id
       WHERE b.org_id = $1 AND b.on_date = $2::date AND b.period = $3 AND b.deleted_at IS NULL AND ($4::bigint IS NULL OR b.special_room_id = $4)`, [orgId, date, period, rid]);
    const out = { lessons, locks, books };
    cache?.usage.set(key, out);
    return out;
  }

  // cache(목록 한 번 동안만) — 같은 날짜·교시·방과 같은 방 정원을 다시 묻지 않는다(T-1762 12번)
  async function warningsFor(orgId, b, levels, cache = null) {
    const u = await usage(orgId, b.on_date, b.period, b.special_room_id, cache);
    const found = [];
    // 정원(한 번에 들어가는 반 수 · 비면 1)이 남으면 수업·다른 예약이 있어도 겹침이 아니다. 잠금은 늘 겹침.
    let capRow;
    if (cache?.cap.has(String(b.special_room_id))) capRow = cache.cap.get(String(b.special_room_id));
    else { capRow = (await pool.query(`SELECT capacity FROM special_room WHERE id = $1 AND org_id = $2`, [b.special_room_id, orgId])).rows[0]; cache?.cap.set(String(b.special_room_id), capRow); }
    const slots = capRow?.capacity > 0 ? capRow.capacity : 1;
    const others = u.books.filter((x) => String(x.id) !== String(b.id));
    const full = u.lessons.length + others.length >= slots;
    if (full) for (const l of u.lessons) found.push({ rule: 'room_overlap', detail: t('operations.book_found.lesson', { 학년: l.grade, 반: l.class_no }) });
    for (const l of u.locks) found.push({ rule: 'room_overlap', detail: t(l.note ? 'operations.book_found.lock_note' : 'operations.book_found.lock', { 메모: l.note }) });
    if (full) for (const o of others) found.push({ rule: 'room_overlap', detail: t('operations.book_found.other', { 이름: o.name }) });
    // 정원이 적힌 방: 수업 + 다른 예약 + 이 예약의 반 수가 정원을 넘으면 정원 초과(정원 = 한 번에 들어가는 반 수)
    const used = u.lessons.length + others.length + 1;
    if (capRow?.capacity > 0 && used > capRow.capacity) found.push({ rule: 'room_capacity', detail: t('operations.book_found.capacity', { 반: used, 정원: capRow.capacity }) });
    return applyLevels(levels, found);
  }

  const BSEL = `SELECT b.id, to_char(b.on_date,'YYYY-MM-DD') AS on_date, b.period, b.special_room_id, s.name AS room_name, b.membership_id, m.name AS who, b.classroom_id, c.grade, c.class_no
    FROM booking b JOIN special_room s ON s.id = b.special_room_id JOIN membership m ON m.id = b.membership_id LEFT JOIN classroom c ON c.id = b.classroom_id`;

  r.get('/bookings', own, async (req, res, next) => {
    try {
      const q = z.object({ from: DATE.optional(), to: DATE.optional() }).safeParse(req.query);
      if (!q.success) return bad(res);
      const m = await me(req);
      const { rows } = await pool.query(
        `${BSEL} WHERE b.org_id = $1 AND b.deleted_at IS NULL AND ($2::date IS NULL OR b.on_date >= $2::date) AND ($3::date IS NULL OR b.on_date <= $3::date) ORDER BY b.on_date, b.period, b.id LIMIT 500`,
        [req.orgId, q.data.from ?? null, q.data.to ?? null]);
      const levels = await getRuleLevels(pool, req.orgId);
      const out = [];
      const cache = { usage: new Map(), tt: new Map(), cap: new Map() };
      for (const b of rows) out.push({ ...b, mine: String(b.membership_id) === String(m?.id), warnings: await warningsFor(req.orgId, b, levels, cache) });
      res.json({ me: m?.id ?? null, rows: out });
    } catch (e) { next(e); }
  });

  r.post('/bookings', own, async (req, res, next) => {
    try {
      const p = z.object({ special_room_id: idz, on_date: DATE, period: z.number().int().min(1).max(CEIL.periods), classroom_id: idz.nullable().optional(), force: z.boolean().optional() }).safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      const { force, ...d } = p.data;
      const m = await me(req);
      if (!m) return notFound(res);
      if (!(await pool.query(`SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.special_room_id, req.orgId])).rows[0]) return notFound(res);
      if (d.classroom_id && !(await pool.query(`SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.classroom_id, req.orgId])).rows[0]) return notFound(res);
      const orgRow = (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [req.orgId])).rows[0];
      const maxPeriod = periodsOf(orgRow?.period_config ?? {}, null, (await loadConfig(pool, req.orgId)).limits.periods);
      // 지난 날짜·학교 교시 초과는 막지 않고 저장한 뒤 알린다(겹침만 데이터가 깨져 거부)
      const notices = [];
      if (d.on_date < todayKST()) notices.push(t('operations.book_notice.past'));
      if (d.period > maxPeriod) notices.push(t('operations.book_notice.period', { 교시: maxPeriod }));
      const levels = await getRuleLevels(pool, req.orgId);
      // 관리자가 잠근 칸은 「그래도 예약」으로도 못 넘는다 — 기관 관리자만 아래 되묻기를 거쳐 넣는다
      if (!can(req.session.role, 'booking.manage')) {
        const lock = (await usage(req.orgId, d.on_date, d.period, d.special_room_id)).locks[0];
        if (lock) return fail(res, 409, lock.note ? 'operations.err.book_locked_note' : 'operations.err.book_locked', { 메모: lock.note }, { locked: true });
      }
      if (!force) { // 겹치면 막지 않고 재확인 — 화면이 같은 「그래도 예약」을 띄우고 force 로 다시 보낸다
        const hit = (await warningsFor(req.orgId, d, levels)).filter((w) => w.rule === 'room_overlap');
        if (hit.length) return fail(res, 409, 'operations.err.book_overlap', undefined, { needConfirm: true, overlaps: hit.map((w) => w.detail) });
      }
      const ins = await pool.query(
        `INSERT INTO booking (org_id, special_room_id, on_date, period, membership_id, classroom_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [req.orgId, d.special_room_id, d.on_date, d.period, m.id, d.classroom_id ?? null]);
      const warnings = await warningsFor(req.orgId, { id: ins.rows[0].id, ...d }, levels);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'booking.create', table: 'booking', rowId: ins.rows[0].id, after: d });
      res.status(201).json({ id: ins.rows[0].id, ...(notices.length && { notice: notices.join(' ') }), warnings: [...warnings, ...limitWarnings(await loadConfig(pool, req.orgId), { periods: d.period })] });
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  // 취소 — 내 것은 내가, 남의 것은 관리자가
  r.delete('/bookings/:bid', own, async (req, res, next) => {
    try {
      const bid = idz.safeParse(req.params.bid);
      if (!bid.success) return notFound(res);
      const b = (await pool.query(`SELECT id, membership_id FROM booking WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [bid.data, req.orgId])).rows[0];
      if (!b) return notFound(res);
      const m = await me(req);
      if (!can(req.session.role, 'booking.manage') && String(b.membership_id) !== String(m?.id)) return notFound(res);
      await pool.query(`UPDATE booking SET deleted_at = now() WHERE id = $1 AND org_id = $2`, [b.id, req.orgId]);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'booking.cancel', table: 'booking', rowId: b.id });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // 고정 칸 잠금
  r.get('/room-locks', own, async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT l.id, l.special_room_id, s.name AS room_name, l.weekday, l.period, l.note FROM room_lock l JOIN special_room s ON s.id = l.special_room_id
         WHERE l.org_id = $1 AND l.deleted_at IS NULL ORDER BY s.name, l.weekday, l.period`, [req.orgId]);
      res.json(rows);
    } catch (e) { next(e); }
  });
  r.post('/room-locks', manage, async (req, res, next) => {
    try {
      const p = z.object({ special_room_id: idz, weekday: z.number().int().min(1).max(7), period: z.number().int().min(1).max(CEIL.periods), note: z.string().trim().max(60).nullable().optional() }).safeParse(req.body);
      if (!p.success) return bad(res, p.error);
      const d = p.data;
      if (!(await pool.query(`SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.special_room_id, req.orgId])).rows[0]) return notFound(res);
      const ins = await pool.query(`INSERT INTO room_lock (org_id, special_room_id, weekday, period, note) VALUES ($1,$2,$3,$4,$5) RETURNING id`, [req.orgId, d.special_room_id, d.weekday, d.period, d.note ?? null]);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'room_lock.create', table: 'room_lock', rowId: ins.rows[0].id, after: d });
      res.status(201).json(withWarnings({ id: ins.rows[0].id }, limitWarnings(await loadConfig(pool, req.orgId), { periods: d.period })));
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });
  r.delete('/room-locks/:lid', manage, async (req, res, next) => {
    try {
      const lid = idz.safeParse(req.params.lid);
      if (!lid.success) return notFound(res);
      const up = await pool.query(`UPDATE room_lock SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [lid.data, req.orgId]);
      if (!up.rowCount) return notFound(res);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'room_lock.delete', table: 'room_lock', rowId: lid.data });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // 빈 교실 찾기 — 그 날 그 교시에 아무도 안 쓰는 특별실(쓰는 근거도 함께)
  r.get('/rooms/free', own, async (req, res, next) => {
    try {
      const q = z.object({ on_date: DATE, period: z.coerce.number().int().min(1).max(CEIL.periods) }).safeParse(req.query);
      if (!q.success) return bad(res);
      const rooms = (await pool.query(`SELECT id, name, purpose, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [req.orgId])).rows;
      const u = await usage(req.orgId, q.data.on_date, q.data.period);
      res.json(rooms.map((rm) => {
        const why = [
          ...u.lessons.filter((l) => String(l.room) === String(rm.id)).map((l) => t('operations.book_why.lesson', { 학년: l.grade, 반: l.class_no })),
          ...u.locks.filter((l) => String(l.room) === String(rm.id)).map((l) => t(l.note ? 'operations.book_why.lock_note' : 'operations.book_why.lock', { 메모: l.note })),
          ...u.books.filter((b) => String(b.room) === String(rm.id)).map((b) => t('operations.book_why.booked', { 이름: b.name })),
        ];
        // 정원이 남으면(쓰는 반 수 < 정원) 수업·예약이 있어도 빈 방 — 잠금은 늘 닫힘
        const slots = rm.capacity > 0 ? rm.capacity : 1;
        const used = u.lessons.filter((l) => String(l.room) === String(rm.id)).length + u.books.filter((b) => String(b.room) === String(rm.id)).length;
        const lockRows = u.locks.filter((l) => String(l.room) === String(rm.id));
        const locked = lockRows.length > 0;
        const lockNote = lockRows.map((l) => l.note).find(Boolean) ?? '';
        // locked: 잠긴 칸 · blocked: 이 사람은 잠금을 못 넘는다(기관 관리자가 아니면) — 화면이 겹침 창 없이 바로 거절
        return { ...rm, free: !locked && used < slots, busy: why, used, slots, locked, lockNote, blocked: locked && !can(req.session.role, 'booking.manage') };
      }));
    } catch (e) { next(e); }
  });

  return r;
}
