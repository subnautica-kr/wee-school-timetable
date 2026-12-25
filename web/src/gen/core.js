// 자동 생성 핵심 — 순수 함수(브라우저 웹 워커와 node 벤치가 같이 쓴다). 서버로 보내지 않는다.
// 필수 12 를 「성립」 기준으로, 라운드로빈(진도 맞춤)은 ord(반별 세션 시간순 순번) 비교로 센다.
// 충돌 판정은 교시가 아니라 시각 칸(clock)으로 한다 — 학년마다 점심 자리가 달라 「N교시」의 실제 시각이 다르다.
// 업무 규칙을 막지 않는다: 못 놓은 수업·남은 위반은 목록으로 돌려줄 뿐 결과를 버리지 않는다.

import { findOverlaps } from './overlap.js';
import { periodsOn } from '../../../shared/periods.js';
import { teachersOf } from '../../../shared/cellTeachers.js';
import { t } from '../../../shared/text/index.js';
import { PIN_KIND, LEVEL_OFF } from '../../../shared/codes.js';
import { teacherParam, DAY_MODE } from './soft.js';
import { resolveAvoid, resolveParams, resolveTeacherPrefs } from './resolve.js';

export const HARD_RULES = [
  t('generate.hard_rule.class_once'),
  t('generate.hard_rule.teacher_once'),
  t('generate.hard_rule.room_once'),
  t('generate.hard_rule.weekly_hours'),
  t('generate.hard_rule.grade_periods'),
  t('generate.hard_rule.lunch_empty'),
  t('generate.hard_rule.teacher_meal'),
  t('generate.hard_rule.teacher_unavail'),
  t('generate.hard_rule.room_unavail'),
  t('generate.hard_rule.class_pin'),
  t('generate.hard_rule.block_same_day'),
  t('generate.hard_rule.round_robin'),
];

// 저장 값(화면 글자 아님) — 고정·금지 칸(pins)의 대상 종류·칸 종류 · 특별실 쓰임. 비교는 이 상수로만.
export const PIN_TARGET = Object.freeze({ CLASS: '반', TEACHER: '교사', ROOM: '특별실' }); // 문구-예외: 저장 값
export const PIN_FIXED = PIN_KIND.FIXED;

export const DAYS = 5; // 기본 요일 수(기관 설정 weekdays 가 input.days 로 덮는다)
const W = 16; // 하루 칸 폭(교시·시각 ≤ 13)

// 시각 칸: 점심(N교시 뒤)이 있으면 그 뒤 교시는 한 칸 밀린다
// classInfo[반] = { L, P, PW?: {요일: 교시 수} } — 그 요일 교시 수(요일별 값 → 학년 값 → 12)
export const dayP = (info, weekday) => (info?.PW?.[weekday]) || info?.P || 12;

export const clockOf = (lunchAfter, period) => (lunchAfter > 0 && period > lunchAfter ? period + 1 : period);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 낱개 모으기(T-1402w) — 「교과별로 따로 모으기」를 켠 선생님(membership_id 문자열 목록). 배치 본체(prepare)와 권장 규칙(soft-adapter)이 같은 판정을 쓴다.
// 두 곳에서 읽는다: input.teachers[].gather_by_subject(서버 generate 재료 · 명단 줄 스위치) · input[SEPARATE_BY_SUBJECT_KEY](membership_id 배열 또는 {id:true})
export const SEPARATE_BY_SUBJECT_KEY = 'separate_by_subject';
export function resolveSeparate(src) {
  if (Array.isArray(src)) return src.filter((x) => x != null);
  if (src && typeof src === 'object') return Object.entries(src).filter(([, v]) => v === true).map(([k]) => k);
  return [];
}
export function separateTeachers(input) {
  const fromTeachers = (input?.teachers || []).filter((m) => m?.gather_by_subject === true && m.id != null).map((m) => m.id);
  return [...new Set([...resolveSeparate(input?.[SEPARATE_BY_SUBJECT_KEY]), ...fromTeachers].map(String))];
}
// 낱개를 놓을 때 같은 단위 낱개가 이미 있는 요일에 주는 가산점(탐욕 배치 점수에서 뺀다 · 같은 과목 하루 1칸 감점 3 보다 작다)
const GATHER_BONUS = 2.5;
// 배치 점수 항 셋의 세기(T-1463) — 탐욕 배치 점수(같은 날 같은 교과 ×3 · 난수 0~1)와 같은 눈금. 다시 놓는 점수엔 PLACE_REPAIR 배로 작게 더한다
const PLACE_PEN = Object.freeze({ avoid: 6, consec: 4, spread: 1, packBonus: 2, packOver: 4 });
const PLACE_REPAIR = 0.5;
// 특별실 날·교실 날 나누기(T-1470) — 탐욕 배치에서 특별실 수업이 있는 선생님의 수업을 놓을 때: 반대 종류가 이미 있는 날·남이 쓰는 정원 1 방 날은 +PEN,
// 같은 종류만 있는 날은 −BONUS(같은 날 같은 교과 감점 3 · 낱개 가산점 2.5 보다 작게 — 성립·골고루를 덮지 않는 가벼운 끌림)
const ROOM_DAY_PEN = 2;
const ROOM_DAY_BONUS = 1;
// 다듬기 돌기 상한 — 받아들인 옮김마다 (섞인 날+나눠 쓴 날, 소수 쪽 시수)가 줄어 끝나지만, 되돌림이 방 자리를 바꿀 수 있어 앞쪽 채우기·낱개 모으기(8)보다 짧게 끊는다
const ROOM_DAY_PASSES = 6;
// 두 칸 돌리기(T-1496)에서 함께 옮길 수업 수 상한 — 넘으면 그 돌리기는 안 한다(큰 학교에서 고리가 학교 전체로 번지는 것을 막는다)
const CHAIN_MAX = 24;

// 소규모교 설정을 생성 재료에 입힌다(순수). small = { enabled, homeroom_subject_ids, combined:[{classroom_ids}],
//   homeroom_fill(기본 켬): 담임 교과 줄에 교사가 비면 그 반 담임(classrooms[].homeroom_membership_id)으로 채운다
//   combined_mode(기본 'same_slot'): 복식 묶음 반들의 같은 교과·같은 교사 줄을 한 칸에 같이 놓는다 · 'separate' 면 따로 }
// 돌려주는 값: { lines(채운 줄), joint: [{lines:[줄...], hours}] } — 묶인 시수는 각 줄 weekly_hours 에서 빠진다.
export function applySmall(input) {
  const sm = input.small || {};
  const lines = (input.lines || []).map((l) => ({ ...l }));
  if (!sm.enabled) return { lines, joint: [] };
  if (sm.homeroom_fill !== false) {
    const hr = new Map((input.classrooms || []).map((c) => [String(c.id), c.homeroom_membership_id ?? null]));
    const subj = new Set((sm.homeroom_subject_ids || []).map(String));
    for (const l of lines) if (l.membership_id == null && subj.has(String(l.subject_id)) && hr.get(String(l.classroom_id)) != null) { l.membership_id = hr.get(String(l.classroom_id)); l.homeroom_filled = true; }
  }
  const joint = [];
  if (sm.combined_mode === 'separate') return { lines, joint };
  for (const g of sm.combined || []) {
    const ids = (g.classroom_ids || []).map(String);
    if (ids.length < 2) continue;
    // 교과 × 교사가 같은 줄을 묶음 반마다 하나씩 모은다(반 하나라도 빠지면 안 묶는다)
    const by = new Map();
    for (const l of lines) {
      if (!ids.includes(String(l.classroom_id)) || !l.subject_id || !(l.weekly_hours > 0)) continue;
      const k = `${l.subject_id}|${l.membership_id ?? ''}`;
      if (!by.has(k)) by.set(k, new Map());
      const m = by.get(k);
      if (!m.has(String(l.classroom_id))) m.set(String(l.classroom_id), l);
    }
    for (const m of by.values()) {
      if (m.size !== ids.length) continue;
      const ls = [...m.values()];
      const hours = Math.min(...ls.map((l) => l.weekly_hours));
      if (!(hours > 0)) continue;
      for (const l of ls) l.weekly_hours -= hours;
      joint.push({ lines: ls, hours });
    }
  }
  return { lines, joint };
}

// 입력: { classrooms:[{id,grade}], periods:{grades:{g:{periods,lunchAfter}}}, lines:[{classroom_id,membership_id,subject_id,special_room_id,weekly_hours,sync_progress,block?}], pins:[...] }
export function prepare(input) {
  const DAYS = Math.max(1, Math.min(7, Math.floor(input.days) || 5));
  const maxP = Math.max(1, Math.min(15, Math.floor(input.maxPeriods) || 12)); // 하루 칸 폭 W=16 안
  const defP = Math.max(1, Math.min(maxP, Math.floor(input.defaultPeriods) || 5));
  const off = new Set(input.hardOff || []); // 기관이 끈 하드 규칙(soft 로 내려감)
  const grades = input.periods?.grades || {};
  const classes = input.classrooms.map((c, i) => {
    const g = grades[c.grade] || grades[String(c.grade)] || {};
    // PD[d] = d 요일(0=월) 교시 수 — 요일별 교시(byDay)가 없으면 다섯 날 모두 학년 값. P = 가장 긴 날(칸 훑는 범위)
    const PD = Array.from({ length: DAYS }, (_, d) => Math.min(maxP, periodsOn(input.periods, c.grade, d + 1, defP)));
    return { id: c.id, grade: c.grade, idx: i, P: Math.max(...PD), PD, L: g.lunchAfter || 0 };
  });
  const clsIdx = new Map(classes.map((c) => [String(c.id), c.idx]));
  const tIdx = new Map();
  const rIdx = new Map();
  const key = (m, v) => {
    if (v == null) return -1;
    const k = String(v);
    if (!m.has(k)) m.set(k, m.size);
    return m.get(k);
  };
  // 방 이름이 비슷해도(과학실1·과학실2) 묶지 않는다(T-1437) — 아무 방이나 써도 되면 학교가 묶음(room_group_id)을 만든다
  const orig = new Map((input.rooms || []).map((r) => [String(r.id), r.id])); // 방 문자열 id → 원래 값(숫자)
  // 정원(T-1312): 정원 k 인 방은 자리 k 개(rIdx 칸)로 편다 — 자리 0 은 방 id 그대로, 나머지는 `id#i`. 한 자리엔 한 수업.
  // capacity 가 NULL·0 이면 1. input.rooms 에 없는 방(옛 재료)은 자리 1 개.
  const capOf = new Map((input.rooms || []).map((r) => [String(r.id), Math.max(1, Math.floor(Number(r.capacity)) || 1)]));
  const slotRoom = []; // 자리 칸 → 원래 방 id
  const slotsOf = (id) => {
    const n = capOf.get(String(id)) ?? 1;
    const out = [];
    for (let i = 0; i < n; i++) {
      const s = key(rIdx, i ? `${id}#${i}` : id);
      slotRoom[s] = orig.get(String(id)) ?? id;
      out.push(s);
    }
    return out;
  };
  // 묶음(room_group_id): 살아 있는 방만(서버가 거른 input.room_groups ∩ input.rooms). 묶음 전체 자리 = 방들 정원 합
  const known = new Set((input.rooms || []).map((r) => String(r.id)));
  const groupRooms = new Map((input.room_groups || []).map((g) => [String(g.id), (g.room_ids || []).filter((x) => known.has(String(x)))]));
  // 줄이 쓸 방 후보(방이 이긴다 · 방 하나를 적은 줄은 그 방만)
  const lessons = [];
  const skipped = [];
  const skippedLines = []; // [{load_id, classroom_id, subject_id, membership_id, reason: no_class|no_subject|no_hours}]
  const warnings = []; // 준비 단계 알림(막지 않음) — solve 결과 warnings 에 붙는다
  // 묶음에 살아 있는 방이 하나도 없으면 방 없이 놓고 room_group_empty 를 알린다(T-1792 · 판정 T-1791 12)
  const roomsOfLine = (l) => {
    if (l.special_room_id != null) return [l.special_room_id];
    if (l.room_group_id == null) return [];
    const rs = groupRooms.get(String(l.room_group_id)) ?? [];
    if (!rs.length) warnings.push({ rule: 'room_group_empty', classroom_id: l.classroom_id, subject_id: l.subject_id, room_group_id: l.room_group_id });
    return rs;
  };
  // 줄의 방 사용 시수(room_hours · NULL = 전부)만큼 앞 묶음부터 방을 붙인다. 연강은 쪼개지 않고 통째로 붙이고 room_block_whole 을 알린다.
  // 줄마다 한 번 만들어 복식 묶음 조각과 남은 홑 조각이 같은 시수를 나눠 쓴다. 부르면 이 조각에서 쓸 자리 후보([] = 방 안 씀)
  const takers = new Map();
  const roomTake = (l) => {
    if (takers.has(l)) return takers.get(l);
    const slots = roomsOfLine(l).flatMap(slotsOf);
    let left = l.room_hours == null ? Infinity : Math.max(0, Math.floor(l.room_hours));
    const f = (span) => {
      if (!slots.length || left <= 0) return [];
      if (span > left) warnings.push({ rule: 'room_block_whole', classroom_id: l.classroom_id, subject_id: l.subject_id, hours: span, room_hours: left });
      left -= span;
      return slots;
    };
    takers.set(l, f);
    return f;
  };
  // 둘째 교사(6번 T-1206): 줄의 「함께 시수」(second_hours · 비면 그 줄 시수 전부)만큼 앞 묶음부터 붙인다.
  // 연강 묶음은 쪼개지 않는다 — 남은 함께 시수보다 묶음이 길어도 통째로 붙이고 second_block 을 알린다.
  const secondOf = (l, t, hours) => {
    const sec = l.second_membership_id ?? null;
    const t2 = sec == null || sec === '' ? -1 : key(tIdx, sec);
    if (t2 < 0 || t2 === t) return { sec: null, t2: -1, left: 0 };
    const h2 = l.second_hours == null ? hours : Math.max(0, Math.floor(l.second_hours));
    return { sec, t2, left: h2 };
  };
  const attach = (S, span, l) => {
    if (S.t2 < 0 || S.left <= 0) return { t2: -1, sec: null };
    if (span > S.left) warnings.push({ rule: 'second_block', classroom_id: l.classroom_id, subject_id: l.subject_id, second_membership_id: S.sec, hours: span, second_hours: S.left });
    S.left -= span;
    return { t2: S.t2, sec: S.sec };
  };
  const tsOf = (t, t2) => [t, t2].filter((x, i, a) => x >= 0 && a.indexOf(x) === i);
  const small = applySmall(input);
  // 복식 묶음: 한 수업이 여러 반을 같은 교시에 차지한다(cs · lines). 진도 맞춤에서는 뺀다.
  for (const j of small.joint) {
    const cs = j.lines.map((l) => clsIdx.get(String(l.classroom_id)));
    if (cs.some((x) => x == null)) continue;
    const l0 = j.lines[0];
    const t = key(tIdx, l0.membership_id);
    // 줄마다 홑 줄과 같은 방 후보(방 · 방 묶음 · 정원 자리)와 방 사용 시수(T-1792 · 판정 T-1791 11 — 전엔 special_room_id 만 봤다)
    const takes = j.lines.map(roomTake);
    const blk = Math.max(1, Math.min(3, Math.floor(l0.block) || 1));
    let h = j.hours;
    const S = secondOf(l0, t, j.hours);
    while (h > 0) {
      const span = Math.min(blk, h);
      const { t2, sec } = attach(S, span, l0);
      // 후보가 같은 줄끼리는 한 방을 같이 쓴다. 자리 하나면 그 자리로 박고, 여럿인 첫 후보는 놓을 때 고른다(alt · pick) · 다른 후보가 또 여럿이면 첫 자리로 박는다
      const fix = [];
      let alt = null;
      const lineRoom = takes.map((f) => {
        const sl = f(span);
        if (!sl.length) return -1;
        if (alt && alt.join() === sl.join()) return -2;
        if (sl.length === 1 || alt) { if (!fix.includes(sl[0])) fix.push(sl[0]); return sl[0]; }
        alt = sl;
        return -2; // 놓을 때 고른 자리(L.r)
      });
      const rs = alt ? [...fix, alt[0]] : fix;
      lessons.push({ id: lessons.length, c: cs[0], cs, t, t2, ts: tsOf(t, t2), sec, r: rs.length ? rs[rs.length - 1] : -1, rs, lineRoom, ...(alt ? { alt, rsFix: fix } : {}), s: l0.subject_id, span, blk, sync: false, line: l0, lines: j.lines, fixed: false, d: -1, p: -1 });
      h -= span;
    }
  }
  for (const l of small.lines) {
    const ci = clsIdx.get(String(l.classroom_id));
    if (l.weekly_hours === 0 && small.joint.some((j) => j.lines.includes(l))) continue; // 전부 묶여 나간 줄
    if (ci == null || !l.subject_id || !(l.weekly_hours > 0)) { // 건너뛴 줄 — 개수(skipped)와 함께 줄 목록도 싣는다(T-1792 · 판정 T-1791 14)
      skipped.push(l);
      skippedLines.push({ load_id: l.id ?? null, classroom_id: l.classroom_id ?? null, subject_id: l.subject_id ?? null, membership_id: l.membership_id ?? null, reason: ci == null ? 'no_class' : !l.subject_id ? 'no_subject' : 'no_hours' });
      continue;
    }
    const t = key(tIdx, l.membership_id);
    const take = roomTake(l);
    let h = l.weekly_hours;
    const blk = Math.max(1, Math.min(3, Math.floor(l.block) || 1));
    const S = secondOf(l, t, l.weekly_hours);
    while (h > 0) {
      const span = Math.min(blk, h);
      const { t2, sec } = attach(S, span, l);
      const slots = take(span);
      const useRoom = slots.length > 0;
      const r = useRoom ? slots[0] : -1;
      lessons.push({ id: lessons.length, c: ci, cs: [ci], t, t2, ts: tsOf(t, t2), sec, r, rs: r >= 0 ? [r] : [], s: l.subject_id, span, blk, sync: !!l.sync_progress, line: l, lines: null, fixed: false, d: -1, p: -1, ...(useRoom && slots.length > 1 ? { alt: slots } : {}) });
      h -= span;
    }
  }
  const nC = classes.length;
  const nT = tIdx.size;
  const nR = rIdx.size;
  const classBlock = new Uint8Array(nC * DAYS * W);
  const teachBlockP = new Uint8Array(Math.max(1, nT) * DAYS * W);
  const roomBlockC = new Uint8Array(Math.max(1, nR) * DAYS * W);
  const fixedReq = []; // [{c, d, p, s}]
  for (const pin of input.pins || []) {
    if (pin?.kind === PIN_KIND.AVOID) continue; // 방어 한 줄: 피하기는 막기로 읽지 않는다(서버는 avoid 로 싣는다 · T-1458)
    const d = pin.weekday - 1;
    if (d < 0 || d >= DAYS || pin.period < 1 || pin.period >= W) continue;
    if (pin.target_kind === PIN_TARGET.CLASS) {
      const ci = clsIdx.get(String(pin.target_id));
      if (ci == null) continue;
      if (pin.kind === PIN_FIXED && pin.subject_id) fixedReq.push({ c: ci, d, p: pin.period, s: pin.subject_id });
      else classBlock[(ci * DAYS + d) * W + pin.period] = 1;
    } else if (pin.target_kind === PIN_TARGET.TEACHER) {
      const ti = tIdx.get(String(pin.target_id));
      if (ti != null) teachBlockP[(ti * DAYS + d) * W + pin.period] = 1;
    } else if (pin.target_kind === PIN_TARGET.ROOM) {
      const n = capOf.get(String(pin.target_id)) ?? 1; // 정원만큼 편 자리 모두 막는다
      for (let i = 0; i < n; i++) {
        const ri = rIdx.get(i ? `${pin.target_id}#${i}` : String(pin.target_id));
        if (ri != null) roomBlockC[(ri * DAYS + d) * W + pin.period] = 1; // 특별실은 시각 칸 기준
      }
    }
  }
  // 배치 점수 항 셋(T-1463) — 피하기 칸 · 선생님 연속 한도 · 선생님 요일 배치를 선생님 칸 배열로.
  // 값이 있는 선생님에게만 건다(피하기 칸이 있는 선생님 · 명단 세부값을 채운 선생님) — 학교 기본값엔 안 건다. 아무도 없으면 null 이라 solve 가 아무것도 안 더한다.
  // 규칙 수위 끔(이번만 권장 규칙 끔 포함)이면 그 항도 끈다 · 값 해석은 권장 점수(soft-adapter)와 같은 resolve.js · 선생님 → 학교 → 기본 차례는 soft.js teacherParam
  const lv = input.levels || {};
  let avoidT = null;
  const avoidSrc = lv.avoidance === LEVEL_OFF ? {} : resolveAvoid(input.avoid ?? input.weights?.avoid);
  for (const [tid, list] of Object.entries(avoidSrc)) {
    const ti = tIdx.get(String(tid));
    if (ti == null) continue;
    for (const a of list) {
      const d = a.weekday - 1;
      if (d >= DAYS || a.period >= W) continue;
      (avoidT ??= new Uint8Array(nT * DAYS * W))[(ti * DAYS + d) * W + a.period] = 1;
    }
  }
  const prefs = resolveTeacherPrefs(input.teachers);
  const pState = { teacherPrefs: prefs, params: resolveParams(input.params ?? input.weights?.params, input.lines) };
  let consecT = null; // 선생님 → 연속 한도(0 = 안 봄)
  let dayModeT = null; // 선생님 → 0 안 봄 · 1 분산 · 2 몰기
  let perDayT = null; // 선생님 → 하루 상한(몰기일 때만 읽힌다 · T-1462 와 같은 규칙)
  for (const [tid, p] of Object.entries(prefs)) {
    const ti = tIdx.get(tid);
    if (ti == null) continue;
    if (p.maxConsec != null && lv.consecutive !== LEVEL_OFF) (consecT ??= new Int16Array(nT))[ti] = p.maxConsec;
    if (lv.teacherDayCompact === LEVEL_OFF) continue;
    const mode = teacherParam(pState, tid, 'teacherDayMode', DAY_MODE.SPREAD);
    if (p.teacherDayMode == null && !(p.maxPerDay != null && mode === DAY_MODE.PACK)) continue; // 학교 값만 쓰는 선생님은 안 건다
    (dayModeT ??= new Int8Array(nT))[ti] = mode === DAY_MODE.PACK ? 2 : 1;
    (perDayT ??= new Int16Array(nT))[ti] = teacherParam(pState, tid, 'maxPerDay', 6);
  }
  const placePrefs = avoidT || consecT || dayModeT ? { avoidT, consecT, dayModeT, perDayT } : null;
  // 교사별 식사 후보 시각(가르치는 학년들의 점심 칸)
  const lunchClocks = Array.from({ length: nT }, () => new Set());
  for (const L of lessons) for (const c of L.cs) for (const t of L.ts) if (!off.has('teacherMealGap') && classes[c].L > 0) lunchClocks[t].add(classes[c].L + 1);
  // 진도 맞춤 묶음: 교사 × 학년 × 과목
  const groups = new Map();
  for (const L of lessons) {
    if (!L.sync || L.t < 0) continue;
    const gk = `${L.t}:${classes[L.c].grade}:${L.s}`;
    if (!groups.has(gk)) groups.set(gk, []);
    groups.get(gk).push(L);
    L.g = gk;
  }
  // 낱개 모으기 단위(T-1402w): gather_singles 켠 줄의 연강 줄 낱개(blk>1 · span 1)만 — 단위 = 선생님, 「교과별로 따로」 켠 선생님은 선생님+교과(soft gatherSingles 와 같은 키)
  // 켠 줄이 없으면 gatherUnits 가 비고 solve 의 모으기 손질은 아예 안 돈다
  const gatherUnits = new Map();
  const sepT = new Set(separateTeachers(input));
  for (const L of lessons) {
    if (!(L.blk > 1 && L.span === 1 && L.t >= 0)) continue;
    if (!(L.lines || [L.line]).some((l) => l.gather_singles === true)) continue;
    const m = String(L.line.membership_id);
    L.gk = sepT.has(m) ? `${m}|${L.s}` : m;
    (gatherUnits.get(L.gk) ?? gatherUnits.set(L.gk, []).get(L.gk)).push(L);
  }
  // 특별실 날·교실 날 나누기(T-1470) — 규칙(roomDaySplit)을 켠 학교만. 꺼지면 null 이라 solve 의 가산점·다듬기가 아예 안 돈다(난수도 안 쓴다).
  // 켜짐 판정은 권장 점수(soft-adapter resolveOptions · levels)와 같다. 세는 법도 soft.js roomDaySplit 과 같다:
  //   첫째 선생님(L.t)만 · 특별실 수업 = 칸에 방이 실리는 수업(rdR) · 교실 수업 = 방이 없는 수업(rdC) · 정원 2 이상 방은 「나눠 쓴 날」에서 안 센다
  const rdOpt = input.options ?? input.weights?.options;
  let roomDay = null;
  if (rdOpt && typeof rdOpt === 'object' && rdOpt.roomDaySplit === true && lv.roomDaySplit !== LEVEL_OFF) {
    const rIdxOf = new Map(); // 정원 1 방(원래 id 문자열) → 셈판 번호
    const rdRoom = (id) => {
      if (id == null || (capOf.get(String(id)) ?? 1) >= 2) return -1;
      const k = String(id);
      if (!rIdxOf.has(k)) rIdxOf.set(k, rIdxOf.size);
      return rIdxOf.get(k);
    };
    for (const L of lessons) {
      if (L.lines) { // 복식 묶음은 조각마다 줄별로 방을 쓰나(lineRoom · -1 = 안 씀) — 어느 방인지는 놓을 때 L.rs 로 센다
        L.rdR = L.lineRoom.some((x) => x !== -1);
        L.rdC = L.lineRoom.some((x) => x === -1);
      } else {
        L.rdR = L.rs.length > 0;
        L.rdC = !L.rdR;
      }
    }
    const slotRd = slotRoom.map((id) => rdRoom(id)); // 홑 수업은 놓을 때 고른 자리로 방이 정해진다 — 자리 → 셈판 번호(-1 = 안 셈)
    roomDay = { nRd: rIdxOf.size, slotRd };
  }
  const ids = { teachers: [...tIdx.keys()], rooms: [...rIdx.keys()] };
  return { orig, slotRoom, days: DAYS, small: input.small || null, joint: small.joint.length, classes, lessons, nC, nT, nR, classBlock, teachBlockP, roomBlockC, fixedReq, lunchClocks: lunchClocks.map((s) => [...s]), groups, gatherUnits, placePrefs, roomDay, skipped, skippedLines, ids, warnings };
}

// 한 후보 풀기. 상태는 prep 안 lessons 의 d/p 와 점유 배열.
export function solve(prep, { seed = 1, strategy = 0, deadline = Date.now() + 3000, init = null } = {}) {
  const R = rng(seed);
  const { classes, lessons, nC, nT, nR, classBlock, teachBlockP, roomBlockC, lunchClocks } = prep;
  const DAYS = prep.days;
  const classOcc = new Int32Array(nC * DAYS * W).fill(-1);
  const teachOcc = new Int32Array(Math.max(1, nT) * DAYS * W).fill(-1);
  const roomOcc = new Int32Array(Math.max(1, nR) * DAYS * W).fill(-1);
  const evicted = new Uint16Array(lessons.length);
  for (const L of lessons) { L.d = -1; L.p = -1; L.fixed = false; }

  const put = (L, d, p, v) => {
    for (const c of L.cs) {
      const k = classes[c];
      for (let i = 0; i < L.span; i++) {
        const pp = p + i;
        const cc = clockOf(k.L, pp);
        classOcc[(c * DAYS + d) * W + pp] = v;
        for (const t of L.ts) teachOcc[(t * DAYS + d) * W + cc] = v; // 교사 둘이면 둘 다 차지
        for (const r of L.rs) roomOcc[(r * DAYS + d) * W + cc] = v;
      }
    }
  };
  // 방 후보가 여럿(학교 묶음·규칙 임시 묶음·정원 자리)이면 그 칸에 빈 방을 고른다(없으면 비킬 수업이 가장 적은 방). 놓인 수업은 방을 안 바꾼다(remove 가 쓴 방을 비워야 해서)
  const pick = (L, d, p) => {
    let best = L.alt[0];
    let bs = Infinity;
    for (const r of L.alt) {
      let n = 0;
      for (const c of L.cs) for (let i = 0; i < L.span; i++) {
        const cc = clockOf(classes[c].L, p + i);
        if (roomBlockC[(r * DAYS + d) * W + cc]) n += 100;
        const o = roomOcc[(r * DAYS + d) * W + cc];
        if (o >= 0 && o !== L.id) n++;
      }
      if (n < bs) { bs = n; best = r; }
    }
    L.rs = L.rsFix?.length ? [...L.rsFix.filter((x) => x !== best), best] : [best]; // 복식 묶음은 박힌 방(rsFix) + 고른 방
    L.r = best;
  };
  // 배치 점수 항 셋(T-1463)의 셈 — 값 있는 선생님이 없으면(pp=null) 셈판도 없고 track·pen 이 아무것도 안 한다
  const pp = prep.placePrefs;
  const tPer = pp?.consecT ? new Int16Array(Math.max(1, nT) * DAYS * W) : null; // 선생님·요일·교시에 든 수업 수(연속은 교시로 센다 — soft consecutive 와 같게)
  const tDay = pp?.dayModeT ? new Int16Array(Math.max(1, nT) * DAYS) : null; // 선생님·요일 수업 시수
  const track = (L, d, p, s) => {
    for (const t of L.ts) {
      if (tPer && pp.consecT[t]) for (let i = 0; i < L.span; i++) tPer[(t * DAYS + d) * W + p + i] += s;
      if (tDay && pp.dayModeT[t]) tDay[t * DAYS + d] += s * L.span;
    }
  };
  // 피하기 칸 수(T-1489) — L 을 (d, p) 에 놓으면 그 선생님들의 피하기 칸에 걸리는 교시 수. 피하기 빈 학교(aOn=false)에선 안 부른다
  const aOn = !!pp?.avoidT;
  const aHit = (L, d, p) => {
    let n = 0;
    for (const t of L.ts) for (let i = 0; i < L.span; i++) if (pp.avoidT[(t * DAYS + d) * W + p + i]) n++;
    return n;
  };
  const aWorse = (L, d, p) => aHit(L, d, p) > aHit(L, L.d, L.p); // 옮기면 피하기 칸이 는다
  // L 을 (d, p) 에 놓으면 붙는 벌점(가점은 음수) — 난수를 안 부른다
  const pen = (L, d, p) => {
    let s = 0;
    for (const t of L.ts) {
      if (pp.avoidT) for (let i = 0; i < L.span; i++) if (pp.avoidT[(t * DAYS + d) * W + p + i]) s += PLACE_PEN.avoid;
      const mc = tPer ? pp.consecT[t] : 0;
      if (mc) {
        const b = (t * DAYS + d) * W;
        let a = p;
        while (a > 1 && tPer[b + a - 1] > 0) a--;
        let z = p + L.span - 1;
        while (z < W - 1 && tPer[b + z + 1] > 0) z++;
        if (z - a + 1 > mc) s += (z - a + 1 - mc) * PLACE_PEN.consec;
      }
      const dm = tDay ? pp.dayModeT[t] : 0;
      if (dm === 1) s += tDay[t * DAYS + d] * PLACE_PEN.spread; // 분산: 이미 많은 날일수록 덜 좋다
      else if (dm === 2) { // 몰기: 상한까지는 이미 있는 날로 모으고, 넘으면 벌점
        const n = tDay[t * DAYS + d];
        const over = n + L.span - pp.perDayT[t];
        if (over > 0) s += over * PLACE_PEN.packOver; else if (n > 0) s -= PLACE_PEN.packBonus;
      }
    }
    return s;
  };
  // 특별실 날·교실 날 셈판(T-1470) — 규칙을 켠 학교만(rd=null 이면 셈판도 없고 rdTrack·rdPen·다듬기가 안 돈다 · 난수 안 씀)
  //   tR·tC: 선생님×요일의 특별실·교실 수업 시수 · rT: 정원 1 방×요일×선생님 시수 · hasRoomT: 특별실 수업이 있는 선생님(없는 선생님은 끌림·다듬기 대상 아님)
  const rd = prep.roomDay;
  const nTd = Math.max(1, nT);
  const tR = rd ? new Int16Array(nTd * DAYS) : null;
  const tC = rd ? new Int16Array(nTd * DAYS) : null;
  const rT = rd ? new Int16Array(Math.max(1, rd.nRd) * DAYS * nTd) : null;
  const hasRoomT = rd ? new Uint8Array(nTd) : null;
  if (rd) for (const L of lessons) if (L.t >= 0 && L.rdR) hasRoomT[L.t] = 1;
  const rdRoomsOf = (L) => [...new Set(L.rs.map((r) => rd.slotRd[r] ?? -1).filter((x) => x >= 0))]; // 놓을 때 정해진 자리(홑·복식 같음)
  const rdTrack = (L, s) => {
    if (L.t < 0) return;
    const i = L.t * DAYS + L.d;
    if (L.rdR) tR[i] += s * L.span;
    if (L.rdC) tC[i] += s * L.span;
    for (const r of rdRoomsOf(L)) rT[(r * DAYS + L.d) * nTd + L.t] += s * L.span;
  };
  const place = (L, d, p) => { if (L.alt) pick(L, d, p); put(L, d, p, L.id); L.d = d; L.p = p; if (pp) track(L, d, p, 1); if (rd) rdTrack(L, 1); };
  const remove = (L) => { if (L.d < 0) return; if (pp) track(L, L.d, L.p, -1); if (rd) rdTrack(L, -1); put(L, L.d, L.p, -1); L.d = -1; L.p = -1; };
  // 남이 d 요일에 쓰는 정원 1 방이 L 의 방인가
  const rdShared = (L, d) => {
    for (const r of rdRoomsOf(L)) {
      const b = (r * DAYS + d) * nTd;
      for (let t = 0; t < nTd; t++) if (t !== L.t && rT[b + t] > 0) return true;
    }
    return false;
  };
  // 탐욕 배치 끌림(난수 안 씀) — 특별실 수업이 있는 선생님만
  const rdPen = (L, d) => {
    if (L.t < 0 || !hasRoomT[L.t]) return 0;
    const i = L.t * DAYS + d;
    const same = L.rdR ? tR[i] : tC[i];
    const opp = L.rdR ? tC[i] : tR[i];
    let s = opp > 0 ? ROOM_DAY_PEN : same > 0 ? -ROOM_DAY_BONUS : 0;
    if (L.rdR && rdShared(L, d)) s += ROOM_DAY_PEN;
    return s;
  };
  // 다듬기 목표(작을수록 좋다) — 첫째: 섞인 날 + 방을 나눠 쓴 날(soft.js 갈래별 수와 같은 셈) · 둘째: 그걸 풀려면 옮겨야 할 시수(섞인 날의 소수 쪽 · 나눠 쓴 방 날의 최다 선생님 밖)
  const rdScore = () => {
    let a = 0, b = 0;
    for (let i = 0; i < nTd * DAYS; i++) if (tR[i] > 0 && tC[i] > 0) { a++; b += Math.min(tR[i], tC[i]); }
    for (let k = 0; k < rd.nRd * DAYS; k++) {
      let n = 0, sum = 0, mx = 0;
      for (let t = 0; t < nTd; t++) { const v = rT[k * nTd + t]; if (v > 0) { n++; sum += v; if (v > mx) mx = v; } }
      if (n > 1) { a += n - 1; b += sum - mx; }
    }
    return a * 1e6 + b;
  };

  // 칸이 아예 안 되는가(막힘·범위·고정·식사) — 되면 비켜야 할 수업 수를 돌려준다(buf 에 담음)
  const buf = [];
  const occs = [];
  const cost = (L, d, p) => {
    buf.length = 0;
    if (L.alt && L.d < 0) pick(L, d, p);
    for (const c of L.cs) {
      const k = classes[c];
      if (p + L.span - 1 > k.PD[d]) return -1; // 그 요일 교시 수 밖
      if (L.span > 1 && k.L > 0 && p <= k.L && p + L.span - 1 > k.L) return -1; // 연강은 점심을 넘지 않는다
      for (let i = 0; i < L.span; i++) {
        const pp = p + i;
        const cc = clockOf(k.L, pp);
        if (classBlock[(c * DAYS + d) * W + pp]) return -1;
        occs.length = 0;
        occs.push(classOcc[(c * DAYS + d) * W + pp]);
        for (const t of L.ts) { // 두 교사 다 비어야 놓는다
          if (teachBlockP[(t * DAYS + d) * W + pp]) return -1;
          occs.push(teachOcc[(t * DAYS + d) * W + cc]);
        }
        for (const r of L.rs) {
          if (roomBlockC[(r * DAYS + d) * W + cc]) return -1;
          occs.push(roomOcc[(r * DAYS + d) * W + cc]);
        }
        for (const o of occs) {
          if (o === -2) return -1; // 교과만 박힌 고정 칸
          if (o < 0 || o === L.id) continue;
          if (lessons[o].fixed) return -1;
          if (!buf.includes(o)) buf.push(o);
        }
      }
    }
    // 식사용 빈 칸: 이 교사의 점심 후보 시각이 하루에 하나는 남아야 한다
    for (const t of L.ts) {
      const lc = lunchClocks[t];
      if (lc.length) {
        const mine = new Set();
        for (const c of L.cs) for (let i = 0; i < L.span; i++) mine.add(clockOf(classes[c].L, p + i));
        let free = 0;
        for (const c of lc) {
          if (mine.has(c)) continue;
          const o = teachOcc[(t * DAYS + d) * W + c];
          if (o < 0 || o === L.id || buf.includes(o)) free++;
        }
        if (!free) return -1;
      }
    }
    return buf.length;
  };

  // 1) 고정(반 고정 + 교과): 그 반 그 교과 수업 하나를 그 칸에 박는다. 없으면 교과만 있는 칸을 만든다
  const extra = [];
  const fixWarn = [];
  for (const f of prep.fixedReq) {
    // 못 지킨 고정 칸은 pin_fixed_skipped 로 알린다(T-1792 · 판정 T-1791 16) — out_of_periods 그 요일 교시 밖 · taken 앞 고정이 이미 씀 · blocked 수업은 있는데 그 칸에 못 놓음
    const skip = (reason) => fixWarn.push({ rule: 'pin_fixed_skipped', classroom_id: classes[f.c].id, subject_id: f.s, weekday: f.d + 1, period: f.p, reason });
    if (f.p > (classes[f.c].PD[f.d] ?? classes[f.c].P)) { skip('out_of_periods'); continue; }
    if (classOcc[(f.c * DAYS + f.d) * W + f.p] >= 0) { skip('taken'); continue; }
    const L = lessons.find((x) => x.c === f.c && x.cs.length === 1 && x.s === f.s && x.d < 0 && x.span === 1);
    if (L && cost(L, f.d, f.p) === 0) { place(L, f.d, f.p); L.fixed = true; } else if (!L) extra.push({ c: f.c, d: f.d, p: f.p, s: f.s });
    else skip('blocked');
  }
  for (const e of extra) classOcc[(e.c * DAYS + e.d) * W + e.p] = -2; // 교과만 있는 고정 칸(아무도 못 들어옴)

  // 2) 놓는 순서 — 전략마다 다르게(어려운 것 먼저가 기본)
  const tLoad = new Float64Array(Math.max(1, nT));
  for (const L of lessons) for (const t of L.ts) tLoad[t] += L.span; // 교사 부담 — 둘째로 든 시수도 센다
  const loadOf = (L) => L.ts.reduce((a, t) => a + tLoad[t], 0); // 교사 둘이면 두 부담을 더한다(더 어려운 수업)
  const free = lessons.filter((L) => !L.fixed);
  const jitter = new Float64Array(lessons.length).map(() => R());
  const diff = (L) => (L.r >= 0 ? 1000 : 0) + (L.span > 1 ? 250 * L.span : 0) + loadOf(L) * 4 + (L.sync ? 50 : 0);
  if (strategy % 4 === 0) free.sort((a, b) => diff(b) - diff(a) || jitter[a.id] - jitter[b.id]);
  else if (strategy % 4 === 1) free.sort((a, b) => diff(b) + jitter[b.id] * 200 - diff(a) - jitter[a.id] * 200);
  else if (strategy % 4 === 2) free.sort((a, b) => (b.r >= 0) - (a.r >= 0) || loadOf(b) - loadOf(a) || a.c - b.c);
  else free.sort((a, b) => jitter[a.id] - jitter[b.id]);

  // 하루에 같은 과목이 이미 있으면 덜 좋다(골고루 — 성립엔 무관한 가벼운 선호)
  const sameDay = (L, d) => {
    let n = 0;
    const k = classes[L.c];
    for (let p = 1; p <= k.P; p++) {
      const o = classOcc[(L.c * DAYS + d) * W + p];
      if (o >= 0 && o !== L.id && lessons[o].s === L.s) n++;
    }
    return n;
  };
  // 낱개 모으기(T-1402w): 같은 단위의 다른 낱개가 d 요일에 놓인 수 — 켠 줄이 없으면 gOn=false 라 아래 분기가 하나도 안 돈다(난수도 안 쓴다)
  const gUnits = prep.gatherUnits;
  const gOn = !!gUnits && gUnits.size > 0;
  const unitOn = (L, d) => {
    let n = 0;
    for (const o of gUnits.get(L.gk)) if (o !== L && o.d === d) n++;
    return n;
  };

  // 2-1) 이어 하기: 저장된 최선해(init 칸 목록)의 자리를 먼저 되살린다 — 단일 반 수업만, 안 맞으면 아래 배치가 새로 놓는다
  if (init?.length) {
    const pool = new Map();
    for (const c of init) {
      const key = `${c.classroom_id}|${c.subject_id}|${c.membership_id ?? ''}`;
      if (!pool.has(key)) pool.set(key, new Map());
      pool.get(key).set((c.weekday - 1) * W + c.period, c);
    }
    for (const L of free) {
      if (L.cs.length > 1) continue;
      const m = pool.get(`${classes[L.c].id}|${L.s}|${L.line.membership_id ?? ''}`);
      if (!m) continue;
      for (const [k0] of m) {
        const d = Math.floor(k0 / W), p = k0 % W;
        let ok = true;
        for (let i = 0; i < L.span; i++) if (!m.has(k0 + i)) ok = false;
        // 피하기 칸에 걸린 자리는 되살리지 않는다(T-1489) — 그 수업만 아래 배치가 새로 놓는다(피하기 빈 학교는 안 본다)
        if (!ok || cost(L, d, p) !== 0 || (aOn && aHit(L, d, p) > 0)) continue;
        place(L, d, p);
        for (let i = 0; i < L.span; i++) m.delete(k0 + i);
        break;
      }
    }
  }

  // 3) 탐욕 배치 — 비켜 줄 것 없는 칸 중 고른다
  const queue = [];
  for (const L of free) {
    if (L.d >= 0) continue;
    let best = null;
    let bestScore = Infinity;
    const k = classes[L.c];
    for (let d = 0; d < DAYS; d++) {
      let sd = sameDay(L, d) * 3;
      if (L.gk && unitOn(L, d) > 0) sd -= GATHER_BONUS; // 같은 단위 낱개가 있는 요일로 끌린다
      if (rd) sd += rdPen(L, d); // 같은 종류 날로 끌린다(T-1470 · 꺼지면 안 돈다)
      for (let p = 1; p <= k.P; p++) { // 복식 수업은 cost 가 반마다 범위를 다시 본다
        if (cost(L, d, p) !== 0) continue;
        const sc = sd + (pp ? pen(L, d, p) : 0) + R(); // 난수는 칸마다 한 번 그대로(T-1463 항은 난수를 안 부른다)
        if (sc < bestScore) { bestScore = sc; best = [d, p]; }
      }
    }
    if (best) place(L, best[0], best[1]); else queue.push(L);
  }

  // 4) 고치기 — 못 놓은 수업을 가장 적게 비키는 칸에 넣고, 밀려난 수업은 다시 줄에 선다
  let iter = 0;
  const maxIter = lessons.length * 60;
  while (queue.length && iter < maxIter) {
    if ((iter & 63) === 0 && Date.now() > deadline) break;
    iter++;
    const qi = Math.floor(R() * queue.length);
    const L = queue[qi];
    queue[qi] = queue[queue.length - 1];
    queue.pop();
    const k = classes[L.c];
    let best = null;
    let bestScore = Infinity;
    let bestEvict = null;
    for (let d = 0; d < DAYS; d++) {
      for (let p = 1; p <= k.P; p++) {
        const n = cost(L, d, p);
        if (n < 0) continue;
        let w = 0;
        for (const o of buf) w += 1 + evicted[o] * 0.5 + lessons[o].span;
        const sc = w * 10 + (pp ? pen(L, d, p) * PLACE_REPAIR : 0) + R() * 6;
        if (sc < bestScore) { bestScore = sc; best = [d, p]; bestEvict = buf.slice(); }
      }
    }
    if (!best) { queue.push(L); if (queue.length === 1 && iter > lessons.length * 4) break; continue; }
    for (const o of bestEvict) { remove(lessons[o]); evicted[o]++; queue.push(lessons[o]); }
    place(L, best[0], best[1]);
  }

  // 5) 진도 맞춤 다듬기 — ord 위반이 줄면 같은 반 안에서 칸을 옮기거나 맞바꾼다
  const groups = [...prep.groups.values()];
  let rr = roundRobin(prep);
  if (rr > 0 && !queue.length) {
    const bad = () => groups.filter((g) => groupRR(prep, g) > 0);
    let tries = 0;
    let stale = 0;
    while (rr > 0 && stale < 4000 && tries < 200000) {
      if ((tries & 31) === 0 && Date.now() > deadline) break;
      tries++;
      const gs = bad();
      if (!gs.length) break;
      const g = gs[Math.floor(R() * gs.length)];
      const L = g[Math.floor(R() * g.length)];
      if (L.fixed || L.d < 0) continue;
      const k = classes[L.c];
      if (L.cs.length > 1) { stale++; continue; }
      const d = Math.floor(R() * DAYS);
      const p = 1 + Math.floor(R() * k.P);
      const before = groupRR(prep, g);
      const od = L.d;
      const op = L.p;
      const n = cost(L, d, p);
      if (n < 0) { stale++; continue; }
      // 비킬 것이 같은 반 수업 하나뿐이고 그 수업이 내 자리로 갈 수 있으면 맞바꾼다
      if (n > 1) { stale++; continue; }
      const other = n === 1 ? lessons[buf[0]] : null;
      if (other && (other.c !== L.c || other.cs.length > 1 || other.span !== L.span || other.fixed)) { stale++; continue; }
      remove(L);
      if (other) remove(other);
      if (cost(L, d, p) !== 0) { place(L, od, op); if (other) place(other, d, p); stale++; continue; }
      place(L, d, p);
      if (other) {
        if (cost(other, od, op) !== 0) { remove(L); place(L, od, op); place(other, d, p); stale++; continue; }
        place(other, od, op);
      }
      let delta = groupRR(prep, g) - before;
      if (other?.g && other.g !== L.g) {
        // 다른 묶음도 바뀌었다 — 전체로 다시 센다
        const now = roundRobin(prep);
        delta = now - rr;
      }
      if (delta <= 0) { rr += delta; if (delta < 0) stale = 0; else stale++; } else {
        remove(L);
        if (other) remove(other);
        place(L, od, op);
        if (other) place(other, d, p);
        stale++;
      }
    }
    rr = roundRobin(prep);
  }

  // 6) 앞쪽 채우기(T-1340b) — 반·요일마다 마지막 수업 앞의 빈 교시(금지 칸 제외)를 같은 날 뒤 교시 수업이나
  //    다른 날 맨 끝의 1시간짜리 수업으로 메운다. 옮긴 칸이 비킬 것 없이(cost 0) 들어갈 때만, 진도 어긋남이 늘면 되돌린다.
  const slot = (c, d, p) => classOcc[(c * DAYS + d) * W + p];
  const lastOf = (c, d) => { for (let p = classes[c].PD[d]; p >= 1; p--) if (slot(c, d, p) !== -1) return p; return 0; };
  const holes = (c, d) => {
    const out = [];
    const last = lastOf(c, d);
    for (let p = 1; p < last; p++) if (slot(c, d, p) === -1 && !classBlock[(c * DAYS + d) * W + p]) out.push(p);
    return out;
  };
  const movable = (o) => o >= 0 && !lessons[o].fixed && lessons[o].cs.length === 1;
  const tryMove = (L, d, p) => {
    const od = L.d, op = L.p;
    const before = L.g ? groupRR(prep, prep.groups.get(L.g)) : 0;
    remove(L);
    if (cost(L, d, p) === 0) {
      place(L, d, p);
      if (!L.g || groupRR(prep, prep.groups.get(L.g)) <= before) return true;
      remove(L);
    }
    place(L, od, op);
    return false;
  };
  // 이어 메우기(T-1489 · 피하기 칸이 있는 학교의 첫 훑기에서만) — 빈 교시 (d, p) 를 끝 수업으로 못 메우면, 같은 반의 가운데 수업 S 를
  // (d, p) 로 데려오고 S 가 비운 자리를 그 날 맨 끝 수업(또는 다른 날 맨 끝 1시간 수업)으로 메운다. 둘 다 피하기 칸이 안 늘고 tryMove 를 지날 때만,
  // 아니면 S 를 제자리로. 빈 교시는 (d, p) 하나가 줄고 새로 안 생긴다(메운 수업은 그 날의 맨 끝이었다).
  const relay = (c, d, p) => {
    for (let d2 = 0; d2 < DAYS; d2++) {
      const last2 = lastOf(c, d2);
      for (let q2 = 1; q2 < last2; q2++) {
        const s = slot(c, d2, q2);
        if (!movable(s)) continue;
        const S = lessons[s];
        if (S.span !== 1 || S.p !== q2 || (d2 === d && q2 <= p) || aWorse(S, d, p)) continue;
        if (!tryMove(S, d, p)) continue;
        let ok = false;
        for (let d3 = 0; d3 < DAYS && !ok; d3++) {
          const q3 = lastOf(c, d3);
          const o = q3 ? slot(c, d3, q3) : -1;
          if (o === s || !movable(o) || lessons[o].span !== 1 || (d3 === d2 && q3 <= q2) || aWorse(lessons[o], d2, q2)) continue;
          ok = tryMove(lessons[o], d2, q2);
        }
        if (ok) return true;
        remove(S);
        place(S, d2, q2);
      }
    }
    return false;
  };
  if (!queue.length) {
    for (let pass = 0, moved = true; moved && pass < 8; pass++) { // 마감과 무관 — 5단계가 마감까지 쓰므로 여기서 마감을 보면 아예 안 돈다
      moved = false;
      for (let c = 0; c < nC; c++) for (let d = 0; d < DAYS; d++) {
        for (const p of holes(c, d)) {
          if (slot(c, d, p) !== -1) continue;
          let done = false;
          // 피하기 칸이 있는 학교는 두 번 훑는다(T-1489) — 먼저 옮겨도 피하기 칸이 안 느는 수업만, 없으면 지금대로(빈 교시가 피하기보다 큰 손해).
          // 피하기 빈 학교는 strict=0 한 번만이라 옛 결과 그대로
          for (let strict = aOn ? 1 : 0; strict >= 0 && !done; strict--) {
            // 같은 날 뒤 교시 수업(끝에서부터 — 끝을 당겨야 새 빈 칸이 덜 생긴다)
            for (let q = lastOf(c, d); q > p && !done; q--) {
              const o = slot(c, d, q);
              if (!movable(o) || lessons[o].p <= p) continue;
              if (strict && aWorse(lessons[o], d, p)) continue;
              done = tryMove(lessons[o], d, p);
            }
            // 다른 날 맨 끝의 1시간짜리 수업
            for (let d2 = 0; d2 < DAYS && !done; d2++) {
              if (d2 === d) continue;
              const q = lastOf(c, d2);
              const o = q ? slot(c, d2, q) : -1;
              if (!movable(o) || lessons[o].span !== 1) continue;
              if (strict && aWorse(lessons[o], d, p)) continue;
              done = tryMove(lessons[o], d, p);
            }
            if (strict && !done) done = relay(c, d, p);
          }
          if (done) moved = true;
        }
      }
    }
    rr = roundRobin(prep);
  }
  // 7) 낱개 모으기 다듬기(T-1402w) — 켠 줄의 낱개를 같은 단위 낱개가 더 많은 요일로 옮긴다(많은 요일 먼저).
  //    tryMove 라 하드 규칙(cost 0)·진도 어긋남은 그대로 지키고, 두 요일 앞쪽 빈 교시가 늘면 되돌린다. 난수를 안 쓴다.
  //    옮길 때마다 Σ(요일별 낱개 수)² 가 늘어 끝난다.
  if (gOn && !queue.length) {
    const twoHoles = (c, d1, d2) => holes(c, d1).length + (d2 !== d1 ? holes(c, d2).length : 0);
    const rrOf = (X) => (X.g ? groupRR(prep, prep.groups.get(X.g)) : 0);
    // 맞바꾸기: d·p 에 있는 같은 반 1시간 수업 o(낱개 모으기 대상 아님)를 L 자리로 보내고 L 을 d·p 에 놓는다 — 둘 다 cost 0 · 진도 어긋남·빈 교시가 안 늘 때만
    const trySwap = (L, o, d, p) => {
      const od = L.d, op = L.p;
      const before = twoHoles(L.c, od, d);
      const rb = rrOf(L) + rrOf(o);
      remove(L);
      remove(o);
      let ok = false;
      if (cost(L, d, p) === 0) {
        place(L, d, p);
        if (cost(o, od, op) === 0) {
          place(o, od, op);
          ok = rrOf(L) + rrOf(o) <= rb && twoHoles(L.c, od, d) <= before;
          if (!ok) remove(o);
        }
        if (!ok) remove(L);
      }
      if (!ok) { place(L, od, op); place(o, d, p); }
      return ok;
    };
    for (let pass = 0, moved = true; moved && pass < 8; pass++) {
      moved = false;
      for (const list of gUnits.values()) for (const L of list) {
        if (L.d < 0 || !movable(L.id)) continue;
        const here = unitOn(L, L.d);
        const days = [];
        for (let d = 0; d < DAYS; d++) {
          if (d === L.d) continue;
          const n = unitOn(L, d);
          if (n > here) days.push([n, d]);
        }
        days.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
        let done = false;
        for (const [, d] of days) {
          const od = L.d, op = L.p;
          const before = twoHoles(L.c, od, d);
          for (let p = 1; p <= classes[L.c].PD[d] && !done; p++) {
            if (slot(L.c, d, p) !== -1 || (aOn && aWorse(L, d, p)) || !tryMove(L, d, p)) continue; // 피하기 칸이 늘면 안 옮긴다(T-1489)
            if (twoHoles(L.c, od, d) <= before) done = true;
            else { remove(L); place(L, od, op); }
          }
          for (let p = 1; p <= classes[L.c].PD[d] && !done; p++) {
            const o = slot(L.c, d, p);
            if (!movable(o) || lessons[o].span !== 1 || lessons[o].gk) continue;
            if (aOn && aHit(L, d, p) + aHit(lessons[o], L.d, L.p) > aHit(L, L.d, L.p) + aHit(lessons[o], d, p)) continue; // 맞바꿔 피하기 칸이 늘면 안 한다(T-1489)
            done = trySwap(L, lessons[o], d, p);
          }
          if (done) break;
        }
        if (done) moved = true;
      }
    }
    rr = roundRobin(prep);
  }
  // 8) 특별실 날·교실 날 다듬기(T-1470) — 규칙을 켠 학교만. 섞인 날·방을 나눠 쓴 날에 놓인 수업을 다른 요일 빈 칸으로 옮기거나 같은 반의 같은 길이 수업과 맞바꾼다.
  //    받아들이는 조건(모두): 비킬 것 없이 들어감(cost 0 = 필수 규칙) · 목표(rdScore)가 줄어듦 · 진도 어긋남 · 두 요일 앞쪽 빈 교시 · 낱개 모으기 요일 수가 안 늚
  //    · 옮긴 수업(맞바꾸면 둘)의 권장 점수 pen 합이 안 나빠짐(T-1491 — 피하기·연속 한도·요일 배치를 다듬기가 되돌리지 않게).
  //    낱개 모으기(7)가 먼저 돌고 여기선 그 값을 나빠지게 하지 않으므로 둘이 서로 되돌리며 맴돌지 않는다. 차례가 정해져 있어 난수를 안 쓴다.
  let rdStat = null; // 다듬기 전·후(목표값 = 첫째×1e6 + 둘째 · 낱개 모으기 요일 수 합) — 켠 학교의 시험·재기용
  if (rd && !queue.length) {
    const twoH = (c, d1, d2) => holes(c, d1).length + (d2 !== d1 ? holes(c, d2).length : 0);
    const rrOf = (X) => (X.g ? groupRR(prep, prep.groups.get(X.g)) : 0);
    const gDays = (X) => {
      if (!X.gk) return 0;
      const s = new Set();
      for (const o of gUnits.get(X.gk)) if (o.d >= 0) s.add(o.d);
      return s.size;
    };
    const bad = (L) => {
      const i = L.t * DAYS + L.d;
      return (tR[i] > 0 && tC[i] > 0) || (L.rdR && rdShared(L, L.d));
    };
    // L 을 d·p 로 — 칸에 같은 반 같은 길이 수업 o 가 있으면 o 를 L 자리로 보낸다. 못 받아들이면 그대로 되돌린다
    // fix = 피하기 고치기(T-1496): 목표는 안 나빠지기만 하면 되고(≤) 권장 점수 pen 합이 줄어야(<) 받는다 — 보통은 목표가 줄고(<) pen 합이 안 나빠져야(≤) 받는다
    const better = (s0, fix) => (fix ? rdScore() <= s0 : rdScore() < s0);
    const penOk = (b, a, fix) => (fix ? b < a : b <= a);
    const attempt = (L, d, p, fix = false) => {
      const oi = slot(L.c, d, p);
      let o = null;
      if (oi >= 0) {
        if (!movable(oi)) return false;
        o = lessons[oi];
        if (o === L || o.span !== L.span || o.d !== d || o.p !== p) return false;
      } else if (oi !== -1) return false;
      const od = L.d, op = L.p;
      const s0 = rdScore();
      const h0 = twoH(L.c, od, d);
      const r0 = rrOf(L) + (o ? rrOf(o) : 0);
      const g0 = gDays(L) + (o ? gDays(o) : 0);
      remove(L);
      if (o) remove(o);
      // 권장 점수(T-1491) — 둘 다 뺀 채로 옮기기 전·후 자리의 pen 합을 잰다(넣은 채로 재면 자기 자신이 섞인다). 권장 규칙 없는 학교(pp=null)는 안 잰다
      const pOk = !pp || penOk(pen(L, d, p) + (o ? pen(o, od, op) : 0), pen(L, od, op) + (o ? pen(o, d, p) : 0), fix);
      let ok = false;
      if (pOk && cost(L, d, p) === 0) {
        place(L, d, p);
        if (!o || cost(o, od, op) === 0) {
          if (o) place(o, od, op);
          ok = better(s0, fix) && twoH(L.c, od, d) <= h0 && rrOf(L) + (o ? rrOf(o) : 0) <= r0 && gDays(L) + (o ? gDays(o) : 0) <= g0;
          if (!ok && o) remove(o);
        }
        if (!ok) remove(L);
      }
      if (!ok) { place(L, od, op); if (o) place(o, d, p); }
      return ok;
    };
    // 두 칸 돌리기(T-1496) — 선생님이 꽉 차서 한 칸 옮김·같은 반 맞바꿈이 다 막히는 학교(반 여섯 꼴: 전담 주 30시간)를 위해,
    //   L 의 칸 A(L.d·L.p)와 칸 B(d·p)를 L 의 반부터 「걸리는 반」까지 함께 맞바꾼다(시간표의 고리 맞바꿈).
    //   걸리는 수업 = 옮겨 갈 칸에서 같은 반·같은 선생님·같은 방을 쓰는 수업 — 그 수업도 반대 칸으로 같이 옮긴다.
    //   한 시간짜리 · 한 반 수업 · 고정 아님만 돌린다(하나라도 아니면 안 함). 받아들이는 조건은 attempt 와 같다(필수 규칙 · 목표 줄어듦 · 빈 교시 · 진도 · 낱개 모으기 · 권장 점수).
    const chain = (L, d, p, fix = false) => {
      const od = L.d, op = L.p;
      const at = new Map(); // 수업 번호 → 지금 칸이 A(0)인가 B(1)인가
      const todo = [];
      const add = (oi, side) => {
        if (oi === -1) return true;
        if (!movable(oi)) return false;
        if (at.has(oi)) return at.get(oi) === side;
        const X = lessons[oi];
        if (X.span !== 1 || (side ? X.d !== d || X.p !== p : X.d !== od || X.p !== op)) return false;
        at.set(oi, side);
        todo.push(oi);
        return at.size <= CHAIN_MAX;
      };
      if (L.span !== 1 || !add(L.id, 0) || !add(slot(L.c, d, p), 1)) return false;
      while (todo.length) {
        const X = lessons[todo.pop()];
        const side = at.get(X.id);
        const td = side ? od : d, tp = side ? op : p; // X 가 갈 칸
        const k = classes[X.c];
        if (tp > k.PD[td] || classBlock[(X.c * DAYS + td) * W + tp]) return false;
        if (!add(slot(X.c, td, tp), 1 - side)) return false;
        const cc = clockOf(k.L, tp);
        for (const t of X.ts) { const o = teachOcc[(t * DAYS + td) * W + cc]; if (o >= 0 && !add(o, 1 - side)) return false; }
        for (const r of X.rs) { const o = roomOcc[(r * DAYS + td) * W + cc]; if (o >= 0 && !add(o, 1 - side)) return false; }
      }
      const xs = [...at.keys()].map((i) => lessons[i]);
      const dest = (X) => (at.get(X.id) ? [od, op] : [d, p]);
      const home = (X) => (at.get(X.id) ? [d, p] : [od, op]);
      const cls = [...new Set(xs.map((X) => X.c))];
      const grp = [...new Set(xs.filter((X) => X.g).map((X) => X.g))];
      const gk = [...new Set(xs.filter((X) => X.gk).map((X) => X.gk))];
      const hSum = () => cls.reduce((a, c) => a + twoH(c, od, d), 0);
      const rSum = () => grp.reduce((a, g) => a + groupRR(prep, prep.groups.get(g)), 0);
      const gdSum = () => gk.reduce((a, k) => a + gDays(gUnits.get(k)[0]), 0);
      const s0 = rdScore(), h0 = hSum(), r0 = rSum(), g0 = gdSum();
      // 되돌릴 땐 원래 방 그대로(T-1499) — place 가 방을 다시 고르면 방 후보 여럿인 수업이 다 비운 칸에서 남의 방을 잡고,
      //   그 방만 쓰는 수업이 cost 검사 없이 그 위에 놓여 같은 방·같은 교시에 수업 둘이 된다
      const rooms = xs.map((X) => [X.rs, X.r]);
      const back = () => {
        for (const X of xs) remove(X);
        xs.forEach((X, i) => { const a = X.alt; X.alt = null; [X.rs, X.r] = rooms[i]; place(X, ...home(X)); X.alt = a; });
        return false;
      };
      for (const X of xs) remove(X);
      if (pp) { // 권장 점수 — 다 뺀 채로 전·후 자리의 pen 합(attempt 와 같은 잣대)
        let a = 0, b = 0;
        for (const X of xs) { a += pen(X, ...home(X)); b += pen(X, ...dest(X)); }
        if (!penOk(b, a, fix)) return back();
      }
      for (const X of xs) {
        if (cost(X, ...dest(X)) !== 0) return back();
        place(X, ...dest(X));
      }
      if (better(s0, fix) && hSum() <= h0 && rSum() <= r0 && gdSum() <= g0) return true;
      return back();
    };
    const gSum = () => { let n = 0; for (const list of gUnits.values()) n += gDays(list[0]); return n; };
    const aSum = () => { let n = 0; if (aOn) for (const L of lessons) if (L.d >= 0) n += aHit(L, L.d, L.p); return n; }; // 피하기 칸에 걸린 교시 수 합(T-1491 재기용)
    const st = { before: rdScore(), gatherBefore: gSum(), avoidBefore: aSum(), moves: 0, passes: 0 };
    for (let pass = 0, moved = true; moved && pass < ROOM_DAY_PASSES; pass++) {
      moved = false;
      st.passes++;
      for (const L of lessons) {
        if (L.d < 0 || L.t < 0 || !hasRoomT[L.t] || !movable(L.id) || !bad(L)) continue;
        // 갈 요일 차례: 같은 종류만 있는 날 → 그 선생님 수업이 없는 날 → 나머지(같은 차례면 앞 요일)
        const rank = (d) => {
          const i = L.t * DAYS + d;
          const same = L.rdR ? tR[i] : tC[i];
          const opp = L.rdR ? tC[i] : tR[i];
          return opp > 0 ? 2 : same > 0 ? 0 : 1;
        };
        const days = [];
        for (let d = 0; d < DAYS; d++) if (d !== L.d) days.push(d);
        days.sort((a, b) => rank(a) - rank(b) || a - b);
        let done = false;
        for (const d of days) {
          for (let p = 1; p <= classes[L.c].PD[d] && !done; p++) done = attempt(L, d, p);
          if (done) break;
        }
        for (const d of days) { // 한 칸 옮김이 다 막혔으면 두 칸 돌리기(T-1496)
          if (done) break;
          for (let p = 1; p <= classes[L.c].PD[d] && !done; p++) done = chain(L, d, p);
        }
        if (done) { moved = true; st.moves++; }
      }
    }
    rr = roundRobin(prep);
    // 피하기 고치기(T-1496) — 다듬기가 피하기 칸 위반을 남겼으면, 목표(섞인 날·나눠 쓴 날)를 안 나빠지게 하면서 권장 점수가 주는 옮김·돌리기로 비킨다.
    //   피하기 칸이 없는 학교(aOn=false)는 안 돈다. 받아들일 때마다 pen 합이 줄어 끝난다.
    if (aOn && pp) {
      for (let pass = 0, moved = true; moved && pass < ROOM_DAY_PASSES; pass++) {
        moved = false;
        for (const L of lessons) {
          if (L.d < 0 || !movable(L.id) || !aHit(L, L.d, L.p)) continue;
          let done = false;
          for (let d = 0; d < DAYS && !done; d++) for (let p = 1; p <= classes[L.c].PD[d] && !done; p++) done = attempt(L, d, p, true) || chain(L, d, p, true);
          if (done) { moved = true; st.moves++; }
        }
      }
    }
    rdStat = { ...st, after: rdScore(), gatherAfter: gSum(), avoidAfter: aSum() };
  }
  let gaps = 0;
  for (let c = 0; c < nC; c++) for (let d = 0; d < DAYS; d++) gaps += holes(c, d).length;

  const cells = [];
  // 칸의 방 — 홑 수업은 L.rs[0] 자리 · 복식 묶음은 줄 j 의 lineRoom(-1 안 씀 · -2 놓을 때 고른 L.r · 그 밖 박힌 자리)
  const roomOfCell = (L, j) => {
    const s = L.lines ? (L.lineRoom[j] === -2 ? L.r : L.lineRoom[j]) : (L.rs.length ? L.rs[0] : -1);
    return s >= 0 ? (prep.slotRoom[s] ?? null) : null;
  };
  // load_id = 이 칸이 나온 시수표 줄(teaching_load id · 공통 시수 펼침 줄은 공통 줄 id) · single = 연강 있는 줄(blk>1)의 길이 1 조각(낱개)만 true — 연강 없는 줄은 늘 false. 저장 칸이 아니라 뒤 판(낱개 모으기)이 읽는다
  for (const L of lessons) {
    if (L.d < 0) continue;
    const ls = L.lines || [L.line];
    for (let j = 0; j < L.cs.length; j++) {
      for (let i = 0; i < L.span; i++) {
        cells.push({ classroom_id: classes[L.cs[j]].id, weekday: L.d + 1, period: L.p + i, subject_id: L.s, membership_id: ls[j].membership_id ?? null, load_id: ls[j].id ?? null, single: L.blk > 1 && L.span === 1, ...(L.sec != null ? { second_membership_id: L.sec } : {}), special_room_id: roomOfCell(L, j) }); // 고른 자리의 방(방 사용 시수 밖이면 비움)
      }
    }
  }
  for (const e of extra) cells.push({ classroom_id: classes[e.c].id, weekday: e.d + 1, period: e.p, subject_id: e.s, membership_id: null, special_room_id: null, load_id: null, single: false });
  const unplaced = queue.flatMap((L) => L.cs.map((c) => ({ classroom_id: classes[c].id, subject_id: L.s, membership_id: L.line.membership_id ?? null, ...(L.sec != null ? { second_membership_id: L.sec } : {}), hours: L.span, ...(L.cs.length > 1 ? { combined: true } : {}) })));
  const warnings = [...(prep.warnings || []), ...fixWarn, ...unplaced.filter((u) => u.hours > 1).map((u) => ({ rule: 'block_unplaced', classroom_id: u.classroom_id, subject_id: u.subject_id, hours: u.hours }))]; // 연강을 못 놓음 — 막지 않고 알린다
  for (const L of queue) if (L.alt || L.rs?.length) warnings.push({ rule: 'room_pool_full', classroom_id: classes[L.c].id, subject_id: L.s, hours: L.span }); // 방이 걸린 수업을 못 놓음(후보 방 수와 상관없이) — 알리고 생성은 계속
  return { cells, unplaced, warnings, hard: unplaced.reduce((a, u) => a + u.hours, 0), rr, gaps, iter, ...(rdStat ? { roomDayPolish: rdStat } : {}) };
}

// 진도 맞춤 위반 수 — 한 교사 안 같은 학년·과목 묶음에서, 반마다 세션을 시간순으로 세운 순번(ord)을 비교한다.
// ord k+1 이 다른 반의 ord k 보다 먼저 시작하면 위반 1. 차시 번호를 비교하지 않는다(오탐 방지). 연강은 한 세션.
export function groupRR(prep, g) {
  const { classes } = prep;
  const byClass = new Map();
  for (const L of g) {
    if (L.d < 0) continue;
    const t = L.d * W + clockOf(classes[L.c].L, L.p);
    if (!byClass.has(L.c)) byClass.set(L.c, []);
    byClass.get(L.c).push(t);
  }
  const lists = [...byClass.values()].map((a) => a.sort((x, y) => x - y));
  if (lists.length < 2) return 0;
  let v = 0;
  const maxK = Math.max(...lists.map((a) => a.length));
  for (let k = 0; k + 1 < maxK; k++) {
    for (const X of lists) {
      if (X.length <= k + 1) continue;
      for (const Y of lists) {
        if (X === Y || Y.length <= k) continue;
        if (X[k + 1] < Y[k]) v++;
      }
    }
  }
  return v;
}
export function roundRobin(prep) {
  let v = 0;
  for (const g of prep.groups.values()) v += groupRR(prep, g);
  return v;
}

// best-of-K: 전략·씨앗을 바꿔 K 개를 만들고 [성립(못 놓은 시수) · 진도 위반 · 권장 점수] 순으로 줄 세운다
// 방 이름 종류 — 정의는 shared/roomKind.js (생성기는 이걸로 묶지 않는다 · T-1437)
export { roomKind } from '../../../shared/roomKind.js';
const SOFT_FAILED = Number.MAX_SAFE_INTEGER; // 권장 점수 실패 후보의 점수(가장 나쁨 · JSON 에 실리는 유한수)
export function generate(input, { k = 8, perMs = 3000, seed = 1, softScore = () => 0, onProgress, init = null } = {}) {
  const prep = prepare(input);
  const out = [];
  const t0 = Date.now();
  for (let i = 0; i < k; i++) {
    const s0 = Date.now();
    const { roomDayPolish: _rdp, ...r } = solve(prep, { seed: seed + i * 7919, strategy: i, deadline: s0 + perMs, init }); // 다듬기 전·후 값은 solve 안쪽 재기용 — 응답엔 안 싣는다(T-1491)
    // 권장 점수 계산이 터지면 가장 나쁜 점수로 맨 뒤에 세우고 softFailed 깃발 + soft_failed 알림(T-1792 · 판정 T-1791 13 — 전엔 0 = 가장 좋은 점수)
    let soft = 0;
    let softFailed = false;
    try { soft = Number(softScore({ cells: r.cells, input })) || 0; } catch { soft = SOFT_FAILED; softFailed = true; }
    if (softFailed) r.warnings = [...r.warnings, { rule: 'soft_failed' }];
    // 특별실 날·교실 날 갈래별 수(T-1469) — 규칙이 꺼져 있으면 필드 자체를 안 싣는다(점수·배치와 무관한 세기)
    let roomDayKinds = null;
    try { roomDayKinds = softScore.kindCounts?.({ cells: r.cells, input }) ?? null; } catch { roomDayKinds = null; }
    out.push({ ...r, soft, ...(softFailed ? { softFailed } : {}), ...(roomDayKinds ? { roomDayKinds } : {}), strategy: i, ms: Date.now() - s0 });
    // candidates: 지금까지 만든 것을 줄 세운 중간 결과(탭을 닫아도 이어 쓰도록 메인 스레드가 저장한다)
    onProgress?.({ done: i + 1, k, hard: r.hard, rr: r.rr, candidates: [...out].sort((a, b) => a.hard - b.hard || a.rr - b.rr || a.soft - b.soft).map((c, rank) => ({ rank, hard: c.hard, rr: c.rr, gaps: c.gaps, soft: c.soft, ...(c.softFailed ? { softFailed: true } : {}), ...(c.roomDayKinds ? { roomDayKinds: c.roomDayKinds } : {}), cells: c.cells, unplaced: c.unplaced, warnings: c.warnings })) });
  }
  out.sort((a, b) => a.hard - b.hard || a.rr - b.rr || a.soft - b.soft);
  return { candidates: out.map((c, rank) => ({ ...c, rank })), skipped: prep.skipped.length, ...(prep.skippedLines.length ? { skippedLines: prep.skippedLines } : {}), ms: Date.now() - t0 };
}

// 수정 모드: 한 반 안에서 칸 둘을 맞바꿨을 때 생기는 충돌(시각 칸 기준) — 칸 색을 정한다.
// cells: 시안 전체 칸 · cls: {id→{grade,L}} 반 정보 · 돌려주는 값: [{rule}] (없으면 안전)
export function moveConflicts(cells, classInfo, from, to, ctx = null) {
  const at = (c, w, p) => cells.find((x) => x.classroom_id === c && x.weekday === w && x.period === p);
  const a = at(from.classroom_id, from.weekday, from.period);
  const b = at(to.classroom_id, to.weekday, to.period);
  const moved = [];
  if (a) moved.push({ ...a, weekday: to.weekday, period: to.period });
  if (b) moved.push({ ...b, weekday: from.weekday, period: from.period });
  const rest = cells.filter((x) => x !== a && x !== b);
  if (ctx) { // 복식 묶음 · 교시 시각을 아는 판(서버 겹침 검사와 같은 규칙)
    const now = currentConflicts([...rest, ...moved], classInfo, ctx);
    const out = [];
    for (const m of moved) {
      if (m.period > dayP(classInfo[m.classroom_id], m.weekday)) out.push({ rule: 'out_of_range' });
      out.push(...(now.get(`${m.classroom_id}:${m.weekday}:${m.period}`) || []));
    }
    return out;
  }
  return conflictsOf(moved, rest, classInfo);
}

// 칸 목록 안 각 칸이 지금 걸린 충돌(시각 칸 기준). 돌려주는 값: Map(key → [{rule}])
export function currentConflicts(cells, classInfo, ctx = null) {
  const res = new Map();
  if (ctx) {
    for (const f of findOverlaps(cells, ctx)) {
      for (const c of f.cells) {
        const ck = `${c.classroom_id}:${c.weekday}:${c.period}`;
        const list = res.get(ck) ?? res.set(ck, []).get(ck);
        if (!list.some((x) => x.rule === f.rule)) list.push({ rule: f.rule });
      }
    }
    return res;
  }
  const by = new Map();
  for (const c of cells) {
    const info = classInfo[c.classroom_id] || { L: 0 };
    const clock = clockOf(info.L, c.period);
    const keys = teachersOf(c).map((t) => `teacher_overlap:${t}:${c.weekday}:${clock}`); // 첫째·둘째 교사 각각
    if (c.special_room_id) keys.push(`room_overlap:${c.special_room_id}:${c.weekday}:${clock}`);
    for (const k of keys) {
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(c);
    }
  }
  for (const [k, list] of by) {
    if (new Set(list.map((c) => c.classroom_id)).size < 2) continue;
    const rule = k.split(':')[0];
    for (const c of list) {
      const ck = `${c.classroom_id}:${c.weekday}:${c.period}`;
      if (!res.has(ck)) res.set(ck, []);
      res.get(ck).push({ rule });
    }
  }
  return res;
}

function conflictsOf(moved, rest, classInfo) {
  const out = [];
  for (const m of moved) {
    const info = classInfo[m.classroom_id] || { L: 0, P: 12 };
    if (m.period > dayP(info, m.weekday)) out.push({ rule: 'out_of_range' });
    const clock = clockOf(info.L, m.period);
    for (const o of rest) {
      if (o.classroom_id === m.classroom_id || o.weekday !== m.weekday) continue;
      const oc = clockOf((classInfo[o.classroom_id] || { L: 0 }).L, o.period);
      if (oc !== clock) continue;
      const ot = teachersOf(o).map(String);
      if (teachersOf(m).some((t) => ot.includes(String(t)))) out.push({ rule: 'teacher_overlap' }); // 첫째·둘째 어느 쪽이든
      if (m.special_room_id && o.special_room_id === m.special_room_id) out.push({ rule: 'room_overlap' });
    }
  }
  return out;
}
