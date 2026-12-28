import express from 'express';
import { z } from 'zod';
import { isRealDate } from '../concurrent.js';
import { requireOrgAction } from '../guard.js';
import { applyLevels, getRuleLevels, levelsWithOff } from '../rules.js';
import { findOverlapsFor, periodTime } from '../violations.js';
import { appliedTimetable } from '../applied.js';
import { currentTerm } from './school.js';
import { smallSchoolOfTerm } from './soft-weights.js';
import { CEIL, limitWarnings, loadConfig, periodsOf, withWarnings } from '../orgConfig.js';
import { audit } from '../audit.js';
import { removeWithCascade } from '../cascade.js';
import { forced } from '../lastAdmin.js';
import { expandMaster, inactiveMembers, mergeRuleRooms, roomRulesOf, vacantOf } from './loads.js';
import { fail } from '../fail.js';
import { draftParams } from '../draftScope.js';
import { t } from '../../shared/text/index.js';
import { DEFAULT_WEEKDAYS } from '../../shared/sheetCalc.js';
import { TIMETABLE_STATUS, PIN_TARGET, PIN_KIND, PIN_BLOCK_KINDS, LEVEL, ROLE, MEMBER_STATUS } from '../../shared/codes.js';

// 선생님 세부값 넷(T-1457) — membership 칸 이름. 값 범위·뜻은 027_member_gen_prefs.sql
export const TEACHER_PREF_COLS = Object.freeze(['gen_max_consec', 'gen_max_per_day', 'gen_day_mode', 'gen_one_subject_day']);
// 선생님 줄에서 NULL 인 세부값 키를 뺀다 — 값이 하나도 없으면 옛 선생님 줄과 글자째 같다(틀 ①)
export function teacherPrefsOf(row) {
  const out = { ...row };
  for (const k of TEACHER_PREF_COLS) if (out[k] == null) delete out[k];
  return out;
}

// 생성 재료의 회피 칸 {선생님 번호: [{weekday, period}]} = 남은 옛 회피 칸 ∪ 선생님 피하기(T-1458)
// - 옛 회피 칸(org.soft_weights.avoid)은 손대지 않고 앞에 둔다 · 피하기는 그 뒤에 겹침 없이 더한다
// - 같은 선생님·같은 칸에 금지가 있으면 그 피하기는 뺀다(금지가 이김 · 겸임 다른 기관 금지 포함)
// - 실을 피하기가 없으면 옛 값을 그대로 돌려준다(틀 ① — 피하기가 빈 학교의 생성 재료가 글자째 같다)
export function avoidOf(old, avoidPins = [], blockPins = []) {
  const banned = new Set(blockPins.filter((p) => p.kind === PIN_KIND.BAN && p.target_kind === PIN_TARGET.TEACHER).map((p) => `${p.target_id}:${p.weekday}:${p.period}`));
  const add = avoidPins.filter((p) => !banned.has(`${p.target_id}:${p.weekday}:${p.period}`));
  if (!add.length) return old ?? {};
  const src = old && typeof old === 'object' && !Array.isArray(old) ? old : {};
  const out = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, Array.isArray(v) ? [...v] : []]));
  for (const p of add) {
    const list = (out[String(p.target_id)] ??= []);
    if (!list.some((a) => a?.weekday === p.weekday && a?.period === p.period)) list.push({ weekday: p.weekday, period: p.period });
  }
  return out;
}

// 자동 생성 짝 — 생성 자체는 브라우저 웹 워커가 한다. 서버는 재료 내주기 · 시안 저장 · 복제 · 삭제 · 확정만.
// 규칙 위반은 거부하지 않고 목록으로 저장한다. 거부는 권한·기관 경계·형식뿐.
const id = z.coerce.number().int().positive();
const ref = z.union([z.null(), z.coerce.number().int().positive()]).optional();
const notFound = (res) => fail(res, 404, 'common.err.not_found');
const bad = (res) => fail(res, 400, 'common.err.bad_input');
const cellIn = z.object({
  classroom_id: z.coerce.number().int().positive(),
  weekday: z.number().int().min(1).max(7),
  period: z.number().int().min(1).max(CEIL.periods),
  subject_id: ref,
  membership_id: ref,
  second_membership_id: ref, // 둘째 교사(선택)
  special_room_id: ref,
});
const genIn = z.object({
  name: z.string().trim().min(1).max(60),
  cells: z.array(cellIn).max(CEIL.cells),
  gen_info: z.object({ rank: z.number().int().min(0).max(100), hard: z.number().int().min(0), rr: z.number().int().min(0), soft: z.number().optional(), unplaced: z.array(z.any()).max(2000).optional() }).partial().optional(),
});
const REF_TABLE = { classroom_id: 'classroom', subject_id: 'subject', membership_id: 'membership', second_membership_id: 'membership', special_room_id: 'special_room' };

// 겸임 교사의 다른 기관 「오늘 적용 확정본」 칸 → 이 기관 교사 금지 칸(막힌 칸만 · 다른 기관 교과·반 이름은 안 넘긴다).
// 시각이 양쪽에 있으면 시각이 겹치는 이 기관 교시를, 아니면 같은 교시 번호를 막는다.
export async function externalBlockPins(pool, orgId, periods, date) {
  const links = (await pool.query(
    `SELECT m.id AS mine, o.id AS other, o.org_id, og.period_config
       FROM membership m JOIN membership o ON o.user_id = m.user_id AND o.org_id <> m.org_id AND o.deleted_at IS NULL AND o.status = '${MEMBER_STATUS.ACTIVE}'
       JOIN org og ON og.id = o.org_id AND og.deleted_at IS NULL
      WHERE m.org_id = $1 AND m.deleted_at IS NULL`, [orgId])).rows;
  const ttCache = new Map();
  const out = new Map();
  const grades = Object.keys(periods?.grades ?? {});
  for (const l of links) {
    if (!ttCache.has(l.org_id)) ttCache.set(l.org_id, await appliedTimetable(pool, l.org_id, date));
    const tt = ttCache.get(l.org_id);
    if (!tt) continue;
    const rows = (await pool.query(
      `SELECT c.weekday, c.period, cl.grade FROM cell c JOIN classroom cl ON cl.id = c.classroom_id
        WHERE c.org_id = $1 AND c.timetable_id = $2 AND (c.membership_id = $3 OR c.second_membership_id = $3) AND c.deleted_at IS NULL`, [l.org_id, tt.id, l.other])).rows;
    for (const r of rows) {
      const t = periodTime(l.period_config ?? {}, r.grade, r.period);
      const ps = new Set();
      if (t) {
        for (const g of grades) {
          const n = periodsOf(periods, g, 8);
          for (let p = 1; p <= n; p++) { const m = periodTime(periods, g, p); if (m && m.start < t.end && t.start < m.end) ps.add(p); }
        }
      }
      if (!ps.size && !(t && grades.some((g) => periodTime(periods, g, 1)))) ps.add(r.period);
      for (const p of ps) out.set(`${l.mine}:${r.weekday}:${p}`, { target_kind: PIN_TARGET.TEACHER, target_id: Number(l.mine), weekday: r.weekday, period: p, kind: PIN_KIND.BAN, subject_id: null, external: true });
    }
  }
  return [...out.values()];
}

// 뺀 칸이 어디인지 글로(반 · 요일 · 교시). 많으면 앞 5곳만
async function droppedText(pool, orgId, dropped) {
  const ids = [...new Set(dropped.map((d) => d.classroom_id))];
  const rows = (await pool.query(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND id = ANY($2::bigint[])`, [orgId, ids])).rows;
  const name = new Map(rows.map((r) => [Number(r.id), t('generate.gen_save.dropped_class', { 학년: r.grade, 반: r.class_no })]));
  const one = (list, key) => {
    const where = list.slice(0, 5).map((d) => t('generate.gen_save.dropped_at', { 반: name.get(Number(d.classroom_id)) ?? '', 요일: DEFAULT_WEEKDAYS[d.weekday - 1] ?? d.weekday, 교시: d.period })).join(', ');
    return t(key, { 개수: list.length, 위치: where + (list.length > 5 ? t('generate.gen_save.dropped_more') : '') });
  };
  const parts = [];
  const dup = dropped.filter((d) => d.why !== 'ref');
  const ref = dropped.filter((d) => d.why === 'ref');
  if (dup.length) parts.push(one(dup, 'generate.gen_save.dropped'));
  if (ref.length) parts.push(one(ref, 'generate.gen_save.dropped_ref'));
  return parts.join(' · ');
}
export function generateRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const edit = requireOrgAction('timetable.edit');
  const getTt = async (req) => {
    const tid = id.safeParse(req.params.tid);
    if (!tid.success) return null;
    return (await pool.query(`SELECT id, term_id, name, status, starts_on FROM timetable WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL AND ($3::boolean OR status = $4)`, [tid.data, req.orgId, ...draftParams(req)])).rows[0] ?? null;
  };
  const myMembership = async (req) => (await pool.query(`SELECT id FROM membership WHERE org_id = $1 AND user_id = $2 AND deleted_at IS NULL`, [req.orgId, req.session.userId])).rows[0];
  // 칸들이 가리키는 id 중 틀린(반은 이 학기 것이 아닌) 칸을 가려낸다. 남의 기관 것이 하나라도 있으면 null — 틀린 칸만 빼고 저장(T-1476 · 런8·15)
  async function badRefCells(orgId, termId, cells) {
    const bad = new Set();
    for (const [col, table] of Object.entries(REF_TABLE)) {
      const ids = [...new Set(cells.map((c) => c[col]).filter(Boolean).map(Number))];
      if (!ids.length) continue;
      // 남의 기관 것을 가리키면 기관 경계 — 저장 안 하고 404(null). 우리 기관 안의 틀림(지난 학기 반·지운 것·없는 id)만 칸을 뺀다
      if ((await pool.query(`SELECT 1 FROM ${table} WHERE id = ANY($1::bigint[]) AND org_id <> $2 LIMIT 1`, [ids, orgId])).rowCount) return null;
      const { rows } = col === 'classroom_id'
        ? await pool.query(`SELECT id FROM ${table} WHERE id = ANY($1::bigint[]) AND org_id = $2 AND deleted_at IS NULL AND term_id = $3`, [ids, orgId, termId])
        : await pool.query(`SELECT id FROM ${table} WHERE id = ANY($1::bigint[]) AND org_id = $2 AND deleted_at IS NULL`, [ids, orgId]);
      const ok = new Set(rows.map((x) => Number(x.id)));
      for (const c of cells) if (c[col] && !ok.has(Number(c[col]))) bad.add(c);
    }
    return bad;
  }
  async function insertCells(client, orgId, ttId, cells) {
    if (!cells.length) return;
    const col = (k) => cells.map((c) => c[k] ?? null);
    await client.query(
      `INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id, special_room_id, second_membership_id)
       SELECT $1, $2, * FROM unnest($3::bigint[], $4::int[], $5::int[], $6::bigint[], $7::bigint[], $8::bigint[], $9::bigint[])`,
      [orgId, ttId, col('classroom_id'), col('weekday'), col('period'), col('subject_id'), col('membership_id'), col('special_room_id'), col('second_membership_id')],
    );
  }
  async function newTimetable(req, client, name, cells, genInfo) {
    const t = await currentTerm(pool, req.orgId);
    const me = await myMembership(req);
    const { rows } = await client.query(
      `INSERT INTO timetable (org_id, term_id, name, created_by, gen_info, violations) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, name, status`,
      [req.orgId, t.id, name, me?.id ?? null, genInfo ? JSON.stringify(genInfo) : null, JSON.stringify(await findOverlapsFor(pool, req.orgId, cells))],
    );
    await insertCells(client, req.orgId, rows[0].id, cells);
    return rows[0];
  }
  const tx = async (fn) => {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const out = await fn(c);
      await c.query('COMMIT');
      return out;
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {});
      throw e;
    } finally { c.release(); }
  };
  const dupOr = (res, next) => (e) => (e.code === '23505' ? fail(res, 409, 'common.err.duplicate') : next(e));

  // 생성 재료 한 번에: 반 · 교시 · 시수표 펼침 · 고정/금지 · 교과 · 교사 · 특별실 · 규칙 수위
  r.get('/gen/input', edit, async (req, res, next) => {
    try {
      if (req.query.date !== undefined && !(typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date) && isRealDate(req.query.date))) return bad(res);
      const o = req.orgId;
      const t = await currentTerm(pool, o);
      const q = async (sql, p = [o]) => (await pool.query(sql, p)).rows;
      const classrooms = await q(`SELECT id, grade, class_no, homeroom_membership_id FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY grade, class_no`, [o, t.id]);
      const lines = await q(`SELECT id, membership_id, second_membership_id, second_hours, subject_id, classroom_id, special_room_id, room_group_id, room_hours, weekly_hours, sync_progress, block, gather_singles FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`, [o, t.id]);
      const org = (await q(`SELECT soft_weights, small_school FROM org WHERE id = $1`))[0] ?? {};
      const periodCfg = (await q(`SELECT period_config FROM org WHERE id = $1`))[0]?.period_config ?? {};
      const tierRows = await q(`SELECT id, tier FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND tier IS NOT NULL`);
      // 특별실 규칙은 펼친 뒤에 맞댄다(T-1390w) — 줄에서 고른 방이 이기고, 맞는 방 둘 이상이면 저장 없는 임시 묶음을 room_groups 에 더한다.
      // 「특별실 규칙 끔」(relaxInput rooms)은 줄의 방 칸을 비우므로 규칙으로 실은 방도 같이 빠진다
      const merged = mergeRuleRooms(expandMaster(lines, classrooms), await roomRulesOf(pool, o), classrooms);
      const blockPins = [...await q(`SELECT target_kind, target_id, weekday, period, kind, subject_id FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND kind = ANY($3::text[])`, [o, t.id, PIN_BLOCK_KINDS]), ...await externalBlockPins(pool, o, periodCfg, req.query.date)];
      const avoidPins = await q(`SELECT target_id, weekday, period FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL AND kind = $3 AND target_kind = $4 ORDER BY target_id, weekday, period`, [o, t.id, PIN_KIND.AVOID, PIN_TARGET.TEACHER]);
      const savedGroups = await q(`SELECT g.id, COALESCE((SELECT array_agg(s.id ORDER BY s.id) FROM special_room s WHERE s.id = ANY(g.room_ids) AND s.org_id = g.org_id AND s.deleted_at IS NULL), '{}') AS room_ids FROM special_room_group g WHERE g.org_id = $1 AND g.deleted_at IS NULL ORDER BY g.id`);
      res.json({
        term: t,
        weights: org.soft_weights ?? {}, // 권장 17 가중(바꾼 것만 · 비면 soft.js 기본값)
        // 권장 17 재료: 회피 칸·선택 규칙·숫자 값. 숫자 기본은 org.config.softParams, 기관 저장값(soft_weights.params)이 덮는다
        // 회피 칸 = 남은 옛 회피 칸 ∪ 선생님 피하기(T-1458) · 금지와 겹친 피하기는 뺀다 · 「이번만 권장 규칙 끔」이 같이 비운다(relaxInput)
        avoid: avoidOf(org.soft_weights?.avoid, avoidPins, blockPins),
        options: org.soft_weights?.options ?? {},
        params: { ...(await loadConfig(pool, o)).softParams, ...(org.soft_weights?.params ?? {}) },
        secondInSoft: (await loadConfig(pool, o)).secondTeacher.inSoftScore === true, // 권장 점수가 둘째 교사 칸도 세나(기관 설정)
        tiers: Object.fromEntries(tierRows.map((r) => [Number(r.id), r.tier])),
        small: await smallSchoolOfTerm(pool, o, t.id, org.small_school), // 소규모교 설정(묶음은 지금 학기 반으로 다시 이음 · T-1800)
        classrooms,
        lines: merged.lines,
        pins: blockPins, // 피하기는 막기가 아니라 여기 싣지 않고 avoid 로 싣는다(T-1456 · T-1458)
        periods: periodCfg,
        subjects: await q(`SELECT id, name, short_name FROM subject WHERE org_id = $1 AND deleted_at IS NULL ORDER BY is_default DESC, id`),
        // 선생님 세부값 넷(T-1457 명단 칸) — 값이 있는 칸만 싣는다(NULL = 학교 기본 · 키 없음). 규칙이 읽는 것은 뒤 판
        teachers: (await q(`SELECT m.id, m.name, m.gather_by_subject, m.gen_max_consec, m.gen_max_per_day, m.gen_day_mode, m.gen_one_subject_day FROM membership m WHERE m.org_id = $1 AND m.deleted_at IS NULL AND m.status = '${MEMBER_STATUS.ACTIVE}' AND m.role <> '${ROLE.SYSADMIN}' ORDER BY m.name`)).map(teacherPrefsOf),
        inactive_teachers: await inactiveMembers(pool, o, req), // 재직 아닌 소속(이름 · 상태는 학교 관리자만, T-1782)
        vacant: { count: (await vacantOf(pool, o, t.id)).count }, // 생성 전 점검: 담당이 빈 수업 n건
        rooms: await q(`SELECT id, name, purpose, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
        // 특별실 묶음(T-1312): 구성원은 살아 있는 같은 기관 방만
        room_groups: [...savedGroups, ...merged.temp_groups],
        levels: levelsWithOff(await getRuleLevels(pool, o), org.soft_weights?.off), // 저장값의 off(상관없음 규칙)는 「끔」으로 얹는다 — off 가 없으면 그대로(5차 C2)
      });
    } catch (e) { next(e); }
  });

  // 생성 결과를 새 시안으로 저장(칸 통째)
  r.post('/timetables/generated', edit, async (req, res, next) => {
    const p = genIn.safeParse(req.body);
    if (!p.success) return bad(res);
    try {
      // 같은 칸이 둘이면 통째 거부 대신 앞의 것만 넣고, 뺀 칸을 응답에 돌려 준다(거부는 가장 좁게)
      const seen = new Set();
      const cells = [];
      const dropped = [];
      for (const c of p.data.cells) {
        const k = `${c.classroom_id}:${c.weekday}:${c.period}`;
        if (seen.has(k)) dropped.push({ classroom_id: c.classroom_id, weekday: c.weekday, period: c.period, why: 'dup' });
        else { seen.add(k); cells.push(c); }
      }
      // 참조가 틀린 칸(남의 기관 것 · 지난 학기 반 · 지운 것)도 통째 거부 대신 그 칸만 뺀다
      const badSet = await badRefCells(req.orgId, (await currentTerm(pool, req.orgId)).id, cells);
      if (!badSet) return notFound(res);
      if (badSet.size) {
        for (const c of badSet) dropped.push({ classroom_id: c.classroom_id, weekday: c.weekday, period: c.period, why: 'ref' });
        cells.splice(0, cells.length, ...cells.filter((c) => !badSet.has(c)));
      }
      const tt = await tx((c) => newTimetable(req, c, p.data.name, cells, p.data.gen_info ?? null));
      // 저장은 이미 끝났다 — 뒤 단계(기록·위반 재계산)가 실패해도 500 으로 돌려 두 벌을 만들지 않는다(T-1773)
      let body = { ...tt, violations: [] };
      let w = [];
      try {
        await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.save', table: 'timetable', rowId: tt.id, after: { name: tt.name, cells: cells.length, ...(dropped.length && { dropped: dropped.length }) } });
        const levels = await getRuleLevels(pool, req.orgId);
        w = limitWarnings(await loadConfig(pool, req.orgId), { cells: cells.length, periods: Math.max(0, ...cells.map((c) => c.period)) });
        body = { ...tt, violations: applyLevels(levels, await findOverlapsFor(pool, req.orgId, cells)) };
      } catch (e2) { console.error('timetable.save post-commit step failed (draft is saved)', e2); }
      if (dropped.length) body.dropped = { count: dropped.length, text: await droppedText(pool, req.orgId, dropped) };
      res.status(201).json(withWarnings(body, w));
    } catch (e) { dupOr(res, next)(e); }
  });

  // 시안 복제 — 확정본을 복제해도 새것은 시안
  r.post('/timetables/:tid/copy', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const p = z.object({ name: z.string().trim().min(1).max(60) }).safeParse(req.body);
      if (!p.success) return bad(res);
      const cells = (await pool.query(`SELECT classroom_id, weekday, period, subject_id, membership_id, second_membership_id, special_room_id FROM cell WHERE org_id = $1 AND timetable_id = $2 AND deleted_at IS NULL`, [req.orgId, tt.id])).rows;
      const info = (await pool.query(`SELECT gen_info FROM timetable WHERE id = $1`, [tt.id])).rows[0]?.gen_info;
      res.status(201).json(await tx((c) => newTimetable(req, c, p.data.name, cells, info ? { ...info, copied_from: tt.id } : { copied_from: tt.id })));
    } catch (e) { dupOr(res, next)(e); }
  });

  // 시안 지우기(표시만 지움 · 칸도 같이 — server/cascade.js 관계표 · 묶음 번호로 휴지통에서 되살린다)
  r.delete('/timetables/:tid', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const out = await tx((c) => removeWithCascade(c, req.orgId, 'timetable', tt.id, req.session.userId, forced(req)));
      if (!out) return notFound(res);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.delete', table: 'timetable', rowId: tt.id, after: { name: out.label, batch: out.batchId, ...(forced(req) && { force: true }) } });
      res.json({ ok: true, batchId: out.batchId });
    } catch (e) { e.expose ? res.status(e.status).json({ error: e.message, ...e.extra }) : next(e); }
  });

  // 확정 — 적용 시작일과 함께. 확정은 여럿이어도 된다. 같은 시작일 확정본이 있으면 알림만 붙인다.
  r.post('/timetables/:tid/confirm', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      // 끝나는 날(선택 · R149): 그날까지 적용 · 안 보내거나 null 이면 끝 없음(전에 적힌 값도 지운다)
      const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isRealDate);
      const p = z.object({ starts_on: day, ends_on: day.nullish() }).safeParse(req.body);
      if (!p.success) return bad(res);
      const endsOn = p.data.ends_on ?? null;
      if (endsOn && endsOn < p.data.starts_on) return fail(res, 400, 'generate.err.ends_before_start');
      const { rows } = await pool.query(
        `UPDATE timetable SET status = '${TIMETABLE_STATUS.CONFIRMED}', starts_on = $3, ends_on = $4, confirmed_at = now() WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id, name, status, starts_on, ends_on`,
        [tt.id, req.orgId, p.data.starts_on, endsOn],
      );
      if (!rows[0]) return notFound(res);
      const same = (await pool.query(
        `SELECT id, name FROM timetable WHERE org_id = $1 AND term_id = $2 AND status = '${TIMETABLE_STATUS.CONFIRMED}' AND starts_on = $3 AND id <> $4 AND deleted_at IS NULL`,
        [req.orgId, tt.term_id, p.data.starts_on, tt.id],
      )).rows;
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.confirm', table: 'timetable', rowId: tt.id, after: { name: rows[0].name, starts_on: p.data.starts_on, ...(endsOn && { ends_on: endsOn }) } });
      const notes = same.map((s) => ({ level: LEVEL.NOTE, color: 'yellow', detail: t('generate.warn.same_day_confirmed', { 이름: s.name }) }));
      res.json({ ...rows[0], notes });
    } catch (e) { next(e); }
  });

  // 확정 풀기(다시 시안으로)
  r.post('/timetables/:tid/unconfirm', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const { rows } = await pool.query(`UPDATE timetable SET status = '${TIMETABLE_STATUS.DRAFT}', confirmed_at = NULL WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL RETURNING id, name, status, starts_on`, [tt.id, req.orgId]);
      if (!rows[0]) return notFound(res);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.unconfirm', table: 'timetable', rowId: tt.id, before: { name: tt.name, starts_on: tt.starts_on }, after: { name: rows[0].name } });
      res.json(rows[0]);
    } catch (e) { next(e); }
  });

  // 이름 바꾸기
  r.patch('/timetables/:tid', edit, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      const p = z.object({ name: z.string().trim().min(1).max(60) }).safeParse(req.body);
      if (!p.success) return bad(res);
      const { rows } = await pool.query(`UPDATE timetable SET name = $3 WHERE id = $1 AND org_id = $2 RETURNING id, name, status, starts_on`, [tt.id, req.orgId, p.data.name]);
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'timetable.rename', table: 'timetable', rowId: tt.id, before: { name: tt.name }, after: { name: rows[0].name } });
      res.json(rows[0]);
    } catch (e) { dupOr(res, next)(e); }
  });

  // 생성 정보(순위·못 놓은 시수 등) 읽기
  r.get('/timetables/:tid/gen-info', view, async (req, res, next) => {
    try {
      const tt = await getTt(req);
      if (!tt) return notFound(res);
      res.json((await pool.query(`SELECT gen_info FROM timetable WHERE id = $1`, [tt.id])).rows[0]?.gen_info ?? null);
    } catch (e) { next(e); }
  });
  return r;
}
