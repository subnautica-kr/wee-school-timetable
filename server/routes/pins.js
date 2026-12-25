import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { seesDrafts } from '../draftScope.js';
import { currentTerm } from './school.js';
import { CEIL, limitWarnings, loadConfig, withWarnings } from '../orgConfig.js';
import { fail } from '../fail.js';
import { audit } from '../audit.js';
import { inTx } from '../cascade.js';
import { t } from '../../shared/text/index.js';
import { PIN_TARGET, PIN_KIND, PIN_KINDS, PIN_TARGETS, PIN_RELEASE, PIN_AVOID_TARGETS } from '../../shared/codes.js';

// 피하기는 선생님 대상만(T-1456) — 그 밖의 종류는 어느 대상이든 받는다. 엑셀 고정·금지 시트도 이걸 쓴다
export const pinKindFits = (kind, targetKind) => kind !== PIN_KIND.AVOID || PIN_AVOID_TARGETS.includes(targetKind);

// 고정·금지·피하기 — 탭 셋(교사/반/특별실). 같은 칸에 같은 종류가 둘이면 409(같은 것이 둘), 그 밖엔 거부하지 않는다.
// 피하기는 선생님 대상만 — 반·특별실 피하기는 그 요청만 400(T-1456).
const id = z.coerce.number().int().positive();
const ref = z.union([z.null(), z.coerce.number().int().positive()]).optional();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const TARGET_SQL = {
  교사: `SELECT 1 FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  반: `SELECT 1 FROM classroom WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
  특별실: `SELECT 1 FROM special_room WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`,
};
const body = z.object({
  target_kind: z.enum(PIN_TARGETS),
  target_id: z.coerce.number().int().positive(),
  weekday: z.number().int().min(1).max(7),
  period: z.number().int().min(1).max(CEIL.periods),
  kind: z.enum(PIN_KINDS),
  subject_id: ref,
});
// 여러 칸 한 번에 — 대상 하나 · 칸 목록 · 할 것(고정/금지/풀기). 칸 모양이 시간표 칸이 아닌 것만 그 칸만 거부한다(물리).
const bulkBody = z.object({
  target_kind: z.enum(PIN_TARGETS),
  target_id: z.coerce.number().int().positive(),
  action: z.enum([...PIN_KINDS, PIN_RELEASE]),
  cells: z.array(z.any()).min(1).max(7 * CEIL.periods),
  subject_id: ref,
});
const cellOk = (c) => Number.isInteger(c?.weekday) && c.weekday >= 1 && c.weekday <= 7 && Number.isInteger(c?.period) && c.period >= 1 && c.period <= CEIL.periods;
const J = (v) => JSON.stringify(v);
const COLS = 'id, term_id, target_kind, target_id, weekday, period, kind, subject_id';

// 칸 여럿에 고정·금지·풀기를 넣는 핵심 — 트랜잭션 안의 c 를 받는다. 이미 그 상태인 칸은 「그대로」(same).
// item(rowId, 칸이름|null, 옛값, 새값) 은 되돌리기 기록을 남기는 부른 쪽 함수. 엑셀 올리기(loadsImport.js 고정금지)도 이걸 쓴다(T-1381w).
export async function bulkPinCells(c, { orgId, termId, targetKind, targetId, action, subjectId, cells, item }) {
  const fixing = action === PIN_KIND.FIXED;
  const o = { added: 0, released: 0, same: 0 };
  for (const cell of cells) {
    const found = (await c.query(
      `SELECT id, kind, subject_id::text AS subject_id FROM pin WHERE org_id = $1 AND term_id = $2 AND target_kind = $3 AND target_id = $4 AND weekday = $5 AND period = $6 AND deleted_at IS NULL ORDER BY id FOR UPDATE`,
      [orgId, termId, targetKind, targetId, cell.weekday, cell.period],
    )).rows;
    if (action === PIN_RELEASE) {
      if (!found.length) { o.same++; continue; }
      for (const f of found) {
        const now = (await c.query(`UPDATE pin SET deleted_at = now() WHERE id = $1 RETURNING deleted_at::text AS v`, [f.id])).rows[0].v;
        await item(f.id, 'deleted_at', J(null), J(now));
      }
      o.released++;
      continue;
    }
    const same = found.find((f) => f.kind === action);
    if (same) {
      if (!fixing || (same.subject_id ?? null) === (subjectId == null ? null : String(subjectId))) { o.same++; continue; }
      await c.query(`UPDATE pin SET subject_id = $2 WHERE id = $1`, [same.id, subjectId]);
      await item(same.id, 'subject_id', J(same.subject_id ?? null), J(subjectId == null ? null : String(subjectId)));
      o.added++;
      continue;
    }
    // 같은 요청이 겹쳐 둘째가 먼저 들어간 줄을 만나면(없는 줄은 FOR UPDATE 로 못 잠근다) 500 이 아니라 「그대로」(T-1762 2번)
    const row = (await c.query(
      `INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (term_id, target_kind, target_id, weekday, period, kind) WHERE deleted_at IS NULL DO NOTHING
       RETURNING id, target_kind, target_id::text AS target_id, weekday::text AS weekday, period::text AS period, kind, subject_id::text AS subject_id`,
      [orgId, termId, targetKind, targetId, cell.weekday, cell.period, action, subjectId],
    )).rows[0];
    if (!row) { o.same++; continue; }
    const { id: rowId, ...now } = row;
    await item(rowId, null, null, J(now));
    o.added++;
  }
  return o;
}

export function pinsRouter(pool) {
  const r = express.Router({ mergeParams: true });

  r.get('/pins', requireOrgAction('timetable.view'), async (req, res, next) => {
    try {
      const t = await currentTerm(pool, req.orgId);
      const kind = PIN_TARGETS.includes(req.query.target_kind) ? req.query.target_kind : null;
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
      if (!pinKindFits(d.kind, d.target_kind)) return fail(res, 400, 'school.pin.avoid_teacher_only');
      if (!(await pool.query(TARGET_SQL[d.target_kind], [d.target_id, req.orgId])).rows[0]) return notFound(res);
      if (d.subject_id && !(await pool.query(`SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [d.subject_id, req.orgId])).rows[0]) return notFound(res);
      const t = await currentTerm(pool, req.orgId);
      const { rows } = await pool.query(
        `INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${COLS}`,
        [req.orgId, t.id, d.target_kind, d.target_id, d.weekday, d.period, d.kind, d.subject_id ?? null],
      );
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'pins.add', table: 'pin', rowId: rows[0].id, after: { weekday: d.weekday, period: d.period } });
      res.status(201).json(withWarnings(rows[0], limitWarnings(await loadConfig(pool, req.orgId), { periods: d.period })));
    } catch (e) {
      if (e.code === '23505') return fail(res, 409, 'common.err.duplicate');
      next(e);
    }
  });

  // 고정·금지·풀기를 칸 여럿에 한 번에. 이미 그 상태인 칸은 오류가 아니라 「그대로」. 되돌리기는 엑셀 반영과 같은 묶음(delete_batch) — /school-setup/undo
  r.post('/pins/bulk', requireOrgAction('timetable.edit'), async (req, res, next) => {
    try {
      const p = bulkBody.safeParse(req.body);
      if (!p.success) return fail(res, 400, 'common.err.bad_input');
      const d = p.data;
      if (!pinKindFits(d.action, d.target_kind)) return fail(res, 400, 'school.pin.avoid_teacher_only');
      if (!(await pool.query(TARGET_SQL[d.target_kind], [d.target_id, req.orgId])).rows[0]) return notFound(res);
      const fixing = d.action === PIN_KIND.FIXED;
      const subjectId = fixing ? (d.subject_id ?? null) : null;
      if (subjectId && !(await pool.query(`SELECT 1 FROM subject WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [subjectId, req.orgId])).rows[0]) return notFound(res);
      const rejected = [];
      const seen = new Set();
      const cells = [];
      for (const c of d.cells) {
        if (!cellOk(c)) { rejected.push({ weekday: c?.weekday ?? null, period: c?.period ?? null, reason: t('school.pin.bulk_bad_cell') }); continue; }
        const k = `${c.weekday}-${c.period}`;
        if (!seen.has(k)) { seen.add(k); cells.push({ weekday: c.weekday, period: c.period }); }
      }
      const term = await currentTerm(pool, req.orgId);
      const out = await inTx(pool, async (c) => {
        const o = { added: 0, released: 0, same: 0, batchId: null };
        const batchId = Number((await c.query(
          `INSERT INTO delete_batch (org_id, kind, target_id, label, summary, created_by) VALUES ($1, 'excel', 0, $2, $3, $4) RETURNING id`,
          [req.orgId, t('school.pin.bulk_batch_label', { 개수: cells.length }), J([{ table: 'pin', label: d.action, add: 0, change: 0, remove: 0 }]), req.session.userId ?? null],
        )).rows[0].id);
        o.batchId = batchId;
        const item = (rowId, col, oldV, newV) => c.query(`INSERT INTO delete_batch_item (batch_id, table_name, row_id, column_name, old_value, new_value) VALUES ($1, 'pin', $2, $3, $4, $5)`, [batchId, rowId, col, oldV, newV]);
        Object.assign(o, await bulkPinCells(c, { orgId: req.orgId, termId: term.id, targetKind: d.target_kind, targetId: d.target_id, action: d.action, subjectId, cells, item }));
        // 바뀐 칸이 하나도 없으면 되돌릴 것이 없는 빈 묶음 — 같은 트랜잭션에서 걷는다(T-1762 1번)
        if (!o.added && !o.released) { await c.query(`DELETE FROM delete_batch WHERE id = $1`, [batchId]); o.batchId = null; }
        return o;
      });
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'pins.bulk', table: 'delete_batch', rowId: out.batchId, after: { cells: cells.length, made: out.added, failed: rejected.length } });
      const top = Math.max(0, ...cells.map((c) => c.period));
      res.json(withWarnings({ added: out.added, released: out.released, same: out.same, rejected, batchId: out.batchId }, limitWarnings(await loadConfig(pool, req.orgId), { periods: top })));
    } catch (e) { next(e); }
  });

  r.delete('/pins/:id', requireOrgAction('timetable.edit'), async (req, res, next) => {
    try {
      const pid = id.safeParse(req.params.id);
      if (!pid.success) return notFound(res);
      const { rows } = await pool.query(`UPDATE pin SET deleted_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING weekday, period`, [pid.data, req.orgId]);
      if (!rows[0]) return notFound(res);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'pins.remove', table: 'pin', rowId: pid.data, before: { weekday: rows[0].weekday, period: rows[0].period } });
      res.json({ ok: true });
    } catch (e) { next(e); }
  });
  return r;
}
