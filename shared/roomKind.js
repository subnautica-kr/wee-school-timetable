// 방 이름에서 빈칸·번호·「제1」·끝의 영문 한 글자(과학A실)를 떼고 남은 이름 — 「과학 1실」·「과학1실」이 같은 꼴이 된다.
// 생성기는 이걸로 묶지 않는다(T-1437). 「이름이 비슷한 방」 알림(T-1439)에만 쓴다.
export const roomKind = (name) => String(name ?? '').replace(/\s+/g, '').replace(/제\d+/g, '').replace(/\d+/g, '').replace(/(?<=[가-힣])[A-Za-z](?=실?$)/, '');

// 비슷한 이름 방 묶음 — [{ room_ids(작은 것부터), names }] · 이미 학교 묶음 하나에 다 든 조합과 「따로 써요」로 닫은 조합은 뺀다
export const similarKey = (ids) => [...ids].map(Number).sort((a, b) => a - b).join(',');
export function similarRooms(rooms, savedGroups = [], dismissed = []) {
  const by = new Map();
  for (const r of rooms) {
    const k = roomKind(r.name);
    if (!k) continue;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(r);
  }
  const closed = new Set(dismissed.map(String));
  const out = [];
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const ids = list.map((r) => Number(r.id)).sort((a, b) => a - b);
    if (savedGroups.some((g) => ids.every((i) => g.room_ids.map(Number).includes(i)))) continue;
    if (closed.has(similarKey(ids))) continue;
    out.push({ key: similarKey(ids), room_ids: ids, names: ids.map((i) => list.find((r) => Number(r.id) === i).name) });
  }
  return out;
}
