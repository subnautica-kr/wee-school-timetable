// 생성 설정의 「줄」 정의와 저장값(org.soft_weights) ↔ 줄 값 읽기/쓰기 — 순수 함수만(T-1848 · 5차 설계 5번).
// 엔진(web/src/gen/)은 안 고친다. 고르개의 「상관없음」·「줄이기」 등은 저장값 `off: [규칙 키…]` 로만 담는다(서버가 levels 「끔」으로 얹음 · T-1849).
// 원칙: 쓰기는 읽은 값과 다른 칸만 건드린다 — 읽은 값을 그대로 쓰면 저장값이 글자째 같다(왕복). 고르개는 자기 키만 쓴다.
// 화면 글자는 키 이름(textKey)만 둔다 — 문구는 shared/text/ 쪽(C3a 판).
import { SOFT_RULES, DAY_MODE } from '../gen/soft.js';
import { PARAM_DEFAULT } from './paramDefault.js';

export const GROUP = Object.freeze({ ALWAYS: 'always', USED: 'used', MORE: 'more' });
// 고르개 값(저장값 아님 · 화면 상태 이름)
export const PICK = Object.freeze({
  SPREAD: 'spread', ADJACENT: 'adjacent', // 같은 교과: 요일마다 흩기 · 하루 두 번이면 붙이기
  JOIN: 'join', REDUCE: 'reduce', // 연속 수업: 이어 붙이기 · 줄이기
  EVEN: 'even', PACK: 'pack', // 선생님 요일: 고르게 · 몰기
  NONE: 'none', // 상관없음(공통)
});
// 세부값 기본은 paramDefault.js 한 곳(extra.js 도 거기서 읽는다)
export { PARAM_DEFAULT };

const P = PICK;
// 줄 정의. rules = 이 줄이 세기를 맡는 규칙 · params = 이 줄 안 세부값 칸 · option = 켜기 칸 · signal = 「쓰는 학교만」 판정 신호 이름
// pick 줄: picks(고르개 값 목록) · offOf(고름 → off 에 넣을 키) · lead(고름 → [주 규칙, 딸린 규칙] · 끈 규칙은 빠짐)
export const ROWS = Object.freeze([
  { id: 'lunchBreak', group: GROUP.ALWAYS, textKey: 'rules.row.lunch_break', rules: ['lunchBreak'] },
  { id: 'classGap', group: GROUP.ALWAYS, textKey: 'rules.row.class_gap', rules: ['classGap'] },
  {
    id: 'consec', group: GROUP.ALWAYS, textKey: 'rules.row.consec', rules: ['prefConsec', 'consecutive'], params: ['maxConsec'],
    picks: [P.JOIN, P.REDUCE, P.NONE], defaultPick: P.JOIN,
    offOf: { [P.JOIN]: [], [P.REDUCE]: ['prefConsec'], [P.NONE]: ['prefConsec', 'consecutive'] },
    lead: { [P.JOIN]: ['prefConsec', 'consecutive'], [P.REDUCE]: ['consecutive'], [P.NONE]: [] },
    paramWhen: { maxConsec: [P.JOIN, P.REDUCE] },
  },
  {
    id: 'sameSubject', group: GROUP.ALWAYS, textKey: 'rules.row.same_subject', rules: ['cycleSpread', 'subjAdjacent'],
    picks: [P.SPREAD, P.ADJACENT, P.NONE], defaultPick: P.SPREAD,
    offOf: { [P.SPREAD]: [], [P.ADJACENT]: ['cycleSpread'], [P.NONE]: ['cycleSpread', 'subjAdjacent'] },
    lead: { [P.SPREAD]: ['cycleSpread', 'subjAdjacent'], [P.ADJACENT]: ['subjAdjacent'], [P.NONE]: [] },
  },
  { id: 'avoidance', group: GROUP.ALWAYS, textKey: 'rules.row.avoidance', rules: ['avoidance'] },
  {
    id: 'teacherDay', group: GROUP.ALWAYS, textKey: 'rules.row.teacher_day', rules: ['teacherDayCompact'], params: ['maxPerDay'],
    picks: [P.EVEN, P.PACK, P.NONE], defaultPick: null, // 저장값이 없으면 고름 칸을 비운다(자리표시 「기본 고르게」 · 설계 위험 12)
    offOf: { [P.EVEN]: [], [P.PACK]: [], [P.NONE]: ['teacherDayCompact'] },
    lead: { [P.EVEN]: ['teacherDayCompact'], [P.PACK]: ['teacherDayCompact'], [P.NONE]: [] },
    paramWhen: { maxPerDay: [P.PACK] },
  },
  { id: 'gatherSingles', group: GROUP.USED, textKey: 'rules.row.gather_singles', rules: ['gatherSingles'], signal: 'gather' },
  { id: 'roundSync', group: GROUP.USED, textKey: 'rules.row.round_sync', rules: ['roundSync'], params: ['roundSubjects'], signal: 'sync' },
  { id: 'roomClassSplit', group: GROUP.USED, textKey: 'rules.row.room_class_split', rules: ['roomClassSplit'], option: 'roomClassSplit', signal: 'rooms' },
  { id: 'roomDaySplit', group: GROUP.USED, textKey: 'rules.row.room_day_split', rules: ['roomDaySplit'], option: 'roomDaySplit', signal: 'rooms' },
  { id: 'compactDay', group: GROUP.MORE, textKey: 'rules.row.compact_day', rules: ['compactDay'] },
  { id: 'gradeBlock', group: GROUP.MORE, textKey: 'rules.row.grade_block', rules: ['gradeBlock'] },
  { id: 'amBalance', group: GROUP.MORE, textKey: 'rules.row.am_balance', rules: ['amBalance'], params: ['amTolerance'] },
  { id: 'sameDaySamePeriod', group: GROUP.MORE, textKey: 'rules.row.same_day_same_period', rules: ['sameDaySamePeriod'] },
  { id: 'blockPref', group: GROUP.MORE, textKey: 'rules.row.block_pref', rules: ['blockPref'] },
  { id: 'priorityEarly', group: GROUP.MORE, textKey: 'rules.row.priority_early', rules: ['priorityEarly'] },
  { id: 'classDailyCap', group: GROUP.MORE, textKey: 'rules.row.class_daily_cap', rules: ['classDailyCap'], params: ['dailySubjectCap'] },
  { id: 'oneSubjectDay', group: GROUP.MORE, textKey: 'rules.row.one_subject_day', rules: ['oneSubjectDay'], option: 'oneSubjectDay' },
].map((r) => Object.freeze(r)));
export const ROW_BY_ID = Object.freeze(Object.fromEntries(ROWS.map((r) => [r.id, r])));
// 문구 키는 세 토막(영역.묶음.쓰임)만 읽힌다 → 「줄 문구 이름_고름」 밑줄 꼴(예 rules.pick.same_subject_adjacent)
export const pickTextKey = (row, pick) => `rules.pick.${row.textKey.split('.').pop()}_${pick}`; // 문구-예외: 문구 키 이름

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const rowOf = (r) => (typeof r === 'string' ? ROW_BY_ID[r] : r);
const offSet = (w) => new Set(Array.isArray(w?.off) ? w.off : []);
const sameVal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const emptyParam = (k, v) => v === undefined || v === null || v === '' || (k === 'roundSubjects' && !(Array.isArray(v) && v.length));

// 고르개 읽기 — 저장값이 엔진에서 하는 일을 비춘다. 짝 한쪽만 꺼진 이상한 꼴은 가장 가까운 고름으로 비치고, 고름을 바꾸지 않는 한 그대로 둔다.
export function readPick(row, weights) {
  const w = obj(weights);
  const off = offSet(w);
  if (row.id === 'teacherDay') {
    if (off.has('teacherDayCompact')) return P.NONE;
    const m = obj(w.params).teacherDayMode;
    return m === DAY_MODE.PACK ? P.PACK : m === DAY_MODE.SPREAD ? P.EVEN : null;
  }
  // 가장 많이 끈 고름부터 맞춘다
  const byOff = [...row.picks].sort((a, b) => row.offOf[b].length - row.offOf[a].length);
  return byOff.find((p) => row.offOf[p].every((k) => off.has(k))) ?? row.defaultPick;
}

// 줄 하나 읽기 → { bands:{규칙:세기}, params:{칸:값|undefined}, pick?, on? }
export function readRow(rowOrId, weights) {
  const row = rowOf(rowOrId);
  const w = obj(weights);
  const rb = obj(w.ruleBand), pr = obj(w.params), op = obj(w.options);
  const out = { bands: Object.fromEntries(row.rules.map((k) => [k, rb[k] || SOFT_RULES[k].band])), params: Object.fromEntries((row.params || []).map((k) => [k, pr[k]])) };
  if (row.picks) out.pick = readPick(row, w);
  if (row.option) out.on = op[row.option] === true;
  return out;
}

// 줄 하나 쓰기 → 새 저장값(받은 것은 안 건드림). value 에서 빠진 칸·읽은 값과 같은 칸은 그대로 둔다.
export function writeRow(weights, rowOrId, value) {
  const row = rowOf(rowOrId);
  const cur = readRow(row, weights);
  const w = { ...obj(weights) };
  const v = obj(value);
  const patchObj = (name, fn) => {
    const o = { ...obj(w[name]) };
    fn(o);
    if (Object.keys(o).length) w[name] = o; else delete w[name];
  };
  for (const [k, b] of Object.entries(obj(v.bands))) {
    if (!row.rules.includes(k) || b === cur.bands[k]) continue;
    patchObj('ruleBand', (o) => { if (!b || b === SOFT_RULES[k].band) delete o[k]; else o[k] = b; });
  }
  for (const [k, x] of Object.entries(obj(v.params))) {
    if (!(row.params || []).includes(k) || sameVal(x, cur.params[k])) continue;
    patchObj('params', (o) => { if (emptyParam(k, x)) delete o[k]; else o[k] = k === 'roundSubjects' ? x.map(Number) : x; });
  }
  if (row.option && 'on' in v && !!v.on !== cur.on) patchObj('options', (o) => { if (v.on) o[row.option] = true; else delete o[row.option]; });
  if (row.picks && 'pick' in v && v.pick !== cur.pick) {
    const p = v.pick;
    const want = new Set(p == null ? [] : row.offOf[p] || []);
    const mine = new Set(Object.values(row.offOf).flat());
    const off = (Array.isArray(w.off) ? w.off : []).filter((k) => !mine.has(k) || want.has(k));
    for (const k of want) if (!off.includes(k)) off.push(k);
    if (off.length) w.off = off; else delete w.off;
    if (row.id === 'teacherDay' && p !== P.NONE) {
      patchObj('params', (o) => { if (p == null) delete o.teacherDayMode; else o.teacherDayMode = p === P.PACK ? DAY_MODE.PACK : DAY_MODE.SPREAD; });
    }
  }
  return w;
}

// 고름에 따라 지금 도는 규칙 [주, 딸린] — 꺼진 규칙은 빠진다. 세기 줄은 rules 그대로.
export const leadRules = (rowOrId, weights) => {
  const row = rowOf(rowOrId);
  return row.picks ? row.lead[readPick(row, weights) ?? P.EVEN] : row.rules;
};
// 딸린 쪽 세기가 기본과 다를 때만 둘째 세기 고르개를 보인다 → 그 규칙 키(없으면 null)
export function secondBandRule(rowOrId, weights) {
  const [, second] = leadRules(rowOrId, weights);
  if (!second) return null;
  const b = obj(obj(weights).ruleBand)[second];
  return b && b !== SOFT_RULES[second].band ? second : null;
}
// 줄 안 세부값 칸 가운데 지금 보일 것
export function shownParams(rowOrId, weights) {
  const row = rowOf(rowOrId);
  const pick = row.picks ? readPick(row, weights) ?? P.EVEN : null;
  return (row.params || []).filter((k) => !row.paramWhen?.[k] || row.paramWhen[k].includes(pick));
}

// 기본에서 바꾼 줄인가 — 세기·세부값·켜기·고름 하나라도 기본과 다르면 참
export function rowChanged(rowOrId, weights) {
  const row = rowOf(rowOrId);
  const r = readRow(row, weights);
  if (row.rules.some((k) => r.bands[k] !== SOFT_RULES[k].band)) return true;
  if ((row.params || []).some((k) => !emptyParam(k, r.params[k]) && r.params[k] !== PARAM_DEFAULT[k])) return true;
  if (r.on) return true;
  if (row.picks) {
    const def = row.defaultPick ?? P.EVEN;
    if ((r.pick ?? def) !== def) return true;
    if (Object.values(row.offOf).flat().some((k) => offSet(weights).has(k))) return true; // 짝 한쪽만 꺼진 꼴도 바꾼 것
  }
  return false;
}

// 보일지 — 늘·더 보기는 참(접기는 화면 몫) · 쓰는 학교만: 신호 참이거나, 신호를 못 받았거나, 값이 기본과 다르면 보임
export function rowVisible(rowOrId, weights, signals) {
  const row = rowOf(rowOrId);
  if (row.group !== GROUP.USED) return true;
  const s = signals && typeof signals === 'object' ? signals[row.signal] : undefined;
  if (typeof s !== 'boolean') return true;
  return s || rowChanged(row, weights);
}
export const visibleRows = (weights, signals, group) => ROWS.filter((r) => (!group || r.group === group) && rowVisible(r, weights, signals));

// 「더 보기 (바꾼 것 n개)」의 n — 접힌 줄 가운데 기본과 다른 줄 수
export const foldedChangedCount = (weights) => ROWS.filter((r) => r.group === GROUP.MORE && rowChanged(r, weights)).length;

// 「바꾼 줄 n개」의 n — 모든 줄 가운데 기본과 다른 줄 수(보임·접힘 무관)
export const changedRowCount = (weights) => ROWS.filter((r) => rowChanged(r, weights)).length;

// 저장 본문 — 보이는 줄이 아니라 화면 상태(받은 저장값에 고친 것을 얹은 것) 전체를 그대로 낸다(T-1853 · 설계 위험 2).
// 접힌 줄·숨은 줄·off·묶음 가중·모르는 키까지 실린다. 옛 회피 칸(avoid)만 뺀다 — 서버가 어차피 버리고 저장값 쪽 것을 지킨다.
export function saveBody(weights) {
  const { avoid: _old, ...rest } = obj(weights);
  return rest;
}

// 「기본값으로」 — 이 카드가 맡은 값(줄 규칙 세기·세부값·켜기·off)만 걷는다. 묶음 가중(bands·tierMult…)과 모르는 키는 그대로.
export function resetRows(weights) {
  const w = { ...obj(weights) };
  const ruleKeys = new Set(ROWS.flatMap((r) => r.rules));
  const rb = Object.fromEntries(Object.entries(obj(w.ruleBand)).filter(([k]) => !ruleKeys.has(k)));
  if (Object.keys(rb).length) w.ruleBand = rb; else delete w.ruleBand;
  delete w.params; delete w.options; delete w.off;
  return w;
}
