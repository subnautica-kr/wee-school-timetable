-- 032(T-1823) 보결 「기록」 탭의 「입력함」 표시. entered_at = 나이스에 넣었다고 누른 때(NULL = 아직).
-- 누른 사람은 audit_log(substitute.entered · substitute.entered_off)에 남아 칸을 따로 두지 않는다.
-- 더하기만 · 몇 번 돌려도 같다(IF NOT EXISTS). 같은 칸을 schema.sql 의 substitute 표 만들기에도 적었다(031 과 같은 관례).
ALTER TABLE substitute ADD COLUMN IF NOT EXISTS entered_at TIMESTAMPTZ;
