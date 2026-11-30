// 자동 생성 화면 기억 — 탭을 오가도 새로 고침 전까지 남기는 모듈 수준 메모리 (T-1356a)
// 키 = 학교 경로 P + 학기 id. 학교·학기가 다르면 섞이지 않고, 로그아웃·세션 끊김에서 비운다.
const memo = new Map();
export const memoKey = (P, termId) => `${P}|${termId ?? ''}`;
export const memoGet = (P, termId) => memo.get(memoKey(P, termId));
export const memoSet = (P, termId, v) => { memo.set(memoKey(P, termId), v); };
export const memoDrop = (P, termId) => { memo.delete(memoKey(P, termId)); };
export const memoClear = () => { memo.clear(); };
// 결과 후보 읽기: 저장소 글자 → 없거나 깨졌으면 메모리(저장소가 가득 차 못 쓴 경우 대비)
export const readRes = (P, termId, raw) => {
  try { const v = JSON.parse(raw || 'null'); if (v) return v; } catch { /* 깨진 글자는 메모리로 */ }
  return memoGet(P, termId)?.res ?? null;
};
