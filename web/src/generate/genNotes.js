// 순수: 생성기 후보의 알림(solve 결과 warnings, {rule}) → 화면 문구.
// 모르는 코드는 건너뛴다(화면이 깨지지 않게). 둘째 교사 알림 second_block 은 막지 않고 알리기만 한다(T-1206).
// 문구는 shared/text/generate.js 의 note 묶음. room_block_whole 은 방 사용 시수보다 더 붙인 시수를 합쳐 한 줄로 말한다(T-1327a).
import { t } from '../../../shared/text/index.js';

const TEXT = {
  second_block: () => t('generate.note.second_block'),
  room_block_whole: (list) => {
    const 더 = list.reduce((a, w) => a + Math.max(0, (Number(w.hours) || 0) - (Number(w.room_hours) || 0)), 0);
    return t('generate.note.room_block_whole', { 더 });
  },
  room_group_empty: (list) => t('generate.note.room_group_empty', { 개수: list.length }), // 문구-예외: 문구 변수 이름
  pin_fixed_skipped: (list) => t('generate.note.pin_fixed_skipped', { 개수: list.length }), // 문구-예외: 문구 변수 이름
  soft_failed: () => t('generate.note.soft_failed'),
};

export function genNoteTexts(cand) {
  const list = cand?.warnings || [];
  const by = new Map();
  for (const a of list) {
    const code = typeof a === 'string' ? a : a?.code || a?.rule || a?.kind;
    if (!TEXT[code]) continue;
    if (!by.has(code)) by.set(code, []);
    by.get(code).push(typeof a === 'string' ? {} : a);
  }
  return [...by].map(([code, items]) => TEXT[code](items));
}

// 「특별실 날·교실 날 나누기」를 켠 학교만 — 후보의 roomDayKinds({mixedDays, sharedRoomDays}) → 「섞인 날 n · 방을 나눠 쓴 날 n」. 키가 없으면 빈 값('').
export function roomDayKindText(cand) {
  const k = cand?.roomDayKinds;
  if (!k || typeof k !== 'object') return '';
  const n = (v) => (Number.isFinite(v) ? v : 0);
  return t('generate.gen_cand.room_day', { 섞인: n(k.mixedDays), 나눔: n(k.sharedRoomDays) }); // 문구-예외: 문구 변수 이름
}

// 위 줄 옆 한 줄(T-1490) — 잰 값(roomDayKinds)이 하한(gen/roomDayFloor.js 의 roomDayFloor(input) 결과)과 둘 다 같고 0 보다 클 때만
// 「이 가운데 n일은 … 더 줄일 수 없는 날」. 하나라도 다르면 더 줄일 수 있을지 모르니 빈 값('') — 틀린 단정을 안 한다.
// 하한 셈(생성기 prepare 를 부름)은 여기서 안 불러 화면 묶음에 생성기를 끌어오지 않는다 — 부르는 쪽이 floor 를 건넨다.
export function roomDayFloorText(cand, floor) {
  const k = cand?.roomDayKinds;
  if (!k || typeof k !== 'object' || !floor) return '';
  if (k.mixedDays !== floor.mixedDays || k.sharedRoomDays !== floor.sharedRoomDays) return '';
  const n = floor.mixedDays + floor.sharedRoomDays;
  return Number.isFinite(n) && n > 0 ? t('generate.gen_cand.room_day_floor', { 날: n }) : ''; // 문구-예외: 문구 변수 이름
}

// 생성기가 건너뛴 줄(skippedLines — 있을 때만) → 「3-2 · 국어 — 까닭」 글줄들(T-1795 · 판정 T-1791 14). 반·교과 이름은 입력에서 찾는다.
export function skippedLineTexts(lines, input) {
  const cls = new Map((input?.classrooms || []).map((c) => [c.id, `${c.grade}-${c.class_no}`]));
  const sub = new Map((input?.subjects || []).map((s) => [s.id, s.name]));
  return (Array.isArray(lines) ? lines : []).map((l) => {
    const why = ['no_class', 'no_subject', 'no_hours'].includes(l?.reason) ? t(`generate.gen_cand.skipped_${l.reason}`) : t('generate.gen_cand.skipped_unknown');
    return t('generate.gen_cand.skipped_item', { 반: cls.get(l?.classroom_id) ?? '?', 교과: sub.get(l?.subject_id) ?? '?', 까닭: why }); // 문구-예외: 문구 변수 이름
  });
}
