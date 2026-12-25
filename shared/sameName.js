// 「혹시 같은 사람?」 판정(T-1378w) — 두 이름이 한 글자만 다르면(같은 길이에서 한 글자 바뀜 · 한 글자 더하거나 뺌) 오타 후보로 짚는다.
// 서버(미리보기·되묻기·결과)와 화면이 같이 쓴다. 막지 않고 알리기만 한다. 공백은 무시한다.
const squash = (s) => String(s ?? '').replace(/\s+/g, '');

// 이름 맞대기 열쇠(T-1794 19) — 빈칸 모두 빼고 · 한글 자모 합치고(NFC) · 영문 소문자. 칸 편집(teacherEntry)과 엑셀 시수표 올리기가 같이 쓴다 — 「김 철수」와 「김철수」는 두 길 모두 같은 사람
export const nameKey = (s) => squash(s).normalize('NFC').toLowerCase();
export const sameNameKey = (a, b) => nameKey(a) !== '' && nameKey(a) === nameKey(b);

// 한 글자 차이인가 — 같은 이름은 아니다(차이 0 은 같은 사람)
export function oneCharApart(a, b) {
  const x = [...squash(a)];
  const y = [...squash(b)];
  if (x.length < 2 || y.length < 2) return false; // 한 글자 이름끼리는 늘 한 글자 차이라 짚지 않는다
  const d = x.length - y.length;
  if (Math.abs(d) > 1) return false;
  if (d === 0) {
    let diff = 0;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i] && ++diff > 1) return false;
    return diff === 1;
  }
  const [s, l] = d < 0 ? [x, y] : [y, x]; // s: 짧은 쪽
  let i = 0;
  while (i < s.length && s[i] === l[i]) i++;
  for (let j = i; j < s.length; j++) if (s[j] !== l[j + 1]) return false;
  return true;
}

// 새 이름들 가운데 이미 있는 이름(또는 새 이름끼리)과 한 글자 차이인 쌍 — [[새 이름, 다른 이름], …]
// 새 이름끼리의 쌍은 한 번만(앞에 나온 쪽이 앞). 같은 글자(공백 뺀)는 쌍이 아니다.
export function likelySamePairs(fresh = [], existing = []) {
  const pairs = [];
  const news = [...new Set(fresh)];
  const olds = [...new Set(existing)].filter((n) => !news.includes(n));
  news.forEach((n, i) => {
    for (const o of olds) if (oneCharApart(n, o)) pairs.push([n, o]);
    for (const o of news.slice(i + 1)) if (oneCharApart(n, o)) pairs.push([n, o]);
  });
  return pairs;
}

export const pairText = (pairs = []) => pairs.map(([a, b]) => `${a} ↔ ${b}`).join(', ');
