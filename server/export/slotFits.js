// 「그 학교 요일·교시 안인가」 — 엑셀로 올린 칸이 학교의 실제 요일·교시 밖이면 막는 순수 함수(T-1675).
// 격자 엑셀(gridExcel.js)과 고정·금지 시트(loadsImport.js)가 같이 쓴다. DB 를 안 읽는다.
import { periodsOn } from '../../shared/periods.js';

// sch: { days: [요일 번호...], last(grade, weekday) → 그 날 마지막 교시 }
// 반환: null(안) | { why: 'day' } | { why: 'period', last }
export function slotMisfit(sch, grade, weekday, period) {
  if (!sch.days.includes(weekday)) return { why: 'day' };
  const last = sch.last(grade, weekday);
  if (period > last) return { why: 'period', last };
  return null;
}

// 학교 설정(period_config)에서 sch 를 만든다. grades: 학년 목록(학년이 없는 줄은 이 가운데 가장 긴 것) · firstOf(grade): 교시 수 기본값
export function buildSchool(pc, days, grades, firstOf) {
  const of = (g, wd) => periodsOn(pc, g, wd, firstOf(g));
  const list = grades.length ? grades : [1];
  return {
    days,
    last: (grade, wd) => (grade != null ? of(grade, wd) : Math.max(...list.map((g) => of(g, wd)))),
  };
}
