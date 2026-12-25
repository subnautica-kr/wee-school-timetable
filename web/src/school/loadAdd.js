// 여러 반에 줄 넣기(T-1672) — 반마다 차례로 POST. 중간에 실패하면 이미 들어간 반 번호(done)를 오류에 실어 던진다.
export async function addToClasses(post, ids) {
  const got = [], done = [];
  for (const c of ids.length ? ids : [null]) {
    try { got.push(await post(c)); } catch (e) { e.done = done; e.got = got; throw e; }
    done.push(c);
  }
  return { got, done };
}
// 고른 목록에서 이미 들어간 반을 뺀 나머지(낱개 번호 글자로 돌려준다)
export const leftClasses = (ids, done) => ids.filter((c) => !done.includes(c)).map(String);
