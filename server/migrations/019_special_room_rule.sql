-- 019(T-1389w) 특별실 규칙 — 「이 방은 몇 학년 무슨 교과가 쓴다」. 방 하나에 규칙 여러 줄.
-- 시수표 줄에 방을 써 넣지 않는다: 줄을 읽는 자리에서 shared/roomRules.js 의 roomForLine 으로 그때 규칙과 맞댄다(설계 2절 나).
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다): 표·색인은 IF NOT EXISTS. 더하기만.
-- 지우기는 다른 표처럼 표시 삭제(deleted_at)다. 방·교과를 지우면 server/cascade.js 관계표가 규칙도 같은 묶음으로 지우고, 휴지통에서 방을 되살리면 같이 돌아온다.
-- ON DELETE CASCADE 는 하드 삭제(지금 길에는 없음)에 대비한 바닥일 뿐이다.
--   grade   NULL = 전 학년
--   classes NULL = 그 학년 전체 반(반 번호 목록 · 엑셀 반 칸 「4,6」「3~6」을 parseClassCell 로 푼 꼴)
--   hours   NULL = 그 줄 시수 전부(teaching_load.room_hours 와 같은 뜻)

CREATE TABLE IF NOT EXISTS special_room_rule (
  id              BIGSERIAL PRIMARY KEY,
  org_id          BIGINT NOT NULL REFERENCES org(id),
  special_room_id BIGINT NOT NULL REFERENCES special_room(id) ON DELETE CASCADE,
  subject_id      BIGINT NOT NULL REFERENCES subject(id) ON DELETE CASCADE,
  grade           INTEGER CHECK (grade IS NULL OR grade >= 1),
  classes         INTEGER[],
  hours           INTEGER CHECK (hours IS NULL OR hours >= 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS special_room_rule_room ON special_room_rule (special_room_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS special_room_rule_org ON special_room_rule (org_id) WHERE deleted_at IS NULL;
