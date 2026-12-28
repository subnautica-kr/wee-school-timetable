// 격자·자동 생성 결과가 같이 쓰는 「보기별 대상 목록」 — 순수 함수. 차례는 출력 시트(buildSheets)와 같다.
// view: 'class' | 'teacher' | 'room' · d: { cells, classrooms, teachers, rooms }
import { hasTeacher } from '../../../shared/cellTeachers.js';
import { ownerWeek } from '../../../shared/ttDrag.js';
import { ownerCell, index, SHEET_DEFAULTS } from '../../../shared/sheetCalc.js';
import { periodsMax } from '../../../shared/periods.js';
import { markedName } from './vacant.js';

export const OWNER_VIEWS = ['class', 'teacher', 'room'];
const byName = (a, b) => a.name.localeCompare(b.name, 'ko');

// 이 학교에서 고를 수 있는 보기: 특별실 자료가 없으면 특별실별은 뺀다
export const viewsOf = (d) => OWNER_VIEWS.filter((v) => v !== 'room' || (d.rooms || []).length > 0);

// 보기별 대상: 반별 = 반 순서 그대로 · 선생님별 = 칸이 있는 선생님 가나다 · 특별실별 = 칸이 있는 방 가나다
export function ownersOf(view, d) {
  const cells = d.cells || [];
  if (view === 'teacher') return (d.teachers || []).filter((x) => cells.some((c) => hasTeacher(c, x.id))).sort(byName);
  if (view === 'room') return (d.rooms || []).filter((x) => cells.some((c) => Number(c.special_room_id) === Number(x.id))).sort(byName);
  return d.classrooms || [];
}

// 고른 대상 — 없거나 목록에 없으면 첫째
export const pickOwner = (list, id) => list.find((x) => String(x.id) === String(id)) || list[0] || null;

// ── 격자 선생님별·특별실별 한 주(읽기 전용 · T-1827) ──
// 자리의 위반: 서버가 준 위반 목록에서 이 대상·요일에 걸린 것. 겹침 판정을 화면이 다시 하지 않는다 — 합반(복식 묶음)·정원 안은
// 서버가 위반으로 안 내므로 빨갛지 않다. 같은 자리에 쌓인 반 둘 이상이 한 위반에 들었거나, 위반이 이 교시를 가리키면 걸린다.
const HIT_RULES = { teacher: ['teacher_overlap'], room: ['room_overlap', 'room_capacity'] };
export function ownerHit(violations, view, id, weekday, period, list) {
  const field = view === 'room' ? 'special_room_id' : 'membership_id';
  const here = new Set((list || []).map((c) => String(c.classroom_id)));
  if (!here.size) return null;
  return (violations || []).find((v) => {
    if (!HIT_RULES[view]?.includes(v.rule) || String(v[field]) !== String(id) || Number(v.weekday) !== Number(weekday)) return false;
    const n = (v.classroom_ids || []).filter((x) => here.has(String(x))).length;
    return n >= 2 || (n >= 1 && Number(v.period) === Number(period));
  }) || null;
}

// 한 주 표의 재료 — 줄(교시)마다 요일 자리 { weekday, cells:[{ classroom_id, text }], hit }.
// 칸 글자는 결과 화면·출력 시트와 같은 ownerCell 한 곳 · 재직이 아닌 선생님 이름은 「담당 비었음」 표시를 붙여 보인다(결과 화면과 같다).
// 줄 수 = 반들의 가장 긴 날 교시 수와 이 대상 칸의 가장 큰 교시 중 긴 쪽(지금 특별실 주간 보기와 같다).
export function ownerGrid(d, view, id, nDays) {
  const sd = { ...d, teachers: [...(d.teachers || []), ...(d.inactive_teachers || []).map((x) => ({ id: x.id, name: markedName(x.name) }))] };
  const ix = index(sd);
  const wk = ownerWeek(d.cells || [], view, id);
  const n = Math.max(1, ...(d.classrooms || []).map((k) => periodsMax(d.periods, k.grade)), ...[...wk.keys()].map((k) => Number(k.split(':')[1])));
  return Array.from({ length: n }, (_, i) => i + 1).map((period) => ({
    period,
    slots: Array.from({ length: nDays }, (_, j) => j + 1).map((weekday) => {
      const list = wk.get(`${weekday}:${period}`) || [];
      return { weekday, cells: list.map((c) => ({ classroom_id: c.classroom_id, text: ownerCell(c, ix, SHEET_DEFAULTS, view).text })), hit: ownerHit(d.violations, view, id, weekday, period, list) };
    }),
  }));
}
