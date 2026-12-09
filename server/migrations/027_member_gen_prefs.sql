-- 027(T-1457) 명단 선생님 줄의 생성 세부값 넷 — 선생님마다 다를 때만 채운다. 비어 있으면(NULL) 학교 기본(생성 설정)을 따른다.
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다): IF NOT EXISTS. 더하기만 — 기존 줄은 전부 NULL 로 시작해 생성 결과가 그대로다.
-- 범위는 학교 기본값 칸(org.soft_weights.params)과 같다: 한도 둘 1~30(하루 교시 물리 천장), 요일 배치 분산·몰기.
ALTER TABLE membership ADD COLUMN IF NOT EXISTS gen_max_consec INTEGER CHECK (gen_max_consec BETWEEN 1 AND 30);
ALTER TABLE membership ADD COLUMN IF NOT EXISTS gen_max_per_day INTEGER CHECK (gen_max_per_day BETWEEN 1 AND 30);
ALTER TABLE membership ADD COLUMN IF NOT EXISTS gen_day_mode TEXT CHECK (gen_day_mode IN ('분산','몰기'));
ALTER TABLE membership ADD COLUMN IF NOT EXISTS gen_one_subject_day BOOLEAN;
