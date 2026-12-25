// 작은 화면 고침(T-1806) 순수 판단 — 선생님별 설정 칸 동기화 · 기록 표 합치기

// 서버 값이 바뀌었을 때 이 칸 글자를 서버 값으로 되돌릴지 — 지금 적고 있는(포커스) 칸은 건드리지 않는다
export function shouldSyncField(focusedKey, key) {
  return focusedKey !== key;
}

// 기록 응답을 표에 얹는다 — 「더 보기」면 뒤에 잇고 새 「찾기」면 갈아 끼운다
export function mergeAuditItems(more, items, got) {
  return more ? [...items, ...got] : got;
}

// 학교가 비면 표 상태도 비운다 · 학교가 바뀌면 앞 학교 표를 먼저 비운다
export function auditResetOnTarget(target) {
  return { items: [], next: null, reload: !!target };
}
