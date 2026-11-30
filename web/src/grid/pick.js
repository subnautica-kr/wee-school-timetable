// 서버가 큰 정수 id 를 문자열로 줄 때가 있어, 고르기 값(문자열)과 === 로 비교하면 늘 못 찾는다.
export const sameId = (a, b) => a != null && b != null && String(a) === String(b);
// 목록에서 id 로 찾고, 없으면 첫 항목(또는 null)
export const findById = (list, id, key = 'id') => (list || []).find((x) => sameId(x[key], id)) || null;
export const pickOrFirst = (list, id, key = 'id') => findById(list, id, key) || (list || [])[0] || null;

// 격자에서 고른 시안·반을 새로고침 뒤에도 되살린다(localStorage). 저장소가 없거나 깨져도 조용히 빈 값.
const KEY = 'grid.pick';
export function parsePick(raw) {
  try {
    const o = JSON.parse(raw);
    return { tid: o?.tid != null ? String(o.tid) : null, classId: o?.classId != null ? String(o.classId) : null };
  } catch { return { tid: null, classId: null }; }
}
// 겹침(빨강) 위반이 걸린 칸 목록 — 위반 하나가 반 여럿을 가리키면(교사 겹침 = 두 반) 반마다 한 칸으로 펼치고,
// 같은 칸(반·요일·교시)은 한 번만 센다. 배지의 「n곳」도 이 길이다(T-1349: 첫 반만 보면 늘 같은 칸에 머물렀다).
export function clashSpots(violations) {
  const seen = new Set();
  const out = [];
  for (const v of violations || []) {
    if (v.color !== 'red' || v.weekday == null || v.period == null) continue;
    const ids = v.classroom_ids?.length ? v.classroom_ids.map(String) : [null];
    for (const classId of ids) {
      const k = `${classId ?? ''}:${v.weekday}:${v.period}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ weekday: Number(v.weekday), period: Number(v.period), classId });
    }
  }
  return out;
}
// 그 n 번째(넘치면 처음으로 돌아옴) — 배지를 누를 때마다 다음 칸(다른 반이면 그 반 격자)으로 간다
export function nthClash(violations, n = 0) {
  const spots = clashSpots(violations);
  if (!spots.length) return null;
  return spots[((n % spots.length) + spots.length) % spots.length];
}
export const loadPick = (store = globalThis.localStorage) => { try { return parsePick(store?.getItem(KEY)); } catch { return parsePick(null); } };
export const savePick = (p, store = globalThis.localStorage) => { try { store?.setItem(KEY, JSON.stringify(p)); } catch { /* 저장 못 해도 화면은 동작 */ } };
// 경고가 가리키는 반 id(문자열) — 못 놓은 수업·시수 초과·서버 위반의 반을 모아 classrooms 순서로 돌려준다(T-1352).
export function problemClassIds(classrooms, { unplaced, over, violations } = {}) {
  const ids = new Set();
  for (const u of unplaced || []) if (u.classroom_id != null) ids.add(String(u.classroom_id));
  for (const o of over || []) if (o.classroom_id != null) ids.add(String(o.classroom_id));
  for (const v of violations || []) for (const c of v.classroom_ids || []) ids.add(String(c));
  return (classrooms || []).map((c) => String(c.id)).filter((id) => ids.has(id));
}
