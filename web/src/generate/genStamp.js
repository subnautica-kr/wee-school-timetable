// 생성 재료 지문(T-1795 · 판정 T-1791 7) — 생성에 넣는 재료(시수 줄·명단·반·고정 칸·규칙)에서 짧은 글자를 만든다.
// 결과·이어서 하기 조각과 같이 저장해 두고, 불러올 때 지금 재료와 다르면 「자료가 바뀌었다」로 알린다. 순수 함수.
const pick = (a, f) => (Array.isArray(a) ? a.map(f) : null);
export function stampOf(input) {
  if (!input) return '';
  const raw = JSON.stringify([
    pick(input.lines, (l) => [l.id, l.membership_id, l.second_membership_id, l.second_hours, l.subject_id, l.classroom_id, l.special_room_id, l.room_group_id, l.room_hours, l.weekly_hours, l.sync_progress, l.block, l.gather_singles]),
    pick(input.classrooms, (c) => [c.id, c.grade, c.class_no]),
    pick(input.teachers, (m) => [m.id, m.name, m.gather_by_subject, m.gen_max_consec, m.gen_max_per_day, m.gen_day_mode, m.gen_one_subject_day]),
    pick(input.pins, (p) => [p.target_kind, p.target_id, p.weekday, p.period, p.kind, p.subject_id]),
    input.avoid ?? null, input.levels ?? null, input.weights ?? null, input.options ?? null, input.params ?? null, input.periods ?? null,
    input.room_groups ?? null, input.small ?? null,
  ]);
  let h = 5381; // djb2 — 같은 재료면 같은 글자면 된다(보안 아님)
  for (let i = 0; i < raw.length; i += 1) h = ((h * 33) ^ raw.charCodeAt(i)) >>> 0;
  return `${raw.length.toString(36)}-${h.toString(36)}`;
}
// 저장된 지문과 지금 지문 비교 — 'same' | 'changed' | 'unknown'(옛 저장본: 지문 없음)
export const stampState = (saved, now) => (!saved ? 'unknown' : saved === now ? 'same' : 'changed');
