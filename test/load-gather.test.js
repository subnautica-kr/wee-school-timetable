// T-1395w 시수표 줄 「낱개 모으기」 칸 — 기본 꺼짐 · 켜고 읽기 · 학기 복사 유지 · 생성기 입력에 실림 · 옛 클라이언트(칸 안 보냄)로 고쳐도 값 그대로. DB 필요. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('낱개 모으기 칸', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lg');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const mem = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const cls = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, (SELECT id FROM term WHERE org_id = $1), 1, 1) RETURNING id`, [orgId]);

  // 칸 없이 만든 줄 = false
  const a = await call('POST', `${P}/loads`, { membership_id: mem, subject_id: sub, classroom_id: cls, weekly_hours: 3, block: 2 });
  assert.equal(a.status, 201, JSON.stringify(a.json));
  assert.equal(a.json.gather_singles, false);
  // 켜서 만든 줄 = true
  const b = await call('POST', `${P}/loads`, { membership_id: mem, subject_id: sub, classroom_id: null, weekly_hours: 3, block: 2, gather_singles: true });
  assert.equal(b.status, 201, JSON.stringify(b.json));
  assert.equal(b.json.gather_singles, true);
  // 켜고 읽으면 true
  const on = await call('PATCH', `${P}/loads/${a.json.id}`, { gather_singles: true });
  assert.equal(on.json.gather_singles, true);
  const list = await call('GET', `${P}/loads`);
  assert.equal(list.status, 200);
  const rows = list.json.lines ?? list.json.loads ?? list.json;
  assert.equal(rows.find((x) => Number(x.id) === Number(a.json.id)).gather_singles, true);
  // 옛 클라이언트(칸 안 보냄)로 고쳐도 값 그대로
  const old = await call('PATCH', `${P}/loads/${a.json.id}`, { weekly_hours: 4 });
  assert.equal(old.json.weekly_hours, 4);
  assert.equal(old.json.gather_singles, true);
  // 잘못된 값은 입력 오류
  const badv = await call('PATCH', `${P}/loads/${a.json.id}`, { gather_singles: 'yes' }, { expect: 400 });
  assert.equal(badv.status, 400);
  // 생성기 입력에 실린다
  const gi = await call('GET', `${P}/gen/input`);
  assert.equal(gi.status, 200, JSON.stringify(gi.json));
  const gl = JSON.stringify(gi.json.lines ?? gi.json);
  assert.match(gl, /"gather_singles":true/);
  // 학기 복사 뒤에도 유지
  const ns = await call('POST', `${P}/terms/new-semester`, { confirm: true });
  assert.equal(ns.status, 200, JSON.stringify(ns.json));
  const nt = ns.json.term.id;
  const copied = (await pool.query(`SELECT gather_singles FROM teaching_load WHERE term_id = $1 AND deleted_at IS NULL ORDER BY id`, [nt])).rows.map((r) => r.gather_singles);
  assert.deepEqual(copied, [true, true]);
});
