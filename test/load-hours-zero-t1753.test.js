// T-1753 시수표 줄의 방 시수·함께 시수 0 은 400 — 생성기가 0 을 「안 씀」으로 읽어 헛돈다. 비움(null)=전부는 그대로. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('시수표 줄 room_hours·second_hours 0 은 막는다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lz');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const m1 = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  const m2 = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '라마바') RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const base = { membership_id: m1, subject_id: sub, classroom_id: null, weekly_hours: 3 };
  for (const k of ['room_hours', 'second_hours']) {
    const r = await call('POST', `${P}/loads`, { ...base, second_membership_id: m2, [k]: 0 }, { expect: 400 });
    assert.equal(r.status, 400);
    assert.ok(r.json?.error || r.json?.message, JSON.stringify(r.json));
  }
  const ok = await call('POST', `${P}/loads`, { ...base, second_membership_id: m2, second_hours: 1, room_hours: null });
  assert.equal(ok.status, 201, JSON.stringify(ok.json));
  for (const k of ['room_hours', 'second_hours']) assert.equal((await call('PATCH', `${P}/loads/${ok.json.id}`, { [k]: 0 }, { expect: 400 })).status, 400);
  const clr = await call('PATCH', `${P}/loads/${ok.json.id}`, { second_hours: null });
  assert.equal(clr.status, 200, JSON.stringify(clr.json));
  assert.equal(clr.json.second_hours, null);
});
