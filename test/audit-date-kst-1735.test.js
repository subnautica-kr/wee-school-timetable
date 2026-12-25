import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanupOrgs, HAS_DB } from './sec-helpers.js';

// T-1735: 감사 기록 날짜 거르기는 DB 세션 시각대가 아니라 한국 날짜 기준이다.
test('감사 기록 날짜 거르기: SQL 이 Asia/Seoul 로 날짜를 가른다(글자 시험)', () => {
  const src = readFileSync(new URL('../server/routes/audit-log.js', import.meta.url), 'utf8');
  assert.match(src, /a\.at AT TIME ZONE 'Asia\/Seoul'\)::date >= \$2::date/);
  assert.match(src, /a\.at AT TIME ZONE 'Asia\/Seoul'\)::date <= \$3::date/);
  assert.doesNotMatch(src, /a\.at >= \$2|a\.at < \$3/);
});

test('감사 기록 날짜 거르기: 세션 시각대가 UTC 여도 한국 날짜 기준', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { auditPage } = await import('../server/routes/audit-log.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `k1735${Date.now()}`;
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [tag])).rows[0].id;
  t.after(async () => { await cleanupOrgs(pool, [org], tag); await pool.end(); });
  // 한국 12-25 00:30 = UTC 12-24 15:30 · 한국 12-25 23:30 = UTC 12-25 14:30 · 한국 12-26 00:10 = UTC 12-25 15:10
  const at = { early: '2026-12-25 00:30:00+09', late: '2026-12-25 23:30:00+09', next: '2026-12-26 00:10:00+09' };
  for (const [k, v] of Object.entries(at)) await pool.query(`INSERT INTO audit_log (org_id, action, table_name, at) VALUES ($1,$2,'x',$3)`, [org, `k.${k}`, v]);
  for (const tz of ['UTC', 'Asia/Seoul', 'America/Los_Angeles']) {
    await t.test(`세션 시각대 ${tz}`, async () => {
      const c = await pool.connect();
      try {
        await c.query(`SET TIME ZONE '${tz}'`);
        const out = await auditPage(c, org, { from: '2026-12-25', to: '2026-12-25' });
        assert.deepEqual(out.items.map((x) => x.action).sort(), ['k.early', 'k.late']);
      } finally { c.release(); }
    });
  }
});
