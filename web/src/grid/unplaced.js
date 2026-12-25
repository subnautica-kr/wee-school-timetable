// 못 놓은 수업 목록(T-1356b) — 자동 생성 때 저장한 gen_info.unplaced 를 지금 격자와 견줘 남은 시수만 남긴다.
import { sameId as sameIdStrict } from './pick.js';

// 이 파일 안에서만: 빈 값(null·undefined·'')끼리는 같다고 본다(담당·과목이 빈 시수표 줄도 셈에 들어가게)
const sameId = (a, b) => {
  const ea = a == null || a === '';
  const eb = b == null || b === '';
  return ea || eb ? ea && eb : sameIdStrict(a, b);
};

// 시수표 줄에서 그 수업(반·과목·담당)의 주 시수 합 — 반 지정 없는 줄(classroom_id 없음)은 모든 반에 걸린다
export function neededHours(lines, u) {
  let sum = 0;
  let hit = false;
  for (const l of lines || []) {
    if (!sameId(l.subject_id ?? null, u.subject_id ?? null) || !sameId(l.membership_id ?? null, u.membership_id ?? null)) continue;
    if (l.classroom_id != null && !sameId(l.classroom_id, u.classroom_id)) continue;
    sum += Number(l.weekly_hours) || 0;
    hit = true;
  }
  return hit ? sum : null;
}

// 지금 격자에 그 반·과목·담당으로 놓인 칸 수
export function placedNow(cells, u) {
  let n = 0;
  for (const c of cells || []) if (sameIdStrict(c.classroom_id, u.classroom_id) && sameId(c.subject_id ?? null, u.subject_id ?? null) && sameId(c.membership_id ?? null, u.membership_id ?? null)) n++;
  return n;
}

// 줄 만들기 — lines 가 있으면 남은 시수 = min(못 놓은 시수, 주 시수 − 지금 놓은 칸), 0 이하면 줄이 사라진다.
// 시수표 줄을 못 찾았거나 lines 가 없으면 저장된 못 놓은 시수 그대로(낡았을 수 있음 → stale)
export function unplacedRows(unplaced, cells, lines, classrooms) {
  const order = new Map((classrooms || []).map((c, i) => [String(c.id), i]));
  // 같은 수업(반·과목·담당·둘째)은 덩이마다 한 줄로 오니 시수를 더해 한 줄로 묶는다
  const merged = new Map();
  for (const u of unplaced || []) {
    if (u.classroom_id == null || !order.has(String(u.classroom_id))) continue;
    const k = `${u.classroom_id}:${u.subject_id ?? ''}:${u.membership_id ?? ''}:${u.second_membership_id ?? ''}`;
    const g = merged.get(k);
    if (g) g.hours = (Number(g.hours) || 0) + (Number(u.hours) || 0);
    else merged.set(k, { ...u });
  }
  const rows = [];
  for (const u of merged.values()) {
    const need = lines ? neededHours(lines, u) : null;
    const left = need == null ? Number(u.hours) || 0 : Math.min(Number(u.hours) || 0, need - placedNow(cells, u));
    if (left <= 0) continue;
    rows.push({ key: `${u.classroom_id}:${u.subject_id ?? ''}:${u.membership_id ?? ''}:${u.second_membership_id ?? ''}`, classroom_id: u.classroom_id, subject_id: u.subject_id ?? null, membership_id: u.membership_id ?? null, second_membership_id: u.second_membership_id ?? null, hours: left, stale: need == null });
  }
  return rows.sort((a, b) => order.get(String(a.classroom_id)) - order.get(String(b.classroom_id)));
}

// 시수 초과 경고 → 반마다 시수표로 가는 단추 대상(반 id 문자열 · 학년-반 순서는 classrooms 순서)
export function overTargets(over, classrooms) {
  const ids = new Set((over || []).map((o) => String(o.classroom_id)));
  return (classrooms || []).filter((c) => ids.has(String(c.id)));
}

// 시수표 줄 거르기 — 고른 반이 있으면 그 반 줄만(반 지정 없는 줄은 시수 합에 안 들어가 뺀다)
export const loadsOfClass = (lines, classId) => (classId == null || classId === '' ? lines || [] : (lines || []).filter((l) => sameId(l.classroom_id, classId)));
