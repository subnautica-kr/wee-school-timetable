import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { audit } from '../audit.js';
import { fail } from '../fail.js';
import { BAND, DAY_MODE } from '../../shared/codes.js';
import { CEIL } from '../orgConfig.js';

// 권장 규칙의 가중(기관 설정 JSON) · 교사 티어 · 소규모교 설정.
// 기본값은 web/src/gen/soft.js 의 DEFAULT_WEIGHTS 다 — 서버 이미지엔 web/src 가 없어 여기엔 「바꾼 것만」 저장한다(비면 기본값).
// 거부하는 건 형식뿐이다.
const bad = (res) => fail(res, 400, 'common.err.bad_input');
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const w = z.number().min(0).max(100000);
const idP = z.coerce.number().int().positive();
const weights = z.object({
  bands: z.record(z.string().max(20), w).optional(),
  ruleBand: z.record(z.string().max(40), z.enum(Object.values(BAND))).optional(),
  tierMult: z.record(z.enum(['1', '2', '3']), w).optional(),
  avoidanceTierMult: z.record(z.enum(['1', '2', '3']), w).optional(),
  // 권장 규칙 재료: 숫자 값 · 선택 규칙 켜기 — 생성기 soft-adapter.js 가 읽는다
  params: z.object({
    maxConsec: z.number().int().min(1).max(CEIL.periods).optional(),
    dailySubjectCap: z.number().int().min(1).max(CEIL.periods).optional(),
    amTolerance: z.number().int().min(0).max(40).optional(),
    maxPerDay: z.number().int().min(1).max(CEIL.periods).optional(),
    teacherDayMode: z.enum(Object.values(DAY_MODE)).optional(),
    roundSubjects: z.array(idP).max(40).optional(),
  }).strict().optional(),
  options: z.object({ roomClassSplit: z.boolean().optional(), oneSubjectDay: z.boolean().optional(), roomDaySplit: z.boolean().optional() }).strict().optional(), // roomDaySplit: 특별실 날·교실 날 나누기(T-1468)
  // avoid(옛 교사 회피 칸)는 받지 않는다 — 028 이 선생님 「피하기」 핀으로 옮겼다. 저장 길에서 버린다(거부 아님 · 옛 화면이 보내도 안 깨진다)
}).strict();
// 옛 화면이 보낸 avoid 는 검사 전에 떼어 버린다(T-1461) — 다시 쓰이면 다음 부팅에 또 옮겨져 지운 피하기가 되살아난다
const withoutAvoid = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const { avoid: _dropped, ...rest } = v;
  return rest;
};
// 소규모교: 담임이 메우는 교과 · 복식(합친) 학급 묶음
const small = z.object({
  enabled: z.boolean(),
  homeroom_subject_ids: z.array(idP).max(40).default([]),
  combined: z.array(z.object({ name: z.string().max(30), classroom_ids: z.array(idP).min(2).max(CEIL.classNo) })).max(20).default([]),
  // 해석 뒤집기: 담임 교과 빈 교사 칸을 담임으로 채울까 · 복식 묶음을 한 칸에 같이 놓을까('separate' 면 따로)
  homeroom_fill: z.boolean().default(true),
  combined_mode: z.enum(['same_slot', 'separate']).default('same_slot'),
}).strict();

export function softWeightsRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const manage = requireOrgAction('school.manage');
  const guard = (fn) => (req, res, next) => fn(req, res).catch(next);

  r.get('/soft-weights', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT soft_weights FROM org WHERE id = $1 AND deleted_at IS NULL`, [req.orgId]);
    const tiers = await pool.query(`SELECT id, tier FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND tier IS NOT NULL`, [req.orgId]);
    res.json({ weights: rows[0]?.soft_weights ?? {}, tiers: tiers.rows.map((t) => ({ membership_id: Number(t.id), tier: t.tier })) });
  }));

  r.put('/soft-weights', manage, guard(async (req, res) => {
    const p = weights.safeParse(withoutAvoid(req.body?.weights));
    if (!p.success) return bad(res);
    // 아직 못 옮긴 옛 회피 칸(끝나지 않은 학기가 없던 기관)은 저장으로 지우지 않고 그대로 둔다 — 다음 부팅에 028 이 옮긴다
    await pool.query(`UPDATE org SET soft_weights = $2::jsonb || CASE WHEN soft_weights ? 'avoid' THEN jsonb_build_object('avoid', soft_weights -> 'avoid') ELSE '{}'::jsonb END WHERE id = $1`, [req.orgId, JSON.stringify(p.data)]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'soft-weights.save', table: 'org', rowId: req.orgId, after: p.data });
    res.json({ weights: p.data });
  }));

  // 사람 티어(1 보직 · 2 일반 전담 · 3 지원인력 · null 은 미정)
  r.put('/soft-weights/tier', manage, guard(async (req, res) => {
    const p = z.object({ membership_id: idP, tier: z.union([z.literal(1), z.literal(2), z.literal(3), z.null()]) }).safeParse(req.body);
    if (!p.success) return bad(res);
    const old = await pool.query(`SELECT tier FROM membership WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [p.data.membership_id, req.orgId]);
    if (!old.rows[0]) return notFound(res);
    await pool.query(`UPDATE membership SET tier = $3 WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [p.data.membership_id, req.orgId, p.data.tier]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'soft-weights.tier', table: 'membership', rowId: p.data.membership_id, before: { grade: old.rows[0].tier }, after: { grade: p.data.tier } });
    res.json({ membership_id: p.data.membership_id, tier: p.data.tier });
  }));

  r.get('/small-school', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT small_school FROM org WHERE id = $1 AND deleted_at IS NULL`, [req.orgId]);
    const s = rows[0]?.small_school ?? {};
    res.json({ enabled: !!s.enabled, homeroom_subject_ids: s.homeroom_subject_ids ?? [], combined: s.combined ?? [], homeroom_fill: s.homeroom_fill !== false, combined_mode: s.combined_mode === 'separate' ? 'separate' : 'same_slot' });
  }));

  r.put('/small-school', manage, guard(async (req, res) => {
    const p = small.safeParse(req.body);
    if (!p.success) return bad(res);
    const subj = [...new Set(p.data.homeroom_subject_ids)];
    const cls = [...new Set(p.data.combined.flatMap((c) => c.classroom_ids))];
    const a = await pool.query(`SELECT id FROM subject WHERE org_id = $1 AND id = ANY($2) AND deleted_at IS NULL`, [req.orgId, subj]);
    const b = await pool.query(`SELECT id FROM classroom WHERE org_id = $1 AND id = ANY($2) AND deleted_at IS NULL`, [req.orgId, cls]);
    if (a.rows.length !== subj.length || b.rows.length !== cls.length) return notFound(res); // 남의 기관 것이 섞였다
    const out = { enabled: p.data.enabled, homeroom_subject_ids: subj, combined: p.data.combined, homeroom_fill: p.data.homeroom_fill, combined_mode: p.data.combined_mode };
    await pool.query(`UPDATE org SET small_school = $2 WHERE id = $1`, [req.orgId, JSON.stringify(out)]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'small-school.save', table: 'org', rowId: req.orgId, after: out });
    res.json(out);
  }));
  return r;
}
