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
