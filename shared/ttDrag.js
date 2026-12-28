// 특별실 주간 표 + 끌어 옮기기 미리보기 — 순수 함수. 막지 않고 보여 주기만 한다.
import { findOverlaps } from './overlap.js';
import { hasTeacher } from './cellTeachers.js';

// 방 하나의 주간 표: Map "요일:교시" → 그 칸에 든 cells. 서로 다른 반이 둘 이상이면 겹침.
export function roomWeek(cells, roomId) {
  const m = new Map();
  for (const c of cells) {
    if (String(c.special_room_id) !== String(roomId)) continue;
    const k = `${c.weekday}:${c.period}`;
    (m.get(k) ?? m.set(k, []).get(k)).push(c);
  }
  return m;
}
// 선생님 하나(첫째·둘째 교사 모두) 또는 특별실 하나의 한 주: Map "요일:교시" → 그 자리에 든 cells(반이 여럿이면 쌓인다).
// view: 'teacher' | 'room' · 반별은 한 반의 칸이라 여기 없다.
export function ownerWeek(cells, view, id) {
  if (view === 'room') return roomWeek(cells, id);
  const m = new Map();
  for (const c of cells) {
    if (!hasTeacher(c, id)) continue;
    const k = `${c.weekday}:${c.period}`;
    (m.get(k) ?? m.set(k, []).get(k)).push(c);
  }
  return m;
}
// cap: 방 정원(한 번에 들어가는 반 수 · 없거나 0 이면 1 — shared/overlap.js 정원 셈과 같다)
export const isClash = (list, cap = 1) => !!list && new Set(list.map((c) => String(c.classroom_id))).size > (cap > 0 ? cap : 1);

// 끌어 옮기기 한 번 = 맞바꿈 요청 하나(POST cells/swap). 놓을 자리가 비었으면 옛 칸이 빈다.
// 맞바꿈은 같은 요청을 한 번 더 보내면 되돌아가므로 되돌리기 한 줄로 두 칸이 다 돌아온다.
export const dropSwap = (classroom_id, from, to) => ({ from: { classroom_id, weekday: from.weekday, period: from.period }, to: { classroom_id, weekday: to.weekday, period: to.period } });

// 칸 from → to(같은 반)로 옮기면? 놓을 자리에 생기는 겹침 문구와, 보내는 쪽이 비는지.
// 놓을 자리에 이미 칸이 있으면 맞바꿈으로 본다(보내는 쪽이 비지 않는다).
export function movePreview(cells, from, to, ctx = {}) {
  const at = (x) => (c) => String(c.classroom_id) === String(x.classroom_id) && c.weekday === x.weekday && c.period === x.period;
  const src = cells.find(at(from));
  if (!src || at(from)(to)) return null;
  const dst = cells.find(at(to));
  const rest = cells.filter((c) => c !== src && c !== dst);
  const after = [...rest, { ...src, weekday: to.weekday, period: to.period }, ...(dst ? [{ ...dst, weekday: from.weekday, period: from.period }] : [])];
  const mine = (c) => at(to)(c) || (dst && at(from)(c));
  const key = (o) => `${o.rule}:${o.weekday}:${o.period}:${o.membership_id ?? o.special_room_id ?? ''}`;
  const before = new Set(findOverlaps(cells, ctx).map(key));
  const fresh = findOverlaps(after, ctx).filter((o) => o.cells.some(mine) && !before.has(key(o)));
  return { overlaps: fresh.map((o) => o.detail), vacates: !dst, swap: !!dst };
}
