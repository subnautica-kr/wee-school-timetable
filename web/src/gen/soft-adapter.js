// 생성기 ↔ 권장 20(soft.js) 이음 — 생성 재료(input)를 soft.js 의 state 꼴로 바꿔 점수를 낸다. 낮을수록 좋다.
// input 에서 읽는 것: classrooms · periods · tiers({membership_id: 1|2|3}) · weights(기관 저장값) · levels · small(소규모교) · lines
// 회피 칸·선택 규칙·숫자 값은 input.avoid/options/params 가 먼저, 없으면 기관 저장값(weights.avoid/options/params), 그것도 없으면 아래 기본.
import { combinedOf } from './overlap.js';
import { PIN_TARGET, PIN_FIXED, separateTeachers } from './core.js';
import { PIN_KIND } from '../../../shared/codes.js';
import { periodsMax } from '../../../shared/periods.js';
import { resolveWeights, softScore as softTotal, roomDayKindCounts, SOFT_RULES } from './soft.js';

// 재료 해석 셋(회피 칸·숫자 값·선생님 세부값)은 생성기 배치 점수(core.js)도 같이 읽어 resolve.js 에 둔다(T-1463) — 여기선 그대로 내보낸다
export { resolveAvoid, resolveParams, resolveTeacherPrefs } from './resolve.js';
import { resolveAvoid, resolveParams, resolveTeacherPrefs } from './resolve.js';

// 기본 끔인 선택 규칙 셋(roomClassSplit · oneSubjectDay · roomDaySplit) — true 일 때만 켠다
export function resolveOptions(src) {
  const s = src && typeof src === 'object' ? src : {};
  return Object.fromEntries(Object.keys(SOFT_RULES).filter((k) => SOFT_RULES[k].optional).map((k) => [k, s[k] === true]));
}

// 「교과별로 따로 모으기」 판정은 core.js 한 곳(separateTeachers) — 서버 재료 teachers[].gather_by_subject 와 칸 SEPARATE_BY_SUBJECT_KEY 를 함께 읽어 배치 본체와 같은 단위로 센다(T-1402w)
export { SEPARATE_BY_SUBJECT_KEY, resolveSeparate } from './core.js';

export function makeSoftScore(input) {
  const weights = resolveWeights(input?.weights);
  const levels = Object.fromEntries(Object.entries(input?.levels || {}).filter(([k]) => SOFT_RULES[k]));
  const tiers = input?.tiers || {};
  const lunchAfter = {};
  const lunchDef = input?.params?.lunchAfter; // 기관 기본(org.config.softParams) — 학교 기본에 점심 자리가 없는 학년용
  for (const c of input?.classrooms || []) if (lunchDef > 0) lunchAfter[c.grade] = lunchDef;
  for (const [g, v] of Object.entries(input?.periods?.grades || {})) if (v?.lunchAfter > 0) lunchAfter[g] = v.lunchAfter;
  const avoid = resolveAvoid(input?.avoid ?? input?.weights?.avoid);
  const options = resolveOptions(input?.options ?? input?.weights?.options);
  const secondInSoft = input?.secondInSoft === true;
  const gatherLoads = (input?.lines || []).filter((l) => l.gather_singles === true).map((l) => l.id);
  const separate = separateTeachers(input);
  const params = resolveParams(input?.params ?? input?.weights?.params, input?.lines);
  const teacherPrefs = resolveTeacherPrefs(input?.teachers);
  // 학년별 하루 교시 수(가장 긴 날) · 방 정원 — 특별실 날·교실 날 나누기(roomDaySplit)의 재료(T-1468). 기본값은 생성기 prepare 와 같다
  const maxP = Math.max(1, Math.min(15, Math.floor(input?.maxPeriods) || 12));
  const defP = Math.max(1, Math.min(maxP, Math.floor(input?.defaultPeriods) || 5));
  const gradePeriods = {};
  for (const c of input?.classrooms || []) gradePeriods[c.grade] = Math.min(maxP, periodsMax(input?.periods, c.grade, defP));
  const roomCap = Object.fromEntries((input?.rooms || []).map((r) => [String(r.id), Math.max(1, Math.floor(Number(r.capacity)) || 1)]));
  // 반 금지 칸(교과 고정이 아닌 반 칸) — 방어: 피하기는 막기로 읽지 않는다(T-1458) — classGap 이 빈 교시로 안 센다(생성기 classBlock 과 같은 기준)
  const classOff = (input?.pins || []).filter((p) => p?.kind !== PIN_KIND.AVOID && p.target_kind === PIN_TARGET.CLASS && !(p.kind === PIN_FIXED && p.subject_id)).map((p) => `${p.target_id}|${p.weekday}|${p.period}`);
  // 복식 묶음: 같은 묶음 반들의 같은 교사·교과·요일·교시 칸은 한 수업 — 교사 기준 규칙에선 한 번만 센다(dup 표시)
  const groupOf = new Map();
  combinedOf(input?.small).forEach((g, i) => g.forEach((id) => groupOf.set(String(id), i)));
  const buildState = ({ cells }) => {
    const ids = new Set();
    const seen = new Set();
    const secondCells = [];
    const state = {
      classrooms: input.classrooms,
      lunchAfter,
      teachers: [],
      cells: cells.map((c) => {
        const mk = (tid, room) => {
          if (tid != null) ids.add(tid);
          let dup = false;
          const grp = groupOf.get(String(c.classroom_id));
          if (grp !== undefined && tid != null) {
            const k = `${grp}|${tid}|${c.subject_id}|${c.weekday}|${c.period}`;
            dup = seen.has(k);
            seen.add(k);
          }
          return { classroom_id: c.classroom_id, weekday: c.weekday, period: c.period, subject_id: c.subject_id, teacher_id: tid ?? null, room_id: room, load_id: c.load_id ?? null, single: c.single === true, ...(dup ? { dup: true } : {}) };
        };
        // 기관 설정 secondTeacher.inSoftScore: 켜면 둘째 교사도 그 칸의 교사로 센다 — 교사 기준 규칙만 보는 별도 목록(secondCells)에 담아 반·교과·특별실 셈은 그대로 둔다
        if (secondInSoft && c.second_membership_id != null && String(c.second_membership_id) !== String(c.membership_id)) secondCells.push(mk(c.second_membership_id, null));
        return mk(c.membership_id, c.special_room_id ?? null);
      }),
      secondCells,
      classOff,
      gatherLoads,
      separateTeachers: separate,
      avoid,
      options,
      params,
      teacherPrefs,
      gradePeriods,
      roomCap,
    };
    state.teachers = [...ids].map((id) => ({ id, tier: Number(tiers[id]) || 2 }));
    return state;
  };
  const fn = (arg) => softTotal(buildState(arg), levels, weights).total;
  // 갈래별 수(T-1469) — 규칙이 꺼져 있으면 null. 점수 함수와 같은 재료로 센다
  fn.kindCounts = (arg) => roomDayKindCounts(buildState(arg), levels);
  return fn;
}
