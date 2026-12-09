// 권장 규칙 20 — 순수 함수만(웹 워커에서 import 가능 · DOM·fetch 없음).
// 규칙은 점수가 아니라 「위반 목록」을 낸다. 점수는 묶음(거의필수 100 · 중요 20 · 선호 3) × 교사 티어 배수.
// 가중 숫자는 사용자에게 안 보이고 우선순위(묶음)로만 받는다. 기관 설정 JSON(org.soft_weights)이 DEFAULT_WEIGHTS 를 덮는다.
//
// state 꼴(생성기·검사기가 같은 모양으로 만든다)
//   classrooms: [{id, grade, class_no}]
//   teachers:   [{id, tier}]                      tier 1 보직 · 2 일반 전담 · 3 지원인력
//   cells:      [{classroom_id, weekday, period, subject_id, teacher_id, room_id}]
//   lunchAfter: {grade: n}                        n 교시 뒤가 점심(기본 4)
//   avoid:      {teacher_id: [{weekday, period}]}  회피 칸
//   classOff:   ['반|요일|교시']                  반 금지 칸(classGap 이 빈 교시로 안 센다)
//   options:    {roomClassSplit, oneSubjectDay, roomDaySplit: bool}  기본 끔인 셋
//   gradePeriods: {grade: n}                      학년별 하루 교시 수(가장 긴 날) — roomDaySplit 의 「필요한 날 수」 기준(T-1468)
//   roomCap:    {room_id: n}                      방 정원 — 2 이상인 방은 roomDaySplit 의 「방을 나눠 쓰는 날」에서 안 센다
//   gatherLoads: [load_id]                        「낱개 모으기」를 켠 시수표 줄 · cells 의 load_id·single(연강 줄의 낱개)과 맞춘다
//   separateTeachers: [teacher_id]                「교과별로 따로 모으기」를 켠 선생님(모으는 단위 선생님+교과)
//   params:     {earlyTiers=[1,2], maxConsec=6, dailySubjectCap=6, amTolerance=3, teacherDayMode='분산'|'몰기', roundSubjects:[subject_id]}
//   teacherPrefs: {teacher_id: {maxConsec?, maxPerDay?, teacherDayMode?, oneSubjectDay?}}  선생님 세부값(명단 칸 · T-1462) — 있으면 params·options 보다 먼저 읽는다

import { t } from '../../../shared/text/index.js';
import { LEVEL } from '../../../shared/codes.js';

// 저장 값(화면 글자 아님) — 기관 설정(org.soft_weights)의 묶음 이름·교사 요일 배치 방식 · 규칙 수위 「끔」. 비교는 이 상수로만, 화면 낱말은 rules.band·rules.day_mode.
export const BAND = Object.freeze({ MUST: '거의필수', IMPORTANT: '중요', PREFER: '선호' }); // 문구-예외: 저장 값
export const DAY_MODE = Object.freeze({ SPREAD: '분산', PACK: '몰기' }); // 문구-예외: 저장 값
const LEVEL_OFF = LEVEL.OFF;

export const BANDS = [BAND.MUST, BAND.IMPORTANT, BAND.PREFER];

export const DEFAULT_WEIGHTS = {
  bands: { 거의필수: 100, 중요: 20, 선호: 3 },
  // 규칙마다 묶음을 바꾸고 싶을 때 { code: '중요' }
  ruleBand: {},
  // 교사 티어 배수. avoidance 는 티어 차등이 세기를 맡는다(티어1 ×300 · 티어3 ×1) — 티어2 는 중간값
  tierMult: { 1: 1, 2: 1, 3: 1 },
  avoidanceTierMult: { 1: 300, 2: 30, 3: 1 },
};

export const SOFT_RULES = {
  lunchBreak: { label: t('rules.engine_label.lunch_break'), band: BAND.MUST },
  roomClassSplit: { label: t('rules.engine_label.room_class_split'), band: BAND.MUST, optional: true },
  oneSubjectDay: { label: t('rules.engine_label.one_subject_day'), band: BAND.MUST, optional: true },
  classGap: { label: t('rules.engine_label.class_gap'), band: BAND.MUST },
  consecutive: { label: t('rules.engine_label.consecutive'), band: BAND.IMPORTANT },
  compactDay: { label: t('rules.engine_label.compact_day'), band: BAND.IMPORTANT },
  prefConsec: { label: t('rules.engine_label.pref_consec'), band: BAND.IMPORTANT },
  roundSync: { label: t('rules.engine_label.round_sync'), band: BAND.IMPORTANT },
  classDailyCap: { label: t('rules.engine_label.class_daily_cap'), band: BAND.IMPORTANT },
  cycleSpread: { label: t('rules.engine_label.cycle_spread'), band: BAND.IMPORTANT },
  subjAdjacent: { label: t('rules.engine_label.subj_adjacent'), band: BAND.IMPORTANT },
  gradeBlock: { label: t('rules.engine_label.grade_block'), band: BAND.IMPORTANT },
  avoidance: { label: t('rules.engine_label.avoidance'), band: BAND.PREFER },
  amBalance: { label: t('rules.engine_label.am_balance'), band: BAND.PREFER },
  sameDaySamePeriod: { label: t('rules.engine_label.same_day_same_period'), band: BAND.PREFER },
  teacherDayCompact: { label: t('rules.engine_label.teacher_day_compact'), band: BAND.PREFER },
  blockPref: { label: t('rules.engine_label.block_pref'), band: BAND.PREFER },
  priorityEarly: { label: t('rules.engine_label.priority_early'), band: BAND.PREFER },
  gatherSingles: { label: t('rules.engine_label.gather_singles'), band: BAND.IMPORTANT },
  roomDaySplit: { label: t('rules.engine_label.room_day_split'), band: BAND.IMPORTANT, optional: true },
};

// roomDaySplit 위반 갈래(저장 값 아님 · 화면 글자 아님) — 섞인 날 · 흩어진 특별실 날 · 방을 나눠 쓰는 날
export const ROOM_DAY_KIND = Object.freeze({ MIXED: 'mixed', SCATTERED: 'scattered', SHARED: 'shared' });

// ── 도우미 ──
const P = (state, k, d) => state.params?.[k] ?? d;
// 선생님 세부값 → 학교 값(params) → 기본 차례로 하나를 고른다(T-1462). k 는 params 의 키 이름과 같다.
export const teacherParam = (state, tid, k, d) => state.teacherPrefs?.[String(tid)]?.[k] ?? P(state, k, d);
// 「하루 한 학년·교과」를 이 선생님에게 세나 — 선생님 값(true·false) → 학교 스위치(options) 차례
export const oneSubjectDayOn = (state, tid) => state.teacherPrefs?.[String(tid)]?.oneSubjectDay ?? !!state.options?.oneSubjectDay; // 학교 문(ruleScore)과 같은 참거짓 판정
// 학교가 꺼 두어도 한 선생님이라도 켰으면 규칙 문을 연다
const anyTeacherOneSubject = (state) => Object.values(state.teacherPrefs || {}).some((x) => x?.oneSubjectDay === true);
const lunchOf = (state, grade) => state.lunchAfter?.[grade] ?? 4;
const gradeMap = (state) => new Map((state.classrooms || []).map((c) => [c.id, c.grade]));
const cellsOf = (state) => (state.cells || []).filter((c) => c.teacher_id != null || c.subject_id != null);
function groupBy(list, keyFn) {
  const m = new Map();
  for (const x of list) {
    const k = keyFn(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
}
// 교사 기준 규칙이 보는 칸 — 복식으로 묶여 한 수업인 칸(dup)은 한 번만 센다
const taughtCells = (state) => [...(state.cells || []), ...(state.secondCells || [])].filter((c) => c.teacher_id != null && !c.dup);
// 교사·요일별 교시 오름차순 칸
function teacherDays(state) {
  const taught = taughtCells(state);
  const out = [];
  for (const [k, list] of groupBy(taught, (c) => `${c.teacher_id}|${c.weekday}`)) {
    const [t, d] = k.split('|');
    out.push({ teacher_id: Number(t), weekday: Number(d), cells: list.slice().sort((a, b) => a.period - b.period) });
  }
  return out;
}
// 교시 목록 → 이어진 덩어리 길이들
function runs(periods) {
  const ps = [...new Set(periods)].sort((a, b) => a - b);
  const out = [];
  let len = 0;
  ps.forEach((p, i) => {
    len = i > 0 && p === ps[i - 1] + 1 ? len + 1 : 1;
    if (i === ps.length - 1 || ps[i + 1] !== p + 1) out.push(len);
  });
  return out;
}

// ── 규칙 20개 — 각자 위반 배열 [{teacher_id?, classroom_id?, weekday?, n?}] (n = 같은 위반 몇 번 · 기본 1) ──
export const rules = {
  // 교사가 자기 학년 점심 앞뒤 교시를 연달아 가르침(식사 칸이 없음)
  lunchBreak(state) {
    const g = gradeMap(state);
    const out = [];
    for (const td of teacherDays(state)) {
      const ps = new Set(td.cells.map((c) => c.period));
      for (const c of td.cells) {
        if (c.period === lunchOf(state, g.get(c.classroom_id)) && ps.has(c.period + 1)) { out.push({ teacher_id: td.teacher_id, weekday: td.weekday }); break; }
      }
    }
    return out;
  },
  // 같은 반이 같은 날 장소(특별실)를 둘 이상 옮겨 다님
  roomClassSplit(state) {
    const out = [];
    for (const [, list] of groupBy(cellsOf(state), (c) => `${c.classroom_id}|${c.weekday}`)) {
      const n = new Set(list.map((c) => c.room_id).filter((x) => x != null)).size;
      if (n > 1) out.push({ classroom_id: list[0].classroom_id, weekday: list[0].weekday, n: n - 1 });
    }
    return out;
  },
  // 교사가 하루에 여러 학년·교과를 가르침
  oneSubjectDay(state) {
    const g = gradeMap(state);
    const out = [];
    for (const td of teacherDays(state)) {
      if (!oneSubjectDayOn(state, td.teacher_id)) continue;
      const n = new Set(td.cells.map((c) => `${g.get(c.classroom_id)}|${c.subject_id}`)).size;
      if (n > 1) out.push({ teacher_id: td.teacher_id, weekday: td.weekday, n: n - 1 });
    }
    return out;
  },
  // 반의 마지막 수업 앞에 빈 교시(금지 칸 제외) — 빈 교시 수만큼(T-1340b)
  classGap(state) {
    const off = new Set(state.classOff || []);
    const out = [];
    for (const [, list] of groupBy(cellsOf(state), (c) => `${c.classroom_id}|${c.weekday}`)) {
      const ps = new Set(list.map((c) => c.period));
      const { classroom_id, weekday } = list[0];
      let n = 0;
      for (let p = 1; p < Math.max(...ps); p++) if (!ps.has(p) && !off.has(`${classroom_id}|${weekday}|${p}`)) n++;
      if (n) out.push({ classroom_id, weekday, n });
    }
    return out;
  },
  // 연속 maxConsec 교시 넘김 — 넘은 교시 수만큼
  consecutive(state) {
    const out = [];
    for (const td of teacherDays(state)) {
      const max = teacherParam(state, td.teacher_id, 'maxConsec', 6);
      for (const len of runs(td.cells.map((c) => c.period))) if (len > max) out.push({ teacher_id: td.teacher_id, weekday: td.weekday, n: len - max });
    }
    return out;
  },
  // 교사 하루 첫~마지막 사이 빈 교시(점심은 교시 사이 틈이라 칸이 아니므로 안 센다). 학급엔 안 건다
  compactDay(state) {
    const out = [];
    for (const td of teacherDays(state)) {
      const ps = [...new Set(td.cells.map((c) => c.period))];
      const gaps = Math.max(...ps) - Math.min(...ps) + 1 - ps.length;
      if (gaps > 0) out.push({ teacher_id: td.teacher_id, weekday: td.weekday, n: gaps });
    }
    return out;
  },
  // 하루에 덩어리가 둘 이상이면 외톨이(1교시짜리) 덩어리마다
  prefConsec(state) {
    const out = [];
    for (const td of teacherDays(state)) {
      const rs = runs(td.cells.map((c) => c.period));
      const singles = rs.length > 1 ? rs.filter((l) => l === 1).length : 0;
      if (singles) out.push({ teacher_id: td.teacher_id, weekday: td.weekday, n: singles });
    }
    return out;
  },
  // roundSubjects 의 교과: 같은 학년 반들이 반 번호 순서대로 (요일, 교시) 가 늦어지는 순환이어야 한다 — 순서가 뒤집힌 이웃 쌍마다
  roundSync(state) {
    const subs = new Set(P(state, 'roundSubjects', []));
    if (!subs.size) return [];
    const cls = new Map((state.classrooms || []).map((c) => [c.id, c]));
    const out = [];
    const picked = (state.cells || []).filter((c) => subs.has(c.subject_id) && cls.has(c.classroom_id));
    for (const [, list] of groupBy(picked, (c) => `${cls.get(c.classroom_id).grade}|${c.subject_id}`)) {
      const first = new Map();
      for (const c of list) {
        const k = c.weekday * 100 + c.period;
        if (!first.has(c.classroom_id) || k < first.get(c.classroom_id)) first.set(c.classroom_id, k);
      }
      const order = [...first.entries()].sort((a, b) => cls.get(a[0]).class_no - cls.get(b[0]).class_no).map((e) => e[1]);
      for (let i = 1; i < order.length; i++) if (order[i] < order[i - 1]) out.push({ classroom_id: [...first.keys()][i] });
    }
    return out;
  },
  // 반의 하루 과목 수가 상한 초과
  classDailyCap(state) {
    const cap = P(state, 'dailySubjectCap', 6);
    const out = [];
    for (const [, list] of groupBy(cellsOf(state), (c) => `${c.classroom_id}|${c.weekday}`)) {
      const n = new Set(list.map((c) => c.subject_id).filter((x) => x != null)).size;
      if (n > cap) out.push({ classroom_id: list[0].classroom_id, weekday: list[0].weekday, n: n - cap });
    }
    return out;
  },
  // 같은 반·교과가 같은 날 두 번 이상(요일 분산 위반) — 초과분만큼
  cycleSpread(state) {
    const out = [];
    for (const [, list] of groupBy(cellsOf(state).filter((c) => c.subject_id != null), (c) => `${c.classroom_id}|${c.subject_id}|${c.weekday}`)) {
      if (list.length > 1) out.push({ classroom_id: list[0].classroom_id, weekday: list[0].weekday, n: list.length - 1 });
    }
    return out;
  },
  // 같은 반·교과가 같은 날 두 번 이상이면 붙어 있어야 하고 점심을 넘지 않아야 한다
  subjAdjacent(state) {
    const g = gradeMap(state);
    const out = [];
    for (const [, list] of groupBy(cellsOf(state).filter((c) => c.subject_id != null), (c) => `${c.classroom_id}|${c.subject_id}|${c.weekday}`)) {
      if (list.length < 2) continue;
      const ps = list.map((c) => c.period);
      const lo = Math.min(...ps);
      const hi = Math.max(...ps);
      const split = hi - lo + 1 > ps.length || (lo <= lunchOf(state, g.get(list[0].classroom_id)) && hi > lunchOf(state, g.get(list[0].classroom_id)));
      if (split) out.push({ classroom_id: list[0].classroom_id, weekday: list[0].weekday });
    }
    return out;
  },
  // 교사 하루 안에서 학년이 바뀌는 횟수
  gradeBlock(state) {
    const g = gradeMap(state);
    const out = [];
    for (const td of teacherDays(state)) {
      let n = 0;
      for (let i = 1; i < td.cells.length; i++) if (g.get(td.cells[i].classroom_id) !== g.get(td.cells[i - 1].classroom_id)) n++;
      if (n) out.push({ teacher_id: td.teacher_id, weekday: td.weekday, n });
    }
    return out;
  },
  // 회피 칸에 수업이 들어감 — 세기는 교사 티어가 맡는다
  avoidance(state) {
    const out = [];
    for (const c of taughtCells(state)) {
      const av = state.avoid?.[c.teacher_id];
      if (av && av.some((a) => a.weekday === c.weekday && a.period === c.period)) out.push({ teacher_id: c.teacher_id, weekday: c.weekday });
    }
    return out;
  },
  // 교사 한 주의 오전·오후 차이가 amTolerance 초과 — 넘은 만큼
  amBalance(state) {
    const g = gradeMap(state);
    const tol = P(state, 'amTolerance', 3);
    const out = [];
    for (const [t, list] of groupBy(taughtCells(state), (c) => c.teacher_id)) {
      let am = 0;
      let pm = 0;
      for (const c of list) (c.period <= lunchOf(state, g.get(c.classroom_id)) ? am++ : pm++);
      if (Math.abs(am - pm) > tol) out.push({ teacher_id: t, n: Math.abs(am - pm) - tol });
    }
    return out;
  },
  // 같은 반·교과가 요일마다 다른 교시에 있으면 (서로 다른 교시 수 − 1)
  sameDaySamePeriod(state) {
    const out = [];
    for (const [, list] of groupBy(cellsOf(state).filter((c) => c.subject_id != null), (c) => `${c.classroom_id}|${c.subject_id}`)) {
      const n = new Set(list.map((c) => c.period)).size;
      if (n > 1 && new Set(list.map((c) => c.weekday)).size > 1) out.push({ classroom_id: list[0].classroom_id, n: n - 1 });
    }
    return out;
  },
  // 교사 요일 배치 — '몰기': 가능한 최소 요일 수보다 더 쓴 날 / '분산': 한 날에 몰린 만큼
  teacherDayCompact(state) {
    const out = [];
    for (const [t, list] of groupBy(taughtCells(state), (c) => c.teacher_id)) {
      const mode = teacherParam(state, t, 'teacherDayMode', DAY_MODE.SPREAD);
      const days = groupBy(list, (c) => c.weekday).size;
      if (mode === DAY_MODE.PACK) {
        const per = teacherParam(state, t, 'maxPerDay', 6); // 하루 수업 상한은 「몰기」일 때만 읽힌다
        const extra = days - Math.ceil(list.length / per);
        if (extra > 0) out.push({ teacher_id: t, n: extra });
      } else {
        const extra = Math.min(5, list.length) - days;
        if (extra > 0) out.push({ teacher_id: t, n: extra });
      }
    }
    return out;
  },
  // 쪼갠 연강: 같은 반·교과가 어떤 날은 연속 2시간 이상인데 다른 날 1시간짜리 조각이 남았으면 조각마다
  blockPref(state) {
    const out = [];
    for (const [, list] of groupBy(cellsOf(state).filter((c) => c.subject_id != null), (c) => `${c.classroom_id}|${c.subject_id}`)) {
      const counts = [...groupBy(list, (c) => c.weekday).values()].map((x) => x.length);
      if (counts.some((n) => n >= 2)) {
        const singles = counts.filter((n) => n === 1).length;
        if (singles) out.push({ classroom_id: list[0].classroom_id, n: singles });
      }
    }
    return out;
  },
  // 티어 1·2 교사 수업이 점심 뒤로 밀린 칸마다 (티어 3 은 안 센다)
  priorityEarly(state) {
    const g = gradeMap(state);
    const tier = new Map((state.teachers || []).map((t) => [t.id, t.tier]));
    const out = [];
    for (const c of taughtCells(state)) {
      const tr = tier.get(c.teacher_id);
      if (P(state, 'earlyTiers', [1, 2]).includes(tr) && c.period > lunchOf(state, g.get(c.classroom_id))) out.push({ teacher_id: c.teacher_id, weekday: c.weekday });
    }
    return out;
  },
  // 낱개 모으기: 켠 줄(gatherLoads)의 낱개를 선생님 단위로 모아, 흩어진 요일 수 − 1 만큼 (연강·낱개 앞뒤 순서는 안 따짐)
  // 단위는 기본 선생님(교과 무관) · 「교과별로 따로 모으기」를 켠 선생님(separateTeachers)만 선생님+교과
  gatherSingles(state) {
    const on = new Set((state.gatherLoads || []).map(String));
    if (!on.size) return [];
    const sep = new Set((state.separateTeachers || []).map(String));
    const singles = taughtCells(state).filter((c) => c.single === true && c.load_id != null && on.has(String(c.load_id)));
    const out = [];
    for (const list of groupBy(singles, (c) => (sep.has(String(c.teacher_id)) ? `${c.teacher_id}|${c.subject_id}` : `${c.teacher_id}`)).values()) {
      const days = new Set(list.map((c) => c.weekday)).size;
      if (days > 1) out.push({ teacher_id: list[0].teacher_id, n: days - 1 });
    }
    return out;
  },
  // 특별실 날·교실 날 나누기(T-1468 · 기본 꺼짐) — 감점 셋. 특별실 수업 = 칸에 방이 있는 수업 · 교실 수업 = 방이 없는 수업.
  // 둘째 선생님 칸(secondCells)은 방이 안 실려 오므로 안 센다 — state.cells 의 첫째 선생님만 본다. 특별실 수업이 없는 선생님은 0.
  roomDaySplit(state) {
    const g = gradeMap(state);
    const out = [];
    const own = (state.cells || []).filter((c) => c.teacher_id != null && !c.dup);
    for (const [t, list] of groupBy(own, (c) => c.teacher_id)) {
      const room = list.filter((c) => c.room_id != null);
      if (!room.length) continue;
      const byDay = groupBy(list, (c) => c.weekday);
      const kindOf = new Map(); // 요일 → 'room'(특별실 수업 있음) | 'class'(교실 수업만)
      for (const [d, cs] of byDay) {
        const hasRoom = cs.some((c) => c.room_id != null);
        const hasClass = cs.some((c) => c.room_id == null);
        // 섞인 날: 선생님 × 요일에 특별실 수업과 교실 수업이 함께
        if (hasRoom && hasClass) out.push({ teacher_id: t, weekday: d, kind: ROOM_DAY_KIND.MIXED });
        kindOf.set(d, hasRoom ? 'room' : 'class');
      }
      // 필요한 날 수 = 특별실 시수 ÷ 하루 상한(올림) — 상한은 선생님 하루 수업 상한, 없으면 맡은 학년들의 하루 교시 수 가운데 큰 값
      const cap = state.teacherPrefs?.[String(t)]?.maxPerDay
        ?? Math.max(...[...new Set(list.map((c) => g.get(c.classroom_id)))].map((gr) => state.gradePeriods?.[gr] ?? 6));
      const roomDays = [...kindOf].filter(([, k]) => k === 'room').length;
      let n = Math.max(0, roomDays - Math.ceil(room.length / Math.max(1, cap)));
      // 특별실 날 사이에 교실 수업 날이 낀 횟수 — 수업 없는 날은 건너뛴다(끊김으로 안 셈)
      const seq = [...kindOf].sort((a, b) => a[0] - b[0]).map(([, k]) => k);
      let seenRoom = false;
      let gap = false;
      for (const k of seq) {
        if (k === 'room') { if (seenRoom && gap) n++; seenRoom = true; gap = false; } else if (seenRoom) gap = true;
      }
      if (n > 0) out.push({ teacher_id: t, n, kind: ROOM_DAY_KIND.SCATTERED });
    }
    // 방을 나눠 쓰는 날: 방 × 요일마다 서로 다른 선생님 수 − 1 · 정원 2 이상 방은 안 센다 · 방에 걸리므로 teacher_id 없음(티어 배수 1)
    for (const [, cs] of groupBy(own.filter((c) => c.room_id != null), (c) => `${c.room_id}|${c.weekday}`)) {
      if ((state.roomCap?.[String(cs[0].room_id)] ?? 1) >= 2) continue;
      const n = new Set(cs.map((c) => String(c.teacher_id))).size - 1;
      if (n > 0) out.push({ room_id: cs[0].room_id, weekday: cs[0].weekday, n, kind: ROOM_DAY_KIND.SHARED });
    }
    return out;
  },
};

// ── 가중 ──
// 기관 설정 JSON → 안전한 가중. 모르는 키·숫자 아닌 값은 기본값으로 돌린다.
export function resolveWeights(stored) {
  const s = stored && typeof stored === 'object' ? stored : {};
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100000 ? v : d);
  const mapNum = (src, dflt) => Object.fromEntries(Object.keys(dflt).map((k) => [k, num(src?.[k], dflt[k])]));
  const ruleBand = {};
  for (const [k, v] of Object.entries(s.ruleBand || {})) if (SOFT_RULES[k] && BANDS.includes(v)) ruleBand[k] = v;
  return {
    bands: mapNum(s.bands, DEFAULT_WEIGHTS.bands),
    ruleBand,
    tierMult: mapNum(s.tierMult, DEFAULT_WEIGHTS.tierMult),
    avoidanceTierMult: mapNum(s.avoidanceTierMult, DEFAULT_WEIGHTS.avoidanceTierMult),
  };
}

// 규칙 하나의 점수. levels[code] === '끔' 이면 0. 켜고 끄는 선택 규칙(roomClassSplit·oneSubjectDay·roomDaySplit)은 options 가 켜야 센다.
export function ruleScore(code, state, levels = {}, weights = DEFAULT_WEIGHTS) {
  const meta = SOFT_RULES[code];
  if (!meta || levels?.[code] === LEVEL_OFF) return { count: 0, score: 0, violations: [] };
  if (meta.optional &&!state.options?.[code] && !(code === 'oneSubjectDay' && anyTeacherOneSubject(state))) return { count: 0, score: 0, violations: [] };
  const w = resolveWeights(weights);
  const band = w.ruleBand[code] || meta.band;
  const tier = new Map((state.teachers || []).map((t) => [t.id, t.tier]));
  const violations = rules[code](state);
  let count = 0;
  let score = 0;
  for (const v of violations) {
    const n = v.n ?? 1;
    const tr = tier.get(v.teacher_id) ?? 2;
    const mult = code === 'avoidance' ? w.avoidanceTierMult[tr] ?? 1 : v.teacher_id != null ? w.tierMult[tr] ?? 1 : 1;
    count += n;
    score += n * w.bands[band] * mult;
  }
  return { count, score, violations };
}

// roomDaySplit 갈래별 수(T-1469) — 화면용 세기만(점수와 무관). 규칙이 꺼져 있으면(options·수위 끔) null.
// 돌려주는 값: { mixedDays: 섞인 날 수, scatteredRoomDays: 흩어진 특별실 날 수, sharedRoomDays: 방을 나눠 쓴 날 수 }
export function roomDayKindCounts(state, levels = {}) {
  if (levels?.roomDaySplit === LEVEL_OFF || !state.options?.roomDaySplit) return null;
  const sum = (kind) => rules.roomDaySplit(state).filter((v) => v.kind === kind).reduce((a, v) => a + (v.n ?? 1), 0);
  return { mixedDays: sum(ROOM_DAY_KIND.MIXED), scatteredRoomDays: sum(ROOM_DAY_KIND.SCATTERED), sharedRoomDays: sum(ROOM_DAY_KIND.SHARED) };
}

// 전체 점수 — 낮을수록 좋다. { total, byRule: {code: {count, score}} }
export function softScore(state, levels = {}, weights = DEFAULT_WEIGHTS) {
  const byRule = {};
  let total = 0;
  for (const code of Object.keys(SOFT_RULES)) {
    const { count, score } = ruleScore(code, state, levels, weights);
    byRule[code] = { count, score };
    total += score;
  }
  return { total, byRule };
}
