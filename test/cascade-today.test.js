// 지우기의 「앞날」 조건(T-1677) — DB 없이 SQL 문자열·인자만 본다: 반 쪽 보결·예약도 앞날만 · DB 시계 대신 앱의 오늘을 `$n` 으로.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RELATIONS, FUTURE, whereOf, preview, undoNewSemesterCheck } from '../server/cascade.js';
import { todayKST } from '../server/applied.js';

test('반 지우기: 보결·예약 줄에도 앞날 조건이 걸린다', () => {
  for (const table of ['substitute', 'booking']) {
    const rel = RELATIONS.classroom.find((r) => r.table === table);
    assert.equal(rel.extra, FUTURE, `${table} 줄에 앞날 조건 없음`);
  }
});

test('앞날 조건은 DB 시계가 아니라 자리 번호 인자를 쓴다', () => {
  const rel = RELATIONS.classroom.find((r) => r.table === 'booking');
  const w2 = whereOf(rel);
  assert.ok(!/CURRENT_DATE/i.test(w2));
  assert.match(w2, /on_date >= \$3::date/);
  assert.match(whereOf(rel, true, 3), /on_date >= \$4::date/);
  for (const list of Object.values(RELATIONS)) for (const r of list) assert.ok(!/CURRENT_DATE/i.test(r.extra ?? ''));
});

test('미리보기: 앞날 줄엔 오늘(한국)이 인자로 붙고 자리 번호와 인자 수가 맞는다', async () => {
  const calls = [];
  const db = { query: async (sql, args) => { calls.push({ sql, args }); return { rows: [{ id: 1, label: 'x', term_id: 1, archived: false, n: 0 }] }; } };
  await preview(db, 1, 'classroom', 1);
  const counts = calls.filter((c) => c.sql.includes('count(*)'));
  assert.ok(counts.length >= 5);
  for (const c of counts) {
    const max = Math.max(...[...c.sql.matchAll(/\$(\d+)/g)].map((m) => Number(m[1])));
    assert.equal(c.args.length, max, c.sql);
    if (/on_date/.test(c.sql)) assert.equal(c.args[2], todayKST());
  }
});

test('새 학기 되돌리기 검사: 지운 확정본·보결·근태는 세지 않는다', async () => {
  const sqls = [];
  const rows = [[{ id: 2, year: 2026, semester: 2 }], [{ before: { id: 1 } }], [{ id: 1, year: 2026, semester: 1 }], [{ confirmed: false, sub: false, att: false }]];
  const db = { query: async (sql) => { sqls.push(sql); return { rows: rows.shift() }; } };
  const r = await undoNewSemesterCheck(db, 1);
  assert.equal(r.ok, true);
  const used = sqls[3];
  assert.equal((used.match(/deleted_at IS NULL/g) ?? []).length, 3);
});
