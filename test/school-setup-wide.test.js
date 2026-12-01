// 시수표 가로표 올리기 길(T-1386w) — 내려받기 → 고쳐 올리기 → 미리 보기 → 반영 → 되돌리기 왕복. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const H = (k) => t(`school.excel_wide.${k}`);
const C = (n) => t('school.excel_wide.class_head', { 반: n });

test('가로표 올리기: 미리 보기 → 반영 → 되돌리기', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'wup');
  const S = `${P}/school-setup`;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '가나다') RETURNING id`, [orgId]);
  const who2 = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '라마바') RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const sub2 = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '물놀이') RETURNING id`, [orgId]);
  const ins = (m, s, c, h) => one(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`, [orgId, term, m, s, cls[c], h]);
  await ins(who, sub, '1-1', 2);
  await ins(who, sub, '1-2', 3);
  await ins(who2, sub2, '1-1', 1); // 파일에서 뺄 줄 — 그대로 남아야 한다
  const hours = async () => (await pool.query(`SELECT m.name AS who, c.class_no AS cn, l.weekly_hours AS h FROM teaching_load l JOIN membership m ON m.id = l.membership_id LEFT JOIN classroom c ON c.id = l.classroom_id WHERE l.org_id = $1 AND l.deleted_at IS NULL ORDER BY m.name, c.class_no`, [orgId])).rows.map((r) => `${r.who}:${r.cn}:${r.h}`);
  const people = async () => Number((await pool.query(`SELECT count(*) AS n FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND user_id IS NULL`, [orgId])).rows[0].n);
  const before = await hours();
  const peopleBefore = await people();

  // 가로표 틀로 파일을 만든다(내려받기 길은 아래서 상태만 본다)
  const down = await call('GET', `${P}/loads/template?shape=wide`);
  assert.equal(down.status, 200);
  const file = async (edit) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(H('sheet'));
    ws.addRow([H('teacher_head'), H('subject_head'), H('grade_head'), H('block_head'), C(1), C(2), H('all_head')]);
    for (const r of edit) ws.addRow(r);
    return Buffer.from(await wb.xlsx.writeBuffer());
  };

  const pvBuf = await file([['가나다', '별보기', '1', '', '4', '', ''], ['새내기', '별보기', '1', '', '', '2', '']]);
  await tt.test('(가) 미리 보기 — 지울 칸 · 그대로 두는 줄 · 새 이름이 나온다 · 아무것도 안 쓴다', async () => {
    const r = await call('POST', `${S}/loads-wide/preview`, pvBuf);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.drop, 1, '1-2 칸이 비었다');
    assert.equal(r.json.change, 1);
    assert.equal(r.json.untouched.lines, 1, '라마바 줄은 파일에 없음');
    assert.deepEqual(r.json.names.teacher, ['새내기']);
    assert.deepEqual(await hours(), before);
  });

  let batch;
  await tt.test('(나) 반영 — 새 이름은 한 번 묻고 → 지울 칸은 한 번 묻고 → 확인하면 들어간다(묻는 동안 아무것도 안 바뀐다)', async () => {
    const a = await call('POST', `${S}/loads-wide/apply`, pvBuf, { expect: 409 });
    assert.equal(a.status, 409); assert.equal(a.json.needNames, true);
    const b = await call('POST', `${S}/loads-wide/apply?names=add`, pvBuf, { expect: 409 });
    assert.equal(b.status, 409); assert.equal(b.json.needDrop, true); assert.equal(b.json.drop, 1);
    assert.deepEqual(await hours(), before, '묻는 동안 그대로');
    assert.equal(await people(), peopleBefore, '만든 이름도 되돌아가 있다');
    const c = await call('POST', `${S}/loads-wide/apply?names=add&drop=ok`, pvBuf);
    assert.equal(c.status, 200, JSON.stringify(c.json));
    assert.equal(c.json.removed, 1); assert.equal(c.json.untouched.lines, 1);
    batch = c.json.batchId;
    assert.deepEqual(await hours(), ['가나다:1:4', '라마바:1:1', '새내기:2:2']);
    assert.equal(await people(), peopleBefore + 1);
  });

  await tt.test('(다) 되돌리기 — 시수도 새 이름도 처음대로', async () => {
    const u = await call('POST', `${S}/undo`, { batchId: batch });
    assert.equal(u.status, 200, JSON.stringify(u.json));
    assert.deepEqual(await hours(), before);
    assert.equal(await people(), peopleBefore);
  });

  await tt.test('(라) 지울 칸이 없으면 묻지 않고 바로 반영 · 권한 없는 길은 막힘 없이 통과(관리자)', async () => {
    const buf = await file([['가나다', '별보기', '1', '', '2', '3', '']]);
    const r = await call('POST', `${S}/loads-wide/preview`, buf);
    assert.equal(r.json.drop, 0);
    const a = await call('POST', `${S}/loads-wide/apply`, await file([['가나다', '별보기', '1', '', '5', '3', '']]));
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.equal(a.json.changed, 1);
    assert.deepEqual(await hours(), ['가나다:1:5', '가나다:2:3', '라마바:1:1']);
  });
});
