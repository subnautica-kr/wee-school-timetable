// T-1756 7~11번 — 새 학기 동시 확인·연/학기 검사·빠른 시작 이중 누름·교시 버려짐 안내·담임 상태
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';

test('7번: 같은 from 으로 동시에 확인하면 하나만 넘어가고 다른 하나는 409 moved', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'g7');
  const t0 = (await call('GET', `${P}/term`)).json;
  const rs = await Promise.all([1, 2, 3].map(() => call('POST', `${P}/terms/new-semester`, { confirm: true, from: t0.id })));
  const codes = rs.map((r) => r.status).sort();
  assert.deepEqual(codes, [200, 409, 409], JSON.stringify(rs.map((r) => r.json)));
  assert.ok(rs.filter((r) => r.status === 409).every((r) => r.json.moved === true));
  assert.equal((await pool.query(`SELECT count(*)::int n FROM term WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].n, 2);
});

test('8번: 연·학기는 한 쌍 · 학기 수 넘김 400 · 있는 학기 409', { skip }, async (tt) => {
  const { call, P } = await setupSchoolEnv(tt, 'g8');
  const t0 = (await call('GET', `${P}/term`)).json;
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, year: 2040 }, { expect: 400 })).status, 400);
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, semester: 2 }, { expect: 400 })).status, 400);
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, year: 2040, semester: 3 }, { expect: 400 })).status, 400);
  const dup = await call('POST', `${P}/terms/new-semester`, { confirm: true, year: t0.year, semester: t0.semester }, { expect: 409 });
  assert.equal(dup.json.code, 'school.err.term_exists');
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, year: 2040, semester: 1 })).status, 200);
});

test('9·10번: 빠른 시작 동시 두 번은 시안 하나 · 저장된 교시가 먼저면 안내', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'g9');
  await pool.query(`UPDATE org SET period_config = $2 WHERE id = $1`, [orgId, JSON.stringify({ grades: { 1: { periods: 4 } } })]);
  const body = { classes: { 1: 2 }, periods: { 1: 6 } };
  const rs = await Promise.all([1, 2].map(() => call('POST', `${P}/quick-start`, body)));
  assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409]);
  assert.equal((await pool.query(`SELECT count(*)::int n FROM timetable WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].n, 1);
  const ok = rs.find((r) => r.status === 201);
  assert.match(ok.json.warnings[0].msg, /1학년 4교시/);
  assert.equal((await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0].period_config.grades[1].periods, 4);
});

test('11번: 담임은 로그인 가능한 소속만(승인 대기는 404)', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'g11');
  assert.equal((await call('POST', `${P}/classrooms`, { grade: 1, class_no: 1 })).status, 201);
  const cid = (await pool.query(`SELECT id FROM classroom WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].id;
  const mk = async (st) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash) VALUES ('나선생', $1, 'x') RETURNING id`, [`g11-${st}-${Date.now()}`])).rows[0].id;
    return Number((await pool.query(`INSERT INTO membership (org_id, user_id, role, status) VALUES ($1,$2,'교직원',$3) RETURNING id`, [orgId, u, st])).rows[0].id);
  };
  const pend = await mk('전출');
  const act = await mk((await import('../shared/codes.js')).MEMBER_STATUS.ACTIVE);
  assert.equal((await call('PATCH', `${P}/classrooms/${cid}`, { homeroom_membership_id: pend }, { expect: 404 })).status, 404);
  assert.equal((await call('PATCH', `${P}/classrooms/${cid}`, { homeroom_membership_id: act })).status, 200);
});
