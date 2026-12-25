// 순수: 특별실 규칙 화면의 글자 ↔ 서버 값, 시수표 줄의 「규칙으로 붙은 방」 표시 판정(T-1392w)
// 서버 길: /special-room-rules — classes 는 반 번호 목록(비우면 그 학년 전체), grade·hours 는 비우면 null.

import { GRADE_CEIL } from '../../../shared/periods.js';
import { t } from '../../../shared/text/index.js';

const CLASS_MAX = 40; // 서버 CEIL.classNo 와 같은 선 — 넘으면 서버가 알린다

// 「3~6」「4,6」「3-6」 꼴 글자 → { nums } (null = 비움) 또는 { bad: true }. 쉼표는 , ， 、 · 도 받는다. unit(반·학년) 글자는 뗀다.
function parseRangeText(raw, unit, max) {
  const v = String(raw ?? '').replace(unit, '').replace(/\s+/g, '').replace(/[∼～―–—]/g, '~');
  if (!v) return { nums: null };
  const nums = new Set();
  for (const part of v.split(/[,，、·]/)) {
    if (!part) continue;
    const m = /^(\d+)(?:[~-](\d+))?$/.exec(part);
    if (!m) return { bad: true };
    const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < a || b > max) return { bad: true };
    for (let i = a; i <= b; i++) nums.add(i);
  }
  return nums.size ? { nums: [...nums].sort((x, y) => x - y) } : { nums: null };
}

// 반 칸 글자 → { nums } (null = 비움 · 학년 전체) 또는 { bad: true }. 「3~6」「4,6」「3-6」「3반」
export const parseClassText = (raw) => parseRangeText(raw, /반/g, CLASS_MAX);

// 학년 칸 글자 → { nums } (null = 비움 · 전 학년) 또는 { bad: true }. 「3~6」「4,6」「3학년」(T-1403w)
export const parseGradeText = (raw) => parseRangeText(raw, /학년/g, GRADE_CEIL);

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

// 학년 칸 글자 → 학년 하나 · 비움 null · 못 읽음(범위·여럿·상한 넘음 포함) undefined. 더하기 줄과 고치기 줄이 같이 쓴다.
const gradeOf = (v) => {
  const g = parseGradeText(v);
  if (g.bad) return undefined;
  return g.nums === null ? null : g.nums.length === 1 ? g.nums[0] : undefined;
};

// 입력 줄({room, subject, grade, classes, hours} 글자) → 서버 본문. 못 읽으면 { bad: 칸이름 }.
export function ruleBody(f) {
  const room = intOf(f.room); const subject = intOf(f.subject);
  if (!room) return { bad: 'room' };
  if (!subject) return { bad: 'subject' };
  const grade = gradeOf(f.grade); const hours = intOf(f.hours);
  if (grade === undefined || grade === 0) return { bad: 'grade' };
  if (hours === undefined) return { bad: 'hours' };
  const c = parseClassText(f.classes);
  if (c.bad) return { bad: 'classes' };
  return { body: { special_room_id: room, subject_id: subject, grade, classes: c.nums, hours } };
}

// 더하기를 못 하게 막는 빈 칸 — { room, subject } 가 true 면 그 칸이 비었다. 둘 다 차면 null. 화면이 그 칸에 오류 글씨를 붙인다(T-1410w).
export function ruleMissing(f) {
  const room = !intOf(f.room); const subject = !intOf(f.subject);
  return room || subject ? { room, subject } : null;
}

// 더하기 줄 → 서버 본문 목록. 규칙 표는 한 줄에 학년 하나라, 학년 칸이 「3~6」「4,6」이면 학년마다 본문 하나(T-1403w).
//   못 읽으면 { bad: 칸이름 } — 방·교과가 먼저.
export function ruleBodies(f) {
  const g = parseGradeText(f.grade);
  if (g.bad || !g.nums || g.nums.length === 1) {
    const one = ruleBody({ ...f, grade: g.nums?.length === 1 ? String(g.nums[0]) : f.grade });
    return one.bad ? one : { bodies: [one.body] };
  }
  const out = [];
  for (const n of g.nums) {
    const one = ruleBody({ ...f, grade: String(n) });
    if (one.bad) return one;
    out.push(one.body);
  }
  return { bodies: out };
}

// 더하기가 끝난 뒤의 입력 줄 — 보낸 뒤 사람이 고쳐 쓴 칸은 남기고, 보낸 그대로인 칸만 비운다.
//   cur 는 「지금」 입력(setState 함수형 갱신의 인자) · sent 는 단추를 누른 때 입력. 낡은 입력으로 통째 덮으면
//   연달아 더할 때 새로 친 학년이 지워져 다음 더하기가 엉뚱한 줄이 된다(T-1401w ❌1b).
export function afterAdd(cur, sent) {
  const out = { ...cur };
  for (const k of ['grade', 'classes', 'hours']) if (cur[k] === sent[k]) out[k] = '';
  return out;
}

// 고친 칸 하나 → 보낼 본문(PATCH). 글자가 지금 값과 같으면 null(안 보낸다).
export function ruleChange(rule, key, text) {
  if (key === 'classes') {
    const c = parseClassText(text);
    if (c.bad) return { bad: 'classes' };
    return classesText(c.nums) === classesText(rule.classes) ? { body: null } : { body: { classes: c.nums } };
  }
  const v = key === 'grade' ? gradeOf(text) : intOf(text);
  // 이미 있는 줄은 학년 하나 — 「3~6」 꼴은 아래 더하기 줄에서 학년마다 줄로 만든다
  if (key === 'grade' && v === undefined && parseGradeText(text).nums?.length > 1) return { bad: 'grade_one' };
  if (v === undefined || (key === 'grade' && v === 0)) return { bad: key };
  return v === (rule[key] ?? null) ? { body: null } : { body: { [key]: v } };
}

// 고친 칸 → 할 일. 못 읽은 글자는 안내(bad)와 함께 칸을 서버 값으로 되돌린다(revert) — 안내가 지워져도 칸에 글자가 안 남게(T-1805)
export function editPlan(rule, key, text) {
  const c = ruleChange(rule, key, text);
  if (c.bad) return { bad: c.bad, revert: true };
  return c.body ? { body: c.body } : {};
}

// 시수표 줄 → 흐리게 보일 규칙 방 이름 글자(없으면 null). 줄에서 직접 고른 방·묶음이 있으면 규칙은 안 보인다.
//   서버 칸: rule_source('rule'|'rules'|null) · rule_room(방 번호) · rule_rooms(방 번호 목록)
export function ruleRoomName(l, rooms) {
  if (!l || l.special_room_id || l.room_group_id) return null;
  const name = (id) => (rooms || []).find((r) => Number(r.id) === Number(id))?.name ?? t('school.room.name_gone');
  if (l.rule_source === 'rule' && l.rule_room) return name(l.rule_room);
  if (l.rule_source === 'rules' && l.rule_rooms?.length) return l.rule_rooms.map(name).join(' · ');
  return null;
}
