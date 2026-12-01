// 교시 칸 글 → 교시 목록(T-1381w). 순수 함수 — 서버 엑셀 올리기(고정·금지)가 쓴다.
//   ''(빈칸)        → { all: true }            (그 요일 종일 — 몇 교시까지인지는 부르는 쪽이 안다)
//   '3' · '1~3' · '5,6' · '1~3,5' → { list: [..] }  (오름차순·중복 없음)
//   전각 ～ 〜 ∼ · 가운데 줄 - – — − 도 범위로, 전각 쉼표 ， 、 ･ 도 쉼표로, 「교시」 꼬리는 떼고 읽는다
//   못 읽음 → { bad: true }
// ceil 보다 큰 수는 목록에서 빼고 cut 에 개수만 적는다(물리 천장 — 그 칸만 빠진다).
const RANGE = /[～〜∼\-–—−]/g;
const COMMA = /[，、､]/g;

export function parsePeriodRange(text, ceil = 99) {
  const s = String(text ?? '').normalize('NFKC').replace(RANGE, '~').replace(COMMA, ',').replace(/교시/g, '').replace(/\s+/g, '');
  if (!s) return { all: true };
  const set = new Set();
  let cut = 0;
  for (const part of s.split(',')) {
    if (!part) continue; // 「1,,3」 · 끝 쉼표는 봐 준다
    const m = /^(\d+)(?:~(\d+))?$/.exec(part);
    if (!m) return { bad: true };
    const a = Number(m[1]);
    const b = m[2] == null ? a : Number(m[2]);
    if (a < 1 || b < a) return { bad: true };
    if (a > ceil) { cut += b - a + 1; continue; }
    for (let n = a; n <= Math.min(b, ceil); n++) set.add(n);
    if (b > ceil) cut += b - ceil;
  }
  if (!set.size && !cut) return { bad: true }; // 쉼표뿐
  return { list: [...set].sort((x, y) => x - y), cut, one: /^\d+$/.test(s) };
}
