// 시수표 가로표(T-1380w)가 못 담는 줄을 잰다 — 기관마다 진행 학기의 시수표에서
//   · 같은 열쇠 두 줄: 선생님·교과·반이 같은 줄이 둘 이상인 묶음 수와 그 줄 수(DB 에 유일 제약이 없다)
//   · 학교 전체 줄: 반이 빈 줄(classroom_id NULL)
//   · 빈 열쇠 줄: 선생님이나 교과가 빈 줄(가로표 열쇠를 못 만든다)
//   DATABASE_URL=... node scripts/measure-wide-loads.js [--seed]
// --seed: 빈 시험 DB 에 예시 학교(seed-sample.js --reset)와 시험용 가짜 학교 둘(test/fixtures/schools.js)을 심고 잰다.
//         가짜 학교는 「wide-measure」 이름표로 심고 다시 돌리면 그 이름표 기관을 지우고 새로 심는다. 이름은 전부 지어낸 것.
import { execFileSync } from 'node:child_process';
import { createPool } from '../server/db.js';
import { migrate } from '../server/migrate.js';

const TAG = 'wide-measure';
const pool = createPool();
try {
  await migrate(pool);
  if (process.argv.includes('--seed')) {
    execFileSync('node', ['scripts/seed-sample.js', '--reset'], { env: { ...process.env, SAMPLE_PASSWORD: process.env.SAMPLE_PASSWORD || 'sample-pw-1234' }, stdio: 'ignore' });
    const { bigSchool, smallSchool, seedPeople, seedStructure } = await import('../test/fixtures/schools.js');
    const { cleanupOrgs } = await import('../test/sec-helpers.js');
    const old = (await pool.query(`SELECT id FROM org WHERE name LIKE $1`, [`${TAG}-%`])).rows.map((r) => r.id);
    if (old.length) await cleanupOrgs(pool, old, TAG);
    for (const school of [bigSchool(), smallSchool()]) {
      const orgId = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${TAG}-${school.name}`])).rows[0].id;
      await seedStructure(pool, orgId, school, await seedPeople(pool, orgId, `${TAG}${orgId}`, school));
    }
  }
  const rows = (await pool.query(`
    WITH live AS (
      SELECT l.* FROM teaching_load l
        JOIN term tm ON tm.id = l.term_id AND tm.deleted_at IS NULL AND tm.status = '진행'
       WHERE l.deleted_at IS NULL
    ), dup AS (
      SELECT org_id, count(*) AS n FROM live
       WHERE membership_id IS NOT NULL AND subject_id IS NOT NULL AND classroom_id IS NOT NULL
       GROUP BY org_id, membership_id, subject_id, classroom_id HAVING count(*) > 1
    ), dup_all AS (
      SELECT org_id, count(*) AS n FROM live
       WHERE membership_id IS NOT NULL AND subject_id IS NOT NULL AND classroom_id IS NULL
       GROUP BY org_id, membership_id, subject_id HAVING count(*) > 1
    )
    SELECT o.id, o.name,
      (SELECT count(*) FROM live WHERE org_id = o.id)::int AS loads,
      (SELECT count(*) FROM dup WHERE org_id = o.id)::int AS dup_keys,
      (SELECT coalesce(sum(n), 0) FROM dup WHERE org_id = o.id)::int AS dup_rows,
      (SELECT count(*) FROM live WHERE org_id = o.id AND classroom_id IS NULL)::int AS school_rows,
      (SELECT count(*) FROM dup_all WHERE org_id = o.id)::int AS school_dup_keys,
      (SELECT count(*) FROM live WHERE org_id = o.id AND (membership_id IS NULL OR subject_id IS NULL))::int AS no_key_rows
    FROM org o WHERE o.deleted_at IS NULL ORDER BY o.id`)).rows;
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  console.log(JSON.stringify({ orgs: rows.length, loads: sum('loads'), dup_keys: sum('dup_keys'), dup_rows: sum('dup_rows'), school_rows: sum('school_rows'), school_dup_keys: sum('school_dup_keys'), no_key_rows: sum('no_key_rows') }));
  for (const r of rows) console.log(`  ${r.name}: 줄 ${r.loads} · 같은 열쇠 ${r.dup_keys}묶음/${r.dup_rows}줄 · 학교 전체 ${r.school_rows}줄(겹침 ${r.school_dup_keys}) · 빈 열쇠 ${r.no_key_rows}줄`);
} finally {
  await pool.end();
}
