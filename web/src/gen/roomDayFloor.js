// 순수: 「특별실 날·교실 날 나누기」(roomDaySplit)에서 어떤 배치로도 못 없애는 날 수의 하한(바닥) — T-1490.
// 셈 단위는 soft.js roomDaySplit 과 같다: 첫째 선생님만 · 특별실 수업 = 방이 실리는 수업 · 교실 수업 = 방 없는 수업 · 정원 2 이상 방은 「나눠 쓴 날」에서 안 센다.
// 수업 조각은 생성기 prepare(core.js · 읽기만)가 만든 것을 그대로 쓴다 — 방 사용 시수(room_hours)·복식 묶음·연강이 생성기와 같게 잘린다.
//
// 하루 상한(cap) = 그 선생님이 하루에 실제로 들어갈 수 있는 시각 칸 수(맡은 반들의 교시를 점심 뒤 밀림까지 시각으로 바꿔 합친 수).
//   soft.js 의 상한(선생님 하루 수업 상한 maxPerDay, 없으면 학년 하루 교시 수)과 점심 자리가 같은 학교에선 maxPerDay 가 없을 때 같은 값이다.
//   maxPerDay 는 권장(넘을 수 있다)이라 하한에 쓰면 바닥이 틀리게 높아질 수 있어 안 쓴다.
//
// 섞인 날(선생님마다): max(0, ⌈특별실 시수÷cap⌉ + ⌈교실 시수÷cap⌉ − 요일 수) — 특별실 있는 날 + 교실 있는 날 − 쓸 수 있는 날 ≤ 둘 다 있는 날.
//   (특별실만·교실만·섞인 날을 a·b·m 으로 놓고 남는 시수가 섞인 날 칸에 들어가는 가장 작은 m 을 따로 찾아도, 시수가 요일에 다 들어가는 한 이 식과 같은 값이라 식만 둔다)
// 나눠 쓴 날(정원 1 방마다): max(0, Σ선생님 ⌈그 방 시수÷cap⌉ − 요일 수).
//   방이 한 군데로 정해진 수업만 센다 — 묶음(room_group_id)으로 아무 방이나 쓰는 수업은 어느 방에 갈지 몰라 뺀다(하한이 낮아질 뿐 틀리지 않는다).
// 안 잡는 것(실제 바닥은 더 높을 수 있다): 반 쪽 제약(담임이 날마다 제 반 수업) · 막힌 칸·고정 · 요일별 다른 교시 수(가장 긴 날로 셈) · 진도 맞춤.
import { prepare, clockOf } from './core.js';

// 한 선생님: 특별실 시수 R · 교실 시수 C · 하루 상한 cap · 요일 수 D → 섞인 날 하한
export function mixedFloorOf(R, C, cap, D) {
  if (!(R > 0) || !(C > 0)) return 0;
  const k = Math.max(1, cap);
  return Math.max(0, Math.ceil(R / k) + Math.ceil(C / k) - D);
}

// 정원 1 방 하나: 선생님마다 [그 방 시수, cap] → 나눠 쓴 날 하한
export function sharedFloorOf(rows, D) {
  return Math.max(0, rows.reduce((a, [h, cap]) => a + (h > 0 ? Math.ceil(h / Math.max(1, cap)) : 0), 0) - D);
}

// input = 생성 재료(makeSoftScore 와 같은 꼴) → { mixedDays, sharedRoomDays, teachers: [{teacher_id, room, cls, cap, floor}], rooms: [{room_id, floor}] }
export function roomDayFloor(input) {
  const prep = prepare(input);
  const D = prep.days;
  const tIds = prep.ids.teachers;
  const roomCap = new Map((input?.rooms || []).map((r) => [String(r.id), Math.max(1, Math.floor(Number(r.capacity)) || 1)]));
  const per = new Map(); // 선생님 번호 → { room, cls, clocks:Set, byRoom:Map }
  const of = (t) => per.get(t) ?? per.set(t, { room: 0, cls: 0, clocks: new Set(), byRoom: new Map() }).get(t);
  for (const L of prep.lessons) {
    if (!(L.t >= 0)) continue;
    const T = of(L.t);
    for (const ci of L.cs) {
      const c = prep.classes[ci];
      for (let p = 1; p <= c.P; p++) T.clocks.add(clockOf(c.L, p));
    }
    // 복식 묶음에 방 있는 반·없는 반이 섞이면 어느 칸이 셈에 남을지 몰라 뺀다(하한만 낮아짐)
    const withRoom = L.lines ? L.lines.map((l) => l.special_room_id != null) : [L.rs.length > 0];
    if (withRoom.every(Boolean)) T.room += L.span;
    else if (!withRoom.some(Boolean)) T.cls += L.span;
    else continue;
    if (L.rs.length === 1 && !L.alt) {
      const rid = L.lines ? L.lines[0].special_room_id : prep.slotRoom[L.r];
      if (rid != null) T.byRoom.set(String(rid), (T.byRoom.get(String(rid)) ?? 0) + L.span);
    }
  }
  const teachers = [];
  const roomRows = new Map();
  for (const [t, T] of per) {
    const cap = Math.max(1, T.clocks.size);
    const floor = mixedFloorOf(T.room, T.cls, cap, D);
    if (T.room > 0) teachers.push({ teacher_id: tIds[t], room: T.room, cls: T.cls, cap, floor });
    for (const [rid, h] of T.byRoom) {
      if ((roomCap.get(rid) ?? 1) >= 2) continue;
      (roomRows.get(rid) ?? roomRows.set(rid, []).get(rid)).push([h, cap]);
    }
  }
  const rooms = [...roomRows].map(([room_id, rows]) => ({ room_id, floor: sharedFloorOf(rows, D) }));
  return {
    mixedDays: teachers.reduce((a, x) => a + x.floor, 0),
    sharedRoomDays: rooms.reduce((a, x) => a + x.floor, 0),
    teachers,
    rooms,
  };
}

// 워커가 생성 결과와 함께 돌려줄 하한(T-1496) — 규칙을 켠 학교(후보에 roomDayKinds 가 실림)만 { mixedDays, sharedRoomDays }, 아니면 null.
// 하한 셈이 실패해도 생성 결과는 살린다(문구만 안 나온다).
export function roomDayFloorFor(input, candidates) {
  if (!(candidates || []).some((c) => c?.roomDayKinds)) return null;
  try {
    const f = roomDayFloor(input);
    return { mixedDays: f.mixedDays, sharedRoomDays: f.sharedRoomDays };
  } catch {
    return null;
  }
}
