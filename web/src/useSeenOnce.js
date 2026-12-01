// 「한 번 보면 저절로 사라짐」 훅(T-1409w) — 저장값(localStorage 한 칸)이 없을 때만 보이고, 보이는 순간 「봤다」를 적는다. 판정은 shared/feature-guide.js 의 isFirstView.
// enabled 가 거짓이면(폰 아님·이미 설치됨 같은 때) 안 보이고 「봤다」도 안 적는다. hideAfter(ms)가 있으면 그 뒤 이번 화면에서도 저절로 걷힌다.
import { useEffect, useState } from 'react';
import { isFirstView } from '../../shared/feature-guide.js';

export const readSeen = (key) => { try { return localStorage.getItem(key); } catch { return '1'; } }; // 저장소를 못 읽으면 본 것으로 친다(매번 뜨면 닫을 길이 없다)
export const writeSeen = (key) => { try { localStorage.setItem(key, '1'); } catch { /* 저장 못 해도 이번 한 번만 뜬다 */ } };

export function useSeenOnce(key, { enabled = true, hideAfter = 0 } = {}) {
  const [first] = useState(() => isFirstView(readSeen(key)));
  const [gone, setGone] = useState(false);
  const show = first && enabled && !gone;
  useEffect(() => {
    if (!(first && enabled)) return undefined;
    writeSeen(key);
    if (!hideAfter) return undefined;
    const id = setTimeout(() => setGone(true), hideAfter);
    return () => clearTimeout(id);
  }, [first, enabled, key, hideAfter]);
  return show;
}
