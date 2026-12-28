// 명단 줄 초점 — 주소 해시 `#/roster/member/<명단 줄 번호>`(그 사람 줄) · `#/roster/class/<반 번호>`(담임이 안 붙은 반 안내).
// 앱의 다른 주소(`#/school/loads/<반 번호>`)와 같은 칸 나눔이다. 순수 함수만 둔다(그리기는 Roster.jsx).
export const FOCUS_KINDS = ['member', 'class'];

// 주소 칸들 → { kind, id } 또는 null. 명단 탭이 아니거나 번호가 숫자가 아니면 null.
export function parseFocus(route) {
  if (!Array.isArray(route) || route[0] !== 'roster' || !FOCUS_KINDS.includes(route[1])) return null;
  const id = Number(route[2]);
  return Number.isInteger(id) && id > 0 ? { kind: route[1], id } : null;
}

// 초점 → 주소 칸들(writeRoute·routeHash 에 그대로 넘긴다)
export const focusRoute = (kind, id) => ['roster', kind, String(id)];

// 초점이 가리키는 화면 자리 이름 — 줄이면 줄 번호, 반이면 「담임 없는 반」 안내가 그 반을 품은 때만
export function focusTarget(focus, classes) {
  if (!focus) return null;
  if (focus.kind === 'member') return `roster-row-${focus.id}`;
  const c = (classes || []).find((x) => Number(x.id) === focus.id);
  return c && c.homeroom_membership_id == null ? 'roster-no-teacher' : null;
}
