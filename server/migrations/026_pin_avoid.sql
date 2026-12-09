-- 026(T-1456) 고정·금지의 셋째 종류 「피하기」 — 막지 않고 되도록 피하는 칸(선생님 대상만 · 서버가 거른다).
-- pin.kind 제약은 schema.sql 표 만들기 문장 안에만 있고 어느 마이그레이션도 다시 걸지 않는다 → 이 파일 한 곳에서만 넓힌다.
-- ⛔ 다른 파일에서 이 제약을 다시 걸지 말 것(부팅마다 전부 다시 돌아 좁은 꼴이 둘째 부팅을 막는다). 값은 shared/codes.js PIN_KIND 와 같게.
-- 몇 번 돌려도 같은 결과: DROP IF EXISTS → 같은 이름으로 ADD. 값은 옮기지 않는다(옛 회피 칸 옮기기는 뒤 판).
ALTER TABLE pin DROP CONSTRAINT IF EXISTS pin_kind_check;
ALTER TABLE pin ADD CONSTRAINT pin_kind_check CHECK (kind IN ('고정','금지','피하기'));
