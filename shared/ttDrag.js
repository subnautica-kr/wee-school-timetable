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

const slotAt = (x) => (c) => String(c.classroom_id) === String(x.classroom_id) && c.weekday === x.weekday && c.period === x.period;
const sameSlot = (a, b) => slotAt(a)(b);
const gradePeriods = (ctx, classroomId) => {
  const grade = ctx.gradeOf?.[classroomId] ?? ctx.gradeOf?.[String(classroomId)];
  const g = ctx.periods?.grades?.[grade] ?? ctx.periods?.grades?.[String(grade)];
  const n = Number(g?.periods);
  return Number.isFinite(n) && n > 0 ? n : null;
};

// 맞바꿈 여러 쌍 [{from,to}]을 차례로 한 뒤의 겹침 — 화면이 전 칸을 미리 색칠할 재료(한 요청 = 한 거래와 같은 셈).
// 반환: { overlaps(새로 생기는 겹침 글자), vacates(첫 쌍 보내는 쪽이 비나), swap(첫 쌍이 맞바꿈인가), noClass([쌍 번호별: 놓을 반이 그 교시에 수업 자리가 없나]), pairs }
// 옮길 칸이 없거나 제자리면 그 쌍은 건너뛴다. 쌍이 하나도 안 서면 null.
export function movesPreview(cells, pairs, ctx = {}) {
  let cur = cells;
  const moved = new Set();
  const used = [];
  const noClass = [];
  let vacates = false;
  let swap = false;
  for (const pr of pairs ?? []) {
    const { from, to } = pr;
    const src = cur.find(slotAt(from));
    if (!src || sameSlot(from, to)) continue;
    const dst = cur.find(slotAt(to));
    const a = { ...src, weekday: to.weekday, period: to.period };
    const b = dst ? { ...dst, weekday: from.weekday, period: from.period } : null;
    cur = [...cur.filter((c) => c !== src && c !== dst), a, ...(b ? [b] : [])];
    moved.add(a);
    if (b) moved.add(b);
    if (!used.length) { vacates = !dst; swap = !!dst; }
    used.push(pr);
    const n = gradePeriods(ctx, to.classroom_id);
    noClass.push(n != null && to.period > n);
  }
  if (!used.length) return null;
  const key = (o) => `${o.rule}:${o.weekday}:${o.period}:${o.membership_id ?? o.special_room_id ?? ''}`;
  const before = new Set(findOverlaps(cells, ctx).map(key));
  const fresh = findOverlaps(cur, ctx).filter((o) => o.cells.some((c) => moved.has(c)) && !before.has(key(o)));
  return { overlaps: fresh.map((o) => o.detail), vacates, swap, noClass, pairs: used };
}

// 칸 from → to(같은 반)로 옮기면? 놓을 자리에 생기는 겹침 문구와, 보내는 쪽이 비는지.
// 놓을 자리에 이미 칸이 있으면 맞바꿈으로 본다(보내는 쪽이 비지 않는다).
// ctx.owner = { view:'teacher', id } 를 주면 선생님별 보기의 놓을 자리 판정도 더한다(설계 2번 표):
//   tone — 'clash'(빨강: 새 겹침) · 'noclass'(주황 테: 그 반은 그 교시 수업이 없음) · 'warn'(노랑: 안 보이는 수업과 맞바꿈, 또는 두 수업 서로 바꿈에서 밀려나는 수업) · 'ok'(초록)
//   hidden — 이 선생님 표엔 안 보이는데 놓을 자리에 있는 그 반의 다른 수업(글자에 이름을 적을 재료)
//   other — 이 선생님의 다른 반 수업이 놓을 자리에 있으면 그 칸(두 수업을 서로 바꾼다 — 판정 6) · pairs 가 둘이 된다
//   displaced — 두 쌍 바꿈에서 다른 반 쪽 옛 자리에 있다가 밀려나는 수업
// 문구는 안 만든다(화면이 shared/text 키로) — 여기는 종류와 칸만 준다.
export function movePreview(cells, from, to, ctx = {}) {
  const src = cells.find(slotAt(from));
  if (!src || sameSlot(from, to)) return null;
  const owner = ctx.owner?.view === 'teacher' ? ctx.owner : null;
  const first = { from, to };
  let pairs = [first];
  const dst = cells.find(slotAt(to));
  let other = null;
  let displaced = null;
  if (owner) {
    other = cells.find((c) => c.weekday === to.weekday && c.period === to.period && String(c.classroom_id) !== String(from.classroom_id) && hasTeacher(c, owner.id)) ?? null;
    if (other) {
      const o = { classroom_id: other.classroom_id };
      pairs = [first, { from: { ...o, weekday: to.weekday, period: to.period }, to: { ...o, weekday: from.weekday, period: from.period } }];
      displaced = cells.find(slotAt({ ...o, weekday: from.weekday, period: from.period })) ?? null;
    }
  }
  const r = movesPreview(cells, pairs, ctx);
  if (!r) return null;
  const hidden = owner && dst && !hasTeacher(dst, owner.id) ? dst : null;
  const noClass = r.noClass.some(Boolean);
  const tone = r.overlaps.length ? 'clash' : noClass ? 'noclass' : hidden || displaced ? 'warn' : 'ok';
  return { overlaps: r.overlaps, vacates: r.vacates, swap: r.swap, tone, noClass, hidden, other, displaced, pairs: r.pairs };
}
