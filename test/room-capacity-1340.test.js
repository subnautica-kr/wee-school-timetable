// T-1340 — 특별실 정원 = 한 번에 들어가는 반 수. 예약이 정원을 넘으면 room_capacity · 지난 날짜·기관 교시 초과는 저장+알림(T-1412w).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { todayKST } from '../server/applied.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const futureMonday = () => { const d = new Date(`${todayKST()}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 7 + ((8 - d.getUTCDay()) % 7)); return d.toISOString().slice(0, 10); };

test('세 반이 정원 2 방 → room_capacity · 지난 날짜·기관 교시 초과는 저장+알림', { skip }, async (t) => {
  const f = await setup(t);
  const P = `/api/orgs/${f.orgA}`;
  const a = await f.as('adminA');
  const room = f.A.room;
  await f.pool.query(`UPDATE special_room SET capacity = 2 WHERE id = $1`, [room]);
  const day = futureMonday();
  const mkClass = async (no) => (await f.pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, student_count) VALUES ($1,$2,2,$3,40) RETURNING id`, [f.orgA, f.A.term, no])).rows[0].id;
  const [c1, c2, c3] = [await mkClass(1), await mkClass(2), await mkClass(3)];
  const ins = (mid, c) => f.pool.query(`INSERT INTO booking (org_id, special_room_id, on_date, period, membership_id, classroom_id) VALUES ($1,$2,$3,3,$4,$5)`, [f.orgA, room, day, mid, c]);
  await ins(f.users.staffA.mid, c1);
  await ins(f.users.dual.mid, c2);

  // 학생 수(40명 > 정원 2)가 아니라 반 수(3반 > 2반)로 센다 — 세 번째 예약에 room_capacity 가 붙는다
  const r = await a.call('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: day, period: 3, classroom_id: Number(c3), force: true });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  const cap = r.json.warnings.find((w) => w.rule === 'room_capacity');
  assert.ok(cap, JSON.stringify(r.json.warnings));
  assert.match(cap.detail, /3개 반 > 정원 2반/);
  // 정원 안(2반)이면 정원 초과가 없다
  const ok = await a.call('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: day, period: 4, classroom_id: Number(c1) });
  assert.equal(ok.status, 201);
  assert.ok(!(ok.json.warnings ?? []).some((w) => w.rule === 'room_capacity'));

  const past = await a.call('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: '2020-01-06', period: 2 });
  assert.equal(past.status, 201, JSON.stringify(past.json)); // 지난 날짜는 거부 대신 저장 + 알림(T-1412w)
  assert.match(past.json.notice, /지난 날짜/);
  const late = await a.call('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: day, period: 13 });
  assert.equal(late.status, 201, JSON.stringify(late.json)); // 학교 교시 초과도 저장 + 알림
  assert.match(late.json.notice, /학교 기준\(\d+교시\)/);
  assert.ok(!(ok.json.notice), '정상 예약엔 알림 없음');
  // 겹침은 그대로 거부(409)
  const dup = await a.call('POST', `${P}/bookings`, { special_room_id: Number(room), on_date: day, period: 3 });
  assert.equal(dup.status, 409, JSON.stringify(dup.json));
  // 방이 남의 것이면 여전히 404(검사 순서)
  assert.equal((await a.call('POST', `${P}/bookings`, { special_room_id: Number(f.B.room), on_date: '2020-01-06', period: 2 })).status, 404);
});

test('정원 7 이상 저장은 반 수 확인 알림이 붙고 저장은 된다', { skip }, async (t) => {
  const f = await setup(t);
  const a = await f.as('adminA');
  const r = await a.call('PATCH', `/api/orgs/${f.orgA}/special-rooms/${f.A.room}`, { capacity: 30 });
  assert.equal(r.status, 200);
  assert.equal(r.json.capacity, 30);
  assert.ok(r.json.warnings.some((w) => w.key === 'capacity' && w.msg.includes('30반')));
  const ok = await a.call('PATCH', `/api/orgs/${f.orgA}/special-rooms/${f.A.room}`, { capacity: 3 });
  assert.ok(!(ok.json.warnings ?? []).some((w) => w.key === 'capacity'));
});
