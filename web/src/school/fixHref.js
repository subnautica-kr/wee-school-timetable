// 점검 항목 → 고치러 갈 자리 주소(해시) — 순수 함수(T-1837 · 5차 3-다). 서버 점검(server/routes/schoolSetup.js status)이 항목마다 실어 주는 id 를 쓴다.
//   반 시수 넘침·안 채운 반 → 시수표 탭의 그 반(#/school/loads/<반 id> · SchoolPage 가 이미 읽는다)
//   교사 시수 넘침·반 없는 담임 → 명단의 그 사람 줄(#/roster/member/<명단 줄 번호 = membership id>)
//   담임 없는 반 → 명단의 그 반 담임 칸(#/roster/class/<반 id>) — 명단 쪽 초점은 받는 판(T-1838) 몫
//   특별실 넘침 → 학교 기본 탭 특별실 절의 그 방·묶음(#/school/basic/room/<방 id> · group/<묶음 id>) · 규칙 임시 묶음은 저장된 자리가 없어 절까지(#/school/basic/rooms)
import { routeHash } from '../tabRoute.js';

export const FIX_KINDS = ['over_class', 'incomplete', 'over_teacher', 'no_class', 'no_homeroom', 'over_room'];

// 주소 칸 배열 — 시험·화면이 같이 쓴다. 모르는 종류면 null(링크를 안 단다)
export function fixRoute(kind, item = {}) {
  const id = item?.id;
  switch (kind) {
    case 'over_class': return id != null ? ['school', 'loads', id] : ['school', 'loads'];
    case 'incomplete': return item.classroom_id != null ? ['school', 'loads', item.classroom_id] : ['school', 'loads']; // 서버 항목 id 는 시수 줄 번호라 반을 모르면 시수표 탭 전체로
    case 'over_teacher':
    case 'no_class': return id != null ? ['roster', 'member', id] : ['roster'];
    case 'no_homeroom': return id != null ? ['roster', 'class', id] : ['roster'];
    case 'over_room':
      if (item.rule || id == null) return ['school', 'basic', 'rooms'];
      return ['school', 'basic', item.group ? 'group' : 'room', id];
    default: return null;
  }
}

export function fixHref(kind, item) {
  const r = fixRoute(kind, item);
  return r ? routeHash(r) : null;
}

// 학교 기본 탭이 읽는 쪽 — 주소에서 강조할 특별실·묶음을 꺼낸다. ['school','basic','room','5'] → { kind: 'room', id: 5 }
export function roomFocusOf(route) {
  if (route?.[0] !== 'school' || route[1] !== 'basic') return null;
  if (route[2] === 'rooms') return { kind: 'rooms', id: null };
  if ((route[2] === 'room' || route[2] === 'group') && route[3] != null && route[3] !== '') return { kind: route[2], id: Number(route[3]) };
  return null;
}
