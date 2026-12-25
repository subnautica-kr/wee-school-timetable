// 시수표 가로표 풀이·반영(T-1380w · 3차 설계 7번) — 줄 = 선생님·교과·학년, 열 = 반, 칸 = 주당 시수.
// 칸을 「선생님·교과·반」으로 지금 줄과 맞댄다 · 같은 칸 두 줄은 그 칸만 오류 · 빈 반 칸 = 지움(수를 센다) · 파일에 없는 줄은 그대로(수를 센다)
// · 「한 줄 한 반」 세로 꼴도 읽는다 · 처음 보는 이름은 newNames·addNames 로 만든다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { wideCols, findHead, planWide, planWideFile, applyWide } from '../server/export/loadsWide.js';
import { newNames, addNames } from '../server/export/loadsImport.js';
import { undoExcel } from '../server/export/import.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });
const WIDE_HEAD = () => [H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head'), C(1), C(2), C(3), H('all_head')];
const TALL_HEAD = () => [t('school.excel_loads.teacher_head'), t('school.excel_loads.subject'), t('school.excel_loads.classroom_head'), t('school.excel_loads.hours'), t('school.excel.remove_name')];

test('머리줄(순수): 반 열이 있으면 가로표 · 없으면 세로 꼴 · 제목 줄 아래 머리도 찾는다', () => {
  const w = wideCols(WIDE_HEAD());
  assert.equal(w.wide, true);
  assert.deepEqual(w.classCols.map((c) => [c.at, c.no]), [[4, 1], [5, 2], [6, 3]]);
  assert.deepEqual([w.cols.teacher, w.cols.subject, w.cols.grade, w.cols.block, w.cols.all, w.cols.room], [0, 1, 2, 3, 7, -1]);
  const v = wideCols(TALL_HEAD());
  assert.equal(v.wide, false);
  assert.deepEqual([v.cols.classroom, v.cols.hours, v.cols.remove], [2, 3, 4]);
  assert.equal(findHead([['제목'], [], WIDE_HEAD()]), 2);
  assert.equal(findHead([['아무것'], ['없음']]), -1);
});

test('가로표 반영', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId } = await setupSchoolEnv(tt, 'lw');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const sub = {};
  for (const n of ['별보기', '물놀이']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const load = (w, s, c, h) => one(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`, [orgId, term, who[w], sub[s], c ? cls[c] : null, h]);
  const A = await load('가나다', '별보기', '1-1', 2);
  const B = await load('가나다', '별보기', '1-2', 3);
  const Cc = await load('가나다', '별보기', '1-3', 1);
  const D = await load('라마바', '물놀이', '2-1', 2); // 파일에 없는 줄
  const E = await load('가나다', '물놀이', null, 1); // 학교 전체 줄
  const F = await load('사아자', '별보기', '1-1', 2); // 같은 열쇠 두 줄(DB 에 유일 제약이 없다)
  const G = await load('사아자', '별보기', '1-1', 2);
  const live = async () => (await pool.query(`SELECT id, membership_id, subject_id, classroom_id, weekly_hours, block FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => ({ ...r, id: Number(r.id) }));
  const tx = async (fn) => { const c = await pool.connect(); try { await c.query('BEGIN'); const out = await fn(c); await c.query('COMMIT'); return out; } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); } };

  await tt.test('(가) 가로표: 고침·넣음·같음 · 빈 칸은 지움으로 센다 · 같은 칸 두 줄은 그 칸만 오류 · 두 줄 자료 칸은 못 고침 · 없는 줄은 그대로', async () => {
    const rows = [WIDE_HEAD(),
      ['가나다', '별보기', '1', '', '4', '', '1', ''], // 1-1 고침 · 1-2 비움 = 지움 · 1-3 같음
      ['가나다', '물놀이', '', '', '', '', '', '1'], // 학교 전체 줄 같음
      ['사아자', '별보기', '1', '', '5', '', '', ''], // 지금 자료가 두 줄 — 그 칸만 오류
      ['라마바', '별보기', '1', '', '', '2', '', ''], // 2반 — 아래 줄과 겹침
      ['라마바', '별보기', '1', '2', '2', '3', '', ''], // 1반 넣음(연강 2 ≤ 주당 2) · 2반 겹침
    ];
    const p = await planWide(pool, orgId, rows);
    assert.equal(p.form, 'wide');
    assert.deepEqual(p.errors.map((e) => [e.line, e.col, e.key]).sort(), [[4, 5, 'cell'], [5, 6, 'cell'], [6, 6, 'cell']]);
    assert.match(p.errors.find((e) => e.line === 5).msg, /6/);
    assert.deepEqual(p.add.map((x) => [x.line, x.set.membership_id, x.set.classroom_id, x.set.weekly_hours, x.set.block]), [[6, who['라마바'], cls['1-1'], 2, 2]]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[A, { weekly_hours: 4 }]]);
    assert.deepEqual(p.same.sort((a, b) => a - b), [Cc, E]);
    assert.deepEqual(p.remove.map((x) => x.id), [B]);
    assert.equal(p.drop, 1, '「시수 1칸이 지워집니다」');
    assert.deepEqual(p.untouched, { lines: 1, rows: 1 }, '라마바·물놀이·2학년 줄');

    const done = await tx((c) => applyWide(c, orgId, null, p));
    assert.deepEqual([done.added, done.changed, done.removed, done.failed.length], [1, 1, 1, 0]);
    const now = await live();
    const ids = now.map((r) => r.id);
    assert.ok(!ids.includes(B) && [A, Cc, D, E, F, G].every((x) => ids.includes(x)), '두 줄 자료(F·G)·없는 줄(D)은 그대로');
    assert.equal(now.find((r) => r.id === A).weekly_hours, 4);
    // 되돌리기 — 같은 묶음 기록으로
    const u = await tx((c) => undoExcel(c, orgId, done.batchId));
    assert.equal(u.skipped.length, 0);
    assert.deepEqual((await live()).map((r) => r.id).sort((a, b) => a - b), [A, B, Cc, D, E, F, G]);
  });

  await tt.test('(나) 반 열이 파일에 없으면 그 반은 손 안 댄다 · 학년 줄의 빈 「전체 시수」 칸은 학교 전체 줄을 안 지운다', async () => {
    const rows = [[H('teacher_head'), H('subject_head'), H('grade_head'), C(1), H('all_head')],
      ['가나다', '별보기', '1', '2', ''],
      ['가나다', '물놀이', '1', '', '']];
    const p = await planWide(pool, orgId, rows);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length, p.drop], [0, 0, 0, 0, 0]);
    assert.deepEqual(p.same, [A]);
    assert.equal(p.untouched.rows, 4, '라마바 2-1 · 사아자 두 줄 · 학교 전체 줄(학년 빈 줄이 파일에 없음)');
  });

  await tt.test('(다) 「한 줄 한 반」 세로 꼴 — 같은 열쇠로 고침 · 빈칸으로 안 지우고 「지움」 ○ 만 지움', async () => {
    const rows = [TALL_HEAD(),
      ['가나다', '별보기', '1-1', '6', ''],
      ['라마바', '물놀이', '2-1', '2', t('school.excel.yes_mark')],
      ['가나다', '물놀이', '', '3', ''], // 학교 전체 줄 고침
      ['가나다', '별보기', '1-1', '7', '']]; // 같은 칸 두 줄
    const p = await planWide(pool, orgId, rows);
    assert.equal(p.form, 'tall');
    assert.deepEqual(p.errors.map((e) => [e.line, e.key]), [[2, 'cell'], [5, 'cell']]);
    assert.deepEqual(p.change.map((x) => [x.id, x.set]), [[E, { weekly_hours: 3 }]]);
    assert.deepEqual([p.remove.map((x) => x.id), p.drop], [[D], 1]);
    assert.deepEqual(p.untouched, { lines: 4, rows: 4 }, '1-2·1-3 · 사아자 두 줄');
  });

  await tt.test('(라) 처음 보는 선생님·교과·반 — newNames 가 모으고 addNames 로 만든 뒤 다시 짜면 넣는다', async () => {
    const rows = [[H('teacher_head'), H('subject_head'), H('grade_head'), C(1), C(4)],
      ['차카타', '노래짓기', '1', '', '2']];
    let p = await planWide(pool, orgId, rows);
    assert.equal(p.add.length, 0);
    const fresh = await newNames(pool, orgId, p, null);
    assert.deepEqual(Object.fromEntries(Object.entries(fresh.list).map(([k, xs]) => [k, xs.map((x) => x.value)])), { teacher: ['차카타'], subject: ['노래짓기'], classroom: ['1-4'] });
    assert.deepEqual(fresh.ask.sort(), ['classroom', 'subject', 'teacher'], '이미 자료가 있는 종류는 묻는다');
    const { made } = await tx((c) => addNames(c, orgId, fresh, true));
    assert.equal(made.length, 3);
    p = await planWide(pool, orgId, rows);
    assert.deepEqual([p.errors.length, p.add.length, p.drop], [0, 1, 0]);
    const done = await tx((c) => applyWide(c, orgId, null, p, { made }));
    assert.equal(done.added, 1);
  });

  await tt.test('(마) 엑셀 파일로 — 머리줄이 있는 시트를 찾는다', async () => {
    const wb = new ExcelJS.Workbook();
    wb.addWorksheet('help').addRow(['-']);
    const ws = wb.addWorksheet(H('sheet'));
    ws.addRow(WIDE_HEAD());
    ws.addRow(['가나다', '별보기', 1, '', 4, 3, 1, '']);
    const p = await planWideFile(pool, orgId, Buffer.from(await wb.xlsx.writeBuffer()));
    assert.deepEqual([p.form, p.errors.length, p.change.map((x) => x.id)], ['wide', 0, [A]]);
  });
});
