// 가입 승인 + 받은 전출 요청 수 — allSettled 결과 둘을 받아 성공한 쪽만 더한다(T-1757: 한쪽 실패가 다른 쪽 수를 0 으로 만들지 않게)
export function pendingCount(a, r) {
  const n = a?.status === 'fulfilled' ? (a.value?.length ?? 0) : 0;
  const m = r?.status === 'fulfilled' ? (r.value?.received?.length ?? 0) : 0;
  return n + m;
}
