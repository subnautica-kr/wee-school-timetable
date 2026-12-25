// 저장 줄 — 호출을 들어온 차례대로 하나씩 보낸다. 앞 호출이 실패해도 뒤 호출은 이어서 간다(T-1805).
//   바쁜 동안 온 저장을 버리면 칸에는 적은 값이 남고 서버엔 안 가 화면과 저장값이 어긋난다.
export function saveQueue() {
  let tail = Promise.resolve();
  let pending = 0;
  return {
    pending: () => pending,
    push(job) {
      pending++;
      const p = tail.then(() => job());
      tail = p.then(() => { pending--; }, () => { pending--; });
      return p;
    },
  };
}
