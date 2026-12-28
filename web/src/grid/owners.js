// 격자·자동 생성 결과가 같이 쓰는 「보기별 대상 목록」 — 순수 함수. 차례는 출력 시트(buildSheets)와 같다.
// view: 'class' | 'teacher' | 'room' · d: { cells, classrooms, teachers, rooms }
import { hasTeacher } from '../../../shared/cellTeachers.js';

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
