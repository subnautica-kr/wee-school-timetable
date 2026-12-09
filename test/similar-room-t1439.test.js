// 이름이 비슷한 방 알림(T-1439) — 뜸 · 빈칸만 다른 이름도 잡힘 · 「따로 써요」 뒤 안 뜸 · 다른 학교 영향 없음 · 묶음에 든 조합은 안 뜸. 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { roomKind, similarRooms } from '../shared/roomKind.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('roomKind: 빈칸을 다 떼고 견준다', () => {
  assert.equal(roomKind('과학 1실'), roomKind('과학1실'));
  assert.equal(roomKind('과학 제 2 실'), '과학실');
  assert.equal(roomKind('과학A실'), '과학실');
  assert.notEqual(roomKind('음악실'), roomKind('과학실'));
});

test('비슷한 방 알림', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const A = await setupSchoolEnv(tt, 'sim');
  const B = await setupSchoolEnv(tt, 'simb');
  const room = async (E, name) => Number((await E.pool.query(`INSERT INTO special_room (org_id, name) VALUES ($1,$2) RETURNING id`, [E.orgId, name])).rows[0].id);
  const st = async (E) => (await E.call('GET', `${E.P}/school-setup/status`)).json;
  const a1 = await room(A, '과학 1실'); const a2 = await room(A, '과학2실'); await room(A, '강당');
  await room(B, '과학 1실'); await room(B, '과학 2실');

  const s = await st(A);
  assert.equal(s.similar.length, 1);
  assert.deepEqual(s.similar[0].names, ['과학 1실', '과학2실']);
  assert.match(s.similar[0].text, /이름이 비슷한 방이 있어요/);
  assert.equal(s.issueTotal, 0, '알림은 문제 건수에 안 든다');

  assert.equal((await A.call('POST', `${A.P}/school-setup/similar-rooms/dismiss`, { room_ids: [a2, a1] })).status, 200);
  assert.equal((await A.call('POST', `${A.P}/school-setup/similar-rooms/dismiss`, { room_ids: [a2, a1] })).status, 200); // 두 번 눌러도 같다
  assert.equal((await A.pool.query(`SELECT jsonb_array_length(similar_room_dismissed) AS n FROM org WHERE id = $1`, [A.orgId])).rows[0].n, 1);
  assert.equal((await st(A)).similar.length, 0, '따로 써요 뒤 다시 안 뜬다');
  assert.equal((await st(B)).similar.length, 1, '다른 학교엔 영향 없음');
  assert.equal((await A.call('POST', `${A.P}/school-setup/similar-rooms/dismiss`, { room_ids: [a1, 999999999] }, { expect: [404] })).status, 404);

  // 새 방이 더해져 조합이 달라지면 다시 뜬다
  const a3 = await room(A, '과학 3실');
  assert.equal((await st(A)).similar.length, 1);
  // 이미 묶음에 다 든 조합은 안 뜬다
  const g = await A.call('POST', `${A.P}/special-room-groups`, { name: '과학묶음', room_ids: [a1, a2, a3] });
  assert.ok(g.status < 300, JSON.stringify(g.json));
  assert.equal((await st(A)).similar.length, 0);
});

test('similarRooms: 일부만 든 묶음은 가리지 못한다', () => {
  const rooms = [{ id: 1, name: '과학1실' }, { id: 2, name: '과학2실' }, { id: 3, name: '과학3실' }];
  assert.equal(similarRooms(rooms, [{ room_ids: [1, 2] }]).length, 1);
  assert.equal(similarRooms(rooms, [{ room_ids: [1, 2, 3] }]).length, 0);
});
