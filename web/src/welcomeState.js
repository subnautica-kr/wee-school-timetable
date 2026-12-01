// 환영 줄이 떠 있는 동안 회색 「처음이면 이 순서로」 줄을 감추는 작은 공유 상태(T-1420w) — 같은 말을 두 줄로 하지 않는다.
// 'pending' 환영이 뜰지 아직 모름 · 'open' 떠 있음 · 'none' 안 뜸(이미 봤거나 걷힘).
import { useSyncExternalStore } from 'react';

let state = 'pending';
const subs = new Set();
export const setWelcomeState = (s) => { if (state === s) return; state = s; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useWelcomeState = () => useSyncExternalStore(subscribe, () => state, () => state);
