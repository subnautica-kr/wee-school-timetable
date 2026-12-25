// 시수표 「반 고르기」 양식 왕복·옛 파일 시험(T-1448 · 4차 설계 2·4번) — 쓰기(T-1447 loadsWideTemplate.js)와 읽기(T-1446 loadsWide.js)가 맞물리는지 못박는다.
// ① 내려받아 그대로 올림 = 바뀜 0 · 지움 0 ② 「일부」 줄은 올려도 반마다 값 그대로 ③ 0.3.15 가로표 꼴 파일 = 0.3.15 코드가 읽은 결과 ④ 반 고르기로 올린 것 = 한 줄 한 반으로 올린 것. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planWide, applyWide } from '../server/export/loadsWide.js';
import { makeLoadsWide } from '../server/export/loadsWideTemplate.js';
import { readWorkbook, planSheet } from '../server/export/import.js';
import { loadsSpec, LOAD_TEMPLATE_HEADER } from '../server/export/loadsImport.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });

// 학교 틀(학년별 반 수가 다르다: 1학년 3반 · 2학년 2반 · 3학년 1반) — loads=false 면 시수 없이 명단·교과·반만
async function seed(env, { loads = true } = {}) {
  const { pool, orgId } = env;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [3, 1]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const sub = {};
  for (const n of ['별보기', '물놀이', '노래', '흙빚기']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const room = await one(`INSERT INTO special_room (org_id, name) VALUES ($1, '달방') RETURNING id`, [orgId]);
  const load = (w, s, c, h, x = {}) => one(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
    [orgId, term, who[w], sub[s], c ? cls[c] : null, h, x.block ?? 1, x.second ? who[x.second] : null, x.second_hours ?? null, x.room ?? null, x.room_hours ?? null, x.g ?? false]);
  const ids = {};
  if (loads) {
    ids.a11 = await load('가나다', '별보기', '1-1', 2, { g: true }); // 한 학년 안에서 반마다 시수 다르고 낱개 모으기도 섞임 → 시수 2·2·3 / 「일부」
    ids.a12 = await load('가나다', '별보기', '1-2', 2);
    ids.a13 = await load('가나다', '별보기', '1-3', 3);
    await load('가나다', '별보기', '2-1', 1, { g: true }); await load('가나다', '별보기', '2-2', 1, { g: true }); // 모두 켬 → ○
    await load('가나다', '물놀이', null, 2); // 학교 전체 줄
    for (const c of ['1-1', '1-2', '1-3']) await load('라마바', '노래', c, 2, { block: 2, second: '사아자', second_hours: 1, room, room_hours: 1 }); // 줄 값 모두
    await load('사아자', '흙빚기', '3-1', 1); // 한 학년만 맡은 전담 · 한 반 학년
    await load('사아자', '노래', '2-1', 0); // 시수 0 칸
  }
  return { ...env, term, cls, who, sub, room, ids };
}
const live = async (pool, orgId) => (await pool.query(`SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block, gather_singles, second_membership_id, second_hours, special_room_id, room_hours FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows;
const tx = async (pool, fn) => { const c = await pool.connect(); try { await c.query('BEGIN'); const out = await fn(c); await c.query('COMMIT'); return out; } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); } };
const wideRows = async (pool, orgId) => (await readWorkbook(await makeLoadsWide(pool, orgId)))[H('sheet')];
const zero = (p) => [p.errors, p.add.length, p.change.length, p.remove.length, p.drop];

// 0.3.15 코드(aa66d92 loadsWide.js)가 (다)의 학교·파일을 읽은 결과 — 위 주석대로 얻은 고정값. gather_singles 는 옛 코드가 안 다뤄 undefined(=null 로 찍힘)
const OLD_RESULT = JSON.parse('{"add":[[5,"1-1",1,1,null],[5,"1-2",2,1,null]],"change":[[2,{"weekly_hours":4}],[3,{"weekly_hours":3}]],"remove":1,"same":3,"drop":1,"errors":[],"untouched":{"lines":0,"rows":0}}');

test('반 고르기 양식 왕복 · 옛 파일', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const env = await seed(await setupSchoolEnv(tt, 'lwrt'));
  const { pool, orgId } = env;
  const before = await live(pool, orgId);

  await tt.test('(가) 내려받아 그대로 올림 = 바뀜 0 · 지움 0 · 시수표 줄 모두 같음', async () => {
    const rows = await wideRows(pool, orgId);
    assert.ok(rows[0].includes(H('hours_head')) && rows.length > 5, '새 양식');
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual(zero(p), [[], 0, 0, 0, 0]);
    assert.equal(p.same.length, before.length, '모든 줄이 「같음」');
    assert.deepEqual([p.untouched.lines, p.untouched.rows], [0, 0]);
  });

  await tt.test('(나) 「일부」 줄 — 올려서 반영해도 반마다 낱개 모으기 값 그대로', async () => {
    const rows = await wideRows(pool, orgId);
    const mixed = rows.find((r, i) => i && r[0] === '가나다' && r[1] === '별보기' && String(r[2]) === '1');
    assert.equal(mixed[5], H('some_mark'), '섞인 줄은 「일부」');
    const p = await planWide(pool, orgId, rows);
    await tx(pool, (c) => applyWide(c, orgId, null, p));
    assert.deepEqual(await live(pool, orgId), before);
    const g = (await live(pool, orgId)).filter((r) => [env.ids.a11, env.ids.a12, env.ids.a13].includes(Number(r.id))).map((r) => r.gather_singles);
    assert.deepEqual(g, [true, false, false]);
  });

  await tt.test('(나2) 그 줄 시수만 고쳐 올려도 「일부」면 낱개 모으기는 안 건드린다', async () => {
    const rows = (await wideRows(pool, orgId)).map((r) => r.slice());
    const i = rows.findIndex((r, k) => k && r[0] === '가나다' && r[1] === '별보기' && String(r[2]) === '1');
    rows[i][3] = '4'; // 주당 시수 2 → 4 (○ 칸 둘이 바뀜 · 숫자 3 칸은 그대로)
    const p = await planWide(pool, orgId, rows);
    assert.equal(p.errors.length, 0);
    assert.ok(p.change.length === 2 && p.change.every((x) => !('gather_singles' in x.set)), JSON.stringify(p.change));
  });

  // ③ 0.3.15 가로표(aa66d92 의 loadsWideTemplate.js 가 쓰던 꼴: 선생님·교과·학년·연강·둘째·함께·특별실·특별실 시수·숫자 반 칸·전체 시수 — 「주당 시수」·「낱개 모으기」 열 없음).
  // 고정값은 aa66d92 의 loadsWide.js 를 server/export 에 임시로 꺼내 같은 학교·같은 파일을 읽혀 얻었다(임시 파일은 지웠다).
  await tt.test('(다) 0.3.15 가로표 파일 → 0.3.15 코드가 읽은 결과와 같다(낱개 모으기는 안 건드림)', async () => {
    const env2 = await seed(await setupSchoolEnv(tt, 'lwrt2'), { loads: false });
    const p2 = env2.pool; const o2 = env2.orgId;
    const ld = (w, s, c, h, g = false) => p2.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [o2, env2.term, env2.who[w], env2.sub[s], c ? env2.cls[c] : null, h, g]);
    await ld('가나다', '별보기', '1-1', 2, true); await ld('가나다', '별보기', '1-2', 2); await ld('가나다', '별보기', '1-3', 3);
    await ld('라마바', '물놀이', null, 2);
    await ld('가나다', '노래', '2-1', 1); await ld('가나다', '노래', '2-2', 1);
    const OLD = [H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head'), H('second_head'), H('second_hours_head'), H('room_head'), H('room_hours_head'), C(1), C(2), C(3), H('all_head')];
    const rows = [OLD,
      ['가나다', '별보기', 1, '', '', '', '', '', 2, 2, 4, ''], // 1-3 시수 3 → 4
      ['라마바', '물놀이', '', '', '', '', '', '', '', '', '', 3], // 학교 전체 줄 2 → 3 (「전체 시수」 칸)
      ['가나다', '노래', 2, '', '', '', '', '', 1, '', '', ''], // 2-2 빈칸 = 지움
      ['라마바', '흙빚기', 1, '', '', '', '', '', 1, 2, '', '']]; // 새 두 칸
    const p = await planWide(p2, o2, rows);
    const room = (id) => { const c = Object.entries(env2.cls).find(([, v]) => v === Number(id)); return c?.[0] ?? null; };
    const got = {
      add: p.add.map((x) => [x.line, room(x.set.classroom_id), x.set.weekly_hours, x.set.block, x.set.gather_singles]),
      change: p.change.map((x) => [x.line, x.set]),
      remove: p.remove.length, same: p.same.length, drop: p.drop, errors: p.errors, untouched: p.untouched,
    };
    assert.deepEqual(JSON.parse(JSON.stringify(got)), OLD_RESULT, JSON.stringify(got));
  });

  // ④ 같은 학교(명단·교과·반만 있고 시수 없음)에 반 고르기 양식과 한 줄 한 반 양식을 각각 올린 계획의 줄 수·시수 합이 같다
  await tt.test('(라) 반 고르기로 올린 것 = 한 줄 한 반으로 올린 것(줄 수 · 시수 합)', async () => {
    const empty = await seed(await setupSchoolEnv(tt, 'lwrt3'), { loads: false });
    const rows = await wideRows(pool, orgId);
    const w = await planWide(empty.pool, empty.orgId, rows);
    assert.deepEqual(w.errors, []);
    const name = (id) => (await_name.get(Number(id)));
    const await_name = new Map(Object.entries(env.who).map(([n, id]) => [id, n]));
    const subName = new Map(Object.entries(env.sub).map(([n, id]) => [id, n]));
    const roomNo = new Map(Object.entries(env.cls).map(([k, id]) => [id, k.split('-')]));
    const tall = [LOAD_TEMPLATE_HEADER.slice(), ...before.map((r) => {
      const c = roomNo.get(Number(r.classroom_id));
      return [name(r.membership_id), subName.get(Number(r.subject_id)), c ? c[0] : '', c ? `${c[0]}-${c[1]}` : '', r.weekly_hours, r.block > 1 ? r.block : '', '', ''];
    })];
    const v = await planSheet(empty.pool, empty.orgId, loadsSpec, tall);
    assert.deepEqual(v.errors, []);
    const total = (p) => [p.add.length, p.add.reduce((a, x) => a + x.set.weekly_hours, 0)];
    assert.deepEqual(total(w), total(v));
    assert.deepEqual(total(w), [before.length, before.reduce((a, r) => a + r.weekly_hours, 0)]);
  });

  // ⑤ 진도 맞춤 칸(T-1619) — 낱개 모으기와 같은 규칙: ○ = 그 가로줄 모두 켬 · 비움 = 모두 끔 · 「일부」 = 손 안 댐 · 열 없는 옛 파일 = 손 안 댐
  const syncOf = async () => new Map((await pool.query(`SELECT id, sync_progress FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows.map((r) => [Number(r.id), r.sync_progress]));
  const lineOf = (rows, w, s, g) => rows.findIndex((r, i) => i && r[0] === w && r[1] === s && String(r[2]) === String(g));
  await tt.test('(마) 진도 맞춤 왕복 — 내려받은 값이 ○·일부·비움으로 나오고, 고쳐 올리면 그 값이 들어간다', async () => {
    const g2 = (await pool.query(`SELECT id FROM teaching_load WHERE org_id = $1 AND membership_id = $2 AND subject_id = $3 AND classroom_id = ANY($4) AND deleted_at IS NULL`, [orgId, env.who['가나다'], env.sub['별보기'], [env.cls['2-1'], env.cls['2-2']]])).rows.map((r) => Number(r.id));
    await pool.query(`UPDATE teaching_load SET sync_progress = true WHERE id = ANY($1)`, [[...g2, env.ids.a11]]); // 2학년 모두 켬 · 1학년은 1반만
    const rows = (await wideRows(pool, orgId)).map((r) => r.slice());
    const sc = rows[0].indexOf(H('sync_head'));
    assert.ok(sc > 0, '진도 맞춤 칸이 있다');
    const i1 = lineOf(rows, '가나다', '별보기', 1); const i2 = lineOf(rows, '가나다', '별보기', 2); const ir = lineOf(rows, '라마바', '노래', 1);
    assert.deepEqual([rows[i2][sc], rows[i1][sc], rows[ir][sc]], ['○', H('some_mark'), '']);
    // 그대로 올림 = 바뀜 0
    assert.deepEqual(zero(await planWide(pool, orgId, rows)), [[], 0, 0, 0, 0]);
    // 2학년 줄 비움(끔) · 라마바 노래 1학년 ○(켬) · 「일부」 줄은 그대로
    rows[i2][sc] = ''; rows[ir][sc] = '○';
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual(p.errors, []);
    assert.equal(p.change.length, 5, JSON.stringify(p.change));
    assert.ok(p.change.every((x) => Object.keys(x.set).join() === 'sync_progress'), JSON.stringify(p.change));
    await tx(pool, (c) => applyWide(c, orgId, null, p));
    const after = await syncOf();
    assert.deepEqual(g2.map((id) => after.get(id)), [false, false]);
    assert.deepEqual([env.ids.a11, env.ids.a12, env.ids.a13].map((id) => after.get(id)), [true, false, false], '「일부」 줄은 반마다 그대로');
    const ra = (await pool.query(`SELECT sync_progress FROM teaching_load WHERE org_id = $1 AND membership_id = $2 AND subject_id = $3 AND deleted_at IS NULL`, [orgId, env.who['라마바'], env.sub['노래']])).rows.map((r) => r.sync_progress);
    assert.deepEqual(ra, [true, true, true]);
    // 못 읽는 글자 = 그 칸만 오류
    rows[ir][sc] = '켬';
    const bad = await planWide(pool, orgId, rows);
    assert.ok(bad.errors.some((e) => e.key === 'sync' && e.col === sc + 1), JSON.stringify(bad.errors));
  });

  await tt.test('(바) 진도 맞춤 칸이 없는 옛 양식 — 깨지지 않고 진도 맞춤 값은 안 건드린다', async () => {
    const was = await syncOf();
    const full = await wideRows(pool, orgId);
    const sc = full[0].indexOf(H('sync_head'));
    const rows = full.map((r) => r.filter((_, k) => k !== sc)); // 칸만 뺀 옛 꼴
    assert.ok(!rows[0].includes(H('sync_head')));
    assert.deepEqual(zero(await planWide(pool, orgId, rows)), [[], 0, 0, 0, 0], '그대로 올림 = 바뀜 0');
    const i = lineOf(rows, '라마바', '노래', 1);
    rows[i][3] = '3'; // 시수만 고침
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual(p.errors, []);
    assert.ok(p.change.length > 0 && p.change.every((x) => !('sync_progress' in x.set)), JSON.stringify(p.change));
    await tx(pool, (c) => applyWide(c, orgId, null, p));
    assert.deepEqual(await syncOf(), was, '진도 맞춤 값 그대로');
  });
});
