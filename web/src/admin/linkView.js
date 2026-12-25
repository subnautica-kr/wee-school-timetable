// 명단 「계정 연결」 화면의 순수 계산 — 시험: test/roster-link-view.test.js
import { koreaToday } from '../today.js';

const DAY = 86400000;

// 계정 열: 이 학교에 연결된 계정이 둘 이상일 때만 보인다(기관 관리자 본인 하나뿐이면 「—」 줄만 늘어선 열을 안 본다)
export const accountColumnShown = (rows) => rows.filter((r) => r.hasAccount).length > 1;

// 「연결 안 된 계정」 묶음에서 다시 연결할 줄 — 아직 계정이 없는 줄만
export const freeLineOptions = (rows) => rows.filter((r) => !r.hasAccount).map((r) => ({ value: String(r.id), label: r.name }));

// 서버 409 needConfirm 본문 → 보여 줄 경고 글 목록(서버가 문구를 이미 채워 보낸다)
export const warningLines = (body) => (body?.warnings || []).map((w) => w.text).filter(Boolean);
export const needsConfirm = (e) => e?.status === 409 && !!e?.body?.needConfirm;

// 자동으로 내보내기까지 남은 날(올림, 못 읽는 값이면 null) · 내보낼 날 글자(YYYY-MM-DD, 한국 시각 · 못 읽는 값이면 빈 글)
export const daysLeft = (expiresAt, now = Date.now()) => {
  const ms = Date.parse(expiresAt);
  return Number.isNaN(ms) ? null : Math.max(0, Math.ceil((ms - now) / DAY));
};
export const dateText = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : koreaToday(d);
};

// 연락처 칸 — 숫자도 @ 도 없으면 한 번 되묻는다(막지는 않는다)
export const contactLooksOdd = (v) => !/[0-9@]/.test(String(v ?? ''));

// 연결 요청 응답(202 { requested, requestId, loginId }) 판별 — 전출 요청·자동 승인과 다르다
export const isLinkRequested = (r) => !!r?.requested;

// 명단 줄 번호 → 열린 연결 요청(줄 곁 「요청 보냄」·「오래됨」 표시용)
export const requestByLine = (items) => Object.fromEntries((items || []).filter((x) => x.lineId != null).map((x) => [x.lineId, x]));

// 본인 쪽 요청 줄 문구 갈래 — 겸임이면 겸임 문구, 기한이 있으면 기한 줄도
export const mineAskKind = (r) => (r?.kind === 'concurrent' || r?.concurrentUntil ? 'ask_concurrent' : 'ask');

// 줄 곁 배지 갈래 — 요청이 걸렸으면 sent, 오래됐으면 stale 도(문구 키 roster.link_wait.<갈래>)
export const requestBadgeKeys = (reqOf, lineId) => (reqOf[lineId] ? (reqOf[lineId].stale ? ['sent', 'stale'] : ['sent']) : []);
