// 자동 생성 화면 알림 접기(T-1480) — 하나면 그대로 보이고, 둘 이상이면 접힌 「확인 n건」 하나로 모인다
export function foldNotes(items) {
  const list = (items || []).filter(Boolean);
  return list.length <= 1 ? { shown: list, folded: [] } : { shown: [], folded: list };
}
