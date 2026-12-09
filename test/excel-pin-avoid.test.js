// T-1460 엑셀 「고정·금지」 시트의 피하기 — ① 종류 칸 고르기 목록에 피하기(상수 PIN_KINDS 에서) ② 선생님 피하기 왕복 바뀜 0
// ③ 반·특별실 피하기는 그 줄만 오류 · 오류 칸은 종류 칸 하나 ④ 피하기 없는 옛 파일 바뀜 0
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { applyPlans, makeWorkbook, planSheet, readWorkbook } from '../server/export/import.js';
import { pinsSpec } from '../server/export/loadsImport.js';
import { inTx } from '../server/cascade.js';
import { PIN_KIND, PIN_KINDS, PIN_TARGET } from '../shared/codes.js';
import { t, 값이름 } from '../shared/text/index.js';
import { smallSchool, seedPeople, seedStructure } from './fixtures/schools.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const { FIXED, BAN, AVOID } = PIN_KIND;
const { TEACHER, CLASS } = PIN_TARGET;

test('종류 칸 고르기 목록에 피하기 · 도움말·머리 메모에 한 줄', () => {
  const kc = pinsSpec.cols.find((c) => c.key === 'kind');
  assert.deepEqual(kc.list(), PIN_KINDS.map((k) => 값이름('pin.kind', k)));
  assert.ok(kc.list().includes(값이름('pin.kind', AVOID)));
  assert.ok(kc.note.includes('피하기') && kc.note.includes('막지는 않아요'));
  assert.ok(pinsSpec.help.includes('피하기') && pinsSpec.help.includes('막지는 않아요'));
});

test('엑셀 피하기: 왕복 바뀜 0 · 반 대상 피하기는 그 줄만 오류(칸 하나) · 옛 파일 바뀜 0', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'av1460');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  const seeded = await seedStructure(pool, orgId, school, mids);
  const teacher = mids.s1;
  const live = async () => (await pool.query(`SELECT target_kind, target_id, weekday, period, kind FROM pin WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => `${r.target_kind}:${r.target_id}:${r.weekday}-${r.period}:${r.kind}`);
  const download = async () => makeWorkbook([pinsSpec], { pins: await pinsSpec.rows(pool, orgId, await pinsSpec.context(pool, orgId)) });
  const plan = async (buf) => planSheet(pool, orgId, pinsSpec, (await readWorkbook(buf))[pinsSpec.sheet]);
  const apply = (p) => inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
  const edit = async (buf, fn) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); fn(wb.getWorksheet(pinsSpec.sheet)); return Buffer.from(await wb.xlsx.writeBuffer()); };
  const zero = (p) => assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0], JSON.stringify(p.errors));

  // 옛 파일: 피하기 없는 고정·금지만
  await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: teacher, weekday: 1, period: 1, kind: BAN });
  await call('POST', `${P}/pins`, { target_kind: CLASS, target_id: seeded.classrooms['1-1'], weekday: 2, period: 1, kind: FIXED, subject_id: seeded.subjects['국어'] });
  const old = await download();
  await tt.test('피하기 없는 옛 파일 그대로 올림 = 바뀜 0', async () => {
    const was = await live();
    zero(await plan(old));
    assert.deepEqual(await live(), was);
  });

  await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: teacher, weekday: 3, period: 2, kind: AVOID });
  await tt.test('선생님 피하기 줄이 든 파일 왕복 = 바뀜 0', async () => {
    const was = await live();
    const p = await plan(await download());
    zero(p);
    const out = await apply(p);
    assert.deepEqual([out.added, out.changed, out.removed, out.failed.length], [0, 0, 0, 0]);
    assert.deepEqual(await live(), was);
  });

  await tt.test('반 대상 피하기는 그 줄만 오류 · 오류 칸 하나 · 다른 줄은 그대로 들어감', async () => {
    const wd = t('school.excel_pins.weekdays');
    const row = (tk, target, d, p, k) => {
      const v = { target_kind: 값이름('pin.target_kind', tk), target, weekday: wd[d - 1], period: String(p), kind: 값이름('pin.kind', k), subject: '' };
      return pinsSpec.cols.map((c) => v[c.key] ?? '');
    };
    const who = (await pinsSpec.rows(pool, orgId, await pinsSpec.context(pool, orgId))).find((r) => r.text.target_kind === 값이름('pin.target_kind', TEACHER)).text.target;
    const buf = await edit(await download(), (ws) => {
      ws.addRow(row(CLASS, '1-1', 5, 1, AVOID)); // 오류
      ws.addRow(row(TEACHER, who, 5, 3, AVOID)); // 들어감
    });
    const p = await plan(buf);
    assert.equal(p.errors.length, 1, JSON.stringify(p.errors));
    assert.equal(p.errors[0].msg, t('school.excel_err.pin_avoid_target'));
    assert.equal(p.add.length, 1);
    const out = await apply(p);
    assert.equal(out.added, 1);
  });
});
