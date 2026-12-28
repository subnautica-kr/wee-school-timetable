import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { audit } from '../audit.js';
import { fail } from '../fail.js';
import { BAND, DAY_MODE, SOFT_OFF_KEYS } from '../../shared/codes.js';
import { CEIL } from '../orgConfig.js';
import { currentTerm } from './school.js';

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
  // 상관없음으로 끈 규칙 키(5차 C2) — 없으면 옛 꼴. 생성 재료에서 levels 「끔」으로 얹는다
  off: z.array(z.enum(SOFT_OFF_KEYS)).max(SOFT_OFF_KEYS.length).transform((a) => [...new Set(a)]).optional(),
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
  // 묶음 안 같은 반은 한 번만 — 걸러낸 뒤에도 2개 이상이어야 묶음이다(T-1798 · [5, 5] 가 통과하던 것)
  combined: z.array(z.object({ name: z.string().max(30), classroom_ids: z.array(idP).max(CEIL.classNo).transform((a) => [...new Set(a)]).refine((a) => a.length >= 2) })).max(20).default([]),
  // 해석 뒤집기: 담임 교과 빈 교사 칸을 담임으로 채울까 · 복식 묶음을 한 칸에 같이 놓을까('separate' 면 따로)
  homeroom_fill: z.boolean().default(true),
  combined_mode: z.enum(['same_slot', 'separate']).default('same_slot'),
}).strict();

// 복식 묶음을 학기 termId 의 반으로 다시 잇는다(T-1798) — 묶음은 반 번호로 저장하는데 반 줄은 학기마다 새 번호다.
// 이 학교의 반 줄(지운 것·다른 학기 것 포함)에서 학년·반을 읽어 termId 의 같은 학년·반을 찾는다.
// 돌려주는 것: combined(다시 이은 묶음) · dropped(뺀 반이 있는 묶음 [{ name, count, whole }]) · foreign(이 학교 반이 아닌 번호) · changed.
// keep 이면 못 이은 번호를 빼지 않고 그대로 둔다(새 학기 복사 — 읽을 때 빼고 알리려고).
export async function relinkCombined(q, orgId, termId, combined, { keep = false } = {}) {
  const list = Array.isArray(combined) ? combined : [];
  const ids = [...new Set(list.flatMap((c) => (Array.isArray(c?.classroom_ids) ? c.classroom_ids : [])).map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  const map = new Map(); // 옛 번호 → 새 번호(못 찾으면 null)
  if (ids.length) {
    const { rows } = await q.query(
      `SELECT o.id, (SELECT n.id FROM classroom n WHERE n.org_id = o.org_id AND n.term_id = $2 AND n.grade = o.grade AND n.class_no = o.class_no AND n.deleted_at IS NULL ORDER BY (n.id = o.id) DESC, n.id LIMIT 1) AS nid
         FROM classroom o WHERE o.org_id = $1 AND o.id = ANY($3)`, [orgId, termId, ids]);
    for (const r of rows) map.set(Number(r.id), r.nid == null ? null : Number(r.nid));
  }
  const foreign = ids.filter((i) => !map.has(i));
  const out = [];
  const dropped = [];
  let changed = false;
  for (const c of list) {
    const before = Array.isArray(c?.classroom_ids) ? c.classroom_ids.map(Number) : [];
    const after = [...new Set(before.map((i) => (map.get(i) ?? (keep ? i : null))).filter((i) => i != null))];
    if (after.length !== before.length || after.some((v, k) => v !== before[k])) changed = true;
    const gone = before.length - after.length;
    if (after.length < 2 && !keep) { dropped.push({ name: c?.name ?? '', count: gone, whole: true }); continue; }
    if (gone > 0 && !keep) dropped.push({ name: c?.name ?? '', count: gone, whole: false });
    out.push({ ...c, classroom_ids: after });
  }
  return { combined: out, dropped, foreign, changed };
}

// 읽는 쪽(생성 재료 · 겹침 검사)용 — 저장된 소규모교 설정의 묶음을 지금 학기 반으로 다시 이은 사본을 돌려준다(T-1800).
// 읽기만 한다: 저장값은 되쓰지 않는다. 못 이은 반은 뺀다.
export async function smallSchoolOfTerm(q, orgId, termId, small) {
  const s = small ?? {};
  if (!Array.isArray(s.combined) || !s.combined.length) return s;
  const r = await relinkCombined(q, orgId, termId, s.combined);
  return r.changed || r.combined.length !== s.combined.length ? { ...s, combined: r.combined } : s;
}

export function softWeightsRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const manage = requireOrgAction('school.manage');
  const guard = (fn) => (req, res, next) => fn(req, res).catch(next);

  r.get('/soft-weights', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT soft_weights FROM org WHERE id = $1 AND deleted_at IS NULL`, [req.orgId]);
    const tiers = await pool.query(`SELECT id, tier FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND tier IS NOT NULL`, [req.orgId]);
    // 신호 셋 — 그 학교에 그 줄이 쓸모 있나(화면이 「쓰는 학교만」 줄을 보일지 가르는 재료): gather 낱개 모으기를 켠 시수표 줄 · sync 진도 맞춤 줄 · rooms 특별실
    const t = await currentTerm(pool, req.orgId);
    const sig = (await pool.query(
      `SELECT EXISTS (SELECT 1 FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND gather_singles) AS gather,
              EXISTS (SELECT 1 FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND sync_progress) AS sync,
              EXISTS (SELECT 1 FROM special_room WHERE org_id = $1 AND deleted_at IS NULL) AS rooms`, [req.orgId, t.id])).rows[0];
    res.json({ weights: rows[0]?.soft_weights ?? {}, signals: { gather: !!sig.gather, sync: !!sig.sync, rooms: !!sig.rooms }, tiers: tiers.rows.map((t) => ({ membership_id: Number(t.id), tier: t.tier })) });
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

  // 읽을 때 옛 학기 반을 가리키는 묶음을 지금 학기 반으로 고쳐 잇고(이미 깨진 학기 · T-1798), 못 이은 반은 빼고 dropped 로 알린다.
  // 고친 값은 그새 다른 저장이 없었을 때만 되써서 자동 생성·겹침 검사도 같은 묶음을 본다.
  r.get('/small-school', view, guard(async (req, res) => {
    const { rows } = await pool.query(`SELECT small_school FROM org WHERE id = $1 AND deleted_at IS NULL`, [req.orgId]);
    const raw = rows[0]?.small_school ?? {};
    let s = raw;
    let dropped = [];
    if (Array.isArray(raw.combined) && raw.combined.length) {
      const term = await currentTerm(pool, req.orgId);
      const r2 = await relinkCombined(pool, req.orgId, term.id, raw.combined);
      dropped = r2.dropped;
      if (r2.changed || r2.combined.length !== raw.combined.length) {
        s = { ...raw, combined: r2.combined };
        await pool.query(`UPDATE org SET small_school = $2::jsonb WHERE id = $1 AND small_school = $3::jsonb`, [req.orgId, JSON.stringify(s), JSON.stringify(raw)]);
      }
    }
    res.json({ enabled: !!s.enabled, homeroom_subject_ids: s.homeroom_subject_ids ?? [], combined: s.combined ?? [], homeroom_fill: s.homeroom_fill !== false, combined_mode: s.combined_mode === 'separate' ? 'separate' : 'same_slot', dropped });
  }));

  // 지운 반·지운 교과나 지난 학기 반이 섞여도 통째로 404 내지 않는다(T-1798) — 지난 학기 반은 지금 학기 같은 학년·반으로 잇고,
  // 못 이은 반·지운 교과만 빼고 저장한 뒤 dropped·dropped_subjects 로 알린다. 남의 학교 번호만 404.
  r.put('/small-school', manage, guard(async (req, res) => {
    const p = small.safeParse(req.body);
    if (!p.success) return bad(res);
    const subj = [...new Set(p.data.homeroom_subject_ids)];
    const a = await pool.query(`SELECT id, deleted_at IS NULL AS live FROM subject WHERE org_id = $1 AND id = ANY($2)`, [req.orgId, subj]);
    if (a.rows.length !== subj.length) return notFound(res); // 남의 학교 교과가 섞였다
    const live = new Set(a.rows.filter((x) => x.live).map((x) => Number(x.id)));
    const keptSubj = subj.filter((i) => live.has(i));
    const term = await currentTerm(pool, req.orgId);
    const rc = await relinkCombined(pool, req.orgId, term.id, p.data.combined);
    if (rc.foreign.length) return notFound(res); // 남의 학교 반이 섞였다
    const out = { enabled: p.data.enabled, homeroom_subject_ids: keptSubj, combined: rc.combined, homeroom_fill: p.data.homeroom_fill, combined_mode: p.data.combined_mode };
    await pool.query(`UPDATE org SET small_school = $2 WHERE id = $1`, [req.orgId, JSON.stringify(out)]);
    await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'small-school.save', table: 'org', rowId: req.orgId, after: out });
    res.json({ ...out, dropped: rc.dropped, dropped_subjects: subj.length - keptSubj.length });
  }));
  return r;
}
