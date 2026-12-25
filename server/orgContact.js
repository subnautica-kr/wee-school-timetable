// 기관 관리자 연락처(org.config.contact) — 읽기와 「적기 권유」 한 번 표시(contactNudgeSeen). 값은 늘 한 학교 것만 읽는다.
export async function orgContact(db, orgId) {
  if (orgId == null) return '';
  const row = (await db.query(`SELECT config->>'contact' AS c FROM org WHERE id = $1 AND deleted_at IS NULL`, [orgId])).rows[0];
  return typeof row?.c === 'string' ? row.c.trim() : '';
}

// 권유를 보일 차례인가 — 연락처가 비었고 아직 「보였다」가 안 적혔을 때만 true. 읽기만 한다(T-1790):
// 「보였다」는 화면이 저장에 성공했거나 「나중에」로 닫았을 때 markContactNudge 로 적는다 — 저장 실패·새로고침이면 다음에 또 뜬다.
export async function contactNudgeDue(db, orgId) {
  const r = await db.query(
    `SELECT 1 FROM org WHERE id = $1 AND deleted_at IS NULL AND COALESCE(config->>'contact', '') = '' AND COALESCE(config->>'contactNudgeSeen', '') <> 'true'`,
    [orgId],
  );
  return r.rowCount === 1;
}

export async function markContactNudge(db, orgId) {
  await db.query(`UPDATE org SET config = COALESCE(config, '{}'::jsonb) || '{"contactNudgeSeen": true}'::jsonb WHERE id = $1 AND deleted_at IS NULL`, [orgId]);
}

// 권유에서 연락처 저장 — 권유를 받는 권한(school.manage) 길에서 부른다(T-1790). 적으면서 「보였다」도 같이 적는다.
export async function saveContact(db, orgId, contact) {
  await db.query(`UPDATE org SET config = COALESCE(config, '{}'::jsonb) || jsonb_build_object('contact', $2::text, 'contactNudgeSeen', true) WHERE id = $1 AND deleted_at IS NULL`, [orgId, contact]);
}
