// 늦게 온 옛 응답 버리기 — 요청마다 번호를 받고, 돌아왔을 때 아직 최신 번호인 것만 쓴다
export function makeSeq() {
  let n = 0;
  return { next: () => ++n, isLatest: (k) => k === n };
}
