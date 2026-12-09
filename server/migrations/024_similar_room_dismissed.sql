-- 024(T-1439) 「이름이 비슷한 방」 알림에서 학교가 「따로 써요」로 닫은 방 조합(방 번호를 작은 것부터 쉼표로 이은 글자 목록).
-- 몇 번 돌려도 같은 결과: IF NOT EXISTS. 더하기만.
ALTER TABLE org ADD COLUMN IF NOT EXISTS similar_room_dismissed JSONB NOT NULL DEFAULT '[]'::jsonb;
