// 순수: 둘째 교사(T-1206) 화면 계산. 서버·생성기와 같은 「이 칸의 교사들」(shared/cellTeachers.js)을 거친다.
import { teachersOf, hasTeacher } from '../../../shared/cellTeachers.js';
import { t } from '../../../shared/text/index.js';

const same = (a, b) => String(a) === String(b);

// 칸 쪽 한 줄 표시용 이름들 — 첫째·둘째 순서. list 는 {id,name}.
// inactive(재직 아닌 {id,name})와 mark 를 주면, list 에 없는 이름은 inactive 에서 찾아 「이름 (mark)」 로 붙인다(담당 비었음).
export function teacherNames(cell, list, inactive = [], mark = '') {
  return teachersOf(cell).map((id) => {
    const a = (list || []).find((x) => same(x.id, id));
    if (a) return a.name;
    const b = (inactive || []).find((x) => same(x.id, id));
    // 어느 목록에도 없으면(지워진 계정 등) 빼지 않고 「선생님」 자리표시를 남겨 칸의 교사 수가 보이게 한다
    return b ? (mark ? `${b.name} (${mark})` : b.name) : t('grid.second.teacher');
  });
}

// 이 칸(같은 요일·교시)에 고른 교사가 다른 반 칸에 이미 들어 있나 — 막지 않고 알리기 위한 목록.
// pick: {classroom_id, weekday, period, membership_id, second_membership_id}
export function teacherClashes(cells, pick) {
  const ids = teachersOf(pick);
  const out = [];
  for (const c of cells || []) {
    if (c.weekday !== pick.weekday || c.period !== pick.period || same(c.classroom_id, pick.classroom_id)) continue;
    for (const id of ids) if (hasTeacher(c, id)) out.push({ membership_id: id, classroom_id: c.classroom_id });
  }
  return out;
}

// 칸 편집 창의 알림 문구. nameOf(id), classLabel(classroom_id) 는 화면이 준다.
export function clashText(clashes, nameOf, classLabel) {
  return clashes.map((x) => t('grid.second.clash', { 이름: nameOf(x.membership_id) || t('grid.second.teacher'), 반: classLabel(x.classroom_id) })).join(' · ');
}

// 둘째 교사로만 든 칸인가(내 시간표의 「둘째」 표시)
export const isSecondMark = (c) => c?.second === true;
