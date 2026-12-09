-- 023(T-1440 · 4차 바퀴1) 연결 요청 — 관리자가 아이디를 쳐서 명단 줄에 잇거나(겸임 데려오기 포함) 할 때 바로 잇지 않고 그 계정 주인에게 요청을 세운다.
-- 주인이 「내 정보」에서 승낙해야 이어진다. 없는 아이디도 똑같이 한 줄 남긴다(user_id 비움) — 있는 아이디와 응답·목록이 갈리지 않게.
-- 상태: open(기다림) · accepted(승낙) · declined(거절 — 관리자에겐 open 과 같게 보인다) · withdrawn(관리자가 거둠) · void(다른 길로 이어져 닫힘)
-- 오래됨(7일)은 표시만 — 만료로 닫지 않는다. 몇 번 돌려도 같은 결과: IF NOT EXISTS. 더하기만.
CREATE TABLE IF NOT EXISTS link_request (
  id               BIGSERIAL PRIMARY KEY,
  org_id           BIGINT NOT NULL REFERENCES org(id) ON DELETE CASCADE,
  membership_id    BIGINT REFERENCES membership(id) ON DELETE CASCADE, -- 겸임 데려오기(새 줄을 승낙 때 만듦)면 비움
  login_id         TEXT NOT NULL,                                       -- 관리자가 친 그대로
  user_id          BIGINT REFERENCES app_user(id) ON DELETE CASCADE,    -- 없는 아이디면 비움
  kind             TEXT NOT NULL CHECK (kind IN ('link','concurrent')),
  role             TEXT,
  concurrent_until DATE,
  status           TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','accepted','declined','withdrawn','void')),
  created_by       BIGINT REFERENCES app_user(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at       TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS link_request_org_idx ON link_request (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS link_request_user_open_idx ON link_request (user_id) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS link_request_line_idx ON link_request (membership_id) WHERE membership_id IS NOT NULL;
