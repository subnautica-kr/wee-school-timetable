import { t } from '../../../shared/text/index.js';

// 순수: 「내 시간표」가 빈 까닭 — 적용 확정본(applied/mine 의 timetable)과 시간표 목록으로 가른다.
// list 는 GET /timetables([{status}]) · 날짜는 읽지 않는다(오늘 적용 여부는 서버 한 곳이 정한다).
export function emptyReason(applied, list = [], today = localToday()) {
  if (applied) {
    const m = /^\d{4}-(\d\d)-(\d\d)/.exec(String(applied.starts_on || ''));
    const on = m ? t('grid.mine_reason.from', { 월: Number(m[1]), 일: Number(m[2]) }) : '';
    return { title: t('grid.mine_reason.none_title'), body: t('grid.mine_reason.none_body', { 이름: applied.name || t('grid.mine_reason.draft'), 시작: on }) };
  }
  const conf = list.filter((x) => x.status === '확정'); // 문구-예외: 저장 값
  // 확정본이 전부 끝나는 날이 지난 것이면 「적용 전」이 아니라 「기간 끝」이다(끝나는 날이 비면 계속 적용이라 여기 오지 않는다)
  if (conf.length && conf.every((x) => x.ends_on && String(x.ends_on).slice(0, 10) < today)) return { title: t('grid.mine_reason.ended_title'), body: t('grid.mine_reason.ended_body') };
  if (conf.length) return { title: t('grid.mine_reason.before_title'), body: t('grid.mine_reason.before_body') }; // 문구-예외: 저장 값
  if (list.length) return { title: t('grid.mine_reason.draft_title'), body: t('grid.mine_reason.draft_body') };
  return { title: t('grid.mine_reason.empty_title'), body: t('grid.mine_reason.empty_body') };
}

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
