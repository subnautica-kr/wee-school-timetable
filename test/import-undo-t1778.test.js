// T-1778 — 엑셀 반영 바닥(import.js) 묶음 ㄴ(판정 T-1776 8~13)
// 8 되돌리기가 지운 줄을 되살릴 때 같은 줄·지운 부모를 보고 건너뜀 · 23505 는 그 줄만 · 9 옛값이 지운 줄을 가리키면 그 칸은 둠
// 10 줄마다 DB 제약 오류는 그 줄만 failed · 11 새 줄 이름이 있는 이름과 같거나 한 글자 차이면 plan.similar · 12 이름 상한 50 · 13 hwpx 표 안의 표
import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { applyPlans, NAME_MAX, planSheet, readHwpx, rosterSpec, undoExcel } from '../server/export/import.js';
import { cleanupOrgs } from './sec-helpers.js';
import { HAS_DB } from './fixtures/school-env.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';

const hwpx = async (body) => {
  const z = new JSZip();
  z.file('mimetype', 'application/hwp+zip');
  z.file('Contents/section0.xml', `<hs:sec xmlns:hp="x" xmlns:hs="y">${body}</hs:sec>`);
  return z.generateAsync({ type: 'nodebuffer' });
};
const tc = (s) => `<hp:tc><hp:subList><hp:p><hp:run>${s}</hp:run></hp:p></hp:subList></hp:tc>`;

test('13 hwpx: <hp:t 속성> 꼴·안쪽 태그는 읽고, 표 안의 표는 400 안내', async () => {
  const flat = await readHwpx(await hwpx(`<hp:tbl><hp:tr>${tc('<hp:t>3</hp:t>')}${tc('<hp:t charPrIDRef="1">국<hp:tab/>어</hp:t>')}</hp:tr></hp:tbl>`));
  assert.deepEqual(flat, [['3', '국어']]);
  const inner = `<hp:tbl><hp:tr>${tc('<hp:t>안</hp:t>')}</hp:tr></hp:tbl>`;
  await assert.rejects(readHwpx(await hwpx(`<hp:tbl><hp:tr>${tc(inner)}${tc('<hp:t>밖</hp:t>')}</hp:tr></hp:tbl>`)), (e) => e.status === 400 && /표 안의 표/.test(e.message));
});

test('12 이름 상한은 명단 화면 길과 같은 50', () => {
  assert.equal(NAME_MAX, 50);
  assert.equal(rosterSpec.cols.find((c) => c.key === 'name').max, 50);
});

test('엑셀 바닥 묶음 ㄴ(DB)', { skip }, async (tt) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `uk1778${Date.now()}`;
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const orgId = Number((await one(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-학교`])).id);
  tt.after(async () => { await cleanupOrgs(pool, [orgId], tag); await pool.end(); });
  const id = async (sql, args) => Number((await one(sql, args)).id);
  const termId = await id(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const room = (g, c) => id(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, termId, g, c]);
  const person = (n) => id(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const tx = async (fn) => { const c = await pool.connect(); try { await c.query('BEGIN'); const r = await fn(c); await c.query('COMMIT'); return r; } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); } };

  await tt.test('8·9 되돌리기: 같은 줄·지운 부모·유일 충돌·지운 옛값은 건너뛰고 나머지는 되돌림', async () => {
    const c1 = await room(1, 1); const c2 = await room(1, 2); const c3 = await room(1, 3);
    const subj = await id(`INSERT INTO subject (org_id, name) VALUES ($1, '국어') RETURNING id`, [orgId]);
    const kim = await person('김선생'); const lee = await person('이선생');
    const load = (cid, who = lee) => id(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,4) RETURNING id`, [orgId, termId, who, subj, cid]);
    const pin = (cid) => id(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,'반',$3,1,1,'금지') RETURNING id`, [orgId, termId, cid]);
    const sr = (n) => id(`INSERT INTO special_room (org_id, name) VALUES ($1,$2) RETURNING id`, [orgId, n]);
    const dupLoad = await load(c1); const okLoad = await load(c2, kim); const dupPin = await pin(c1); const orphanPin = await pin(c3);
    const roomR = await sr('과학실'); const rule = await id(`INSERT INTO special_room_rule (org_id, special_room_id, subject_id) VALUES ($1,$2,$3) RETURNING id`, [orgId, roomR, subj]);
    const renamed = await sr('음악실');
    await pool.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [kim, c2]);

    // 엑셀 반영 흉내 — 지우기(deleted_at null → 시각) · 이름 바꾸기 · 담임 김 → 이
    const batch = await id(`INSERT INTO delete_batch (org_id, kind, target_id, label) VALUES ($1, 'excel', 0, 't1778') RETURNING id`, [orgId]);
    const item = (tb, rid, col, o, n) => pool.query(`INSERT INTO delete_batch_item (batch_id, table_name, row_id, column_name, old_value, new_value) VALUES ($1,$2,$3,$4,$5,$6)`, [batch, tb, rid, col, JSON.stringify(o), JSON.stringify(n)]);
    const del = async (tb, rid) => {
      const v = (await one(`UPDATE ${tb} SET deleted_at = now() WHERE id = $1 RETURNING deleted_at::text AS v`, [rid])).v;
      await item(tb, rid, 'deleted_at', null, v);
    };
    for (const [tb, rid] of [['teaching_load', dupLoad], ['teaching_load', okLoad], ['pin', dupPin], ['pin', orphanPin], ['special_room', roomR], ['special_room_rule', rule]]) await del(tb, rid);
    await pool.query(`UPDATE special_room SET name = '음악실2' WHERE id = $1`, [renamed]);
    await item('special_room', renamed, 'name', '음악실', '음악실2');
    await pool.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [lee, c2]);
    await item('classroom', c2, 'homeroom_membership_id', String(kim), String(lee));

    // 그 뒤 — 같은 시수 줄·같은 고정을 새로 넣음 · 1-3반을 지움 · 「음악실」을 새로 만듦 · 김선생을 지움
    await load(c1); await pin(c1);
    await pool.query(`UPDATE classroom SET deleted_at = now() WHERE id = $1`, [c3]);
    await sr('음악실');
    await pool.query(`UPDATE membership SET deleted_at = now() WHERE id = $1`, [kim]);

    const out = await tx((c) => undoExcel(c, orgId, batch));
    const alive = async (tb, rid) => (await one(`SELECT deleted_at IS NULL AS a FROM ${tb} WHERE id = $1`, [rid])).a;
    assert.equal(await alive('teaching_load', dupLoad), false, '같은 시수 줄이 새로 있으면 되살리지 않는다');
    assert.equal(await alive('pin', dupPin), false, '같은 고정이 새로 있으면 되살리지 않는다');
    assert.equal(await alive('pin', orphanPin), false, '가리키는 반이 지워졌으면 되살리지 않는다');
    assert.equal(await alive('special_room_rule', rule), true, '같은 묶음에서 방이 살아나면 규칙도 산다(기록은 거꾸로 읽는다)');
    assert.equal(await alive('special_room', roomR), true);
    assert.equal(await alive('teaching_load', okLoad), false, '김선생이 지워져 시수 줄도 부모 없음으로 둔다');
    assert.equal((await one(`SELECT name FROM special_room WHERE id = $1`, [renamed])).name, '음악실2', '유일 충돌은 그 줄만 두고 거래는 산다');
    assert.equal(Number((await one(`SELECT homeroom_membership_id AS h FROM classroom WHERE id = $1`, [c2])).h), lee, '옛 담임이 지워졌으면 지운 사람을 가리키게 두지 않는다');
    assert.deepEqual({ dup: out.dup, orphan: out.orphan, gone: out.gone, undone: out.undone }, { dup: 3, orphan: 2, gone: 1, undone: 2 });
    assert.ok(out.notice.includes('3줄은 그사이 같은 줄') && out.notice.includes('2줄은 딸린') && out.notice.includes('1칸은'), out.notice);
    assert.ok((await one(`SELECT restored_at FROM delete_batch WHERE id = $1`, [batch])).restored_at);
  });

  await tt.test('10 줄마다 DB 제약 오류는 그 줄만 failed(다른 줄은 들어감)', async () => {
    const spec = {
      table: 'pin', cols: [{ dbcols: ['weekday'] }], context: async () => ({}),
      insert: async (db, org, set) => Number((await db.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,'반',0,$3,7,'금지') RETURNING id`, [org, termId, set.weekday])).rows[0].id),
    };
    const out = await tx((c) => applyPlans(c, orgId, null, [{ sheet: '고정', spec, add: [{ line: 2, set: { weekday: 9 } }, { line: 3, set: { weekday: 2 } }], change: [], remove: [] }]));
    assert.equal(out.added, 1);
    assert.deepEqual(out.failed.map((f) => f.line), [2]);
    assert.match(out.failed[0].msg, /허용되지 않는 값/);
  });

  await tt.test('11 관리 번호 없이 이름을 고쳐 올리면 「혹시 같은 사람?」 쌍', async () => {
    await person('박영희');
    const head = rosterSpec.cols.map((c) => c.head);
    const plan = await planSheet(pool, orgId, rosterSpec, [head, ['박영히'], ['박영희', '없는담당']]);
    assert.ok(plan.add.some((x) => x.set.name === '박영히'));
    assert.ok(plan.add.some((x) => x.set.name === '박영희'), '담당이 달라 내용 맞춤이 빗나간 같은 이름도 새 줄');
    assert.deepEqual(plan.similar, [['박영희', '박영희'], ['박영히', '박영희']]);
  });
});
