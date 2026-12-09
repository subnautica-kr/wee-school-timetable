// T-1464 명단 「선생님별 설정」 — 목록에 티어·수업 유무가 실리나 · 티어 쓰기 왕복 · 거르기 순수 함수 · 문구. DB 필요(앞 둘). 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../shared/text/index.js';
import { visibleRows, teacherSetView } from '../web/src/admin/teacherSettingsView.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('거르기 — 수업 없는 사람은 토글 전엔 숨고 · 수업 있는 사람이 없는 학교는 안 거른다', () => {
  const rows = [{ id: 1, hasLoad: true }, { id: 2, hasLoad: false }];
  assert.deepEqual(visibleRows(rows, false), { shown: [rows[0]], hidden: 1 });
  assert.deepEqual(visibleRows(rows, true), { shown: rows, hidden: 0 });
  const none = [{ id: 1, hasLoad: false }];
  assert.deepEqual(visibleRows(none, false), { shown: none, hidden: 0 });
});

test('하루 상한 안내는 요일 배치가 몰기가 아닐 때만', () => {
  assert.equal(teacherSetView({ genDayMode: null }).perDayNote, true);
  assert.equal(teacherSetView({ genDayMode: '분산' }).perDayNote, true);
  assert.equal(teacherSetView({ genDayMode: '몰기' }).perDayNote, false);
});

test('문구 열쇠가 있다', () => {
  for (const k of ['open', 'close', 'tier', 'max_consec', 'max_per_day', 'day_mode', 'per_day_note', 'show_all']) assert.ok(t(`roster.teacher_set.${k}`).length > 0, k);
});

test('목록에 tier·hasLoad 가 실리고 · 수업 있는 줄이 먼저 · 티어는 기존 길로 왕복', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'tp');
  const mk = async (name) => Number((await pool.query(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, name])).rows[0].id);
  const a = await mk('가가가'); const b = await mk('나나나');
  const term = Number((await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 1) RETURNING id`, [orgId])).rows[0].id);
  const sub = Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '체육') RETURNING id`, [orgId])).rows[0].id);
  await pool.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, weekly_hours) VALUES ($1, $2, $3, $4, 2)`, [orgId, term, b, sub]);
  const list = async () => (await call('GET', `${P}/roster`)).json;
  const rows = await list();
  const ra = rows.find((x) => Number(x.id) === a), rb = rows.find((x) => Number(x.id) === b);
  assert.equal(ra.hasLoad, false); assert.equal(rb.hasLoad, true);
  assert.equal(ra.tier, null);
  assert.ok(rows.findIndex((x) => Number(x.id) === b) < rows.findIndex((x) => Number(x.id) === a), '수업 있는 줄이 먼저');
  const ok = await call('PUT', `${P}/soft-weights/tier`, { membership_id: a, tier: 2 });
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  assert.equal((await list()).find((x) => Number(x.id) === a).tier, 2);
  await call('PUT', `${P}/soft-weights/tier`, { membership_id: a, tier: null });
  assert.equal((await list()).find((x) => Number(x.id) === a).tier, null);
});
