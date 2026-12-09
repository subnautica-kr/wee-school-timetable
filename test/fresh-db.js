// 시험이 곁에 만들어 쓰는 DB 의 만들기·지우기(T-1486) — 전체 시험에서 가끔 깨지거나 멈추던 두 까닭을 여기서 막는다.
// ① `DROP DATABASE … WITH (FORCE)` 는 그 DB 에 붙은 「다른 역할」 프로세스까지 끊으려다 42501 로 죽는다 — 막 만든 DB 에
//    자료를 넣고 나면 autovacuum 작업자(역할 없음)가 붙는 일이 있고(PG15), 시험 역할은 그것을 끊을 권한이 없다.
//    FORCE 없는 DROP 은 autovacuum 작업자를 스스로 멈추고 기다린다. 그래서: 내 역할 연결만 끊고 → FORCE 없이 지우고 → 「쓰는 중」(55006)이면 잠깐 뒤 다시.
// ② 지우다 실패해도 관리 연결은 꼭 닫는다 — 닫지 않은 연결이 시험 프로세스를 붙잡아 전체 시험이 출력 없이 멈췄다.
import pg from 'pg';

export const IN_USE = '55006';

// adminUrl: 지울 DB 가 아닌 DB 로 붙는 주소 · name: 지울 DB 이름(영소문자·숫자·밑줄만)
export async function dropDb(adminUrl, name, { tries = 20, waitMs = 250 } = {}) {
  if (!/^[a-z0-9_]+$/.test(name)) throw new Error(`dropDb: 이름이 이상하다 ${name}`);
  const c = new pg.Client({ connectionString: adminUrl });
  await c.connect();
  try {
    for (let i = 1; ; i++) {
      await c.query(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND usename = current_user AND pid <> pg_backend_pid()`, [name]);
      try {
        await c.query(`DROP DATABASE IF EXISTS ${name}`);
        return;
      } catch (e) {
        if (e.code !== IN_USE || i >= tries) throw e;
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  } finally {
    await c.end().catch(() => {});
  }
}

// 기준 DB 주소(base: URL)의 DB 이름에 `_<suffix>` 를 덧붙인 새 DB 를 만들고(있으면 지우고) 풀을 준다 — t.after 로 지운다.
export async function freshDb(t, base, suffix, { max = 2 } = {}) {
  const name = `${base.pathname.slice(1)}_${suffix}`.toLowerCase();
  await dropDb(base.toString(), name);
  const c = new pg.Client({ connectionString: base.toString() });
  await c.connect();
  try { await c.query(`CREATE DATABASE ${name}`); } finally { await c.end().catch(() => {}); }
  const u = new URL(base); u.pathname = `/${name}`;
  const pool = new pg.Pool({ connectionString: u.toString(), max });
  t.after(async () => {
    await pool.end().catch(() => {});
    await dropDb(base.toString(), name);
  });
  return pool;
}
