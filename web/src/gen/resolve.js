// 생성 재료 해석 셋 — 권장 점수(soft-adapter.js)와 생성기 배치 점수(core.js · T-1463)가 같은 값을 읽게 한 곳에 둔다.
// core.js 가 soft-adapter.js 를 부르면 서로 부르는 고리가 생겨 따로 뺐다.
import { PERIOD_CEIL } from '../../../shared/periods.js';
import { DAY_MODE } from './soft.js';

// 숫자 값의 허용 범위 — 밖이면 soft.js 기본값으로 둔다
const NUM_PARAMS = { maxConsec: [1, PERIOD_CEIL], dailySubjectCap: [1, PERIOD_CEIL], amTolerance: [0, 40], maxPerDay: [1, PERIOD_CEIL] };
const DAY_MODES = [DAY_MODE.SPREAD, DAY_MODE.PACK];

// 회피 칸 {membership_id: [{weekday, period}]} — 형식이 틀린 칸은 버린다
export function resolveAvoid(src) {
  const out = {};
  if (!src || typeof src !== 'object') return out;
  for (const [t, list] of Object.entries(src)) {
    if (!Array.isArray(list)) continue;
    const ok = list.filter((a) => Number.isInteger(a?.weekday) && Number.isInteger(a?.period) && a.weekday >= 1 && a.weekday <= 7 && a.period >= 1 && a.period <= PERIOD_CEIL)
      .map((a) => ({ weekday: a.weekday, period: a.period }));
    if (ok.length) out[t] = ok;
  }
  return out;
}

// 숫자 값 · 진도 순환 교과. roundSubjects 를 따로 안 정했으면 「진도 맞춤」이 켜진 시수표 줄의 교과로 잡는다.
export function resolveParams(src, lines = []) {
  const s = src && typeof src === 'object' ? src : {};
  const out = {};
  for (const [k, [lo, hi]] of Object.entries(NUM_PARAMS)) if (Number.isFinite(s[k]) && s[k] >= lo && s[k] <= hi) out[k] = s[k];
  if (DAY_MODES.includes(s.teacherDayMode)) out.teacherDayMode = s.teacherDayMode;
  if (Array.isArray(s.earlyTiers)) out.earlyTiers = s.earlyTiers.filter((x) => [1, 2, 3].includes(x));
  out.roundSubjects = Array.isArray(s.roundSubjects)
    ? s.roundSubjects.filter((x) => x != null)
    : [...new Set((lines || []).filter((l) => l.sync_progress && l.subject_id != null).map((l) => l.subject_id))];
  return out;
}

// 선생님 세부값(T-1462) — 생성 재료 teachers[] 의 gen_* 칸(서버 teacherPrefsOf 가 값 있는 것만 싣는다)을 soft.js 의 params 키 이름으로.
// 형식이 틀린 값은 버려 학교 값으로 돌아간다. 값이 하나도 없는 선생님은 안 싣는다. → {teacher_id: {maxConsec?, maxPerDay?, teacherDayMode?, oneSubjectDay?}}
const PREF_INT = (v) => Number.isInteger(v) && v >= 1 && v <= 30;
export function resolveTeacherPrefs(teachers) {
  const out = {};
  for (const m of Array.isArray(teachers) ? teachers : []) {
    if (m?.id == null) continue;
    const p = {};
    if (PREF_INT(m.gen_max_consec)) p.maxConsec = m.gen_max_consec;
    if (PREF_INT(m.gen_max_per_day)) p.maxPerDay = m.gen_max_per_day;
    if (DAY_MODES.includes(m.gen_day_mode)) p.teacherDayMode = m.gen_day_mode;
    if (typeof m.gen_one_subject_day === 'boolean') p.oneSubjectDay = m.gen_one_subject_day;
    if (Object.keys(p).length) out[String(m.id)] = p;
  }
  return out;
}
