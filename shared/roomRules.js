// 특별실 규칙 → 시수표 줄의 방(T-1389w) — 순수 함수. 저장할 때 붙이지 않고 읽는 자리에서 그때 규칙과 맞댄다(설계 2절 나).
// 부르는 자리(다음 판): 생성기 입력(generate.js · expandMaster 뒤) · 시수표 목록(loads.js) · 넣은 것 확인(schoolSetup.js).
//
// 줄(line):  { subject_id, grade, class_no, special_room_id, room_group_id, room_hours }
//   grade·class_no 는 줄의 반에서 읽은 값. 「전체」 줄(classroom_id 없음)은 grade·class_no 가 비어 있다.
// 규칙(rule): { id, special_room_id, subject_id, grade, classes, hours } — special_room_rule 한 줄(살아 있는 방만 넘긴다)
//   grade NULL = 전 학년 · classes NULL(또는 빈 목록) = 그 학년 전체 반 · hours NULL = 그 줄 시수 전부
//
// 돌려줌: { source, special_room_id, room_group_id, room_hours, temp_group, rule_ids }
//   source 'line'  — 줄에서 직접 고른 방·묶음이 있다. 줄 값 그대로(규칙은 안 본다)
//          'rule'  — 맞는 규칙의 방이 하나. special_room_id = 그 방
//          'rules' — 맞는 방이 둘 이상. room_group_id = temp_group.id · temp_group = { id, room_ids } (저장 안 함)
//          null    — 붙을 방 없음(줄 값 그대로 = 방 없음)
//   room_hours: NULL = 줄 시수 전부(teaching_load.room_hours 와 같은 뜻)
//   temp_group 은 생성기 입력 room_groups 에 { id, room_ids } 로 더하면 core.js 가 저장된 묶음과 똑같이 읽는다
//   (core.js 는 String(room_group_id) 로 찾으므로 글자 id 도 된다 · 같은 방 묶음은 같은 id).

const same = (a, b) => a != null && b != null && String(a) === String(b);
const has = (v) => v != null && v !== '';

// 임시 묶음 id — 저장된 묶음 번호(정수)와 겹치지 않게 글자로. 방 번호를 정렬해 이어 같은 방들이면 같은 id.
export const TEMP_GROUP_PREFIX = 'rule:';
export const tempGroupId = (roomIds) => TEMP_GROUP_PREFIX + roomIds.join(',');
export const isTempGroupId = (id) => typeof id === 'string' && id.startsWith(TEMP_GROUP_PREFIX);

// 규칙 한 줄이 이 줄에 맞나
export function ruleMatches(rule, line) {
  if (!same(rule.subject_id, line.subject_id)) return false;
  const classes = Array.isArray(rule.classes) && rule.classes.length ? rule.classes : null;
  // 「전체」 줄(학년 없음): 여러 학년에 걸치므로 전 학년·전체 반 규칙만 맞는다. 학년 규칙은 펼친 반 줄(expandMaster 뒤)에서 맞댄다
  if (!has(line.grade)) return !has(rule.grade) && !classes;
  if (has(rule.grade) && Number(rule.grade) !== Number(line.grade)) return false;
  if (!classes) return true;
  // 반 목록이 있는 규칙은 반을 아는 줄에만 맞는다(학년 단위 줄에 일부 반 규칙을 붙이면 다른 반까지 방이 간다)
  if (!has(line.class_no)) return false;
  return classes.some((c) => Number(c) === Number(line.class_no));
}

// 줄 하나 → 붙을 방
export function roomForLine(line, rules = []) {
  const own = { special_room_id: line.special_room_id ?? null, room_group_id: line.room_group_id ?? null, room_hours: line.room_hours ?? null };
  // 줄에서 직접 고른 방·묶음이 이긴다(규칙 무시)
  if (has(own.special_room_id) || has(own.room_group_id)) return { source: 'line', ...own, temp_group: null, rule_ids: [] };
  const hit = (rules || []).filter((r) => r && has(r.special_room_id) && ruleMatches(r, line));
  if (!hit.length) return { source: null, ...own, temp_group: null, rule_ids: [] };
  const roomIds = [...new Set(hit.map((r) => Number(r.special_room_id)))].sort((a, b) => a - b);
  // 쓰는 시수: 맞은 규칙 중 하나라도 비었으면 전부(NULL) · 아니면 가장 큰 값(규칙은 기본값이지 벽이 아니다 — 넉넉한 쪽)
  const room_hours = hit.some((r) => !has(r.hours)) ? null : Math.max(...hit.map((r) => Number(r.hours)));
  const rule_ids = hit.map((r) => r.id).filter(has);
  if (roomIds.length === 1) return { source: 'rule', special_room_id: roomIds[0], room_group_id: null, room_hours, temp_group: null, rule_ids };
  const temp_group = { id: tempGroupId(roomIds), room_ids: roomIds };
  return { source: 'rules', special_room_id: null, room_group_id: temp_group.id, room_hours, temp_group, rule_ids };
}
