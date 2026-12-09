-- T-1442: 전출 요청은 저절로 만료되지 않는다. 새 요청은 expires_at 을 비워 넣는다(NULL).
-- 값을 고쳐 쓰지 않는다 — 이미 든 값(옛 요청)은 그대로라 올리기 전에 만료·닫힌 요청은 닫힌 채다.
ALTER TABLE transfer_request ALTER COLUMN expires_at DROP NOT NULL;
ALTER TABLE transfer_request ALTER COLUMN expires_at DROP DEFAULT;
