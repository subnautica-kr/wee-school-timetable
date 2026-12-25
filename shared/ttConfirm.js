import { periodsOn } from './periods.js';
import { t } from './text/index.js';

// 확정 전 재확인 문구 — 막지 않고 개수만 알린다. 빈칸 = 반별 (요일마다 그날 교시 수의 합) - 그 안에 채운 칸.
// weekdays: 요일 수(기본 5) 또는 기관 설정 weekdays 배열
export function emptyCount(classrooms, periods, cells, weekdays = 5) {
  const ws = Array.isArray(weekdays) ? weekdays.length : weekdays;
  let total = 0;
  const pOf = new Map();
  for (const c of classrooms) {
    for (let w = 1; w <= ws; w++) total += periodsOn(periods, c.grade, w);
    if (c.id != null) pOf.set(String(c.id), c.grade);
  }
  // 반 id 를 아는 칸은 그날 교시 수 안의 칸만 센다(교시 수 밖 칸은 따로 알린다)
  // 요일 밖 칸 · 반 목록에 없는 반(지운 반)의 칸도 채운 칸으로 안 센다
  const inside = cells.filter((c) => c.subject_id && !(c.weekday != null && !(c.weekday >= 1 && c.weekday <= ws)) && !(c.classroom_id != null && !pOf.has(String(c.classroom_id))) && !(pOf.has(String(c.classroom_id)) && c.period > periodsOn(periods, pOf.get(String(c.classroom_id)), c.weekday)));
  return Math.max(0, total - inside.length);
}
export function confirmText(name, date, violations, empty, outside = 0, endsOn = '') {
  const bits = [];
  if (violations) bits.push(t('generate.confirm.violations', { 곳: violations }));
  if (empty) bits.push(t('generate.confirm.empty', { 칸: empty }));
  if (outside) bits.push(t('generate.confirm.outside', { 칸: outside }));
  return t(endsOn ? 'generate.confirm.text_until' : 'generate.confirm.text', { 이름: name, 날짜: date, 끝날: endsOn, 끝말: bits.length ? ' ' + t('generate.confirm.left', { 목록: bits.join(' · ') }) : ' ' + t('generate.confirm.clean') });
}
