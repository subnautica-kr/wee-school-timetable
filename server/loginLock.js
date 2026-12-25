// 로그인 잠금 판단(T-1661) — SQL 식과 「잠긴 동안 알릴지」 판단을 DB 없이 시험하려고 떼어 둔 파일.

// 실패 한 번을 센다. 잠금 시간이 이미 지났으면 1 로 다시 세고(잠금 칸은 비운다), 아니면 +1.
// 센 값이 MAX($2) 에 닿으면 LOCK($3)분 잠근다. 자리: $1 계정 번호 · $2 최대 실패 · $3 잠금 분.
// (값을 이어 붙이지 않고 통째로 적는다 — SQL 이어붙임 정적 검사 때문)
export const FAIL_SQL = `UPDATE app_user SET
        failed_count = CASE WHEN (locked_until IS NOT NULL AND locked_until < now()) THEN 1 ELSE failed_count + 1 END,
        locked_until = CASE WHEN (CASE WHEN (locked_until IS NOT NULL AND locked_until < now()) THEN 1 ELSE failed_count + 1 END) >= $2
                            THEN now() + make_interval(mins => $3)
                            WHEN (locked_until IS NOT NULL AND locked_until < now()) THEN NULL
                            ELSE locked_until END
  WHERE id = $1`;

// 시간으로 걸린 잠금이 아직 남았으면 풀리는 때(Date), 아니면 null. 관리자가 건 잠금(상태)은 여기 안 든다.
export const timedLockEnd = (u, now = new Date()) => {
  if (!u.locked_until) return null;
  const end = new Date(u.locked_until);
  return end > now ? end : null;
};

// 화면에 보일 「HH:MM」(한국 시각)
export const hhmm = (d) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);

// 잠긴 동안 어떤 글을 낼지: 비밀번호가 맞고 시간 잠금이면 잠김 글, 아니면 null(= 일반 글)
export const lockNotice = (u, passwordOk, now = new Date()) => {
  const end = passwordOk ? timedLockEnd(u, now) : null;
  return end ? { code: 'common.err.login_locked', vars: { 시각: hhmm(end) } } : null;
};
