import { useEffect, useSyncExternalStore } from 'react';
import { api } from '../api.js';

// 학교 자료 상태(/school-setup/status — 반·명단·시수표·시간표 개수와 확인 결과) 공용 자리.
// 한 번 받아 두고 여러 화면이 같이 읽는다. 다시 받는 때는 올리기·생성·저장 뒤에 refresh() 를 부를 때뿐이다
// (서버가 반·명단·시수표를 다 세는 무거운 주소라 메뉴를 옮길 때마다 부르지 않는다).
// 학교(조직) 주소 P 마다 한 칸. 받는 함수는 밖에서 끼울 수 있어 서버 없이 시험한다.
export function createStatusStore(fetcher) {
  const slots = new Map(); // P → { st, err, loading }
  const subs = new Set();
  const EMPTY = Object.freeze({ st: null, err: '', loading: false });
  const set = (P, v) => { slots.set(P, v); subs.forEach((f) => f()); };
  const get = (P) => slots.get(P) || EMPTY;

  const seq = new Map(); // P → 마지막으로 보낸 요청 번호 — 겹쳐 돌 때 늦게 온 옛 응답은 버린다(T-1814)
  const refresh = (P) => {
    const cur = get(P);
    const my = (seq.get(P) || 0) + 1;
    seq.set(P, my);
    set(P, { ...cur, loading: true });
    return fetcher(P).then(
      (st) => { if (seq.get(P) === my) set(P, { st, err: '', loading: false }); },
      (e) => { if (seq.get(P) === my) set(P, { st: get(P).st, err: e.message || String(e), loading: false }); }, // 옛 값은 남겨 둔다
    );
  };
  // 아직 한 번도 안 받았고 받는 중도 아니면 한 번 받는다
  const ensure = (P) => { const c = get(P); if (!c.st && !c.loading && !c.err) return refresh(P); return Promise.resolve(); };
  const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
  return { get, refresh, ensure, subscribe };
}

export const schoolStatusStore = createStatusStore((P) => api('GET', `${P}/school-setup/status`));

// 화면이 쓰는 훅 — { st, err, loading, refresh }. 첫 사용 때 한 번만 받는다.
export function useSchoolStatus(P) {
  const slot = useSyncExternalStore(schoolStatusStore.subscribe, () => schoolStatusStore.get(P));
  useEffect(() => { schoolStatusStore.ensure(P); }, [P]);
  return { ...slot, refresh: () => schoolStatusStore.refresh(P) };
}

// 학교 자료 화면의 한 줄 문구 키 — 반이 없으면 시작 안내, 있으면 마무리 안내
export function schoolOneLineKey(st) {
  const classes = st?.steps?.find((s) => s.key === 'school')?.extra?.classes ?? 0;
  return classes > 0 ? 'school.oneline.school_has_class' : 'school.oneline.school_no_class';
}

// 시수표 탭 한 줄 — 줄이 없으면 받는 법, 있으면 줄 수. 아직 못 받았으면 늘 맞는 풀이 한 줄
export function loadsOneLine(st) {
  const n = st?.steps?.find((s) => s.key === 'loads')?.count;
  if (n == null) return { key: 'loads_plain', vars: {} };
  return n > 0 ? { key: 'loads_has', vars: { 줄: n } } : { key: 'loads_none', vars: {} }; // 문구-예외: 문구 변수 이름
}

// 자동 생성 화면 한 줄 — 시간표가 있으면 개수, 시수표가 다 들어 준비되면 만들기 안내, 아니면 시수표 안내
export function genOneLine(st) {
  if (!st) return { key: 'gen_wait', vars: {} };
  const n = st.steps?.find((s) => s.key === 'generate')?.count ?? 0;
  if (n > 0) return { key: 'gen_has', vars: { 개수: n } }; // 문구-예외: 문구 변수 이름
  return { key: st.ready ? 'gen_ready' : 'gen_none', vars: {} };
}
