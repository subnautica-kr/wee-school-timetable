// 사용자가 본 마지막 버전을 브라우저에 둔다(localStorage 가 막힌 환경에서도 앱이 죽지 않게 감쌈).
// 「봤다」를 적으면 같은 창의 다른 표시(탭의 빨간 점·종의 「새」)도 바로 꺼지게 알림을 보낸다(T-1409w).
const KEY = 'wee.seenVersion';
export const SEEN_EVENT = 'wee-seen-version';
export const readSeenVersion = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const writeSeenVersion = (v) => {
  try { localStorage.setItem(KEY, v); } catch { /* 저장 못 해도 그 세션 표시만 사라진다 */ }
  try { window.dispatchEvent(new Event(SEEN_EVENT)); } catch { /* 창이 없으면 알릴 곳도 없다 */ }
};
export const onSeenVersion = (cb) => { window.addEventListener(SEEN_EVENT, cb); return () => window.removeEventListener(SEEN_EVENT, cb); };
