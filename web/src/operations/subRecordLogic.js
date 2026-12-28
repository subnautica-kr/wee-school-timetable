// 보결 「기록」 탭의 순수 계산 — 화면(SubRecord.jsx)과 시험이 같이 쓴다
import { monthRange } from '../today.js';

export const REC_TABS = ['list', 'new', 'fair']; // 모두에게 보이는 탭
// 탭 값 줄 — 「기록」은 관리자(권한 substitute.record)에게만
export const subTabValues = (admin) => (admin ? [...REC_TABS, 'rec'] : REC_TABS);

// 기간 고르기 → {from, to}. 직접이면 입력값 그대로
export const periodRange = (kind, day, custom) => (kind === 'last' ? monthRange(day, 1) : kind === 'custom' ? custom : monthRange(day, 0));

// 화면 길과 엑셀 길이 같은 쿼리를 쓴다 — 줄 수가 같아지는 구조
export const recordQuery = ({ from, to, open, cancelled, hideEntered, who }) => {
  const q = new URLSearchParams({ from, to });
  if (open) q.set('open', '1');
  if (cancelled) q.set('cancelled', '1');
  if (hideEntered) q.set('hide_entered', '1');
  if (who) q.set('who', who);
  return q.toString();
};
