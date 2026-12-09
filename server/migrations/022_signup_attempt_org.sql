-- 022(T-1432 · 4차 런1) 가입 시도에 「맞는 코드로 온 학교」 칸 — 맞는 학교 코드로 한 가입은 주소(IP) 한도에서 빼고 학교마다 따로 센다.
-- 비었으면(코드 없음·틀린 코드·숨은 칸) 지금처럼 주소 한도로 센다. 학교가 지워지면 그 학교 몫 시도 줄도 같이 간다(주소 몫으로 넘어가지 않게).
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다): IF NOT EXISTS. 더하기만.
ALTER TABLE signup_attempt ADD COLUMN IF NOT EXISTS org_id bigint REFERENCES org(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS signup_attempt_org_idx ON signup_attempt (org_id, at DESC) WHERE org_id IS NOT NULL;
