// 근태 되묻기 창 — 서버가 준 사유(violations)로 창 글 열쇠를 고른다. 순수 함수(화면 없이 시험한다).
// 마감 글은 사유에 마감된 달(edit_closed_month)이 있을 때만 쓴다. 그 밖의 재확인 사유는 일반 글 + 사유 이름을 보인다.
export function askPick(ask) {
  if (ask?.dup) return { kind: 'dup', title: 'attendance.dup.title', body: 'attendance.dup.body', yes: 'attendance.dup.replace', no: 'attendance.dup.cancel', labels: [] };
  const vios = Array.isArray(ask?.violations) ? ask.violations : [];
  const labels = vios.map((v) => v?.label).filter(Boolean);
  if (vios.some((v) => v?.rule === 'edit_closed_month')) return { kind: 'closed', title: 'attendance.closed.title', body: 'attendance.closed.body', yes: 'attendance.closed.save_anyway', no: 'attendance.closed.cancel', labels };
  return { kind: 'recheck', title: 'attendance.recheck.title', body: 'attendance.recheck.body', yes: 'attendance.closed.save_anyway', no: 'attendance.closed.cancel', labels };
}
