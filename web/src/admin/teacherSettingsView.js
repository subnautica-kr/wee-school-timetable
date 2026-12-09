// 순수: 명단 줄 → 「선생님별 설정」 화면 값. 하루 상한 칸은 요일 배치가 「몰기」가 아니면 읽히지 않으니 안내를 띄운다.
import { DAY_MODE } from '../../../shared/codes.js';
export const teacherSetView = (m) => ({ perDayNote: m.genDayMode !== DAY_MODE.PACK });

// 순수: 수업 없는 사람 거르기 — 수업이 있는 사람이 한 명도 없는 학교(아직 시수표 전)는 거르지 않는다.
export function visibleRows(rows, showAll) {
  const some = rows.some((m) => m.hasLoad);
  if (showAll || !some) return { shown: rows, hidden: 0 };
  const shown = rows.filter((m) => m.hasLoad);
  return { shown, hidden: rows.length - shown.length };
}

// 순수: 고르개용 — visibleRows 로 거르되, 이미 고른 사람(keepId)이 숨겨질 대상이면 남긴다. id 는 문자열·숫자 어느 쪽이든 맞춘다.
export function pickerRows(rows, showAll, keepId, idOf = (m) => m.membership_id) {
  const { shown, hidden } = visibleRows(rows, showAll);
  if (keepId == null || shown.some((m) => String(idOf(m)) === String(keepId))) return { shown, hidden };
  const kept = rows.find((m) => String(idOf(m)) === String(keepId));
  return kept ? { shown: [...shown, kept], hidden: hidden - 1 } : { shown, hidden };
}
