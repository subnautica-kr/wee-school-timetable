// T-1648 기록 빈칸 — 규칙 수위·학교 설정·핀 한 칸·허용 교과·사람 등급이 기록 보기에 남는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';
import { ACTION_LABEL } from '../shared/audit-labels.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('이름표: 새 동작 여섯 개가 모두 한국어 이름을 가진다', () => {
  for (const a of ['rules.save', 'org.config', 'pins.add', 'pins.remove', 'attendance.allowed', 'soft-weights.tier']) assert.ok(ACTION_LABEL[a], a);
});

test('규칙 수위·학교 설정·핀 한 칸·허용 교과·사람 등급을 바꾸면 기록 줄이 남는다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const n = async (action) => (await f.pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = $2`, [f.orgA, action])).rows[0].n;

  const rl = await c.call('PUT', `${P}/rules`, { levels: { room_capacity: '끔' } });
  assert.equal(rl.status, 200);
  assert.equal(await n('rules.save'), 1);
  assert.equal((await c.call('PUT', `${P}/rules`, { levels: { room_capacity: '끔' } })).status, 200);
  assert.equal(await n('rules.save'), 1); // 안 바뀐 저장은 줄을 늘리지 않는다

  assert.equal((await c.call('PUT', `${P}/org/config`, { weekdays: ['월', '화', '수', '목', '금'] })).status, 200);
  assert.equal(await n('org.config'), 1);

  const cls = (await c.call('GET', `${P}/classrooms`)).json[0];
  const pin = await c.call('POST', `${P}/pins`, { target_kind: '반', target_id: cls.id, weekday: 2, period: 3, kind: '금지' });
  assert.equal(pin.status, 201);
  assert.equal(await n('pins.add'), 1);
  assert.equal((await c.call('DELETE', `${P}/pins/${pin.json.id}`)).status, 200);
  assert.equal(await n('pins.remove'), 1);
  assert.equal((await c.call('DELETE', `${P}/pins/${pin.json.id}`)).status, 404);
  assert.equal(await n('pins.remove'), 1);

  const sub = (await f.pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '기록과목') RETURNING id`, [f.orgA])).rows[0].id;
  const stf = f.users.staffA.mid;
  assert.equal((await c.call('PUT', `${P}/attendance/allowed`, { membership_id: stf, subject_ids: [Number(sub)] })).status, 200);
  assert.equal(await n('attendance.allowed'), 1);
  const row = (await f.pool.query(`SELECT before, after FROM audit_log WHERE org_id = $1 AND action = 'attendance.allowed'`, [f.orgA])).rows[0];
  assert.deepEqual(row.before.ids, []);
  assert.deepEqual(row.after.ids, [Number(sub)]);

  assert.equal((await c.call('PUT', `${P}/soft-weights/tier`, { membership_id: stf, tier: 2 })).status, 200);
  assert.equal(await n('soft-weights.tier'), 1);
});
