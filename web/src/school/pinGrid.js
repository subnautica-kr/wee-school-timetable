// 고정·금지 격자의 순수 함수 — 칸 모으기 · 본문 만들기 · 결과 세기. 화면(PinGrid.jsx)은 이것만 부른다.
import { periodsOn } from '../../../shared/periods.js';

export const PIN_KIND = { TEACHER: '교사', CLASS: '반', FIX: '고정', BAN: '금지', RELEASE: '풀기' }; // 문구-예외: 서버가 주고받는 고정·금지 값

export const cellKey = (weekday, period) => `${weekday}-${period}`;
const parseKey = (k) => { const [weekday, period] = k.split('-').map(Number); return { weekday, period }; };

// 그 대상의 요일별 교시 수 — 반은 그 학년, 그 밖(선생님·특별실)은 학교 설정의 전 학년 중 가장 많은 쪽. 값은 학교 설정(period_config)에서만 읽는다.
export function gridShape(cfg, kind, grade, days) {
  const grades = Object.keys(cfg?.grades ?? {});
  const per = Array.from({ length: days }, (_, i) => {
    const w = i + 1;
    if (kind === PIN_KIND.CLASS && grade != null) return periodsOn(cfg, grade, w);
    return Math.max(periodsOn(cfg, null, w), ...grades.map((g) => periodsOn(cfg, g, w)));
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

// 머리(요일 머리 = 그 요일 전부 · 교시 머리 = 그 교시 전부)가 가리키는 칸 키 목록. 다음 판이 머리 누르기에 쓴다.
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
