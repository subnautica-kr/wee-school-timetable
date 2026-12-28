// 순수: 생성 설정의 「세부값」(params·options·avoid) ↔ 저장 형식. 서버 soft-weights.js 의 zod 와 같은 범위다.
// 저장은 기관 설정 통째 교체라 가중(bands…)과 같은 PUT 에 같이 실어야 안 지워진다.
import { t, liveText } from '../../../shared/text/index.js';
import { PERIOD_CEIL } from '../../../shared/periods.js';
import { PARAM_DEFAULT as D } from './paramDefault.js';

export const PARAM_SPEC = liveText(() => ({
  maxConsec: { label: t('rules.param.max_consec_label'), def: D.maxConsec, min: 1, max: PERIOD_CEIL, hint: t('rules.param.max_consec_hint') },
  dailySubjectCap: { label: t('rules.param.daily_subject_cap_label'), def: D.dailySubjectCap, min: 1, max: PERIOD_CEIL, hint: t('rules.param.daily_subject_cap_hint') },
  amTolerance: { label: t('rules.param.am_tolerance_label'), def: D.amTolerance, min: 0, max: 40, hint: t('rules.param.am_tolerance_hint') },
  maxPerDay: { label: t('rules.param.max_per_day_label'), def: D.maxPerDay, min: 1, max: PERIOD_CEIL, hint: t('rules.param.max_per_day_hint') },
}));
export const OPTION_SPEC = liveText(() => ({
  roomClassSplit: { label: t('rules.option.room_class_split_label'), hint: t('rules.option.room_class_split_hint') },
  oneSubjectDay: { label: t('rules.option.one_subject_day_label'), hint: t('rules.option.one_subject_day_hint') },
  roomDaySplit: { label: t('rules.option.room_day_split_label'), hint: t('rules.option.room_day_split_hint') }, // 켜면 세기는 규칙 표의 기본 「보통」(중요 묶음)에서 시작(T-1468)
}));
export const avoidKey = (a) => `${a.weekday}-${a.period}`;
export const avoidParse = (s) => { const [weekday, period] = s.split('-').map(Number); return { weekday, period }; };

// 저장된 weights → 화면 상태
export function extraFrom(weights) {
  const w = weights && typeof weights === 'object' ? weights : {};
  return { params: { ...(w.params || {}) }, options: { ...(w.options || {}) }, avoid: { ...(w.avoid || {}) } };
}
// 화면 상태 → 저장할 조각(비어 있는 것·기본값 칸은 뺀다)
export function extraToWeights(x) {
  const out = {};
  const params = {};
  for (const [k, v] of Object.entries(x.params || {})) {
    if (v === undefined || v === null || v === '') continue;
    if (k === 'roundSubjects') { if (Array.isArray(v) && v.length) params.roundSubjects = v.map(Number); continue; }
    params[k] = v;
  }
  if (Object.keys(params).length) out.params = params;
  const options = Object.fromEntries(Object.entries(x.options || {}).filter(([, v]) => v === true));
  if (Object.keys(options).length) out.options = options;
  const avoid = Object.fromEntries(Object.entries(x.avoid || {}).filter(([, l]) => Array.isArray(l) && l.length));
  if (Object.keys(avoid).length) out.avoid = avoid;
  return out;
}
