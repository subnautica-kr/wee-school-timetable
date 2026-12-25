// 특별실 규칙(T-1389w) — 순수 함수 roomForLine(직접 고른 방이 이김 · 하나 맞음 · 둘 맞음 임시 묶음 · 반 범위 · 학년 비움 · 시수 비움)
// + 라우트(넣기·목록·고치기·빼기·권한·남의 기관) + 방을 지우면 규칙도 지워지고 휴지통에서 되살리면 같이 돌아온다 + 019 두 번 돌리기
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HAS_DB, setup } from './sec-helpers.js';
import { roomForLine, ruleMatches, isTempGroupId } from '../shared/roomRules.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server');

const SCI = 7; // 교과 번호
const ART = 8;
const rule = (id, room, extra = {}) => ({ id, special_room_id: room, subject_id: SCI, grade: null, classes: null, hours: null, ...extra });
const line = (extra = {}) => ({ subject_id: SCI, grade: 3, class_no: 2, special_room_id: null, room_group_id: null, room_hours: null, ...extra });

test('roomForLine: 줄에서 직접 고른 방·묶음이 규칙을 이긴다', () => {
  const rules = [rule(1, 100, { grade: 3 })];
  const a = roomForLine(line({ special_room_id: 55, room_hours: 1 }), rules);
  assert.equal(a.source, 'line');
  assert.equal(a.special_room_id, 55);
  assert.equal(a.room_hours, 1);
  assert.deepEqual(a.rule_ids, []);
  const b = roomForLine(line({ room_group_id: 9 }), rules);
  assert.equal(b.source, 'line');
  assert.equal(b.room_group_id, 9);
  assert.equal(b.special_room_id, null);
  assert.equal(b.temp_group, null);
});

test('roomForLine: 맞는 방 하나 → 그 방 + 규칙 시수(비우면 전부 = null)', () => {
  const one = roomForLine(line(), [rule(1, 100, { grade: 3, hours: 2 }), rule(2, 200, { grade: 4 })]);
  assert.deepEqual(one, { source: 'rule', special_room_id: 100, room_group_id: null, room_hours: 2, temp_group: null, rule_ids: [1] });
  const all = roomForLine(line(), [rule(1, 100, { grade: 3 })]);
  assert.equal(all.room_hours, null); // 시수 비움 = 줄 시수 전부
  // 같은 방 규칙이 둘이어도 방은 하나
  const dup = roomForLine(line(), [rule(1, 100, { grade: 3, hours: 1 }), rule(2, 100, { hours: 3 })]);
  assert.equal(dup.source, 'rule');
  assert.equal(dup.room_hours, 3);
  // 교과가 다르면 안 맞음 · 맞는 것 없으면 줄 그대로(방 없음)
  const none = roomForLine(line({ subject_id: ART }), [rule(1, 100)]);
  assert.deepEqual(none, { source: null, special_room_id: null, room_group_id: null, room_hours: null, temp_group: null, rule_ids: [] });
  assert.equal(roomForLine(line(), []).source, null);
  assert.equal(roomForLine(line()).source, null);
});

test('roomForLine: 맞는 방 둘 이상 → 저장 없는 임시 묶음(생성기 room_groups 꼴)', () => {
  const r = roomForLine(line(), [rule(1, 300, { grade: 3 }), rule(2, 100), rule(3, 200, { grade: 3, classes: [2] })]);
  assert.equal(r.source, 'rules');
  assert.equal(r.special_room_id, null);
  assert.deepEqual(r.temp_group.room_ids, [100, 200, 300]);
  assert.equal(r.room_group_id, r.temp_group.id);
  assert.ok(isTempGroupId(r.room_group_id));
  assert.deepEqual(r.rule_ids, [1, 2, 3]);
  // 같은 방들이면 같은 id(순서 무관) — 생성기 입력에 한 번만 실린다
  assert.equal(roomForLine(line(), [rule(5, 200), rule(6, 300), rule(7, 100)]).room_group_id, r.room_group_id);
  // 시수: 하나라도 비면 전부(null) · 다 차 있으면 큰 값
  assert.equal(roomForLine(line(), [rule(1, 100, { hours: 1 }), rule(2, 200, { hours: 2 })]).room_hours, 2);
  assert.equal(roomForLine(line(), [rule(1, 100, { hours: 1 }), rule(2, 200)]).room_hours, null);
});

test('ruleMatches: 반 범위 · 학년 비움 · 「전체」 줄', () => {
  // 학년만 맞고 반 목록에 그 반이 없으면 안 맞음
  assert.equal(ruleMatches(rule(1, 1, { grade: 3, classes: [1, 3] }), line()), false);
  assert.equal(ruleMatches(rule(1, 1, { grade: 3, classes: [1, 2, 3] }), line()), true);
  assert.equal(ruleMatches(rule(1, 1, { grade: 4, classes: [2] }), line()), false);
  // 빈 반 목록 = 학년 전체
  assert.equal(ruleMatches(rule(1, 1, { grade: 3, classes: [] }), line()), true);
  // 학년 비움 = 전 학년(반 목록은 어느 학년이든 그 반 번호)
  assert.equal(ruleMatches(rule(1, 1), line({ grade: 1 })), true);
  assert.equal(ruleMatches(rule(1, 1, { classes: [2] }), line({ grade: 6 })), true);
  // 글자·숫자 번호 섞여도 같다(DB bigint 가 글자로 올 때)
  assert.equal(ruleMatches(rule(1, 1, { subject_id: '7', grade: '3', classes: ['2'] }), line()), true);
  // 「전체」 줄(학년·반 없음): 전 학년·전체 반 규칙만 맞는다
  const whole = line({ grade: null, class_no: null });
  assert.equal(ruleMatches(rule(1, 1), whole), true);
  assert.equal(ruleMatches(rule(1, 1, { grade: 3 }), whole), false);
  assert.equal(ruleMatches(rule(1, 1, { classes: [1] }), whole), false);
  // 학년 단위 줄(반 모름): 학년 전체 규칙만
  const gradeOnly = line({ class_no: null });
  assert.equal(ruleMatches(rule(1, 1, { grade: 3 }), gradeOnly), true);
  assert.equal(ruleMatches(rule(1, 1, { grade: 3, classes: [2] }), gradeOnly), false);
  // 교과 없는 줄은 안 맞음
  assert.equal(ruleMatches(rule(1, 1), line({ subject_id: null })), false);
});

test('019 은 두 번 돌려도 같다(IF NOT EXISTS)', () => {
  const sql = fs.readFileSync(path.join(SERVER, 'migrations', '019_special_room_rule.sql'), 'utf8');
  for (const m of sql.matchAll(/CREATE (UNIQUE )?(TABLE|INDEX) (\w+ )?/g)) assert.match(m[0] + sql.slice(m.index + m[0].length, m.index + m[0].length + 14), /IF NOT EXISTS/);
  assert.doesNotMatch(sql, /^\s*(DROP|DELETE|UPDATE|ALTER)\b/m); // 더하기만(ON DELETE CASCADE 는 칸 정의라 문장 머리가 아니다)
});

test('특별실 규칙 라우트: 연달아(겹쳐) 넣어도 다 남는다 — 넣기는 한 줄 INSERT 라 통째 바꾸기가 없다(T-1403w)', { skip }, async (t) => {
  const f = await setup(t);
  const o = `/api/orgs/${f.orgA}`;
  const a = await f.as('adminA');
  const body = (grade) => ({ special_room_id: Number(f.A.room), subject_id: Number(f.A.subject), grade });
  const got = await Promise.all([3, 4, 5, 6].map((g) => a.call('POST', `${o}/special-room-rules`, body(g))));
  assert.deepEqual(got.map((x) => x.status), [201, 201, 201, 201]);
  const list = await a.call('GET', `${o}/special-room-rules`);
  assert.deepEqual(list.json.map((x) => x.grade).sort(), [3, 4, 5, 6]);
});

test('특별실 규칙 라우트: 넣기·목록·고치기·빼기·권한·남의 기관 · 방 지우면 사라지고 되살리면 돌아온다', { skip }, async (t) => {
  const f = await setup(t);
  const o = `/api/orgs/${f.orgA}`;
  const a = await f.as('adminA');
  const room = Number(f.A.room);
  const subj = Number(f.A.subject);

  // 넣기 — 반 목록은 정렬·중복 제거, 빈 목록은 비움(null)
  const c1 = await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj, grade: 3, classes: [6, 3, 4, 3], hours: 2 });
  assert.equal(c1.status, 201, JSON.stringify(c1.json));
  assert.deepEqual([c1.json.special_room_id, c1.json.subject_id, c1.json.grade, c1.json.classes, c1.json.hours], [room, subj, 3, [3, 4, 6], 2]);
  const c2 = await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj, classes: [] });
  assert.equal(c2.status, 201);
  assert.deepEqual([c2.json.grade, c2.json.classes, c2.json.hours], [null, null, null]);

  // 시수 0 은 막는다(T-1744) — 생성기는 0 을 「방 0시간 = 방 안 씀」으로 읽어 규칙이 헛돈다
  assert.equal((await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj, hours: 0 })).status, 400);
  assert.equal((await a.call('PATCH', `${o}/special-room-rules/${c1.json.id}`, { hours: 0 })).status, 400);

  // 목록 — 방으로 거르기
  let list = await a.call('GET', `${o}/special-room-rules`);
  assert.equal(list.status, 200);
  assert.deepEqual(list.json.map((x) => x.id), [c1.json.id, c2.json.id]);
  assert.equal((await a.call('GET', `${o}/special-room-rules?room=${room}`)).json.length, 2);
  assert.equal((await a.call('GET', `${o}/special-room-rules?room=999999999`)).json.length, 0);

  // 목록 줄이 그대로 roomForLine 재료가 된다
  const got = roomForLine({ subject_id: subj, grade: 3, class_no: 4 }, list.json);
  assert.equal(got.source, 'rule');
  assert.equal(got.special_room_id, room);
  assert.equal(got.room_hours, null); // c2(시수 비움)도 맞아 전부

  // 고치기 — 보낸 칸만 · null 은 비움
  const p1 = await a.call('PATCH', `${o}/special-room-rules/${c1.json.id}`, { hours: null, classes: [1] });
  assert.equal(p1.status, 200, JSON.stringify(p1.json));
  assert.deepEqual([p1.json.grade, p1.json.classes, p1.json.hours], [3, [1], null]);
  const p2 = await a.call('PATCH', `${o}/special-room-rules/${c1.json.id}`, { grade: null });
  assert.deepEqual([p2.json.grade, p2.json.classes], [null, [1]]);

  // 입력 오류는 칸 이름과 함께 400
  const bad = await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj, classes: ['가'] });
  assert.equal(bad.status, 400);
  assert.equal((await a.call('POST', `${o}/special-room-rules`, { special_room_id: room })).status, 400);

  // 남의 기관 방·교과 번호는 404 · 남의 기관에서 내 규칙 못 봄·못 고침
  assert.equal((await a.call('POST', `${o}/special-room-rules`, { special_room_id: Number(f.B.room), subject_id: subj })).status, 404);
  assert.equal((await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: Number(f.B.subject) })).status, 404);
  assert.equal((await a.call('PATCH', `${o}/special-room-rules/${c1.json.id}`, { subject_id: Number(f.B.subject) })).status, 404);
  const b = await f.as('adminB');
  const ob = `/api/orgs/${f.orgB}`;
  assert.equal((await b.call('PATCH', `${ob}/special-room-rules/${c1.json.id}`, { hours: 1 })).status, 404);
  assert.equal((await b.call('DELETE', `${ob}/special-room-rules/${c1.json.id}`)).status, 404);
  assert.ok(!(await b.call('GET', `${ob}/special-room-rules`)).json.some((x) => x.id === c1.json.id || x.id === c2.json.id));
  assert.equal((await b.call('GET', `${o}/special-room-rules`)).status, 404); // 남의 기관 주소는 없는 것과 같다

  // 권한 — 특별실 쓰기와 같은 school.manage: 보기만은 목록만, 쓰기는 특별실 만들기와 같은 답
  const v = await f.as('viewA');
  assert.equal((await v.call('GET', `${o}/special-room-rules`)).status, 200);
  const viewRoomPost = (await v.call('POST', `${o}/special-rooms`, { name: '보기실험' })).status;
  assert.notEqual(viewRoomPost, 201);
  assert.equal((await v.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj })).status, viewRoomPost);
  assert.equal((await v.call('DELETE', `${o}/special-room-rules/${c2.json.id}`)).status, viewRoomPost);
  const s = await f.as('staffA');
  const staffRoomPost = (await s.call('POST', `${o}/special-rooms`, { name: '교직원실험' })).status;
  assert.equal((await s.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj })).status, staffRoomPost);
  assert.equal((await s.call('DELETE', `${o}/special-room-rules/${c2.json.id}`)).status, staffRoomPost === 201 ? 200 : staffRoomPost);
  if (staffRoomPost === 201) await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj }); // 교직원이 지웠으면 다시 하나

  // 빼기
  const d = await a.call('DELETE', `${o}/special-room-rules/${c1.json.id}`);
  assert.equal(d.status, 200);
  assert.equal((await a.call('DELETE', `${o}/special-room-rules/${c1.json.id}`)).status, 404);
  list = await a.call('GET', `${o}/special-room-rules`);
  assert.ok(!list.json.some((x) => x.id === c1.json.id));
  const left = list.json.length;
  assert.ok(left >= 1);

  // 감사 기록
  const acts = (await f.pool.query(`SELECT action FROM audit_log WHERE org_id = $1 AND table_name = 'special_room_rule'`, [f.orgA])).rows.map((x) => x.action);
  for (const k of ['special_room_rule.create', 'special_room_rule.update', 'special_room_rule.delete']) assert.ok(acts.includes(k), k);

  // 방 지우기 → 미리보기에 규칙이 세이고, 지우면 규칙이 목록에서 사라짐
  const pv = await a.call('GET', `${o}/delete-preview?kind=special_room&id=${room}`);
  assert.equal(pv.status, 200);
  assert.ok(pv.json.effects.some((e) => e.table === 'special_room_rule' && e.count === left), JSON.stringify(pv.json));
  const del = await a.call('DELETE', `${o}/special-rooms/${room}`);
  assert.equal(del.status, 200, JSON.stringify(del.json));
  assert.equal((await a.call('GET', `${o}/special-room-rules`)).json.length, 0);
  const marked = (await f.pool.query(`SELECT count(*)::int AS n FROM special_room_rule WHERE special_room_id = $1 AND deleted_at IS NOT NULL`, [room])).rows[0].n;
  assert.ok(marked >= left);
  // 지운 방엔 규칙을 못 단다
  assert.equal((await a.call('POST', `${o}/special-room-rules`, { special_room_id: room, subject_id: subj })).status, 404);

  // 휴지통에서 방을 되살리면 규칙도 같이 돌아온다(빼기로 따로 지운 c1 은 안 돌아옴)
  const rs = await a.call('POST', `${o}/trash/${del.json.batchId}/restore`, {});
  assert.equal(rs.status, 200, JSON.stringify(rs.json));
  const back = (await a.call('GET', `${o}/special-room-rules`)).json;
  assert.equal(back.length, left);
  assert.ok(!back.some((x) => x.id === c1.json.id));

  // 교과를 지워도 그 교과 규칙이 같이 간다
  const delS = await a.call('DELETE', `${o}/subjects/${subj}`);
  assert.equal(delS.status, 200, JSON.stringify(delS.json));
  assert.equal((await a.call('GET', `${o}/special-room-rules`)).json.length, 0);
});
