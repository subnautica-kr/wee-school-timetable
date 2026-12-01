// 특별실 규칙을 읽을 때 합친다(T-1390w) — 생성기 입력 · 시수표 목록 · 넣은 것 확인 세 자리
// 확인 조건: 규칙을 먼저, 시수표를 나중에 넣어도 실린다 · 줄에서 고른 방은 안 바뀐다 · 규칙을 지우면 다음 생성 입력부터 빠진다 · 맞는 방 둘이면 임시 묶음
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { mergeRuleRooms, withRuleRooms } from '../server/routes/loads.js';
import { isTempGroupId } from '../shared/roomRules.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

test('순수: 규칙이 없으면 줄 그대로 · 「전체」 줄은 펼친 뒤 학년 규칙이 맞는다', () => {
  const cls = [{ id: 1, grade: 2, class_no: 1 }, { id: 2, grade: 4, class_no: 1 }];
  const lines = [{ id: 10, classroom_id: 2, subject_id: 7, special_room_id: null, room_group_id: null, room_hours: null }];
  const none = mergeRuleRooms(lines, [], cls);
  assert.equal(none.lines, lines);
  assert.deepEqual(none.temp_groups, []);
  const rules = [{ id: 1, special_room_id: 5, subject_id: 7, grade: 4, classes: null, hours: 2 }];
  const m = mergeRuleRooms(lines, rules, cls);
  assert.equal(m.lines[0].special_room_id, 5);
  assert.equal(m.lines[0].room_hours, 2);
  assert.equal(m.lines[0].room_rule, 'rule');
  assert.equal(lines[0].special_room_id, null); // 원본 줄은 안 건드린다
  // 시수표 목록 꼴: 「전체」 줄(반 없음)엔 학년 규칙이 안 붙는다
  const w = withRuleRooms([{ ...lines[0], classroom_id: null }, lines[0]], rules, cls);
  assert.equal(w[0].rule_source, null);
  assert.equal(w[1].rule_source, 'rule');
  assert.equal(w[1].rule_room, 5);
  assert.equal(w[1].special_room_id, null);
});

test('읽을 때 합친다: 생성기 입력 · 시수표 목록 · 넣은 것 확인', { skip }, async (t) => {
  const f = await setup(t);
  const a = await f.as('adminA');
  const o = `/api/orgs/${f.orgA}`;
  const q = async (sql, args) => (await f.pool.query(sql, args)).rows[0]?.id;
  const term = Number(f.A.term);
  const mkClass = (g, n) => q(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [f.orgA, term, g, n]).then(Number);
  const c2 = await mkClass(2, 1);
  const c3 = await mkClass(3, 1);
  const c6 = await mkClass(6, 1);
  const sci = Number(await q(`INSERT INTO subject (org_id, name) VALUES ($1, '탐구') RETURNING id`, [f.orgA]));
  const art = Number(await q(`INSERT INTO subject (org_id, name) VALUES ($1, '그리기') RETURNING id`, [f.orgA]));
  const lab = Number((await a.call('POST', `${o}/special-rooms`, { name: '탐구1실' })).json.id);
  const lab2 = Number((await a.call('POST', `${o}/special-rooms`, { name: '탐구2실' })).json.id);
  const other = Number((await a.call('POST', `${o}/special-rooms`, { name: '다른실' })).json.id);

  // 규칙 먼저: 탐구1실 / 탐구 / 3~6학년(학년별 규칙 넷)
  const ruleIds = [];
  for (const g of [3, 4, 5, 6]) {
    const r = await a.call('POST', `${o}/special-room-rules`, { special_room_id: lab, subject_id: sci, grade: g });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    ruleIds.push(r.json.id);
  }
  // 시수표 나중: 「전체」 탐구 줄 하나 + 6학년 반에 직접 다른실을 고른 줄 + 그리기 줄
  const mk = async (body) => { const r = await a.call('POST', `${o}/loads`, { weekly_hours: 2, ...body }); assert.equal(r.status, 201, JSON.stringify(r.json)); return Number(r.json.id); };
  const all = await mk({ subject_id: sci });
  const own = await mk({ subject_id: sci, classroom_id: c6, special_room_id: other, membership_id: Number(f.users.staffA.mid) });
  const pic = await mk({ subject_id: art, classroom_id: c3 });

  const input = async () => (await a.call('GET', `${o}/gen/input`)).json;
  const at = (gi, cid, sid) => gi.lines.filter((l) => Number(l.classroom_id) === cid && Number(l.subject_id) === sid);
  let gi = await input();
  // 3학년: 펼친 「전체」 줄에 규칙 방
  const l3 = at(gi, c3, sci);
  assert.equal(l3.length, 1);
  assert.equal(Number(l3[0].special_room_id), lab);
  assert.equal(l3[0].room_rule, 'rule');
  assert.equal(Number(l3[0].from_master), all);
  // 2학년: 규칙 범위 밖 → 방 없음
  assert.equal(at(gi, c2, sci)[0].special_room_id, null);
  // 6학년: 직접 고른 다른실 줄은 그대로(규칙 무시) · 펼친 「전체」 줄(교사가 달라 따로 남음)엔 규칙 방
  const l6 = at(gi, c6, sci);
  const mine = l6.find((l) => Number(l.id) === own);
  assert.equal(Number(mine.special_room_id), other);
  assert.equal(mine.room_rule, undefined);
  assert.equal(Number(l6.find((l) => l.from_master).special_room_id), lab);
  // 다른 교과 줄은 안 붙는다
  assert.equal(at(gi, c3, art)[0].special_room_id, null);
  assert.equal(Number(at(gi, c3, art)[0].id), pic);

  // 시수표 목록: 줄은 그대로, 규칙 방은 딴 칸 — 「전체」 줄(학년 없음)은 학년 규칙이 아직 안 맞는다
  const list = (await a.call('GET', `${o}/loads`)).json;
  assert.equal(list.cls, undefined);
  assert.equal(list.rules, undefined);
  const lAll = list.lines.find((l) => Number(l.id) === all);
  assert.equal(lAll.special_room_id, null);
  assert.equal(lAll.rule_source, null);
  const lOwn = list.lines.find((l) => Number(l.id) === own);
  assert.equal(lOwn.rule_source, null); // 직접 고른 줄은 규칙 칸이 비어 있다
  // 펼친 모습: 3학년 펼친 줄에 규칙 방(딴 칸), 줄 방은 그대로 빈칸
  const eff = (await a.call('GET', `${o}/loads/effective`)).json.lines;
  const e3 = eff.find((l) => Number(l.classroom_id) === c3 && Number(l.subject_id) === sci);
  assert.equal(e3.special_room_id, null);
  assert.equal(e3.rule_source, 'rule');
  assert.equal(Number(e3.rule_room), lab);

  // 맞는 방 둘: 전 학년 탐구 규칙을 탐구2실에 더하면 3~6학년은 임시 묶음, 2학년은 탐구2실 하나
  const wide = await a.call('POST', `${o}/special-room-rules`, { special_room_id: lab2, subject_id: sci });
  assert.equal(wide.status, 201);
  gi = await input();
  const g3 = at(gi, c3, sci)[0];
  assert.equal(g3.special_room_id, null);
  assert.ok(isTempGroupId(g3.room_group_id), String(g3.room_group_id));
  assert.equal(g3.room_rule, 'rules');
  const tg = gi.room_groups.find((g) => g.id === g3.room_group_id);
  assert.deepEqual(tg.room_ids, [lab, lab2].sort((x, y) => x - y));
  assert.equal(gi.room_groups.filter((g) => g.id === g3.room_group_id).length, 1); // 같은 방 묶음은 하나
  assert.equal(Number(at(gi, c2, sci)[0].special_room_id), lab2);
  assert.equal(Number(at(gi, c6, sci).find((l) => Number(l.id) === own).special_room_id), other);
  // 목록 칸에도 둘
  const w2 = (await a.call('GET', `${o}/loads/effective`)).json.lines.find((l) => Number(l.classroom_id) === c3 && Number(l.subject_id) === sci);
  assert.equal(w2.rule_source, 'rules');
  assert.deepEqual(w2.rule_rooms, [lab, lab2].sort((x, y) => x - y));

  // 규칙을 지우면 다음 생성 입력부터 빠진다
  assert.equal((await a.call('DELETE', `${o}/special-room-rules/${wide.json.id}`)).status, 200);
  for (const id of ruleIds) assert.equal((await a.call('DELETE', `${o}/special-room-rules/${id}`)).status, 200);
  gi = await input();
  assert.equal(at(gi, c3, sci)[0].special_room_id, null);
  assert.equal(at(gi, c3, sci)[0].room_group_id, null);
  assert.equal(gi.room_groups.some((g) => isTempGroupId(g.id)), false);
  assert.equal(Number(at(gi, c6, sci).find((l) => Number(l.id) === own).special_room_id), other);

  // 넣은 것 확인: 규칙으로만 붙는 방도 방 있음으로 센다(넘치는 방 점검)
  await a.call('PATCH', `${o}/special-rooms/${lab}`, { capacity: 1 });
  await a.call('PATCH', `${o}/loads/${pic}`, { weekly_hours: 100 });
  const over = async () => (await a.call('GET', `${o}/school-setup/status`)).json.checks.find((c) => c.key === 'over_room').items;
  assert.equal((await over()).some((x) => Number(x.id) === lab), false);
  const artRule = await a.call('POST', `${o}/special-room-rules`, { special_room_id: lab, subject_id: art, grade: 3 });
  assert.equal(artRule.status, 201);
  const hit = (await over()).find((x) => Number(x.id) === lab);
  assert.ok(hit, '규칙으로 붙은 방이 넘치는 방으로 잡혀야 한다');
  assert.equal(hit.hours, 100);
  // 시수표 줄 자체는 저장 값이 안 바뀐다(써 넣지 않는다)
  const raw = (await f.pool.query(`SELECT special_room_id, room_group_id FROM teaching_load WHERE id = $1`, [pic])).rows[0];
  assert.deepEqual([raw.special_room_id, raw.room_group_id], [null, null]);
});
