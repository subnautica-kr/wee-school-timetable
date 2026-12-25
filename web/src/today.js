// 한국 시각(Asia/Seoul) 오늘 날짜(YYYY-MM-DD) — 기기 시각대와 무관하게 한국 날짜 한 곳. toISOString 은 UTC 라 한국 아침엔 어제가 나온다.
const KR = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
export const koreaToday = (now = new Date()) => KR.format(now);

// 인자 없이 부르면 한국 오늘. Date 를 넘기면 그 Date 의 기기 달력 날짜(그리드 칸 날짜 변환용).
export const todayStr = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : koreaToday());
