// 규칙 수위 — 한 곳. 앱은 업무 규칙을 거부하지 않고 세 수위로만 말한다.
//   알림: 저장됨 · 노랑 목록  /  경고: 저장됨 · 빨강 · 되돌리기  /  재확인: 「그래도 저장할까요」 한 번 묻고 저장  /  끔
import { t } from '../shared/text/index.js';
import { SOFT_OFF_KEYS } from '../shared/codes.js';

const LV = { NOTE: '알림', WARN: '경고', RECHECK: '재확인', OFF: '끔' }; // 문구-예외: 저장 값
export const LEVELS = [LV.NOTE, LV.WARN, LV.RECHECK, LV.OFF];

export const LEVEL_UI = {
  알림: { color: 'yellow', undo: false, confirm: false },
  경고: { color: 'red', undo: true, confirm: false },
  재확인: { color: 'orange', undo: false, confirm: true },
};

// 규칙 키 → 이름 · 기본 수위. 기관 설정(org.rule_levels)이 덮는다.
export const RULES = {
  load_missing_teacher: { get label() { return t('rules.check_rule.load_missing_teacher'); }, level: LV.NOTE },
  load_short: { get label() { return t('rules.check_rule.load_short'); }, level: LV.NOTE },
  room_capacity: { get label() { return t('rules.check_rule.room_capacity'); }, level: LV.NOTE },
  attendance_subject: { get label() { return t('rules.check_rule.attendance_subject'); }, level: LV.NOTE },
  teacher_overlap: { get label() { return t('rules.check_rule.teacher_overlap'); }, level: LV.WARN },
  room_overlap: { get label() { return t('rules.check_rule.room_overlap'); }, level: LV.WARN },
  lunch_conflict: { get label() { return t('rules.check_rule.lunch_conflict'); }, level: LV.WARN },
  pin_conflict: { get label() { return t('rules.check_rule.pin_conflict'); }, level: LV.WARN },
  attendance_month_cap: { get label() { return t('rules.check_rule.attendance_month_cap'); }, level: LV.NOTE }, // 기관 설정 attendanceMonthlyCap(시간)이 있을 때만
  weekday_range: { get label() { return t('rules.check_rule.weekday_range'); }, level: LV.WARN },
  edit_confirmed: { get label() { return t('rules.check_rule.edit_confirmed'); }, level: LV.RECHECK },
  edit_closed_month: { get label() { return t('rules.check_rule.edit_closed_month'); }, level: LV.RECHECK },
  duty_unknown: { get label() { return t('rules.check_rule.duty_unknown'); }, level: LV.RECHECK },
  hide_roster: { get label() { return t('rules.check_rule.hide_roster'); }, level: LV.RECHECK },
};

// 기관 설정 JSON 에서 수위를 읽는다. 모르는 키·잘못된 값은 기본값으로 돌린다.
export function resolveLevels(stored) {
  const out = {};
  for (const [k, d] of Object.entries(RULES)) {
    const v = stored && typeof stored === 'object' ? stored[k] : undefined;
    out[k] = LEVELS.includes(v) ? v : d.level;
  }
  return out;
}

export async function getRuleLevels(pool, orgId) {
  const { rows } = await pool.query(`SELECT rule_levels FROM org WHERE id = $1 AND deleted_at IS NULL`, [orgId]);
  return resolveLevels(rows[0]?.rule_levels);
}

// 생성 재료용 — 저장값의 off(끈 권장 규칙 키들)를 levels 위에 「끔」으로 얹는다. off 가 없거나 비면 levels 를 그대로(같은 객체) 돌려준다.
export function levelsWithOff(levels, off) {
  if (!Array.isArray(off) || !off.length) return levels;
  const keys = off.filter((k) => SOFT_OFF_KEYS.includes(k));
  return keys.length ? { ...levels, ...Object.fromEntries(keys.map((k) => [k, LV.OFF])) } : levels;
}

// 위반 목록 [{rule, detail}] → 수위를 붙인 목록. 「끔」은 뺀다. 거부하지 않는다.
export function applyLevels(levels, found) {
  return found
    .filter((f) => RULES[f.rule] && levels[f.rule] !== LV.OFF)
    .map((f) => ({ ...f, label: RULES[f.rule].label, level: f.level ?? levels[f.rule], ...LEVEL_UI[f.level ?? levels[f.rule]] }));
}
