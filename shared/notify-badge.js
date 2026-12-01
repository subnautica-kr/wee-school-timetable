// 종 배지 숫자 — 「내가 할 일」만 센다(T-1409w). 안내성 소식은 목록엔 남고 숫자에선 뺀다. 서버(알림 조회)와 시험이 같이 쓰는 순수 함수.
import { NOTIFY_KIND } from './codes.js';

// 소식 중 사람이 뭔가 해야 하는 종류. 새 종류를 만들면 안내성이 기본이다 — 할 일이면 여기에 올린다.
//   보결 공고(받아 줄 사람 필요) · 보결 배정(내가 맡음) · 빈 자리(전출·탈퇴로 비어 채워야 함)
// 가입 승인·전출 요청은 소식이 아니라 todos 건수로 이미 센다.
export const ACTION_KINDS = Object.freeze([NOTIFY_KIND.SUB_POSTED, NOTIFY_KIND.SUB_ASSIGNED, 'roster_vacated']);
export const isActionKind = (kind) => ACTION_KINDS.includes(kind);

// byKind: 안 읽은 소식의 { 종류: 개수 } · todos: [{count}] → 배지 숫자
export function badgeCount(byKind, todos) {
  const news = Object.entries(byKind || {}).reduce((a, [k, n]) => a + (isActionKind(k) ? Number(n) || 0 : 0), 0);
  const todo = (todos || []).reduce((a, x) => a + (Number(x.count) || 0), 0);
  return news + todo;
}
