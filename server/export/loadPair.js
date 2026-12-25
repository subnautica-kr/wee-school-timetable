// 시수표 올리기 세 길(탭·세로 시수표·가로 시수표)이 같이 쓰는 순수 검사 — DB 없이 돈다(T-1676)
import { t } from '../../shared/text/index.js';

const norm = (s) => String(s ?? '').trim().toLowerCase();

// 맞댐 검사 넷 — 오류 [{ key: 'block'|'second'|'second_hours', msg }] 를 돌려준다. 모르는(칸이 없는) 값은 null/undefined 로 넘기면 그 검사를 건너뛴다.
//   hours 주당 시수(0 이하·모름이면 시수 비교는 건너뜀) · block 연강 · secondSame 둘째 = 첫째 · hasSecond 둘째 선생님 있음(true/false/모름 undefined) · secondHours 함께 시수
export function loadPairCheck({ hours, block, secondSame, hasSecond, secondHours }) {
  const out = [];
  const hz = Number.isFinite(hours) && hours > 0;
  if (hz && block != null && block > hours) out.push({ key: 'block', msg: t('output.load_err.block_over') });
  if (secondSame) out.push({ key: 'second', msg: t('output.load_err.second_same') });
  if (secondHours != null && hasSecond === false) out.push({ key: 'second_hours', msg: t('output.load_err.hours2_alone') });
  else if (hz && secondHours != null && secondHours > hours) out.push({ key: 'second_hours', msg: t('output.load_err.hours2_over') });
  return out;
}

// 교과 찾기 — 이름 먼저, 없으면 줄임말(대소문자·앞뒤 빈칸 무시). 세 길이 같은 함수라 같은 교과가 둘 생기지 않는다.
export const findSubject = (subjects, s) => {
  const v = norm(s);
  return subjects.find((x) => norm(x.name) === v) ?? subjects.find((x) => x.short_name && norm(x.short_name) === v) ?? null;
};
