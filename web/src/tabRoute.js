// 보던 탭을 주소 해시에 싣는다 — `#/school/pins/교사` 꼴(탭 / 하위 탭 / 그 아래 탭). 라우터 없이 history 만 쓴다.
// 순수 함수(parseRoute · routeHash · pickTab)는 시험하고, 아래 훅만 브라우저를 만진다.
import { useCallback, useEffect, useState } from 'react';

// '#/school/pins/%EA%B5%90%EC%82%AC' → ['school', 'pins', '교사']. 깨진 값은 그 칸부터 버린다.
export function parseRoute(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  if (!raw) return [];
  const out = [];
  for (const seg of raw.split('/')) {
    if (!seg) break;
    try { out.push(decodeURIComponent(seg)); } catch { break; }
  }
  return out;
}

// ['school', 'pins'] → '#/school/pins'. 빈 칸은 거기서 끊는다.
export function routeHash(parts) {
  const keep = [];
  for (const p of parts || []) { if (p == null || p === '') break; keep.push(encodeURIComponent(String(p))); }
  return keep.length ? `#/${keep.join('/')}` : '';
}

// 총괄관리자 탭 주소 허용 목록 — Screens.jsx 와 시험이 같이 읽는다 (T-1625)
export const SYS_TABS = ['orgs', 'audit', 'errors', 'me'];

// 주소가 가리킨 탭이 지금 볼 수 있는 탭이면 그것, 아니면 기본 탭
export const pickTab = (want, allowed, fallback) => (allowed.includes(want) ? want : fallback);

// 주소 앞칸이 prefix 와 같을 때만 그 다음 칸이 내 탭이다. 없거나 틀린 값이면 fallback(첫 탭).
export function tabAt(route, prefix, allowed, fallback) {
  const same = prefix.every((p, i) => route[i] === p);
  return same ? pickTab(route[prefix.length], allowed, fallback) : fallback;
}

const EVT = 'tt-route';
export const readRoute = () => parseRoute(typeof window === 'undefined' ? '' : window.location.hash);

// 주소를 바꾼다. 같은 주소면 history 를 쌓지 않는다. replace 면 쌓지 않고 덮는다(프로그램이 시킨 이동용).
export function writeRoute(parts, { replace = false } = {}) {
  const next = routeHash(parts);
  const cur = routeHash(readRoute());
  if (next !== cur) {
    const url = `${window.location.pathname}${window.location.search}${next}`;
    if (replace) window.history.replaceState(null, '', url); else window.history.pushState(null, '', url);
  }
  window.dispatchEvent(new Event(EVT));
}

// [parts, go] — 뒤로 가기(popstate)·손으로 고친 해시·다른 화면의 이동을 모두 따라간다
export function useRoute() {
  const [parts, setParts] = useState(readRoute);
  useEffect(() => {
    const sync = () => setParts(readRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    window.addEventListener(EVT, sync);
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync); window.removeEventListener(EVT, sync); };
  }, []);
  const go = useCallback((next, opt) => writeRoute(next, opt), []);
  return [parts, go];
}

// 한 화면 안의 탭 하나를 주소 해시에 싣는다 — [탭, 탭 바꾸기]. prefix 는 윗 탭 경로(없으면 []).
export function useTabRoute(prefix, allowed, fallback = allowed[0]) {
  const [route, go] = useRoute();
  const tab = tabAt(route, prefix, allowed, fallback);
  const key = prefix.join('/');
  const setTab = useCallback((v, opt) => go([...(key ? key.split('/') : []), v], opt), [go, key]);
  return [tab, setTab];
}
