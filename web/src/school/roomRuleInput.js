// 순수: 특별실 규칙 화면의 글자 ↔ 서버 값, 시수표 줄의 「규칙으로 붙은 방」 표시 판정(T-1392w)
// 서버 길: /special-room-rules — classes 는 반 번호 목록(비우면 그 학년 전체), grade·hours 는 비우면 null.

const CLASS_MAX = 40; // 서버 CEIL.classNo 와 같은 선 — 넘으면 서버가 알린다

// 반 칸 글자 → { nums } (null = 비움 · 학년 전체) 또는 { bad: true }. 「3~6」「4,6」「3-6」「3반」 · 쉼표는 , ， 、 · 도 받는다.
export function parseClassText(raw) {
  const v = String(raw ?? '').replace(/반/g, '').replace(/\s+/g, '').replace(/[∼～―–—]/g, '~');
  if (!v) return { nums: null };
  const nums = new Set();
  for (const part of v.split(/[,，、·]/)) {
    if (!part) continue;
    const m = /^(\d+)(?:[~-](\d+))?$/.exec(part);
    if (!m) return { bad: true };
    const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < a || b > CLASS_MAX) return { bad: true };
    for (let i = a; i <= b; i++) nums.add(i);
  }
  return nums.size ? { nums: [...nums].sort((x, y) => x - y) } : { nums: null };
}

// 반 번호 목록 → 글자(이어진 것은 3~6 으로 묶는다). 비면 ''.
export function classesText(nums) {
  const a = [...new Set(nums || [])].sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < a.length;) {
    let j = i;
    while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++;
    out.push(j - i >= 2 ? `${a[i]}~${a[j]}` : a.slice(i, j + 1).join(','));
    i = j + 1;
  }
  return out.join(',');
}

// 숫자 칸 글자 → 정수 · 비움 null · 못 읽음 undefined
const intOf = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return null;
  return /^\d+$/.test(s) ? Number(s) : undefined;
};

// 입력 줄({room, subject, grade, classes, hours} 글자) → 서버 본문. 못 읽으면 { bad: 칸이름 }.
export function ruleBody(f) {
  const room = intOf(f.room); const subject = intOf(f.subject);
  if (!room) return { bad: 'room' };
  if (!subject) return { bad: 'subject' };
  const grade = intOf(f.grade); const hours = intOf(f.hours);
  if (grade === undefined || grade === 0) return { bad: 'grade' };
  if (hours === undefined) return { bad: 'hours' };
  const c = parseClassText(f.classes);
  if (c.bad) return { bad: 'classes' };
  return { body: { special_room_id: room, subject_id: subject, grade, classes: c.nums, hours } };
}

// 고친 칸 하나 → 보낼 본문(PATCH). 글자가 지금 값과 같으면 null(안 보낸다).
export function ruleChange(rule, key, text) {
  if (key === 'classes') {
    const c = parseClassText(text);
    if (c.bad) return { bad: 'classes' };
    return classesText(c.nums) === classesText(rule.classes) ? { body: null } : { body: { classes: c.nums } };
  }
  const v = intOf(text);
  if (v === undefined || (key === 'grade' && v === 0)) return { bad: key };
  return v === (rule[key] ?? null) ? { body: null } : { body: { [key]: v } };
}

// 시수표 줄 → 흐리게 보일 규칙 방 이름 글자(없으면 null). 줄에서 직접 고른 방·묶음이 있으면 규칙은 안 보인다.
//   서버 칸: rule_source('rule'|'rules'|null) · rule_room(방 번호) · rule_rooms(방 번호 목록)
export function ruleRoomName(l, rooms) {
  if (!l || l.special_room_id || l.room_group_id) return null;
  const name = (id) => (rooms || []).find((r) => Number(r.id) === Number(id))?.name ?? `#${id}`;
  if (l.rule_source === 'rule' && l.rule_room) return name(l.rule_room);
  if (l.rule_source === 'rules' && l.rule_rooms?.length) return l.rule_rooms.map(name).join(' · ');
  return null;
}
