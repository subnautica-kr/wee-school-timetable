// 파일 내려받기 도우미 — 화면의 내려받기는 전부 여기를 지난다(T-1812)
// 링크를 문서에 붙였다 누르고, 주소는 1초 뒤에 푼다 — 사파리는 받기가 시작되기 전에 주소를 풀면 빈 동작이 된다.
export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
