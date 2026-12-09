// 시수표 「반 고르기」 양식 읽기(T-1446 · 4차 설계 2·4번) — 「주당 시수」 열 + 반 칸 ○(그 반 맡음) · 숫자(그 반만 그 시수) · 비움(안 맡음 = 지움)
// · 낱개 모으기 열: ○ = 켬 · 비움 = 끔 · 「일부」 = 손 안 댐 · 열 없음 = 손 안 댐 · 그 밖 = 그 칸만 오류
// · 주당 시수가 빈 가로줄에 ○ 가 있으면 그 가로줄만 오류 한 건 — 그 줄은 지우지도 넣지도 않는다
// · 반 칸이 다 빈 새 가로줄은 넣지 않고 알림 한 줄 · 옛 숫자 가로표(주당 시수·낱개 모으기 열 없음)는 그대로 읽힌다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planWide, planWideFile, applyWide, MARK } from '../server/export/loadsWide.js';
import { makeLoadsWide } from '../server/export/loadsWideTemplate.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });
const PICK_HEAD = () => [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), H('block_head'), H('gather_head'), C(1), C(2), C(3), H('all_head')];

test('반 칸 ○ 변형(순수): ○·O·o·◯·●·V·v·✓ 은 ○ 와 같다 · 그 밖은 아니다', () => {
  for (const s of ['○', 'O', 'o', '◯', '●', 'V', 'v', '✓']) assert.ok(MARK.test(s), s);
  for (const s of ['x', '예', '0', '1', '○○', '']) assert.ok(!MARK.test(s), s);
});

test('반 고르기 양식 반영', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'lwp');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자', '차카타']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const sub = {};
  for (const n of ['별보기', '물놀이', '흙빚기']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const load = (w, s, c, h, gather = false) => one(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`, [orgId, term, who[w], sub[s], c ? cls[c] : null, h, gather]);
  // 가나다·별보기·1학년: 1·2·3반 2시수 · 라마바·물놀이·2학년: 1반 켬 · 2반 끔(섞임 = 「일부」)
  const A1 = await load('가나다', '별보기', '1-1', 2);
  const A2 = await load('가나다', '별보기', '1-2', 2);
  const A3 = await load('가나다', '별보기', '1-3', 2);
  const B1 = await load('라마바', '물놀이', '2-1', 3, true);
  const B2 = await load('라마바', '물놀이', '2-2', 3, false);
  const S1 = await load('사아자', '흙빚기', '1-1', 1); // 주당 시수 빈 줄 시험 — 지워지면 안 된다
  const S2 = await load('사아자', '흙빚기', '1-2', 1);
  const live = async () => (await pool.query(`SELECT id, membership_id, subject_id, classroom_id, weekly_hours, gather_singles FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => ({ ...r, id: Number(r.id), classroom_id: r.classroom_id == null ? null : Number(r.classroom_id) }));
  const tx = async (fn) => { const c = await pool.connect(); try { await c.query('BEGIN'); const out = await fn(c); await c.query('COMMIT'); return out; } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); } };
  const before = await live();

  await tt.test('(가) 받은 꼴 그대로 — ○ 변형 일곱·숫자·「일부」 · 바뀜 0 · 지움 0', async () => {
    for (const m of ['O', 'o', '◯', '●', 'V', 'v', '✓']) {
      const rows = [PICK_HEAD(),
        ['가나다', '별보기', '1', '2', '', '', '○', m, '2', ''],
        ['라마바', '물놀이', '2', '3', '', H('some_mark'), m, '○', '', ''],
        ['사아자', '흙빚기', '1', '1', '', '', m, m, '', '']];
      const p = await planWide(pool, orgId, rows);
      assert.deepEqual([p.errors, p.add.length, p.change.length, p.remove.length, p.drop], [[], 0, 0, 0, 0], m);
      assert.equal(p.same.length, 7, m);
    }
  });

  await tt.test('(나) ○ = 주당 시수 · 숫자 = 그 반만 · 비움 = 지움(수를 센다) · 낱개 모으기 ○ = 모두 켬', async () => {
    const rows = [PICK_HEAD(),
      ['가나다', '별보기', '1', '4', '', '○', '○', '', '1', '']];
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual(p.errors, []);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[A1, { weekly_hours: 4, gather_singles: true }], [A3, { weekly_hours: 1, gather_singles: true }]]);
    assert.deepEqual([p.remove.map((x) => x.id), p.drop], [[A2], 1]);
  });

  await tt.test('(다) 낱개 모으기: 비움 = 모두 끔 · 「일부」 = 그대로 · 그 밖 = 그 칸만 오류(시수는 들인다)', async () => {
    let p = await planWide(pool, orgId, [PICK_HEAD(), ['라마바', '물놀이', '2', '3', '', '', '○', '○', '', '']]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[B1, { gather_singles: false }]]);
    p = await planWide(pool, orgId, [PICK_HEAD(), ['라마바', '물놀이', '2', '5', '', H('some_mark'), '○', '○', '', '']]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[B1, { weekly_hours: 5 }], [B2, { weekly_hours: 5 }]]);
    p = await planWide(pool, orgId, [PICK_HEAD(), ['라마바', '물놀이', '2', '5', '', '반쯤', '○', '○', '', '']]);
    assert.deepEqual(p.errors.map((e) => [e.line, e.col, e.key]), [[2, 6, 'gather']]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[B1, { weekly_hours: 5 }], [B2, { weekly_hours: 5 }]]);
  });

  await tt.test('(라) 주당 시수가 빈 가로줄에 ○ — 그 가로줄만 오류 한 건 · 그 줄은 안 지운다 · 다른 줄은 들어간다', async () => {
    const rows = [PICK_HEAD(),
      ['사아자', '흙빚기', '1', '', '', '', '○', '○', '', ''], // 오류 — 1-3 빈칸이어도 지움 아님
      ['가나다', '별보기', '1', '3', '', '', '○', '○', '○', '']];
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual(p.errors.map((e) => [e.line, e.col, e.key]), [[2, 4, 'hours']]);
    assert.deepEqual(p.change.map((x) => x.id), [A1, A2, A3]);
    assert.deepEqual([p.remove.length, p.drop], [0, 0]);
    assert.ok(!p.same.includes(S1) && !p.change.some((x) => [S1, S2].includes(x.id)));
    // 숫자 칸이 섞여도 그 가로줄은 통째로 안 건드린다
    const q = await planWide(pool, orgId, [PICK_HEAD(), ['사아자', '흙빚기', '1', '', '', '', '○', '5', '', '']]);
    assert.deepEqual([q.errors.length, q.change.length, q.remove.length, q.add.length], [1, 0, 0, 0]);
  });

  await tt.test('(마) 반 칸이 다 빈 가로줄 — 새 줄이면 안 넣고 알림 한 줄 · 있는 줄이면 지움으로 센다', async () => {
    const rows = [PICK_HEAD(),
      ['차카타', '별보기', '2', '2', '', '', '', '', '', ''], // 새 줄
      ['사아자', '흙빚기', '1', '1', '', '', '', '', '', '']]; // 있는 줄 — 1·2반 지움
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual([p.errors, p.add.length], [[], 0]);
    assert.deepEqual(p.notes.map((n) => [n.line, n.msg]), [[2, H('no_class')]]);
    assert.deepEqual([p.remove.map((x) => x.id).sort((a, b) => a - b), p.drop], [[S1, S2], 2]);
  });

  await tt.test('(바) 낱개 모으기 열이 없으면 손 안 댄다 · 새 줄 넣기도 반영된다', async () => {
    const head = [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), C(1), C(2)];
    const p = await planWide(pool, orgId, [head, ['라마바', '물놀이', '2', '3', '○', '○'], ['차카타', '흙빚기', '2', '2', '○', '']]);
    assert.deepEqual([p.errors, p.change.length, p.same.length], [[], 0, 2]);
    assert.deepEqual(p.add.map((x) => [x.set.membership_id, x.set.classroom_id, x.set.weekly_hours, 'gather_singles' in x.set]), [[who['차카타'], cls['2-1'], 2, false]]);
    const done = await tx((c) => applyWide(c, orgId, null, p));
    assert.deepEqual([done.added, done.failed.length], [1, 0]);
    const row = (await live()).find((r) => r.membership_id === String(who['차카타']) || Number(r.membership_id) === who['차카타']);
    assert.deepEqual([row.weekly_hours, row.gather_singles], [2, false]);
    await pool.query(`UPDATE teaching_load SET deleted_at = now() WHERE id = $1`, [row.id]);
  });

  await tt.test('(사) 옛 숫자 가로표(0.3.15 꼴) — 주당 시수·낱개 모으기 열 없이 숫자 칸 그대로 · 낱개 모으기 안 건드림 · ○ 는 그 가로줄 오류', async () => {
    const old = [H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head'), H('second_head'), H('second_hours_head'), H('room_head'), H('room_hours_head'), C(1), C(2), C(3), H('all_head')];
    const p = await planWide(pool, orgId, [old,
      ['라마바', '물놀이', '2', '', '', '', '', '', '3', '3', '', ''],
      ['가나다', '별보기', '1', '', '', '', '', '', '2', '', '5', '']]);
    assert.equal(p.form, 'wide');
    assert.deepEqual(p.errors, []);
    assert.deepEqual(p.same.sort((a, b) => a - b), [A1, B1, B2]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[A3, { weekly_hours: 5 }]]);
    assert.deepEqual(p.remove.map((x) => x.id), [A2]);
    assert.deepEqual(p.notes, []);
    const q = await planWide(pool, orgId, [old, ['라마바', '물놀이', '2', '', '', '', '', '', '○', '', '', '']]);
    assert.deepEqual([q.errors.length, q.change.length, q.remove.length], [1, 0, 0]);
  });

  await tt.test('(자) 내려받은 파일(makeLoadsWide) 그대로 올리면 바뀜 0 · 지움 0 · 「전체 시수」(보기용)는 안 읽고 학교 전체 줄은 「주당 시수」로 읽는다', async () => {
    const E = await load('차카타', '물놀이', null, 4, true); // 학교 전체 줄
    const p = await planWideFile(pool, orgId, await makeLoadsWide(pool, orgId));
    assert.deepEqual([p.errors, p.notes, p.add.length, p.change.length, p.remove.length, p.drop], [[], [], 0, 0, 0, 0]);
    assert.deepEqual(p.same.sort((a, b) => a - b), [A1, A2, A3, B1, B2, S1, S2, E]);
    // 학교 전체 줄의 「주당 시수」를 비우면 그 줄만 지움으로 센다(「전체 시수」 칸 값은 안 읽는다)
    const q = await planWide(pool, orgId, [PICK_HEAD(), ['차카타', '물놀이', '', '', '', '', '', '', '', '4']]);
    assert.deepEqual([q.errors, q.add.length, q.remove.map((x) => x.id)], [[], 0, [E]]);
    await pool.query(`UPDATE teaching_load SET deleted_at = now() WHERE id = $1`, [E]);
  });

  await tt.test('(아) 지금까지 시험이 자료를 바꾸지 않았다', async () => {
    assert.deepEqual(await live(), before);
  });
});
