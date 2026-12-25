// T-1681 — 새 학기 확인에 from(되물을 때 본 지금 학기) · 교시 저장은 몸통에 없는 키를 지금 값 위에 얹기 · 되돌리기 notice 를 두 화면이 띄움
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';

test('새 학기: from 이 지금 학기와 다르면 409 로 다시 묻고 학기는 한 번만 넘어감', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'sf');
  const term = async () => (await call('GET', `${P}/term`)).json;
  const t0 = await term();
  const ask = await call('POST', `${P}/terms/new-semester`, {}, { expect: 409 });
  assert.equal(ask.json.current.id, t0.id);
  // 첫 관리자: from 싣고 확인 → 넘어감
  const a = await call('POST', `${P}/terms/new-semester`, { confirm: true, from: t0.id });
  assert.equal(a.status, 200, JSON.stringify(a.json));
  // 둘째 관리자: 같은 from(옛 학기) → 409, 현재 학기를 알려 줌, 더 안 넘어감
  const b = await call('POST', `${P}/terms/new-semester`, { confirm: true, from: t0.id }, { expect: 409 });
  assert.equal(b.status, 409);
  assert.equal(b.json.needConfirm, true);
  assert.equal(b.json.current.id, a.json.term.id);
  assert.equal((await term()).id, a.json.term.id, '두 번 넘어가지 않음');
  assert.equal((await pool.query(`SELECT count(*)::int n FROM term WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].n, 2);
  // 새 학기 기준 from 으로는 통과 · from 없는 옛 요청도 받음
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, from: a.json.term.id })).status, 200);
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true })).status, 200);
});

test('교시 저장: 몸통에 없는 키·학년은 지금 값을 유지하고 있는 키만 얹음', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'pm');
  const stored = async () => (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0].period_config;
  const base = { grades: { 1: { periods: 4, lunch: '12:00', lunchAfter: 4, byDay: { 3: 3 } }, 2: { periods: 5 } }, times: [{ start: '09:00', end: '09:40' }] };
  assert.equal((await call('PUT', `${P}/school/periods`, base)).status, 200);
  // 다른 관리자가 그사이 2학년 교시를 6으로 바꿈
  await pool.query(`UPDATE org SET period_config = $2 WHERE id = $1`, [orgId, JSON.stringify({ ...base, grades: { ...base.grades, 2: { periods: 6 } } })]);
  // 이 화면은 1학년 교시 수만 바꿔 보냄(몸통에 2학년·times·lunch·byDay 없음)
  const r = await call('PUT', `${P}/school/periods`, { grades: { 1: { periods: 5 } } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const s = await stored();
  assert.equal(s.grades[1].periods, 5);
  assert.equal(s.grades[1].lunch, '12:00');
  assert.deepEqual(s.grades[1].byDay, { 3: 3 });
  assert.equal(s.grades[2].periods, 6, '남이 바꾼 최신 값 유지');
  assert.deepEqual(s.times, base.times);
  assert.equal(r.json.grades[2].periods, 6, '응답도 합친 값');
  // 몸통의 null 은 값으로 얹는다 · 검사 규칙은 그대로
  assert.equal((await call('PUT', `${P}/school/periods`, { grades: { 1: { periods: 5, lunch: null } } })).status, 200);
  assert.equal((await stored()).grades[1].lunch, null);
  assert.equal((await call('PUT', `${P}/school/periods`, { grades: { 1: { periods: 0 } } }, { expect: 400 })).status, 400);
});

test('되돌리기 notice 를 핀 격자·격자 엑셀 화면이 띄움', () => {
  const web = (f) => readFileSync(new URL(`../web/src/${f}`, import.meta.url), 'utf8');
  assert.match(web('school/PinGrid.jsx'), /u\?\.notice/);
  assert.match(web('grid/GridExcel.jsx'), /out\.notice/);
  assert.match(web('school/SchoolPage.jsx'), /from: need\.body\?\.current\?\.id/);
});

test('T-1811 교시 저장: lunchAfter·byDay 를 null 로 보내면 키가 지워진다', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'pn');
  const stored = async () => (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0].period_config;
  assert.equal((await call('PUT', `${P}/school/periods`, { grades: { 1: { periods: 5, lunch: '12:00', lunchAfter: 4, byDay: { 3: 3 } } } })).status, 200);
  const r = await call('PUT', `${P}/school/periods`, { grades: { 1: { periods: 5, lunchAfter: null, byDay: null } } });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const g = (await stored()).grades[1];
  assert.equal('lunchAfter' in g, false);
  assert.equal('byDay' in g, false);
  assert.equal(g.lunch, '12:00');
});
