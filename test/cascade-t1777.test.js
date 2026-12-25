// T-1777 — 판정 T-1776 묶음 ㄱ(cascade.js 1~6번): 못 살린 줄이 남으면 묶음을 닫지 않는다 · 대상 자신이 못 살면 409 ·
// 지난 날짜 기록은 부모 없이도 되살린다 · 보관 학기 시간표를 되묻고 지우면 칸도 같이 · 시수 줄 겹침 · 선생님 칸 되돌림 알림
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { clearTerm, inTx, preview, removeWithCascade, restoreBatch } from '../server/cascade.js';
import { t } from '../shared/text/index.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

const tools = (pool, orgA) => ({
  del: (kind, id, force = false) => inTx(pool, (x) => removeWithCascade(x, orgA, kind, id, null, force)),
  restore: (bid) => inTx(pool, (x) => restoreBatch(x, orgA, bid)),
  gone: async (table, id) => (await pool.query(`SELECT deleted_at FROM ${table} WHERE id = $1`, [id])).rows[0].deleted_at !== null,
  closed: async (bid) => (await pool.query(`SELECT restored_at FROM delete_batch WHERE id = $1`, [bid])).rows[0].restored_at !== null,
});
const addLoad = async (pool, orgA, A, mid) => (await pool.query(`INSERT INTO teaching_load (org_id, term_id, classroom_id, subject_id, membership_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,2) RETURNING id`, [orgA, A.term, A.class, A.subject, mid])).rows[0].id;

test('1번: 대상 시수 줄이 지운 반에 걸리면 409 · 묶음은 열린 채 · 반을 되살린 뒤 다시 되살린다', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const x = tools(pool, orgA);
  const load = await addLoad(pool, orgA, A, f.users.staffA.mid);
  const b1 = await x.del('teaching_load', load);
  const b2 = await x.del('classroom', A.class);
  await assert.rejects(x.restore(b1.batchId), { status: 409, message: t('admin.cascade_err.restore_parent_first', { 이름: b1.label }) });
  assert.equal(await x.closed(b1.batchId), false, '묶음은 안 닫힌다');
  assert.ok(await x.gone('teaching_load', load));
  await x.restore(b2.batchId);
  const r = await x.restore(b1.batchId);
  assert.equal(r.restored, 1);
  assert.equal(r.skipped, undefined);
  assert.equal(await x.gone('teaching_load', load), false);
  assert.equal(await x.closed(b1.batchId), true);
});

test('2번: 딸린 줄 일부만 못 살리면 「일부 되살림」으로 열어 두고 · 다시 누르면 남은 줄만 산다', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const x = tools(pool, orgA);
  const load = await addLoad(pool, orgA, A, f.users.staffA.mid);
  const b1 = await x.del('subject', A.subject);
  const b2 = await x.del('classroom', A.class);
  const r1 = await x.restore(b1.batchId);
  assert.equal(r1.skipped, 1);
  assert.equal(r1.partial, true);
  assert.equal(r1.notice, t('admin.cascade_err.restore_orphan', { 수: 1 }));
  assert.equal(await x.gone('subject', A.subject), false);
  assert.equal(await x.closed(b1.batchId), false, '일부 되살림은 안 닫힌다');
  await x.restore(b2.batchId);
  const r2 = await x.restore(b1.batchId);
  assert.equal(r2.skipped, undefined);
  assert.equal(r2.restored, 1, '남은 시수 줄 하나만');
  assert.equal(await x.gone('teaching_load', load), false);
  assert.equal(await x.closed(b1.batchId), true);
  await assert.rejects(x.restore(b1.batchId), { status: 409, message: t('admin.cascade_err.already_restored') });
});

test('3번: 학기 비우기를 되살리면 지운 선생님을 가리키는 지난 보결은 산다 · 앞날 줄은 여전히 거른다', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const x = tools(pool, orgA);
  const staff = f.users.staffA.mid;
  const past = (await pool.query(`INSERT INTO substitute (org_id, term_id, classroom_id, absent_membership_id, on_date, period) VALUES ($1,$2,$3,$4,'2020-03-02',1) RETURNING id`, [orgA, A.term, A.class, staff])).rows[0].id;
  await x.del('membership', staff);
  assert.equal(await x.gone('substitute', past), false, '지난 보결은 선생님을 지워도 남는다');
  const label = (await pool.query(`SELECT year || '년 ' || semester || '학기' AS l FROM term WHERE id = $1`, [A.term])).rows[0].l; // 문구-예외: 시험 확인 글자
  const cb = await inTx(pool, (c) => clearTerm(c, orgA, A.term, 'classes', label, null));
  assert.ok(await x.gone('substitute', past));
  const r = await x.restore(cb.batchId);
  assert.equal(r.skipped, undefined, JSON.stringify(r));
  assert.equal(await x.gone('substitute', past), false, '지난 기록은 부모 없이도 되살린다');
});

test('4번: 보관 학기 시간표를 되묻고 지우면 칸도 같이 지우고 · 미리보기도 센다', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, orgA } = f;
  const x = tools(pool, orgA);
  const old = (await pool.query(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2025, 1, '보관') RETURNING id`, [orgA])).rows[0].id; // 문구-예외: 저장 값
  const cls = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,1) RETURNING id`, [orgA, old])).rows[0].id;
  const ttId = (await pool.query(`INSERT INTO timetable (org_id, term_id, name) VALUES ($1,$2,'옛 시안') RETURNING id`, [orgA, old])).rows[0].id;
  const cell = (await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period) VALUES ($1,$2,$3,1,1) RETURNING id`, [orgA, ttId, cls])).rows[0].id;
  const pv = await preview(pool, orgA, 'timetable', ttId);
  assert.equal(pv.effects.find((e) => e.table === 'cell')?.count, 1);
  const b = await x.del('timetable', ttId, true);
  assert.ok(await x.gone('cell', cell), '보관 학기 칸도 같이 지운다');
  await inTx(pool, (c) => restoreBatch(c, orgA, b.batchId, true)); // 보관 학기 되살리기도 되묻기 뒤 force
  assert.equal(await x.gone('cell', cell), false);
});

test('5번: 시수 줄을 지우고 같은 줄을 새로 넣었으면 되살리기 409(두 줄 안 됨)', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const x = tools(pool, orgA);
  const load = await addLoad(pool, orgA, A, f.users.staffA.mid);
  const b = await x.del('teaching_load', load);
  await addLoad(pool, orgA, A, f.users.staffA.mid);
  await assert.rejects(x.restore(b.batchId), { status: 409, message: t('admin.cascade_err.restore_load', { 이름: b.label }) });
  assert.ok(await x.gone('teaching_load', load));
  assert.equal(await x.closed(b.batchId), false);
});

test('6번: 선생님을 되살려 칸에 도로 넣을 때 확정본 칸·같은 교시 겹침을 알린다', { skip }, async (tt) => {
  const f = await setup(tt);
  const { pool, A, orgA } = f;
  const x = tools(pool, orgA);
  const staff = f.users.staffA.mid;
  const cls2 = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,1,2) RETURNING id`, [orgA, A.term])).rows[0].id;
  await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id) VALUES ($1,$2,$3,1,1,$4)`, [orgA, A.tt, A.class, staff]);
  const b = await x.del('membership', staff);
  await pool.query(`UPDATE timetable SET status = '확정' WHERE id = $1`, [A.tt]); // 문구-예외: 저장 값
  const r0 = await inTx(pool, async (c) => {
    // 그사이 같은 교시 다른 반 칸에 같은 선생님이 들어간 꼴(지운 줄 id 를 그대로 넣는다)
    await c.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, membership_id) VALUES ($1,$2,$3,1,1,$4)`, [orgA, A.tt, cls2, staff]);
    return restoreBatch(c, orgA, b.batchId);
  });
  assert.equal(r0.skipped, undefined);
  assert.equal(r0.notice, [t('admin.cascade_err.restore_confirmed', { 수: 1 }), t('admin.cascade_err.restore_clash', { 수: 1 })].join(' '));
  assert.equal(await x.closed(b.batchId), true);
});
