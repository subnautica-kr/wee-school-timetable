-- 021(T-1400w) 명단 선생님 줄의 「교과별로 따로 모으기」 칸 — 켠 선생님만 낱개 모으는 단위가 「선생님+교과」가 된다(기본 꺼짐 = 교과 무관 선생님 단위).
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다): IF NOT EXISTS. 더하기만.
ALTER TABLE membership ADD COLUMN IF NOT EXISTS gather_by_subject boolean NOT NULL DEFAULT false;
