-- 029(T-1647 · R149-가) 확정본에 「끝나는 날」. 비우면(NULL) 끝 없이 계속 적용된다.
-- 끝나는 날이 지나면 적용 판 고르기(server/applied.js)가 이 판을 건너뛰어 그 앞 확정본이 저절로 다시 적용된다.
-- 옛 확정본은 NULL 그대로(끝 없음) — 지금 적용 결과가 바뀌지 않는다. 몇 번 돌려도 같다(IF NOT EXISTS).
ALTER TABLE timetable ADD COLUMN IF NOT EXISTS ends_on DATE;
