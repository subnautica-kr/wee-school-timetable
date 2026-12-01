// 순수: 이번 생성에서만 빼는 규칙 넷(T-1384w) — 워커에 넘기기 직전의 입력 사본에서만 뺀다. 원본·저장 설정은 안 바뀐다.
// 물리(같은 선생님 같은 시각 두 반 · 한 반 같은 시각 두 수업 · 시수)는 안 뺀다: classrooms · lines 의 담당·시수 · periods · 겸임 다른 기관 확정본(external) 금지 칸.
import { PIN_TARGET, LEVEL_OFF } from '../../../shared/codes.js';
import { SOFT_RULES } from '../gen/soft.js';

export const RELAX_KEYS = Object.freeze(['pins', 'soft', 'rooms', 'meal']); // 고정·금지 / 권장 규칙 / 특별실 규칙 / 식사 간격
export const allOn = () => ({ pins: true, soft: true, rooms: true, meal: true });
export const allOff = () => ({ pins: false, soft: false, rooms: false, meal: false });
// 하나라도 껐나(결과에 「규칙 끔」을 붙일지)
export const anyOff = (use) => RELAX_KEYS.some((k) => use?.[k] === false);

// use 의 값이 false 인 것만 뺀다(없으면 켬). 다 켜면 입력과 같은 내용의 얕은 복사.
export function relaxInput(input, use = {}) {
  const on = (k) => use[k] !== false;
  const out = { ...input };
  if (!on('pins') || !on('rooms')) {
    out.pins = (input.pins || []).filter((p) => {
      if (p.external) return true; // 겸임 다른 기관 확정본 — 같은 선생님 같은 시각 두 곳(물리)
      if (p.target_kind === PIN_TARGET.ROOM) return on('rooms');
      return on('pins');
    });
  }
  if (!on('soft')) {
    out.weights = {};
    out.avoid = {};
    out.options = {};
    out.levels = { ...(input.levels || {}), ...Object.fromEntries(Object.keys(SOFT_RULES).map((k) => [k, LEVEL_OFF])) };
  }
  if (!on('rooms')) {
    out.lines = (input.lines || []).map((l) => (l.special_room_id != null || l.room_group_id != null || l.room_hours != null
      ? { ...l, special_room_id: null, room_group_id: null, room_hours: null } : l));
  }
  if (!on('meal')) out.hardOff = [...new Set([...(input.hardOff || []), 'teacherMealGap'])];
  return out;
}
