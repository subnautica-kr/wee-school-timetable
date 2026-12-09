// T-1370w 고정값 풀기 — 학교 구분 글자 자유(이주 018) · 학년 천장 · 교시 처음 값 기관 설정 · 새 학기 수 = 설정 학기 수
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('학교 구분: 고·특수 같은 글자로 기관을 만든다 · 상위 기관 이름만 막는다 · 빈 글은 400', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const s = await f.as('sys');
  const o = await s.call('POST', '/api/admin/orgs', { name: `${f.tag}-hi`, kind: '고' });
  assert.equal(o.status, 201);
  assert.equal(o.json.kind, '고');
  const sp = await s.call('POST', '/api/admin/orgs', { name: `${f.tag}-sp`, kind: '특수학교' });
  assert.equal(sp.status, 201);
  assert.equal((await s.call('POST', '/api/admin/orgs', { name: `${f.tag}-top`, kind: '상위 기관' })).status, 400);
  assert.equal((await s.call('POST', '/api/admin/orgs', { name: `${f.tag}-e`, kind: ' ' })).status, 400);
  assert.equal((await f.pool.query(`INSERT INTO org (name, kind) VALUES ($1, '통합') RETURNING kind`, [`${f.tag}-db`])).rows[0].kind, '통합'); // DB 제약이 풀렸다
});

test('빠른 시작: 7~8학년도 받고 · 교시 처음 값은 기관 설정 · 천장 넘으면 400', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminB');
  const P = `/api/orgs/${f.orgB}`;
  await f.pool.query(`UPDATE classroom SET deleted_at = now() WHERE org_id = $1`, [f.orgB]);
  assert.equal((await c.call('PUT', `${P}/org/config`, { firstPeriods: { base: 7, byGrade: { 1: 4 } } })).status, 200);
  assert.equal((await c.call('POST', `${P}/quick-start`, { classes: { 1: 1, 8: 2 }, periods: { 1: 3 } })).status, 201);
  const pc = (await f.pool.query(`SELECT period_config FROM org WHERE id = $1`, [f.orgB])).rows[0].period_config.grades;
  assert.equal(pc[1].periods, 3); // 보낸 값이 먼저
  assert.equal(pc[8].periods, 7); // 안 보낸 학년은 기관 설정 base
  assert.equal((await c.call('POST', `${P}/quick-start`, { classes: { 21: 1 } })).status, 400); // 물리 천장 20 위
});

test('새 학기: 기관이 학기 시작 달을 셋으로 두면 3학기까지 이어진다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  assert.equal((await c.call('PUT', `${P}/org/config`, { semesterStarts: [3, 6, 9] })).status, 200);
  const r = await c.call('POST', `${P}/terms/new-semester`, { confirm: true, copy: false });
  assert.equal(r.status, 200);
  assert.equal(r.json.term.semester, 3); // 2026-2학기 다음 = 2026-3학기
  assert.equal(r.json.term.year, 2026);
  const r2 = await c.call('POST', `${P}/terms/new-semester`, { confirm: true, copy: false });
  assert.equal(r2.json.term.year, 2027);
  assert.equal(r2.json.term.semester, 1);
});

test('기피 칸 교시는 학교 교시 한도(30)까지 · 복식 묶음 반은 6 넘어도', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const g = await c.call('GET', `${P}/soft-weights`);
  assert.equal(g.status, 200);
  const put = await c.call('PUT', `${P}/soft-weights`, { weights: { avoid: { 1: [{ weekday: 1, period: 15 }] } } });
  assert.equal(put.status, 200);
  // T-1461: 옛 회피 칸(avoid)은 저장 길에서 버린다 — 범위 밖 값이어도 거부 말고 무시(피하기 핀으로 옮겼다 · avoid-move.test.js)
  const put2 = await c.call('PUT', `${P}/soft-weights`, { weights: { avoid: { 1: [{ weekday: 1, period: 31 }] } } });
  assert.equal(put2.status, 200);
  assert.ok(!('avoid' in put2.json.weights));
});
