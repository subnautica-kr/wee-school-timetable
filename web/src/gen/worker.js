// 자동 생성 웹 워커 — 화면 뒤에서 best-of-8 을 돌리고 진행·결과를 메인으로 보낸다.
import { generate } from './core.js';
import { makeSoftScore } from './soft-adapter.js';
import { roomDayFloorFor } from './roomDayFloor.js';

self.onmessage = (e) => {
  const { input, k = 8, perMs = 3000, seed = Date.now() % 100000, init = null } = e.data || {};
  try {
    const r = generate(input, { k, perMs, seed, init, softScore: makeSoftScore(input), onProgress: (p) => self.postMessage({ type: 'progress', ...p }) });
    const floor = roomDayFloorFor(input, r.candidates); // 특별실 날·교실 날 하한(T-1496) — 켠 학교만, 화면이 「더 줄일 수 없는 날」 한 줄에 쓴다
    self.postMessage({ type: 'done', ...r, ...(floor ? { roomDayFloor: floor } : {}) });
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err?.message || err) });
  }
};
