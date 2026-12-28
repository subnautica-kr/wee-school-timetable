// 기관 설정 — 학교마다 다른 값의 기본값은 여기 한 곳. 기관이 org.config 로 덮는다(하드코딩 금지 원칙).
// 상한(limits)은 거부선이 아니라 「평소보다 큼」 경고선이다. 거부는 아래 CEIL(넓은 안전 천장)에서만 한다.
import { FEATURES, featuresUpTo } from '../shared/features.js';
import { CAPACITY_CEIL, CLASS_NO_CEIL, GRADE_CEIL, PERIOD_CEIL, periodsMax } from '../shared/periods.js';
import { t } from '../shared/text/index.js';

export const DUTY = { HOMEROOM: '담임', SPECIALIST: '전담', NONCLASS: '비교과' }; // 문구-예외: 저장 값

export const DEFAULTS = {
  weekdays: ['월', '화', '수', '목', '금'], // 문구-예외: 저장 값
  semesterStarts: [3, 9],
  // 학년별 교시 처음 값 — 빠른 시작·엑셀 올리기가 그 학년 교시 수를 못 정했을 때 쓴다. byGrade 에 없는 학년은 base. (옛 초등 꼴 그대로가 기본)
  firstPeriods: { base: 6, byGrade: { 1: 5, 2: 5 } },
  limits: { periods: 12, grades: 12, classNo: 60, students: 100, capacity: 500, loadPerWeek: 40, block: 3, cells: 5000, rosterRows: 1000 },
  substitute: { order: ['A', 'B', 'C', 'D'], assistants: 'warn', lunchDuty: 'warn' },
  duties: [DUTY.HOMEROOM, DUTY.SPECIALIST, DUTY.NONCLASS],
  roleLabels: {},
  attendanceMonthlyCap: null,
  // 권장 규칙의 숫자 기본값 — 기관이 바꾸고 org.soft_weights.params 가 또 덮는다. lunchAfter 는 학교 기본에 점심 자리가 없는 학년의 값.
  softParams: { maxConsec: 6, dailySubjectCap: 6, amTolerance: 3, maxPerDay: 6, teacherDayMode: '분산', earlyTiers: [1, 2], lunchAfter: 4 }, // 문구-예외: 저장 값
  features: Object.fromEntries(FEATURES.map((f) => [f.key, true])), // 기능 스위치 — 기본은 전부 켬(지금 쓰는 기관이 그대로 보인다). 새 기관만 NEW_ORG_FEATURES 를 심는다
  // 한 칸에 교사 둘(둘째 교사)을 학교가 어떻게 다룰지. inSubstitute: 둘째 교사로만 든 칸도 그 교사 결강(하루 결강)에 넣나 · inSoftScore: 자동 생성의 권장 점수(연강·하루 수업 수 등)가 둘째 교사 칸도 세나
  secondTeacher: { inSubstitute: true, inSoftScore: false },
  transferAutoApprove: false, // 전출 요청 자동 승인 — 보내는 학교(지금 소속 학교)의 설정. 켜면 다른 학교의 전출 요청을 묻지 않고 승인(기본 끔) — 이름이 맞고 경고 없는 요청만 자동으로 받아요(경고 넘김·이름 다름·마지막 기관 관리자는 사람 승인 대기 · transfer.js autoHold · T-1435)
  words: {}, // 우리 학교 낱말(T-1359) — { 기본 낱말: 고른 말 }. 비면 기본 낱말 · 고를 수 있는 말은 shared/text/labels.js school_word
  contact: '', // 기관 관리자 연락처 글(T-1330) — 비면 승인 대기·연결 해제 화면에서 그 줄이 안 보인다
};

// 새 기관의 시작 묶음 = 3단계까지(시수표·출력·엑셀·자동 생성·고정 금지). 4단계 위는 꺼진 채 = 안 쓰는 학교엔 안 보인다.
export const NEW_ORG_FEATURES = featuresUpTo(3);

// zod 가 거부하는 넓은 안전 천장(이 위는 입력 실수·남용). 기관 limits 는 이 밑에서 경고만 한다.
export const CEIL = { periods: PERIOD_CEIL, grades: GRADE_CEIL, classNo: CLASS_NO_CEIL, students: 300, capacity: CAPACITY_CEIL, loadPerWeek: 100, block: 12, cells: 50000, rosterRows: 5000 };

// 상한 이름표 — 문구 파일 admin.limit_label (설정 키 → 문구 키)
const LABEL_KEY = { periods: 'periods', grades: 'grades', classNo: 'class_no', students: 'students', capacity: 'capacity', loadPerWeek: 'load_per_week', block: 'block', cells: 'cells', rosterRows: 'roster_rows' };
const labelOf = (key) => (Object.hasOwn(LABEL_KEY, key) ? t(`admin.limit_label.${LABEL_KEY[key]}`) : key);

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
// 깊은 병합 — 객체는 안으로 들어가 합치고 배열·값은 통째로 덮는다. undefined 는 건너뛴다.
export function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (v === undefined) continue;
    out[k] = isObj(out[k]) && isObj(v) ? deepMerge(out[k], v) : v;
  }
  return out;
}

export const mergeConfig = (stored) => deepMerge(DEFAULTS, isObj(stored) ? stored : {});

export async function loadConfig(pool, orgId) {
  const { rows } = await pool.query(`SELECT config FROM org WHERE id = $1 AND deleted_at IS NULL`, [orgId]);
  return mergeConfig(rows[0]?.config);
}

// 「평소보다 큼」 경고. pairs: { periods: 14, classNo: 70 } → [{key, msg}] (한도 이하는 빠진다)
export function limitWarnings(cfg, pairs) {
  const out = [];
  for (const [key, v] of Object.entries(pairs)) {
    const lim = cfg.limits?.[key];
    if (typeof v === 'number' && typeof lim === 'number' && v > lim) out.push({ key, msg: t('admin.config_warn.limit', { 항목: labelOf(key), 값: v, 한도: lim }) });
  }
  return out;
}

// 응답 본문에 경고를 붙인다(없으면 본문 그대로).
export const withWarnings = (body, warnings) => (warnings.length ? { ...body, warnings } : body);

// 담당 구분이 기관 목록 안인가. '담임' 은 후보 등급이 쓰는 값이라 늘 아는 값이다.
export const dutyKnown = (cfg, duty) => !duty || duty === DUTY.HOMEROOM || cfg.duties.includes(duty);
// 명단 올리기 글 → 담당 구분. 목록 글 그대로 > 담임 > 전담 > 비교과(옛 말 '전담·비교과' 는 전담). 그 밖 글은 그대로 두고(undefined = 너무 김) 알림 몫.
export const dutyFromText = (cfg, t) => (t === '' ? null : cfg.duties.includes(t) ? t : t.includes(DUTY.HOMEROOM) ? DUTY.HOMEROOM : t.includes(DUTY.SPECIALIST) ? DUTY.SPECIALIST : t.includes(DUTY.NONCLASS) ? DUTY.NONCLASS : t.length <= 20 ? t : undefined);
export const dutyWarnings = (cfg, duty) => (dutyKnown(cfg, duty) ? [] : [{ key: 'duty', msg: t('admin.config_warn.duty_unknown', { 구분: duty, 목록: cfg.duties.join('·') }) }]);

// 학기: 시작 달 목록(길이 자유)에서 이번 달이 속한 구간의 번호(1부터). 첫 시작 달 앞은 마지막 학기(해 넘김).
export function semesterOf(cfg, month) {
  const s = [...new Set(cfg.semesterStarts)].sort((a, b) => a - b);
  let n = 0;
  for (let i = 0; i < s.length; i++) if (month >= s[i]) n = i + 1;
  return n || s.length || 1;
}

// 학년도: 첫 학기 시작 달 앞(기본 1~2월)은 지난 해 학년도에 속한다(한국 학년도는 3월 시작 — 2027-01 은 2026학년도).
export function schoolYearOf(cfg, date) {
  const first = Math.min(...(cfg?.semesterStarts?.length ? cfg.semesterStarts : DEFAULTS.semesterStarts));
  return date.getFullYear() - (date.getMonth() + 1 < first ? 1 : 0);
}

// 학년의 (가장 긴 날) 교시 수: 그 학년 칸 → 기관에 적힌 교시 수 중 가장 큰 값 → fallback. (따로 노는 기본값을 한 곳으로)
export function periodsOf(periodConfig, grade, fallback) {
  const g = periodConfig?.grades ?? {};
  const own = periodsMax(periodConfig, grade, 0); // 요일별 교시가 있으면 가장 긴 날(T-1205)
  if (own > 0) return own;
  const all = Object.keys(g).map((k) => periodsMax(periodConfig, k, 0)).filter((n) => n > 0);
  return all.length ? Math.max(...all) : fallback;
}

// 그 학년 교시 수의 처음 값 — 기관 설정 firstPeriods(학년 칸 → base).
export const firstPeriodsOf = (cfg, grade) => {
  const fp = cfg?.firstPeriods ?? DEFAULTS.firstPeriods;
  const n = Number(fp.byGrade?.[grade]);
  return Number.isInteger(n) && n >= 1 ? n : (fp.base ?? DEFAULTS.firstPeriods.base);
};

// 새 학기 번호의 수 — 기관의 학기 시작 달 목록 길이(기본 2).
export const semesterCount = (cfg) => Math.max(1, new Set(cfg?.semesterStarts ?? DEFAULTS.semesterStarts).size);
