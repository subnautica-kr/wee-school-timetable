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

// ── 선생님별 보기 끌기(T-1852 · 설계 2번 표 · 판정 2·6) ──
// 놓기 계획: 선생님별 판정(movePreview 의 hidden·other)을 보고 보낼 요청과 물을 것을 정한다.
// 이 선생님의 다른 반 수업이 놓을 자리에 있으면 두 쌍({pairs})으로 두 반을 한 번에 · 안 보이는 수업과 맞바꾸면 묻는다.
// 반별 보기(판정에 owner 가 없음)는 묻지 않고 옛 한 쌍 요청 그대로.
export function dropPlan(req, pv) {
  if (!req) return null;
  const two = !!pv?.other && pv.pairs?.length === 2;
  const asks = [...(two ? ['other'] : []), ...(pv?.hidden ? ['hidden'] : []), ...(two && pv.displaced ? ['displaced'] : [])];
  return { req: two ? { pairs: pv.pairs } : req, asks };
}

// 미리 보기 색 다섯(판정 tone → 칸 꾸밈 · 글자 색). 서로 바꿈(other)은 초록 바탕이되 밀려나는 수업이 있으면 판정이 노랑(warn)을 준다.
export const TONE_STYLE = {
  clash: { background: 'var(--mantine-color-red-2)' },
  noclass: { outline: '3px solid var(--mantine-color-orange-6)', outlineOffset: -3 },
  warn: { background: 'var(--mantine-color-yellow-2)' },
  ok: { background: 'var(--mantine-color-green-1)' },
};
export const TONE_TEXT = { clash: 'red', noclass: 'orange', warn: 'yellow.9', ok: 'green' };
// 놓을 자리 글자(drag-preview)는 칸 위에 떠 있는 덧칠 — 끄는 동안 칸·줄 높이가 바뀌면 아래 줄이 밀려
// 손가락 밑 칸이 한 칸 위로 어긋난다(T-1857). 칸은 자리만 내주고(relative) 글자는 흐름 밖(absolute)·포인터 통과.
export const PREVIEW_HOST = { position: 'relative' };
// 덜 가리기(T-1865): 한 줄·말줄임(전체 글은 title) · 작은 글씨 · 반투명 배경 · 칸 아래 가장자리 — 위쪽 교과·선생님 이름 첫 줄은 늘 보인다.
export const PREVIEW_STYLE = { position: 'absolute', left: 2, right: 2, bottom: 0, zIndex: 1, pointerEvents: 'none', background: 'color-mix(in srgb, var(--mantine-color-body) 75%, transparent)', borderRadius: 4, padding: '0 2px', boxShadow: '0 0 0 1px var(--mantine-color-gray-4)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontSize: 10, lineHeight: 1.3 };
export const toneStyle = (pv) => (pv ? TONE_STYLE[pv.tone] ?? null : null);
