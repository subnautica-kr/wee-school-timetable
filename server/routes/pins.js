import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { seesDrafts } from '../draftScope.js';
import { currentTerm } from './school.js';
import { CEIL, limitWarnings, loadConfig, withWarnings } from '../orgConfig.js';
import { fail } from '../fail.js';
import { PIN_TARGET, PIN_KIND } from '../../shared/codes.js';

// 고정·금지 — 탭 셋(교사/반/특별실). 같은 칸에 같은 종류가 둘이면 409(같은 것이 둘), 그 밖엔 거부하지 않는다.
const id = z.coerce.number().int().positive();
const ref = z.union([z.null(), z.coerce.number().int().positive()]).optional();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const TARGET_SQL = {
  교사: `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  반: `SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  특별실: `SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
};
const body = z.object({
  target_kind: z.enum([PIN_TARGET.TEACHER, PIN_TARGET.CLASS, PIN_TARGET.ROOM]),
  target_id: z.coerce.number().int().positive(),
  weekday: z.number().int().min(1).max(7),
  period: z.number().int().min(1).max(CEIL.periods),
  kind: z.enum([PIN_KIND.FIXED, PIN_KIND.BAN]),
  subject_id: ref,
});
const COLS = 'id, term_id, target_kind, target_id, weekday, period, kind, subject_id';

export function pinsRouter(pool) {
  const r = express.Router({ mergeParams: true });

  r.get('/pins', requireOrgAction('timetable.view'), async (req, res, next) => {
    try {
      const t = await currentTerm(pool, req.orgId);
      const kind = [PIN_TARGET.TEACHER, PIN_TARGET.CLASS, PIN_TARGET.ROOM].includes(req.query.target_kind) ? req.query.target_kind : null;
      // 관리자가 아니면 내 교사 칸 것만 — 남의 금지 칸은 내려주지 않는다(T-1342)
      const mine = seesDrafts(req) ? null : (await pool.query(`SELECT id FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0]?.id ?? -1;
      const { rows } = await pool.query(
        `SELECT ${COLS} FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND ($3::text IS NULL OR target_kind = $3) AND ($4::bigint IS NULL OR (target_kind = '${PIN_TARGET.TEACHER}' AND target_id = $4)) ORDER BY target_kind, target_id, weekday, period`,
        [req.orgId, t.id, kind, mine],
      );
      res.json(rows);
    } catch (e) { next(e); }
  });

  r.post('/pins', requireOrgAction('timetable.edit'), async (req, res, next) => {
    try {
      const p = body.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const d = p.data;
      if (!(await pool.query(TARGET_SQL[d.target_kind], [d.target_id, req.orgId])).rows[0]) return notFound(res);
      if (d.subject_id && !(await pool.query(`SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.subject_id, req.orgId])).rows[0]) return notFound(res);
      const t = await currentTerm(pool, req.orgId);
      const { rows } = await pool.query(
        `INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${COLS}`,
        [req.orgId, t.id, d.target_kind, d.target_id, d.weekday, d.period, d.kind, d.subject_id ?? null],
      );
      res.status(201).json(withWarnings(rows[0], limitWarnings(await loadConfig(pool, req.orgId), { periods: d.period })));
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  r.delete('/pins/:id', requireOrgAction('timetable.edit'), async (req, res, next) => {
    try {
      const pid = id.safeParse(req.params.id);
      if (!pid.success) return notFound(res);
      const { rowCount } = await pool.query(`UPDATE pin SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [pid.data, req.orgId]);
      rowCount ? res.json({ ok: true }) : notFound(res);
    } catch (e) { next(e); }
  });
  return r;
}
