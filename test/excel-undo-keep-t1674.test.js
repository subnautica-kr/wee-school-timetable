// T-1674 — 엑셀 되돌리기는 그 묶음이 새로 만든 것만 걷는다 · 그 뒤 가입한 선생님 소속 · 그 뒤 쓰인 줄 · 묶음 전 줄은 남기고 알린다
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorkbook, rosterSpec } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const sheet = (names) => makeWorkbook([rosterSpec], { roster: names.map((name) => ({ id: '', text: { name, duty: '', birth: '', loginId: '' } })) });

test('엑셀 되돌리기: 가입한 선생님 소속·그 뒤 쓰인 줄은 남김(학교 준비·명단 두 길)', { skip }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'uk');
  const { pool, orgId, tag, call, P } = env;
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const mid = async (name) => one(`SELECT id, user_id FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, name]);
  const liveCount = async () => (await one(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).n;
  const join = async (name, key) => {
    const u = Number((await one(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,'x',FALSE) RETURNING id`, [name, `${tag}-${key}`])).id);
    await pool.query(`UPDATE membership SET user_id = $1 WHERE id = $2`, [u, (await mid(name)).id]);
    return u;
  };

  if (!(await one(`SELECT 1 FROM term WHERE org_id = $1`, [orgId]))) await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2)`, [orgId]);
  for (const [way, undoPath] of [['학교 준비', 'school-setup/undo'], ['명단', 'roster/excel/undo']]) {
    await tt.test(`${way} 길 되돌리기`, async () => {
      const before = await liveCount();
      const n = (s) => `${s}${way === '명단' ? '나' : '가'}`;
      const ap = await call('POST', `${P}/roster/excel/apply`, await sheet([n('가입샘'), n('쓰임샘'), n('그냥샘')]));
      assert.equal(ap.status, 200, JSON.stringify(ap.json));
      assert.equal(await liveCount(), before + 3);
      const uid = await join(n('가입샘'), n('j'));
      const used = await mid(n('쓰임샘'));
      const load = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, (SELECT id FROM term WHERE org_id = $1 ORDER BY id LIMIT 1), 6, $2) RETURNING id, NULL::bigint AS was`, [orgId, way === '명단' ? 9 : 8]);
      assert.ok(load, '반 줄이 있어야 시험이 선다');
      await pool.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [used.id, load.id]);
      try {
        const un = await call('POST', `${P}/${undoPath}`, { batchId: ap.json.batchId });
        assert.equal(un.status, 200, JSON.stringify(un.json));
        assert.equal(Number((await mid(n('가입샘')))?.user_id), uid, '가입한 선생님 소속 그대로');
        assert.ok(await mid(n('쓰임샘')), '그 뒤 담임으로 쓰인 줄은 남김');
        assert.equal(await mid(n('그냥샘')), undefined, '묶음이 넣고 아무도 안 쓴 줄은 걷음');
        assert.equal(await liveCount(), before + 2, '묶음 전 줄은 하나도 안 지움');
        assert.equal(un.json.skipped.filter((s) => s.linked).length, 1);
        assert.equal(un.json.skipped.filter((s) => s.used).length, 1);
        assert.ok(un.json.notice?.includes('1명은 가입해 있어 남겼어요'), un.json.notice);
        assert.ok(un.json.notice?.includes('1줄은'), un.json.notice);
      } finally {
        await pool.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [load.was, load.id]);
      }
    });
  }
});
