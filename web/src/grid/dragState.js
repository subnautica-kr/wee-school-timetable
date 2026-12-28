// 격자 끌기·고르기 상태 — 칸 자리에 반 번호를 함께 싣는다(T-1847 · 설계 2번 「끌기 상태에 반 번호」)
// 반별 보기에선 지금 반, 선생님별 보기에선 끈(누른) 칸의 반. 그 뒤는 두 보기가 같은 줄을 탄다.
import { dropSwap } from '../../../shared/ttDrag.js';

// 칸 자리 하나 = { 반, 요일, 교시 }
export const spotOf = (classroom_id, weekday, period) => ({ classroom_id, weekday, period });

// 격자 cellMap 열쇠(`반:요일:교시`)
export const spotKey = (s) => `${s.classroom_id}:${s.weekday}:${s.period}`;

// 놓을 자리는 끈 칸과 같은 반이다 — 지나가는 칸은 요일·교시만 안다
export const dropTarget = (drag, at) => spotOf(drag.classroom_id, at.weekday, at.period);

// 놓기 요청: 같은 자리에 놓으면 null · 아니면 맞바꿈 요청 하나(놓을 자리에 칸이 없으면 옛 칸이 빈다)
export const dropRequest = (drag, at) => {
  if (!drag || !at || (drag.weekday === at.weekday && drag.period === at.period)) return null;
  return dropSwap(drag.classroom_id, drag, at);
};
