// 순수: 접미사(suffix「교시 뒤」·「시수」)가 붙은 숫자 칸의 글자 → 숫자.
// 칸의 value 는 「4교시 뒤」 같은 글자라 Number() 로 읽으면 NaN → JSON null 이 된다.
// 빈 칸·숫자가 없는 글자는 null, 있으면 첫 정수(음수 부호 포함). 소수는 버린다.
export function numOfText(text) {
  const m = /-?\d+/.exec(String(text ?? ''));
  return m ? Number(m[0]) : null;
}

// 순수: 칸 값(숫자·글자·빈 값)이 [min, max] 안의 정수인가. 빈 값은 allowEmpty 일 때만 통과 — 저장 전 입력 단계 검사(T-1719). 서버 검사는 따로 그대로 있다.
export function intOutOfRange(v, min, max, allowEmpty = false) {
  if (v === '' || v === null || v === undefined) return !allowEmpty;
  if (typeof v === 'string' && !/^-?\d+$/.test(v.trim())) return true; // 「2.5」·「2.」 같은 소수 글자는 정수가 아니다 — 점을 버려 다른 수로 만들지 않고 안내로 막는다(T-1728)
  const n = typeof v === 'number' ? v : Number(v.trim());
  return !Number.isInteger(n) || n < min || n > max;
}
