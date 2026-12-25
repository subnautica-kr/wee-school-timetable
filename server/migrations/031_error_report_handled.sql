-- 031(T-1788) 총괄 화면 오류 기록의 「처리함」 표시. handled_at = 처리했다고 누른 때(NULL = 아직 안 함).
-- 누른 사람은 audit_log(admin.error-handled)에 남아 칸을 따로 두지 않는다. 몇 번 돌려도 같다(IF NOT EXISTS).
-- 같은 칸을 014 의 CREATE TABLE 에도 적었다(030 과 같은 관례).
ALTER TABLE error_report ADD COLUMN IF NOT EXISTS handled_at TIMESTAMPTZ;
