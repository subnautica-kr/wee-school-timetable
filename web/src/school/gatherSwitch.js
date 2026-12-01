// 순수: 시수표 줄에 「낱개 모으기」 스위치를 보일지(T-1398w).
// 연강(block ≥ 2)이 있고 주 시수가 연강으로 나눠떨어지지 않아 낱개가 생길 때만 true.
export function hasSingles(block, hours) {
  const b = Number(block);
  const h = Number(hours);
  if (!Number.isInteger(b) || !Number.isInteger(h) || b < 2 || h < 1) return false;
  return h % b !== 0;
}
