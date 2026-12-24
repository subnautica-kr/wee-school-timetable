// 기능 스위치 — 키·단계·이름·한 줄 설명의 정본(서버 server/orgConfig.js·routes/org.js 와 화면이 함께 쓴다).
// 설계: 단계별 기능 설계 절 1·4. 단계는 「스위치 묶음의 이름」일 뿐이다. 0단계(격자·내 정보·도움말)는 스위치가 없고 늘 켜져 있다.
import { t, liveText } from './text/index.js';

const FEATURE_ROWS = [
  { key: 'setup', stage: 1 },
  { key: 'loads', stage: 2 },
  { key: 'output', stage: 2 },
  { key: 'import', stage: 2 },
  { key: 'gen', stage: 3 },
  { key: 'pins', stage: 3 },
  { key: 'soft', stage: 4 },
  { key: 'small', stage: 4 },
  { key: 'levels', stage: 4 },
  { key: 'sub', stage: 5 },
  { key: 'rooms', stage: 5 },
  { key: 'att', stage: 5 },
  { key: 'audit', stage: 6 },
  { key: 'orgcfg', stage: 6 },
];

// 이름·한 줄 설명은 shared/text/guide.js 의 「feature_<키>」 묶음에 있다.
export const FEATURES = liveText(() => FEATURE_ROWS.map((f) => ({ key: f.key, stage: f.stage, name: t(`guide.feature_${f.key}.name`), why: t(`guide.feature_${f.key}.why`) })));

export const FEATURE_KEYS = FEATURES.map((f) => f.key);

// n 단계까지 켜고 나머지는 끈 { 키: boolean }.
export const featuresUpTo = (n) => Object.fromEntries(FEATURES.map((f) => [f.key, f.stage <= n]));

// 메뉴(탭 값) → 켜져야 보이는 스위치 키(하나라도 켜지면 보임). 목록에 없는 메뉴(grid·me·mine)는 0단계라 늘 보인다.
export const MENU_FEATURES = {
  roster: ['setup'], school: ['setup', 'loads', 'pins'],
  gen: ['gen'], softset: ['soft', 'small'], orgcfg: ['orgcfg'], out: ['output', 'import'],
  att: ['att'], sub: ['sub'], rooms: ['rooms'], audit: ['audit'],
};

// 관리자에게만 더해지는 스위치 — 학교 자료의 「규칙」 탭(levels)은 관리자에게만 보여서, 선생님 쪽 메뉴 판정엔 안 센다(T-1599).
export const ADMIN_MENU_FEATURES = { school: ['levels'] };

// 빠진 키는 켬(스위치가 생기기 전 기관 호환) — 명시적 false 만 끈다.
export const featureOn = (features, key) => features?.[key] !== false;
export const menuOn = (features, v, { admin = true } = {}) => !MENU_FEATURES[v] || [...MENU_FEATURES[v], ...(admin ? ADMIN_MENU_FEATURES[v] ?? [] : [])].some((k) => featureOn(features, k));

// 메뉴 목록 [{v, show}] 에서 보일 것만. 권한(show)과 AND.
export const visibleMenus = (items, features, opt) => items.filter((i) => i.show && menuOn(features, i.v, opt));

// 윗메뉴 다섯 묶음(T-1406w) — 묶음 키 → 안에 든 메뉴(탭 값, 보이는 차례). 주소(#/탭값)는 그대로라 옛 링크가 열린다.
// 가입 승인은 준비(명단 곁), 기록·내 정보는 설정에 둔다. 묶음 이름은 guide 가 아니라 admin.screens.group_<키>.
export const MENU_GROUPS = [
  ['prep', ['school', 'roster', 'approve']],
  ['make', ['softset', 'gen', 'grid']],
  ['result', ['out', 'mine']],
  ['daily', ['sub', 'att', 'rooms']],
  ['setup', ['feat', 'orgcfg', 'audit', 'me']],
];
// 관리자 첫 화면(T-1415w) — 관리자는 학교 자료(반)가 비었으면 학교 자료, 아니면 PC 는 명단 · 폰은 격자(T-1418w), 그 밖은 내 시간표. 학교 자료 메뉴가 꺼졌으면 비었어도 명단.
export const firstTab = ({ admin, phone, schoolEmpty, features }) => (admin ? (schoolEmpty && menuOn(features, 'school') ? 'school' : phone ? 'grid' : 'roster') : 'mine');
// 보일 메뉴를 묶음으로 [{g, items}] — 비는 묶음은 안 낸다. 가입 승인(approve)은 승인 대기(pending)가 있을 때만(지금 그 화면에 있으면 current 로 남겨 둔다).
// 묶음에 없는 메뉴는 마지막(설정) 묶음에 붙여 빠지지 않게 한다.
export function groupedMenus(items, features, { pending = 0, current = null, admin = true } = {}) {
  const vis = visibleMenus(items, features, { admin }).filter((i) => i.v !== 'approve' || pending > 0 || current === 'approve');
  const known = new Set(MENU_GROUPS.flatMap(([, vs]) => vs));
  const last = MENU_GROUPS.length - 1;
  return MENU_GROUPS.map(([g, vs], n) => ({
    g,
    items: [...vs.map((v) => vis.find((i) => i.v === v)).filter(Boolean), ...(n === last ? vis.filter((i) => !known.has(i.v)) : [])],
  })).filter((x) => x.items.length);
}

// 화면 안 조각(탭) → 스위치 키. 숨김만 — 서버·자료는 그대로. 목록에 없는 탭은 늘 보임.
export const SCHOOL_TAB_FEATURE = { basic: 'setup', spec: 'loads', loads: 'loads', pins: 'pins', rules: 'levels' };
export const OUT_TAB_FEATURE = { down: 'output', lunch: 'output', cmp: 'output', homeroom: 'import' };
// 탭 값 목록에서 켜진 것만(순서 유지).
export const visibleTabs = (map, features, tabs) => tabs.filter((t) => featureOn(features, map[t]));
// 스위치판: 지금 상태(features)와 목표({키: boolean}) 중 값이 달라지는 키만 — PUT 에 이것만 싣는다.
export const featureDiff = (features, target) => Object.fromEntries(Object.entries(target).filter(([k, v]) => featureOn(features, k) !== v));

// 끌 때 남는 자료를 셀 수 있는 키 — 이미 있는 목록 API 로 센다(서버는 안 고침). 목록 API 는 500건에서 끊으니 그 이상은 「500건 이상」.
export const FEATURE_DATA = liveText(() => ({
  loads: { path: '/loads', unit: t('guide.data_loads.unit'), where: t('guide.data_loads.where'), count: (r) => r?.lines?.length },
  pins: { path: '/pins', unit: t('guide.data_pins.unit'), where: t('guide.data_pins.where'), count: (r) => (Array.isArray(r) ? r.length : undefined) },
  sub: { path: '/substitutes', unit: t('guide.data_sub.unit'), where: t('guide.data_sub.where'), count: (r) => r?.rows?.length, cap: 500 },
  rooms: { path: '/special-rooms', unit: t('guide.data_rooms.unit'), where: t('guide.data_rooms.where'), count: (r) => (Array.isArray(r) ? r.length : undefined) }, // 방 목록이 남는 자료(예약은 방에 딸림)
}));
// 끈 직후 보여 줄 안내 문장. n 이 숫자면 건수까지, 아니면(못 셈·셀 수 없는 기능) 건수 없이.
export function offNotice(key, n) {
  const f = FEATURE_DATA[key];
  const what = FEATURES.find((x) => x.key === key)?.name ?? key;
  const unit = f?.unit ?? t('guide.off.default_unit');
  const has = typeof n === 'number' ? (n === 0 ? '' : `(${f?.cap && n >= f.cap ? t('guide.off.over', { 상한: f.cap, 단위: unit }) : t('guide.off.count', { 개수: n, 단위: unit })}) `) : '';
  if (n === 0) return t('guide.off.none', { 이름: what });
  return t('guide.off.some', { 이름: what, 건수: has ? ` ${has.trim()}` : '', 자리: f?.where ?? t('guide.off.default_where') });
}

// 「써 보기」가 데려갈 메뉴(탭 값). intro·메뉴 없는 키는 시간표 격자.
export const tryMenu = (key) => Object.keys(MENU_FEATURES).find((v) => MENU_FEATURES[v].includes(key) || ADMIN_MENU_FEATURES[v]?.includes(key)) || 'grid';

// 단계 묶음 [{stage, items}] — 스위치판이 그린다(1~6).
export const featureStages = () => [1, 2, 3, 4, 5, 6].map((s) => ({ stage: s, items: FEATURES.filter((f) => f.stage === s) }));
