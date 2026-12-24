import { periodsOn } from '../shared/periods.js';
import { teachersOf, hasTeacher } from '../shared/cellTeachers.js';
import { t, liveText } from '../shared/text/index.js';

const HOMEROOM = '담임'; // 문구-예외: 저장 값

// 보결 후보 등급 — 순수 함수(DB 없이 시험). 거부하지 않고 등급 또는 제외 사유를 붙여 목록으로 낸다.
// 등급 A 자기 반이 전담 수업 중인 담임 · B 하교한 뒤인 담임 · C 그 시간 수업 없는 전담 · D 비교과(시간표에 수업이 하나도 없는 전담·비교과)
// 기관 설정(ctx.config.substitute): order = 등급 순서 · assistants/lunchDuty = 'exclude'(후보에서 뺀다) | 'warn'(후보에 남기고 warn 사유를 달아 순위 맨 뒤로, 기본)
// 제외 사유 5: 보조인력 · 교실묶임(보조 인력만 들어가는 교시의 담임) · 급식지도 · 본인결강 · 고정일정   (+ 수업중: 후보 아님, 참고 표시) · 반이 안 붙은 담임은 후보 D 에 경고 no-homeroom
export const REASONS = liveText(() => ({ // 요청 학교의 낱말로(T-1364)
  assistant: t('rules.sub_reason.assistant'),
  held: t('rules.sub_reason.held'),
  lunch: t('rules.sub_reason.lunch'),
  absent: t('rules.sub_reason.absent'),
  fixed: t('rules.sub_reason.fixed'),
  teaching: t('rules.sub_reason.teaching'),
  'no-homeroom': t('rules.sub_reason.no_homeroom'),
}));
// 후보로 남기되 경고만 다는 사유(warn 모드)
const WARN_CODES = new Set(['assistant', 'lunch']);
const DEFAULT_SUB = { order: ['A', 'B', 'C', 'D'], assistants: 'warn', lunchDuty: 'warn' };

// ctx: { weekday, period, periodConfig, cells:[{classroom_id,weekday,period,subject_id,membership_id}],
//   members:[{id,name,duty,homeroom:{id,grade}|null}], dutyById, absentIds:Set(그 날 그 교시 결강·종일 결강),
//   pins:[{target_id,weekday,period}] (교사 금지), takenIds:Set(같은 날 같은 교시 이미 맡음), takeCounts:Map(명단 사람→이번 학기 맡은 횟수, 없으면 0), exclude:Set(결강자) }
export function rankCandidates(ctx) {
  const { weekday, period, periodConfig, cells, members, absentIds, pins, takenIds } = ctx;
  const at = (cid) => cells.find((c) => c.classroom_id === cid && c.weekday === weekday && c.period === period);
  // 그 시간 수업 중 = 그 교시 칸들의 「이 칸의 교사들」(둘째 교사 포함)
  const teaching = new Set(cells.filter((c) => c.weekday === weekday && c.period === period).flatMap(teachersOf));
  const dutyById = new Map(members.map((m) => [m.id, m.duty]));
  const hasAnyCell = new Set(cells.flatMap(teachersOf));
  const candidates = [];
  const excluded = [];
  const sub = { ...DEFAULT_SUB, ...(ctx.config?.substitute ?? {}) };
  const out = (m, code) => excluded.push({ membership_id: m.id, name: m.name, code, reason: REASONS[code] });
  // 경고 모드면 후보에 남긴다(등급은 아래에서 판정한 값, 없으면 'D'). 제외 모드면 예전처럼 목록에서 뺀다.
  const warnOrOut = (m, code, setting, taken) => {
    if (setting === 'exclude') { out(m, code); return; }
    candidates.push({ membership_id: m.id, name: m.name, grade: 'D', taken, warn: { code, detail: WARN_CODES.has(code) ? REASONS[code] : undefined } });
  };
  const isSpecialist = (d) => !!d && d !== HOMEROOM; // 전담·비교과(및 기관이 더한 담당 구분)
  for (const m of members) {
    if (ctx.exclude?.has(m.id)) continue;
    const taken = takenIds.has(m.id);
    if (!m.duty) { warnOrOut(m, 'assistant', sub.assistants, taken); continue; }
    if (absentIds.has(m.id)) { out(m, 'absent'); continue; }
    if (pins.some((p) => p.target_id === m.id && p.weekday === weekday && p.period === period)) { out(m, 'fixed'); continue; }
    const g = m.homeroom ? periodConfig?.grades?.[String(m.homeroom.grade)] : null;
    if (g && g.lunchAfter && g.lunchAfter === period && sub.lunchDuty === 'exclude') { out(m, 'lunch'); continue; }
    const lunchWarn = g && g.lunchAfter && g.lunchAfter === period ? { code: 'lunch', detail: REASONS.lunch } : null;
    const add = (grade) => candidates.push({ membership_id: m.id, name: m.name, grade, taken, ...(lunchWarn ? { warn: lunchWarn } : {}) });
    if (m.duty === HOMEROOM && m.homeroom) {
      const cell = at(m.homeroom.id);
      const last = g ? periodsOn(periodConfig, m.homeroom.grade, weekday, 0) : 0; // 그 요일 교시 수(요일별 값 → 학년 기본)
      if (last && period > last) { add('B'); continue; }
      const who = cell?.membership_id;
      // 자기 반 칸이든 다른 반 칸이든 둘째 교사로 들어가 있으면 수업 중
      if (cells.some((c) => c.weekday === weekday && c.period === period && hasTeacher(c, m.id) && String(c.membership_id) !== String(m.id))) { out(m, 'teaching'); continue; }
      if (cell && who && who !== m.id && isSpecialist(dutyById.get(who))) { add('A'); continue; }
      if (cell && (!who || !dutyById.get(who))) { out(m, 'held'); continue; }
      out(m, 'teaching'); continue;
    }
    // 반이 없는 담임: 수업 중인지 알 길이 없다. 빼지 않고 가장 낮은 등급(D)에 경고를 달아 남긴다(담임을 한 번도 안 붙인 작은 학교에서도 후보가 비지 않게).
    if (m.duty === HOMEROOM) { candidates.push({ membership_id: m.id, name: m.name, grade: 'D', taken, warn: { code: 'no-homeroom', detail: REASONS['no-homeroom'] } }); continue; }
    if (teaching.has(m.id)) { out(m, 'teaching'); continue; }
    add(hasAnyCell.has(m.id) ? 'C' : 'D');
  }
  // 등급 순서는 기관 설정. 목록에 없는 등급은 맨 뒤. 경고가 달린 후보는 같은 등급 안에서 뒤로 보낸다.
  const rank = Object.fromEntries(['A', 'B', 'C', 'D'].map((g) => [g, sub.order.includes(g) ? sub.order.indexOf(g) : 99]));
  const tk = (c) => ctx.takeCounts?.get(Number(c.membership_id)) ?? 0; // 이번 학기 대타 횟수 — 적게 간 사람이 앞(같으면 이름 순)
  candidates.sort((a, b) => !!a.warn - !!b.warn || rank[a.grade] - rank[b.grade] || tk(a) - tk(b) || a.name.localeCompare(b.name, 'ko'));
  return { candidates, excluded };
}

// 형평성: 한 번도 안 간 사람도 0 으로 넣는다. 적게 간 순.
export function fairness(members, takes) {
  const by = new Map(members.map((m) => [`m${m.id}`, { key: `m${m.id}`, membership_id: m.id, name: m.name, count: 0, last: null, outside: false }]));
  for (const t of takes) {
    const key = t.membership_id ? `m${t.membership_id}` : `o${t.outside_name}`;
    if (!by.has(key)) by.set(key, { key, membership_id: null, name: t.outside_name, count: 0, last: null, outside: true });
    const e = by.get(key);
    e.count += 1;
    if (!e.last || t.on_date > e.last) e.last = t.on_date;
  }
  return [...by.values()].sort((a, b) => a.count - b.count || a.name.localeCompare(b.name, 'ko'));
}
