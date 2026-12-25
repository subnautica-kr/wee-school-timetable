// 저장한 시간표 패널 — 고른 시안(tid)과 받아 둔 응답(d)이 같은 시안일 때만 쓴다(T-1666).
// 시안을 바꾸면 tid 는 바로 바뀌고 d 는 새 응답이 올 때까지(실패하면 계속) 앞 시안 것이다 —
// 그 사이 단추를 누르면 창엔 앞 시안 이름이 뜨고 실제로는 새로 고른 시안에 듣는다.
export function currentDraft(d, tid) {
  if (!d?.timetable || tid == null) return null;
  return String(d.timetable.id) === String(tid) ? d : null;
}
