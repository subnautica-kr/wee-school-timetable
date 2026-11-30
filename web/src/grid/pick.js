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
// 겹침(빨강) 위반 중 칸이 있는 것의 n 번째(넘치면 처음으로 돌아옴) — 배지를 누를 때마다 다음 칸으로 간다
export function nthClash(violations, n = 0) {
  const seen = new Set(); // 같은 칸(요일·교시·첫 반)을 가리키는 위반이 둘이면 한 곳으로 센다 — 안 그러면 두 번째 눌러도 같은 칸
  const spots = (violations || []).filter((v) => v.color === 'red' && v.weekday != null && v.period != null).filter((v) => {
    const k = `${v.weekday}:${v.period}:${v.classroom_ids?.[0] ?? ''}`;
    if (seen.has(k)) return false;
    seen.add(k); return true;
  });
  if (!spots.length) return null;
  const v = spots[((n % spots.length) + spots.length) % spots.length];
  return { weekday: Number(v.weekday), period: Number(v.period), classId: v.classroom_ids?.length ? String(v.classroom_ids[0]) : null };
}
export const loadPick = (store = globalThis.localStorage) => { try { return parsePick(store?.getItem(KEY)); } catch { return parsePick(null); } };
export const savePick = (p, store = globalThis.localStorage) => { try { store?.setItem(KEY, JSON.stringify(p)); } catch { /* 저장 못 해도 화면은 동작 */ } };
