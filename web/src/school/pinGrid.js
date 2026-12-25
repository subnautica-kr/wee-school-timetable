// 고정·금지 격자의 순수 함수 — 칸 모으기 · 본문 만들기 · 결과 세기. 화면(PinGrid.jsx)은 이것만 부른다.
import { periodsOn } from '../../../shared/periods.js';
import { PIN_TARGET, PIN_KIND as PIN_CODE, PIN_RELEASE, PIN_AVOID_TARGETS } from '../../../shared/codes.js';

// 서버가 주고받는 대상·종류 값 — 값은 shared/codes.js 한 곳에서 꺼낸다(T-1456)
export const PIN_KIND = Object.freeze({ TEACHER: PIN_TARGET.TEACHER, CLASS: PIN_TARGET.CLASS, FIX: PIN_CODE.FIXED, BAN: PIN_CODE.BAN, AVOID: PIN_CODE.AVOID, RELEASE: PIN_RELEASE });

export const cellKey = (weekday, period) => `${weekday}-${period}`;
const parseKey = (k) => { const [weekday, period] = k.split('-').map(Number); return { weekday, period }; };

// 그 대상의 요일별 교시 수 — 반은 그 학년, 그 밖(선생님·특별실)은 학교 설정의 전 학년 중 가장 많은 쪽(학년이 없으면 기본). 값은 학교 설정(period_config)에서만 읽는다.
export function gridShape(cfg, kind, grade, days) {
  const grades = Object.keys(cfg?.grades ?? {});
  const per = Array.from({ length: days }, (_, i) => {
    const w = i + 1;
    if (kind === PIN_KIND.CLASS && grade != null) return periodsOn(cfg, grade, w);
    if (!grades.length) return periodsOn(cfg, null, w); // 학년이 하나도 없을 때만 기본값
    return Math.max(1, ...grades.map((g) => periodsOn(cfg, g, w))); // 그날 학년들의 실제 최대 교시(T-1758 — 없는 학년 null 의 기본 5 를 안 섞는다)
  });
  return { days, per, rows: Math.max(0, ...per) };
}
export const cellExists = (shape, weekday, period) => weekday >= 1 && weekday <= shape.days && period >= 1 && period <= (shape.per[weekday - 1] ?? 0);

// 칸 하나를 눌렀을 때 — 모은 칸에 있으면 빼고 없으면 넣는다(새 Set 을 준다)
export function toggleCell(picked, weekday, period) {
  const next = new Set(picked);
  const k = cellKey(weekday, period);
  if (next.has(k)) next.delete(k); else next.add(k);
  return next;
}

// 머리(요일 머리 = 그 요일 전부 · 교시 머리 = 그 교시 전부)가 가리키는 칸 키 목록.
export function lineCells(shape, { weekday, period }) {
  const out = [];
  for (let w = 1; w <= shape.days; w++) {
    if (weekday != null && w !== weekday) continue;
    for (let p = 1; p <= (shape.per[w - 1] ?? 0); p++) if (period == null || p === period) out.push(cellKey(w, p));
  }
  return out;
}

export const cellsOf = (picked) => [...picked].map(parseKey).sort((a, b) => a.weekday - b.weekday || a.period - b.period);

// 서버 POST /pins/bulk 본문
export function buildBody({ kind, targetId, action, picked, subjectId }) {
  const body = { target_kind: kind, target_id: Number(targetId), action, cells: cellsOf(picked) };
  if (action === PIN_KIND.FIX && subjectId) body.subject_id = Number(subjectId);
  return body;
}

// 이 대상의 지금 고정·금지 → 칸 키별 목록
export function pinMap(pins, targetId) {
  const m = new Map();
  for (const p of pins || []) {
    if (String(p.target_id) !== String(targetId)) continue;
    const k = cellKey(p.weekday, p.period);
    m.set(k, [...(m.get(k) || []), p]);
  }
  return m;
}

// 응답 → 알림에 보일 수
export const countsOf = (r) => ({ 넣음: r?.added ?? 0, 풀음: r?.released ?? 0, 그대로: r?.same ?? 0, 거부: r?.rejected?.length ?? 0 });

// 머리를 눌렀을 때의 계획 — 줄이 이미 다 같은 동작이면 그 줄을 풀고(mode '풀기'), 아니면 비어 있는 칸만 채운다(이미 같은 동작인 칸은 그대로 두고 보내지 않는다).
// 풀기 동작을 고른 채 머리를 누르면 그 줄에 걸린 것을 푼다. 줄에 칸이 없거나 할 일이 없으면 cells 가 빈다.
export function planHead(shape, line, mine, action) {
  const keys = lineCells(shape, line);
  const has = (k) => (mine.get(k) || []).some((p) => p.kind === action);
  if (action === PIN_KIND.RELEASE) return { action, cells: keys.filter((k) => (mine.get(k) || []).length) };
  if (keys.length && keys.every(has)) return { action: PIN_KIND.RELEASE, cells: keys };
  return { action, cells: keys.filter((k) => !has(k)) };
}

// 칸 고르기 단추 — 피하기는 선생님 대상(PIN_AVOID_TARGETS)일 때만 낀다. 차례: 고정 · 금지 · 피하기 · 지우기
export const actionsFor = (kind) => [PIN_KIND.FIX, PIN_KIND.BAN, ...(PIN_AVOID_TARGETS.includes(kind) ? [PIN_KIND.AVOID] : []), PIN_KIND.RELEASE];

// 칸 하나를 그릴 때 — 한 칸에 여럿이면 고정 > 금지 > 피하기 차례로 대표 하나를 그리고, 대표가 피하기가 아닌데 피하기도 있으면 귀퉁이 표(corner)를 켠다.
export function cellLook(pinsHere) {
  const list = pinsHere || [];
  const main = [PIN_KIND.FIX, PIN_KIND.BAN, PIN_KIND.AVOID].map((k) => list.find((p) => p.kind === k)).find(Boolean) ?? null;
  return { main, corner: !!main && main.kind !== PIN_KIND.AVOID && list.some((p) => p.kind === PIN_KIND.AVOID) };
}
