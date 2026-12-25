// 첫 방문 안내 · 순서 안내 · 따라 하기 대본 — 순수 데이터와 함수. 화면은 web/src/grid/Guide.jsx.
import { FEATURES, MENU_FEATURES, featureOn, menuOn } from './features.js';
import { t, liveText } from './text/index.js';

// 사람·기관 단위 localStorage 키. 같은 브라우저를 여럿이 써도 각자 한 번씩 본다.
const NS = 'tt-intro';
export const seenPrefix = (orgId, userId) => `${NS}:${orgId}:${userId}:`;
export const seenKey = (orgId, userId, menu) => `${seenPrefix(orgId, userId)}${menu}`;
export const walkKey = (orgId, userId) => `tt-walk:${orgId}:${userId}`;

// 「한 번 보면 저절로」 — 저장값이 없으면 처음 보는 것(펼쳐 보이고 바로 「봤다」를 적는다), 있으면 이미 본 것(접힘·숨김).
// 저장 자리는 위 localStorage 키 꼴 그대로다. 저장소를 못 읽으면(null) 처음 보는 것으로 치되 호출 쪽이 쓰기를 못 해도 이번 한 번만 뜬다.
export const isFirstView = (stored) => stored == null || stored === '';

// 이 접두어로 시작하는 키를 지운다(저장소는 localStorage 꼴 — length·key·removeItem).
export function clearSeen(storage, prefix) {
  const keys = [];
  for (let i = 0; i < storage.length; i += 1) { const k = storage.key(i); if (k && k.startsWith(prefix)) keys.push(k); }
  keys.forEach((k) => storage.removeItem(k));
  return keys.length;
}

// 메뉴 → 소개 글 키. 메뉴가 쥔 스위치 중 켜진 첫 것, 스위치 없는 격자는 intro, 내 정보·기능 고르기는 없음.
export function pitchKeyFor(menu, features, pitch) {
  if (menu === 'grid') return 'intro';
  if (menu === 'school' && pitch.school && menuOn(features, 'school')) return 'school'; // 학교 자료 메뉴는 명단(setup)과 다른 자기 소개(T-1415w)
  const hit = (MENU_FEATURES[menu] || []).find((k) => featureOn(features, k) && pitch[k]);
  return hit || null;
}

// 도움말 「화면별 소개」 — 밖에서 받은 화면 키를 소개 글 키로. 모르는 키면 null(맨 위로 연다).
export const screenIntroKey = (key, pitch) => (key && Object.prototype.hasOwnProperty.call(pitch, key) ? key : null);

const anyOn = (features, keys) => !keys.length || keys.some((k) => featureOn(features, k));

// 「처음이면 이 순서로」 — 켜진 것만. keys 가 비면 늘 있음. 순서는 환영 줄(grid.welcome.lead)과 같다: 시수표 → 자동 생성 → (필요하면) 명단 → 고정·금지·피하기(T-1481). 특별실 예약은 날마다 메뉴라 뺀다(T-1420w).
const ORDER = liveText(() => [
  { keys: ['loads'], t: t('guide.order.s1') },
  { keys: ['gen'], t: t('guide.order.s2') },
  { keys: ['setup'], t: t('guide.order.s3') },
  { keys: [], t: t('guide.order.s4') },
  { keys: ['output', 'import'], t: t('guide.order.s5') },
]);
export const orderLine = (features) => ORDER.filter((o) => anyOn(features, o.keys)).map((o) => o.t).join(' → ');

// 환영 창 목록 — 켜진 것만
const WELCOME = liveText(() => [
  { keys: ['loads'], t: t('guide.welcome.s1') },
  { keys: ['gen'], t: t('guide.welcome.s2') },
  { keys: ['setup'], t: t('guide.welcome.s3') },
  { keys: [], t: t('guide.welcome.s4') },
]);
export const welcomeSteps = (features) => WELCOME.filter((o) => anyOn(features, o.keys)).map((o) => o.t);

// 따라 하기 대본 — 단계마다 할 일 2~4줄. 켜는 키는 features.js 의 그 단계 스위치.
export const WALKTHROUGH = liveText(() => [1, 2, 3, 4, 5, 6].map((stage) => { // 고른 낱말로(T-1364)
  const grp = `guide.walk_${stage}`;
  const steps = [];
  for (let i = 1; t.has(`${grp}.step${i}`); i += 1) steps.push(t(`${grp}.step${i}`));
  return { stage, title: t(`${grp}.title`), steps };
}));

export const sampleNote = () => t('guide.sample.note'); // 부를 때마다 읽는다 — 고른 낱말(T-1364)이 바뀌면 따라간다

// 그 단계의 스위치만 켜는 목표({키: true}) — 나머지 단계는 그대로 둔다. featureDiff 에 넘긴다.
export const stageTarget = (n) => Object.fromEntries(FEATURES.filter((f) => f.stage === n).map((f) => [f.key, true]));

// 완료 체크 저장값(JSON 배열 문자열) ↔ 단계 번호 배열. 깨진 값은 빈 목록.
export function parseDone(raw) {
  try { const a = JSON.parse(raw || '[]'); return Array.isArray(a) ? a.filter((n) => Number.isInteger(n) && n >= 1 && n <= 6) : []; } catch { return []; }
}
export const toggleDone = (done, n) => (done.includes(n) ? done.filter((x) => x !== n) : [...done, n].sort((a, b) => a - b));
