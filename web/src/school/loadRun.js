// 불러오기 한 번 — 성공하면 값을 놓고 앞서 난 오류 글을 지운다(T-1671). 실패하면 글만 남긴다.
export const runLoad = (get, setData, setErr) =>
  get().then((d) => { setData(d); setErr(''); }).catch((e) => setErr(e.message));
