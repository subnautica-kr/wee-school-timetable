// T-1704 새 학기 넘기기: 전출 선생님의 담임·시수·선생님 고정금지는 새 학기로 안 넘긴다. 이름은 지어낸 것. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('새 학기: 전출 선생님 담임 빈칸 · 시수·교사 고정금지 건너뜀 · 재직자는 그대로 · 수를 싣는다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const q = async (sql, a) => (await pool.query(sql, a)).rows;
  const stay = f.users.adminA.mid;
  const moved = (await q(`INSERT INTO membership (org_id, role, name, status) VALUES ($1, '교직원', '가나다', '전출') RETURNING id`, [f.orgA]))[0].id;
  await pool.query(`UPDATE classroom SET homeroom_membership_id = $2 WHERE id = $1`, [A.class, moved]);
  const cls2 = (await q(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id) VALUES ($1,$2,1,2,$3) RETURNING id`, [f.orgA, A.term, stay]))[0].id;
  await pool.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,2)`, [f.orgA, A.term, moved, A.subject, A.class]);
  await pool.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,3)`, [f.orgA, A.term, stay, A.subject, cls2]);
  await pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,'교사',$3,1,1,'금지'),($1,$2,'교사',$4,1,2,'금지')`, [f.orgA, A.term, moved, stay]);

  const ns = await c.call('POST', `${P}/terms/new-semester`, { confirm: true });
  assert.equal(ns.status, 200, JSON.stringify(ns.json));
  const nt = ns.json.term.id;
  assert.equal(ns.json.copied.skippedTeachers, 1);
  const hr = await q(`SELECT class_no, homeroom_membership_id AS h FROM classroom WHERE term_id = $1 AND deleted_at IS NULL ORDER BY class_no`, [nt]);
  assert.equal(hr.length, 2);
  assert.equal(hr[0].h, null); // 1반 담임(전출)은 빈칸
  assert.equal(String(hr[1].h), String(stay)); // 2반 담임(재직)은 그대로
  const ld = await q(`SELECT membership_id, weekly_hours FROM teaching_load WHERE term_id = $1 AND deleted_at IS NULL`, [nt]);
  assert.deepEqual(ld.map((r) => [String(r.membership_id), r.weekly_hours]), [[String(stay), 3]]);
  const pn = await q(`SELECT target_id FROM pin WHERE term_id = $1 AND deleted_at IS NULL`, [nt]);
  assert.deepEqual(pn.map((r) => String(r.target_id)), [String(stay)]);
});
