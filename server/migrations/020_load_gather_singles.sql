-- 020(T-1395w) 시수표 줄의 「낱개 모으기」 스위치 — 연강이 낀 줄의 낱개를 같은 선생님의 같은 요일에 모으라는 뜻. 기본 꺼짐.
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다): IF NOT EXISTS. 더하기만.
ALTER TABLE teaching_load ADD COLUMN IF NOT EXISTS gather_singles boolean NOT NULL DEFAULT false;
