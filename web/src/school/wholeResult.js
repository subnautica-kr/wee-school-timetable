// 전체 올리기(T-1397w) — 서버가 시트마다 주는 수(새로·고침·지움·그대로·못 읽음)를 화면 줄로 바꾸는 순수 함수
import { t } from '../../../shared/text/index.js';

// 보일 시트 이름 — 서버는 sheet(받는 엑셀의 한글 시트 이름)와 name(school·rooms·roster·loads 속 키)을 같이 준다.
//   화면엔 sheet 가 먼저(T-1403w · 속 키가 그대로 보이던 것). 명단 화면 엑셀 미리보기도 이걸 쓴다.
export const sheetTitle = (s) => s?.sheet || s?.name || '';

// 시트 한 줄: 「시트 · 새로 n · 고침 n · 그대로 n · 못 읽음 n」(지울 것이 있으면 뒤에 「지움 n」)
export function sheetLine(s) {
  const 시트 = sheetTitle(s);
  const 새로 = s.add || 0;
  const 고침 = s.change || 0;
  const 같음 = s.same || 0;
  const 못읽음 = s.unread || 0;
  const 지움 = s.remove || 0;
  const base = t('school.whole_up.sheet_line', { 시트, 새로, 고침, 같음, 못읽음 });
  return 지움 ? `${base} · ${t('school.whole_up.sheet_remove', { 지움 })}` : base;
}

// 결과 전체: 시트 줄 · 빈 시트 건너뜀 줄 · 합계(새로·고침·지움·못 읽음)
export function wholeLines(res) {
  const sheets = res?.sheets || [];
  const 시트 = (res?.empty || []).join(', ');
  const total = sheets.reduce((a, s) => ({ add: a.add + (s.add || 0), change: a.change + (s.change || 0), remove: a.remove + (s.remove || 0), unread: a.unread + (s.unread || 0) }), { add: 0, change: 0, remove: 0, unread: 0 });
  const lines = sheets.map(sheetLine);
  if (시트) lines.push(t('school.whole_up.empty_skip', { 시트 }));
  return { lines, total, todo: total.add + total.change + total.remove, unread: total.unread };
}
