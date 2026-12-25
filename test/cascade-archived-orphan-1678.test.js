// T-1678 — 나5: 보관 학기의 반은 지우기·미리보기 모두 거절(force 여도) · 나6: 되살릴 줄이 가리키는 반·선생님·교과가 지워져 있으면 그 줄은 남긴다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { PARENTS, inTx, preview, removeWithCascade, restoreBatch } from '../server/cascade.js';
import { t } from '../shared/text/index.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

// DB 없이: 찾은 대상이 보관 학기 반이면 미리보기·지우기가 쿼리를 더 하지 않고 409
const fakeDb = (row) => {
  const sqls = [];
  return { sqls, query: async (sql) => { sqls.push(sql); return { rows: [row] }; } };
};

test('보관 학기 반: 미리보기·지우기(force 여도) 409 · 묶음을 만들지 않는다', async () => {
  const row = { id: 7, label: '1학년 1반', term_id: 3, archived: true };
  const db1 = fakeDb(row);
  await assert.rejects(preview(db1, 1, 'classroom', 7), { status: 409, message: t('admin.cascade_err.archived_class') });
  assert.equal(db1.sqls.length, 1);
  const db2 = fakeDb(row);
  await assert.rejects(removeWithCascade(db2, 1, 'classroom', 7, null, true), { status: 409, message: t('admin.cascade_err.archived_class') });
  assert.ok(!db2.sqls.some((s) => /INSERT INTO delete_batch/.test(s)));
});

test('보관 학기 시간표는 그대로 되묻기(force 로 허용) — 반만 거절', async () => {
  const db = fakeDb({ id: 9, label: '시안', term_id: 3, archived: true });
  await assert.rejects(removeWithCascade(db, 1, 'timetable', 9, null, false), (e) => e.status === 409 && e.extra?.needConfirm === true);
});

test('되살리기 부모 조건: 시수 줄은 반·교과·선생님을, 고정 칸은 대상 종류별로 본다 · 앞날 조건은 안 붙는다', () => {
  const load = PARENTS.teaching_load.join('\n');
  for (const [table, col] of [['classroom', 'classroom_id'], ['subject', 'subject_id'], ['membership', 'membership_id'], ['membership', 'second_membership_id']]) {
    assert.ok(load.includes(`FROM ${table} p WHERE p.id = x.${col} AND p.deleted_at IS NOT NULL`), `${table}.${col}`);
  }
  assert.ok(PARENTS.pin.some((c) => c.startsWith(`target_kind = '반'`) && c.includes('FROM classroom p'))); // 문구-예외: 저장 값
  for (const list of Object.values(PARENTS)) for (const c of list) assert.ok(!c.includes('{TODAY}') && !c.includes('on_date'), c);
});

test('보관 학기 반: HTTP 미리보기·지우기(force) 모두 409 문구 · 예약은 그대로', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${orgA}`;
  const old = (await pool.query(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2025, 1, '보관') RETURNING id`, [orgA])).rows[0].id; // 문구-예외: 저장 값
  const oldClass = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,1) RETURNING id`, [orgA, old])).rows[0].id;
  const bk = (await pool.query(`INSERT INTO booking (org_id, special_room_id, on_date, period, membership_id, classroom_id) VALUES ($1,$2,'2099-03-02',2,$3,$4) RETURNING id`, [orgA, A.room, f.users.staffA.mid, oldClass])).rows[0].id;
  const pv = await c.call('GET', `${P}/delete-preview?kind=classroom&id=${oldClass}`);
  assert.equal(pv.status, 409);
  assert.equal(pv.json.error, t('admin.cascade_err.archived_class'));
  for (const q of ['', '?force=1']) {
    const del = await c.call('DELETE', `${P}/classrooms/${oldClass}${q}`);
    assert.equal(del.status, 409, q);
    assert.equal(del.json.error, t('admin.cascade_err.archived_class'));
  }
  const live = async (table, id) => (await pool.query(`SELECT deleted_at FROM ${table} WHERE id = $1`, [id])).rows[0].deleted_at;
  assert.equal(await live('booking', bk), null);
  assert.equal(await live('classroom', oldClass), null);
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM delete_batch WHERE org_id = $1`, [orgA])).rows[0].n, 0);
});

test('되살리기: 다른 묶음에서 지운 반을 가리키는 시수 줄은 남기고 알림 · 같은 묶음 부모는 산 것으로', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const staff = f.users.staffA.mid;
  const load = (await pool.query(`INSERT INTO teaching_load (org_id, term_id, classroom_id, subject_id, membership_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,2) RETURNING id`, [orgA, A.term, A.class, A.subject, staff])).rows[0].id;
  const del = async (kind, id) => inTx(pool, (x) => removeWithCascade(x, orgA, kind, id, null));
  const gone = async (table, id) => (await pool.query(`SELECT deleted_at FROM ${table} WHERE id = $1`, [id])).rows[0].deleted_at !== null;

  // 같은 묶음: 반을 지웠다 되살리면 시수 줄도 같이 산다(부모가 같은 묶음)
  const b0 = await del('classroom', A.class);
  assert.ok(await gone('teaching_load', load));
  const r0 = await inTx(pool, (x) => restoreBatch(x, orgA, b0.batchId));
  assert.equal(r0.skipped, undefined);
  assert.equal(await gone('teaching_load', load), false);

  // 교과 지우기(묶음 1: 시수 줄) → 반 지우기(묶음 2) → 묶음 1 되살리기
  const b1 = await del('subject', A.subject);
  assert.ok(await gone('teaching_load', load));
  const b2 = await del('classroom', A.class);
  const c = await f.as('adminA');
  const res = await c.call('POST', `/api/orgs/${orgA}/trash/${b1.batchId}/restore`, {});
  assert.equal(res.status, 200, JSON.stringify(res.json));
  assert.equal(res.json.skipped, 1);
  assert.equal(res.json.notice, t('admin.cascade_err.restore_orphan', { 수: 1 }));
  assert.equal(await gone('subject', A.subject), false, '교과는 산다');
  assert.ok(await gone('teaching_load', load), '지운 반을 가리키는 시수 줄은 남는다');

  // 반 묶음(2)을 되살려도 시수 줄은 묶음 1 시각이라 그대로 — 반만 산다
  const r2 = await inTx(pool, (x) => restoreBatch(x, orgA, b2.batchId));
  assert.equal(r2.skipped, undefined);
  assert.equal(await gone('classroom', A.class), false);
});
