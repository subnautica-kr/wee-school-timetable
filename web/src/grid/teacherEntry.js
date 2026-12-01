// 순수: 칸 편집 창에서 선생님 이름을 바로 쳤을 때 무엇을 할지 정한다(T-1385w).
// 입력 → { kind: 'none' | 'existing' | 'create', id?, name?, similar: [닮은 이름…] }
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
  const have = all.find((x) => key(x.name) === key(name));
  if (have) return { kind: 'existing', id: have.id, name: have.name, similar: [] };
  const similar = [...new Set(all.filter((x) => oneCharApart(x.name, name)).map((x) => x.name))];
  return { kind: 'create', name, similar };
}
