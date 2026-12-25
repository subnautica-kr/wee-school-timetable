// 순수: 칸 편집 창에서 선생님 이름을 바로 쳤을 때 무엇을 할지 정한다(T-1385w).
// 입력 → { kind: 'none' | 'existing' | 'create', id?, name?, similar: [닮은 이름…] }
// many: 같은 이름이 둘 이상이라 고를 수 없다. existing+inactive: 재직 아닌 사람(전출·숨김·휴직)이라 묻고 넣는다.
// existing: 이미 있는 사람(공백·대소문자만 다른 것 포함)이라 새로 안 만들고 그 사람을 고른다.
// create: 명단에 새 줄을 세운다. similar 는 한 글자 차이인 이름 — 알리기만 하고 막지 않는다.
import { oneCharApart } from '../../../shared/sameName.js';

const tidy = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const key = (s) => tidy(s).replace(/\s+/g, '').toLowerCase();

// list·inactive 는 {id,name}. 재직 아닌 사람과 이름이 같아도 중복 줄을 안 만든다.
export function planTeacherEntry(input, list = [], inactive = []) {
  const name = tidy(input);
  if (!name) return { kind: 'none', similar: [] };
  const all = [...(list || []), ...(inactive || [])];
  const act = (list || []).filter((x) => key(x.name) === key(name));
  const off = (inactive || []).filter((x) => key(x.name) === key(name));
  if (act.length + off.length > 1) return { kind: 'many', name, count: act.length + off.length, similar: [] }; // 같은 이름이 여럿 — 위 선생님 목록에서 고르게(T-1793)
  if (act[0]) return { kind: 'existing', id: act[0].id, name: act[0].name, similar: [] };
  if (off[0]) return { kind: 'existing', id: off[0].id, name: off[0].name, inactive: true, similar: [] }; // 재직 아님 — 부르는 쪽이 묻고 넣는다
  const similar = [...new Set(all.filter((x) => oneCharApart(x.name, name)).map((x) => x.name))];
  return { kind: 'create', name, similar };
}
