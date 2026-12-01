// T-1393w 특별실 규칙 → 자동 생성 끝까지 — 규칙 먼저, 시수표 나중, 생성 결과 칸의 special_room_id 에 방이 붙는가
// 길: API 로 학교 세우기 → GET /gen/input(규칙 합침) → web 생성기(generate) → 칸 확인
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { generate } from '../web/src/gen/core.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

test('규칙 → 시수표 나중 → 생성: 방 붙음 · 직접 고른 방 유지 · 규칙 지우면 안 붙음 · 방 둘이면 임시 묶음 · 규칙 0 학교는 방 null', { skip }, async (t) => {
  const f = await setup(t);
  const a = await f.as('adminA');
  const o = `/api/orgs/${f.orgA}`;
  const q = async (sql, args) => (await f.pool.query(sql, args)).rows[0]?.id;
  const term = Number(f.A.term);
  const mkClass = (g, n) => q(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [f.orgA, term, g, n]).then(Number);
  const c31 = await mkClass(3, 1);
  const c32 = await mkClass(3, 2);
  const c41 = await mkClass(4, 1);
  const c42 = await mkClass(4, 2);
  const sci = Number(await q(`INSERT INTO subject (org_id, name) VALUES ($1, '과학') RETURNING id`, [f.orgA]));
  const ctl = Number(await q(`INSERT INTO subject (org_id, name) VALUES ($1, '바깥') RETURNING id`, [f.orgA]));
  const room = async (name) => Number((await a.call('POST', `${o}/special-rooms`, { name })).json.id);
  // 이름: 생성기는 번호만 다른 같은 종류 방(과학실1·과학실2)을 줄 안에서 서로 바꿔 쓸 수 있다(T-1312). ①②는 방 하나 → 둘째 과학실은 ④에서 만든다
  const lab = await room('과학실1');
  const other = await room('음악실');
  let lab2 = null;

  const rule = async (body) => { const r = await a.call('POST', `${o}/special-room-rules`, body); assert.equal(r.status, 201, JSON.stringify(r.json)); return r.json.id; };
  const mk = async (body) => { const r = await a.call('POST', `${o}/loads`, { weekly_hours: 2, ...body }); assert.equal(r.status, 201, JSON.stringify(r.json)); return Number(r.json.id); };
  // 생성 재료를 받아 실제 생성기를 돈다(화면 AutoGen 과 같은 길 — 요일 5 · 교시는 시험이 정한다)
  const gen = async () => {
    const gi = (await a.call('GET', `${o}/gen/input`)).json;
    const input = { ...gi, days: 5, maxPeriods: 6, periods: { grades: { 3: { periods: 6, lunchAfter: 0 }, 4: { periods: 6, lunchAfter: 0 } } } };
    const r = generate(input, { k: 1, perMs: 400 }).candidates[0];
    return { gi, r };
  };
  const cellsOf = (r, cid, sid) => r.cells.filter((c) => c.classroom_id === cid && c.subject_id === sid);
  const roomsOf = (r, cid, sid) => cellsOf(r, cid, sid).map((c) => c.special_room_id);

  // 규칙 먼저(과학실1 / 과학 / 3~6학년) → 시수표 나중(3·4학년 과학 줄 — 방 칸 비움)
  const ruleIds = [];
  for (const g of [3, 4, 5, 6]) ruleIds.push(await rule({ special_room_id: lab, subject_id: sci, grade: g }));
  await mk({ subject_id: sci, classroom_id: c31 });
  await mk({ subject_id: sci, classroom_id: c32 });
  await mk({ subject_id: sci, classroom_id: c41 });
  await mk({ subject_id: sci, classroom_id: c42, special_room_id: other }); // ② 직접 고른 방

  // ① 규칙 방이 칸마다 붙는다  ② 직접 고른 줄은 그 방 그대로
  let { r } = await gen();
  assert.equal(r.unplaced.length, 0);
  for (const c of [c31, c32, c41]) {
    assert.equal(cellsOf(r, c, sci).length, 2);
    assert.deepEqual(roomsOf(r, c, sci), [lab, lab], `반 ${c} 칸은 모두 과학실1`);
  }
  assert.deepEqual(roomsOf(r, c42, sci), [other, other]);
  // 같은 방 같은 때 한 반만(정원 1)
  const seen = new Set();
  for (const c of r.cells.filter((x) => x.special_room_id === lab)) {
    const k = `${c.weekday}:${c.period}`;
    assert.ok(!seen.has(k), `과학실1 겹침 ${k}`);
    seen.add(k);
  }

  // ④ 방 둘: 전 학년 과학 규칙을 과학실2에 더하면 임시 묶음 → 둘 중 하나씩, 겹침 없음
  lab2 = await room('과학실2');
  const wide = await rule({ special_room_id: lab2, subject_id: sci });
  const g4 = await gen();
  assert.equal(g4.r.unplaced.length, 0);
  assert.ok(g4.gi.room_groups.some((g) => g.room_ids.length === 2), '임시 묶음이 재료에 실린다');
  for (const c of [c31, c32, c41]) {
    const rs = roomsOf(g4.r, c, sci);
    assert.equal(rs.length, 2);
    assert.ok(rs.every((x) => x === lab || x === lab2), `반 ${c}: ${rs}`);
  }
  assert.deepEqual(roomsOf(g4.r, c42, sci), [other, other]);
  const by = new Map();
  for (const c of g4.r.cells.filter((x) => x.special_room_id != null)) {
    const k = `${c.special_room_id}:${c.weekday}:${c.period}`;
    by.set(k, (by.get(k) || 0) + 1);
  }
  assert.ok([...by.values()].every((n) => n === 1), `같은 때 같은 방 두 반 겹침: ${JSON.stringify([...by].filter(([, n]) => n > 1))}`);
  const used = new Set(g4.r.cells.filter((c) => c.subject_id === sci && c.classroom_id !== c42).map((c) => c.special_room_id));
  assert.ok(used.has(lab) && used.has(lab2), '세 반 여섯 칸이면 방 둘을 다 쓴다');

  // ③ 규칙을 지운 뒤 다시 생성 → 규칙으로 붙던 방은 안 붙고, 직접 고른 방만 남는다
  assert.equal((await a.call('DELETE', `${o}/special-room-rules/${wide}`)).status, 200);
  for (const id of ruleIds) assert.equal((await a.call('DELETE', `${o}/special-room-rules/${id}`)).status, 200);
  r = (await gen()).r;
  assert.equal(r.unplaced.length, 0);
  for (const c of [c31, c32, c41]) assert.deepEqual(roomsOf(r, c, sci), [null, null]);
  assert.deepEqual(roomsOf(r, c42, sci), [other, other]);

  // ⑤ 규칙 0 학교(직접 고른 줄도 걷는다): 방 칸 전부 null · 칸 수는 시수대로
  await f.pool.query(`UPDATE teaching_load SET special_room_id = NULL WHERE org_id = $1`, [f.orgA]);
  await mk({ subject_id: ctl, classroom_id: c31 });
  r = (await gen()).r;
  assert.equal(r.unplaced.length, 0);
  assert.ok(r.cells.every((c) => c.special_room_id === null));
  assert.equal(r.cells.length, 2 * 4 + 2);
});
