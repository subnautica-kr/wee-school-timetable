// 시수표 숫자 칸 Enter — 저장(blur)하고 바로 아래 칸(같은 열 다음 줄)으로 간다 (T-1356a)
// 초점이 옮겨 가면 blur 가 저장을 한 번만 낸다. 마지막 줄이면 초점만 뗀다(그 blur 가 저장).
export const isEnterCommit = (e) => e.key === 'Enter' && !e.nativeEvent?.isComposing && !e.isComposing;

const inputsOf = (td) => Array.from(td?.querySelectorAll?.('input') || []);
// 같은 열·같은 칸 종류(aria-label)의 아래쪽 입력 — 칸이 없는 줄은 건너뛴다
export function inputBelow(el) {
  const td = el.closest('td'); const tr = td?.closest('tr');
  if (!td || !tr) return null;
  const col = Array.from(tr.children).indexOf(td);
  const label = el.getAttribute('aria-label');
  for (let r = tr.nextElementSibling; r; r = r.nextElementSibling) {
    const hit = inputsOf(r.children[col]).find((x) => x.getAttribute('aria-label') === label && !x.disabled);
    if (hit) return hit;
  }
  return null;
}

export function onEnterDown(e) {
  if (!isEnterCommit(e)) return;
  e.preventDefault();
  const el = e.currentTarget;
  const next = inputBelow(el);
  if (next) { next.focus(); next.select?.(); } else el.blur();
}
