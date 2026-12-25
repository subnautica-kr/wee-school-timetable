// T-1371w 지난 학기 재확인 마무리: 휴지통 되살리기 · 학기 비우기도 409 needConfirm → force · force 로 고친 것은 감사 기록 · 시안 이름 기본값. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';
import { defaultDraftName } from '../web/src/generate/draftName.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('시안 이름 기본값: 시안 n (날짜) · 이미 있는 이름은 피해 간다', () => {
  assert.equal(defaultDraftName([], '2026-12-01'), '시안 1 (2026-12-01)');
  assert.equal(defaultDraftName(['시안 1 (2026-12-01)', '다른 이름'], '2026-12-01'), '시안 2 (2026-12-01)');
  assert.equal(defaultDraftName(['시안 1 (2026-11-30)'], '2026-12-01'), '시안 1 (2026-12-01)');
  assert.equal(defaultDraftName(undefined, '2026-12-01'), '시안 1 (2026-12-01)');
});

test('보관 학기: 휴지통 되살리기 · 학기 비우기는 되묻고 force 면 허용 · 감사 기록', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const q = async (sql, a) => (await pool.query(sql, a)).rows;
  const oldCls = (await q(`SELECT id FROM classroom WHERE term_id = $1 AND deleted_at IS NULL ORDER BY id LIMIT 1`, [A.term]))[0];
  const ns = await c.call('POST', `${P}/terms/new-semester`, { confirm: true });
  assert.equal(ns.status, 200);

  // 보관 학기의 반은 force 여도 지우기 거절(T-1678) — 되묻기 대신 바로 409
  const noDel = await c.call('DELETE', `${P}/classrooms/${oldCls.id}?force=1`);
  assert.equal(noDel.status, 409);
  assert.notEqual(noDel.json.needConfirm, true);
  // 보관 학기의 시간표를 force 로 지움 → 감사 기록에 force 가 남는다
  const del = await c.call('DELETE', `${P}/timetables/${A.tt}?force=1`);
  assert.equal(del.status, 200, JSON.stringify(del.json));
  const auditRows = await q(`SELECT action, after FROM audit_log WHERE org_id = $1 AND action IN ('timetable.delete','archived.force_edit') ORDER BY id`, [f.orgA]);
  assert.ok(auditRows.some((r) => r.action === 'timetable.delete' && r.after?.force === true), '지우기 감사에 force');
  assert.ok(auditRows.some((r) => r.action === 'archived.force_edit'), '미들웨어 감사');

  // 휴지통 되살리기: 보관 학기면 되묻는다
  const ask = await c.call('POST', `${P}/trash/${del.json.batchId}/restore`, {});
  assert.equal(ask.status, 409);
  assert.equal(ask.json.needConfirm, true);
  assert.equal(ask.json.archived, true);
  const ok = await c.call('POST', `${P}/trash/${del.json.batchId}/restore`, { force: true });
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.ok((await q(`SELECT 1 FROM audit_log WHERE org_id = $1 AND action = 'trash.restore' AND (after->>'force') = 'true'`, [f.orgA])).length >= 1, '되살리기 감사에 force');

  // 학기 비우기: 보관 학기는 되묻는다(확인 글자가 맞아도)
  const prev = await c.call('GET', `${P}/terms/${A.term}/clear-preview?level=timetable`);
  assert.equal(prev.status, 200);
  const label = prev.json.confirmText;
  const askClear = await c.call('POST', `${P}/terms/${A.term}/clear`, { level: 'classes', confirm: label });
  assert.equal(askClear.status, 409);
  assert.equal(askClear.json.needConfirm, true);
  assert.equal(askClear.json.archived, true);
  const okClear = await c.call('POST', `${P}/terms/${A.term}/clear`, { level: 'classes', confirm: label, force: true });
  assert.equal(okClear.status, 200, JSON.stringify(okClear.json));
  assert.ok((await q(`SELECT 1 FROM audit_log WHERE org_id = $1 AND action = 'term.clear' AND (after->>'force') = 'true'`, [f.orgA])).length >= 1, '비우기 감사에 force');
});

// T-1593 · 1번: 보관 학기 되묻기는 권한 길목 뒤에 — 남의 학교 세션·세션 없음은 409(보관 여부)를 알려 주지 않고 감사 줄도 안 남긴다
test('보관 학기 되묻기: 남의 학교 세션·세션 없음 → 409 아님 · 감사 줄 0', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const P = `/api/orgs/${f.orgA}`;
  const own = await f.as('adminA');
  const cls = (await pool.query(`SELECT id FROM classroom WHERE term_id = $1 AND deleted_at IS NULL ORDER BY id LIMIT 1`, [A.term])).rows[0];
  assert.equal((await own.call('POST', `${P}/terms/new-semester`, { confirm: true })).status, 200);
  assert.equal((await own.call('DELETE', `${P}/classrooms/${cls.id}`)).status, 409); // 제 학교는 되묻는다
  const audits = async () => (await pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'archived.force_edit'`, [f.orgA])).rows[0].n;
  const before = await audits();
  const other = await f.as('adminB');
  for (const path of [`${P}/classrooms/${cls.id}?force=1`, `${P}/timetables/${A.tt}?force=1`]) {
    const r = await other.call('DELETE', path);
    assert.notEqual(r.status, 409, path);
    assert.equal(r.status, 404, path);
  }
  const anon = await f.client();
  const r = await anon.call('DELETE', `${P}/classrooms/${cls.id}`);
  assert.notEqual(r.status, 409);
  assert.equal(await audits(), before);
});
