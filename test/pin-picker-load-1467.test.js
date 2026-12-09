// T-1467 고정·금지 선생님 고르개 — /specialists 에 hasLoad 가 실리나 · 거르기 순수 함수 · 화면이 visibleRows 를 쓰나. DB 필요(첫 시험). 이름은 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickerRows } from '../web/src/admin/teacherSettingsView.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('/specialists — 시수 있는 사람·담임·둘 다 없는 사람의 hasLoad', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'pp');
  const mk = async (name) => Number((await pool.query(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, name])).rows[0].id);
  const a = await mk('가가가'); const b = await mk('나나나'); const c = await mk('다다다');
  const term = Number((await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 1) RETURNING id`, [orgId])).rows[0].id);
  const sub = Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, '체육') RETURNING id`, [orgId])).rows[0].id);
  await pool.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, weekly_hours) VALUES ($1, $2, $3, $4, 2)`, [orgId, term, b, sub]);
  await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no, homeroom_membership_id) VALUES ($1, $2, 3, 1, $3)`, [orgId, term, c]);
  const res = await call('GET', `${P}/specialists`);
  assert.equal(res.status, 200, JSON.stringify(res.json));
  const by = (id) => res.json.find((x) => Number(x.membership_id) === id);
  assert.equal(by(a).hasLoad, false);
  assert.equal(by(b).hasLoad, true);
  assert.equal(by(c).hasLoad, true);
  for (const k of ['membership_id', 'name', 'duty']) assert.ok(k in by(a), k);
});

test('고르개 거르기 — 숨김·토글·수업자 없는 학교·고른 사람 남김', () => {
  const rows = [{ membership_id: 1, hasLoad: true }, { membership_id: 2, hasLoad: false }, { membership_id: 3, hasLoad: false }];
  assert.deepEqual(pickerRows(rows, false, null), { shown: [rows[0]], hidden: 2 });
  assert.deepEqual(pickerRows(rows, true, null), { shown: rows, hidden: 0 });
  assert.deepEqual(pickerRows(rows, false, '2'), { shown: [rows[0], rows[1]], hidden: 1 });
  const none = rows.map((r) => ({ ...r, hasLoad: false }));
  assert.deepEqual(pickerRows(none, false, null), { shown: none, hidden: 0 });
});

test('두 고르개 화면이 teacherSettingsView 를 쓰고 · 명단과 같은 문구 열쇠를 쓴다', () => {
  for (const f of ['web/src/school/PinGrid.jsx', 'web/src/school/SchoolPage.jsx']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.match(src, /teacherSettingsView\.js/, f);
    assert.match(src, /pickerRows\(/, f);
    assert.match(src, /roster\.teacher_set\.show_all/, f);
  }
  assert.match(readFileSync(new URL('../web/src/admin/teacherSettingsView.js', import.meta.url), 'utf8'), /visibleRows\(rows, showAll\)/);
});
