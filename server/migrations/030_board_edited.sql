-- 030(T-1771) 도움·요청 글·답글 고치기·내리기. 내리기는 이미 있는 deleted_at(소프트 삭제)을 쓴다.
-- edited_at = 글쓴이가 본문을 마지막으로 고친 때(화면 「고침」 표시). updated_at 은 답글·처리 상태에도 바뀌어 따로 둔다.
-- 옛 줄은 NULL(안 고침) 그대로. 몇 번 돌려도 같다(IF NOT EXISTS).
-- 같은 칸을 014 의 CREATE TABLE 에도 적었다(schema.sql 에 새 칸을 함께 적는 관례 — 026 앞 덤프를 되넣을 때 표 꼴이 맞게).
ALTER TABLE board_post ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;
ALTER TABLE board_comment ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;
