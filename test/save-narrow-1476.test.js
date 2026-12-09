// T-1476 저장·참조 좁게 — 런8 틀린 칸만 빼고 저장 · 런15 반 참조는 학기를 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('T-1476 저장·참조 좁게', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'sn');
  const lastTerm = async () => Number((await pool.query(`SELECT id FROM term WHERE org_id = $1 ORDER BY id DESC LIMIT 1`, [orgId])).rows[0].id);
  const mk = async (termId) => Number((await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,3,1) RETURNING id`, [orgId, termId])).rows[0].id);
  await call('GET', `${P}/classrooms`); // 학기가 처음 만들어지게
  const old = await mk(await lastTerm());
  assert.equal((await call('POST', `${P}/terms/new-semester`, { confirm: true, copy: false })).status, 200);
  await call('GET', `${P}/classrooms`);
  const cur = await mk(await lastTerm()); // 같은 이름(3-1) 반이 두 학기에
  assert.notEqual(old, cur);

  await tt.test('틀린 칸 섞인 시안 — 맞는 칸만 들어가고 뺀 수·까닭이 응답에', async () => {
    const r = await call('POST', `${P}/timetables/generated`, { name: '섞임', cells: [{ classroom_id: cur, weekday: 1, period: 1 }, { classroom_id: old, weekday: 1, period: 2 }, { classroom_id: 999999999, weekday: 1, period: 3 }] });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    assert.equal(r.json.dropped.count, 2);
    assert.match(r.json.dropped.text, /빼고 저장/);
    const rows = (await pool.query(`SELECT classroom_id FROM cell WHERE timetable_id = $1 AND deleted_at IS NULL`, [r.json.id])).rows;
    assert.deepEqual(rows.map((x) => Number(x.classroom_id)), [cur], '이 학기 반 칸만 들어간다 — 같은 이름 지난 학기 반 ⛔');
  });

  await tt.test('칸 하나 저장·맞바꾸기도 지난 학기 반은 404', async () => {
    const s = await call('POST', `${P}/timetables/generated`, { name: '빈', cells: [{ classroom_id: cur, weekday: 1, period: 1 }] });
    const bad = await call('PUT', `${P}/timetables/${s.json.id}/cells`, { classroom_id: old, weekday: 1, period: 1, subject_id: null, membership_id: null }, { expect: 404 });
    assert.equal(bad.status, 404);
    const sw = await call('POST', `${P}/timetables/${s.json.id}/cells/swap`, { from: { classroom_id: cur, weekday: 1, period: 1 }, to: { classroom_id: old, weekday: 1, period: 2 } }, { expect: 404 });
    assert.equal(sw.status, 404);
  });

  await tt.test('시수 줄도 지난 학기 반은 404', async () => {
    const sj = Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1,'국어') RETURNING id`, [orgId])).rows[0].id);
    const bad = await call('POST', `${P}/loads`, { subject_id: sj, classroom_id: old, weekly_hours: 2 }, { expect: 404 });
    assert.equal(bad.status, 404);
    const ok = await call('POST', `${P}/loads`, { subject_id: sj, classroom_id: cur, weekly_hours: 2 });
    assert.ok(ok.status < 300, JSON.stringify(ok.json));
  });
});
