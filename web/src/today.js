// 한국 시각(Asia/Seoul) 오늘 날짜(YYYY-MM-DD) — 기기 시각대와 무관하게 한국 날짜 한 곳. toISOString 은 UTC 라 한국 아침엔 어제가 나온다.
const KR = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
export const koreaToday = (now = new Date()) => KR.format(now);

// 인자 없이 부르면 한국 오늘. Date 를 넘기면 그 Date 의 기기 달력 날짜(그리드 칸 날짜 변환용).
export const todayStr = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : koreaToday());

// 날짜 글(YYYY-MM-DD)에서 n 일 앞뒤 — 달력 날짜끼리 계산이라 시각대와 무관(UTC 자정으로 놓고 센다)
export const shiftDay = (date, n) => { const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// 달 범위 — 그 날(기본 한국 오늘)이 든 달의 첫날·끝날, back 달 전(1월의 지난달 = 전년 12월). 달력 날짜끼리 계산이라 시각대와 무관
export const monthRange = (day = koreaToday(), back = 0) => {
  const [y, m] = day.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 - back, 1));
  const last = new Date(Date.UTC(y, m - back, 0));
  return { from: first.toISOString().slice(0, 10), to: last.toISOString().slice(0, 10) };
};
