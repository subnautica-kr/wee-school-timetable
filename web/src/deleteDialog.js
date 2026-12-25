import { t, liveText } from '../../shared/text/index.js';

// 지우기 창이 쓰는 순수 함수 — 시험은 test/delete-dialog.test.js
// 확인 글자: 앞뒤 공백만 봐주고 나머지는 그대로 같아야 한다(서버도 학기 이름은 trim 해서 비교)
export const confirmReady = (typed, expected) => !!expected && String(typed ?? '').trim() === String(expected).trim();

// 기관 삭제 미리보기의 counts 꼴 → 줄글
const ORG_COUNT = liveText(() => ({
  accounts: t('common.kind.accounts'),
  classrooms: t('common.kind.classrooms'), terms: t('common.kind.terms'), timetables: t('common.kind.timetables'), subjects: t('common.kind.subjects'), specialRooms: t('common.kind.special_rooms'),
}));
// 미리보기(effects 꼴 · 기관 삭제 counts 꼴)를 「이름 수」 줄 목록으로. 수 0 은 숨긴다.
export function effectLines(p) {
  if (!p) return [];
  const a = (p.effects || []).filter((e) => e.count > 0).map((e) => t('common.delete.effect', { 이름: e.label, 수: e.count }));
  const b = Object.entries(p.counts || {}).filter(([k, n]) => n > 0 && ORG_COUNT[k]).map(([k, n]) => t('common.delete.effect', { 이름: ORG_COUNT[k], 수: n }));
  if (p.counts?.concurrentKept > 0) b.push(t('common.delete.concurrent', { 수: p.counts.concurrentKept }));
  return [...a, ...b];
}

// 보관함 묶음 종류 → 쉬운 말
export const KIND_NAME = liveText(() => ({
  classroom: t('common.kind.classrooms'), membership: t('common.kind.membership'), subject: t('common.kind.subjects'), special_room: t('common.kind.special_rooms'), timetable: t('common.kind.timetables'), teaching_load: t('common.kind.teaching_load'),
  term: t('common.kind.term_new'), term_clear: t('common.kind.term_clear'),
}));

// 묶음 이름 옆 종류 글자 — 이름이 이미 그 글자로 끝나면(「1학년 1반」+「반」) 겹쳐 쓰지 않는다
export const kindTag = (label, kind) => { const k = KIND_NAME[kind] ?? kind; return String(label ?? '').endsWith(k) ? '' : k; };

// 기관 지우기: 사용 중인 기관은 막고 할 일을 말한다(null 이면 지울 수 있음)
export const deleteOrgBlock = (o) => (o.status === '중지' ? null : t('common.delete.org_block', { 이름: o.name })); // 문구-예외: 저장 값
