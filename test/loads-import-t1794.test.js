// T-1794 엑셀 시수표 올리기 고침 — 학년 칸 정수만(17) · 사람 찾기 재직·휴직 우선(18) · 이름 맞대기 한 도우미(19) · 고정·금지 옮김 지우기 학교 조건(21) · 학기 잠금 세 곳
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseLoadRows, loadsSpec, lockLoadTerm } from '../server/export/loadsImport.js';
import { wideSpec } from '../server/export/loadsWide.js';
import { nameKey, sameNameKey } from '../shared/sameName.js';
import { planTeacherEntry } from '../web/src/grid/teacherEntry.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const HEAD = ['교사', '교과', '학년', '반', '시수'];
const subjects = [{ id: 1, name: '체육', short_name: null }];
const classrooms = [{ id: 11, grade: 3, class_no: 1 }, { id: 12, grade: 1, class_no: 1 }];
const people = [{ membership_id: 7, name: '김철수', login_id: 'kcs' }];
const row = (cells) => parseLoadRows([HEAD, cells], { people, classrooms, subjects })[0];

test('17 학년 칸은 정수 하나만 — 「1~2」「5,6」「3.5」는 첫 숫자로 줄지 않고 그 줄 오류', () => {
  for (const g of ['1~2', '5,6', '3.5', '3학년 1반', 'x3']) {
    const r = row(['김철수', '체육', g, '1', '2']);
    assert.equal(r.ok, false, g);
    assert.equal(r.grade, null, g);
    assert.ok(r.reason.includes(t('output.load_err.grade_bad')), `${g}: ${r.reason}`);
  }
  for (const g of ['3', ' 3 ', '3학년']) {
    const r = row(['김철수', '체육', g, '1', '2']);
    assert.equal(r.grade, 3, g);
    assert.equal(r.ok, true, `${g}: ${r.reason}`);
  }
});

test('19 이름 맞대기 한 도우미 — 엑셀 탭도 칸 편집처럼 빈칸·대소문자 무시', () => {
  assert.equal(nameKey(' 김 철수 '), '김철수');
  assert.equal(nameKey('Kim Lee'), 'kimlee');
  assert.equal(sameNameKey('김 철수', '김철수'), true);
  assert.equal(sameNameKey('', ''), false);
  assert.equal(row(['김 철수', '체육', '3', '1', '2']).membership_id, 7);
  assert.equal(planTeacherEntry('김 철수', [{ id: 7, name: '김철수' }]).id, 7);
  // 둘째 선생님이 띄어 쓴 같은 이름이면 「둘째 = 첫째」
  const p = parseLoadRows([[...HEAD, '연강', '둘째 교사'], ['김철수', '체육', '3', '1', '2', '', '김 철수']], { people, classrooms, subjects })[0];
  assert.ok(p.reason.includes(t('output.load_err.second_same')), p.reason);
});

// schoolCtx 를 가짜 db 로 — 명단 질의만 줄을 돌려준다
const fakeDb = (members) => ({ query: async (sql) => ({ rows: /FROM membership/.test(sql) ? members : [] }) });
const ctxOf = (members) => loadsSpec.context(fakeDb(members), 1);

test('18 사람 찾기는 재직·휴직 우선 — 전출·숨김 사람과 이름이 같은 재직자가 「같은 이름」이 되지 않는다', async () => {
  const ctx = await ctxOf([
    { id: 1, name: '김하나', status: '사용', login_id: null },
    { id: 2, name: '김하나', status: '전출', login_id: 'kim2' },
    { id: 3, name: '박둘', status: '휴직', login_id: null },
    { id: 4, name: '박둘', status: '숨김', login_id: null },
    { id: 5, name: '이셋', status: '전출', login_id: null },
  ]);
  assert.deepEqual(ctx.findPerson('김하나').map((p) => p.id), [1]);
  assert.deepEqual(ctx.findPerson('김 하나').map((p) => p.id), [1]);
  assert.deepEqual(ctx.findPerson('박둘').map((p) => p.id), [3]);
  assert.deepEqual(ctx.findPerson('이셋').map((p) => p.id), [5]); // 재직이 없으면 전출도 찾는다(내려받아 그대로 올리기)
  assert.deepEqual(ctx.findPerson('KIM2').map((p) => p.id), [2]); // 아이디는 상태와 무관하게 그 사람
  // 내려받는 칸 글자 → 올리면 그 사람 하나로 돌아온다
  for (const id of [1, 2, 3, 5]) {
    const s = ctx.personText(id);
    assert.deepEqual(ctx.findPerson(s).map((p) => p.id), [id], `${id} → ${s}`);
  }
  assert.equal(ctx.personText(1), '김하나');
  assert.equal(ctx.personText(2), 'kim2');
});

test('18 같은 이름이 남으면 그 줄 오류 — 재직 둘·아이디 없음', async () => {
  const ctx = await ctxOf([
    { id: 1, name: '최넷', status: '사용', login_id: null },
    { id: 2, name: '최넷', status: '사용', login_id: null },
    { id: 3, name: '정다섯', status: '사용', login_id: 'j1' },
    { id: 4, name: '정다섯', status: '휴직', login_id: 'j2' },
  ]);
  assert.equal(ctx.findPerson('최넷').length, 2);
  const tcol = loadsSpec.cols.find((c) => c.key === 'teacher');
  assert.equal(tcol.read('최넷', ctx).error, t('school.excel_err.same_name', { 값: '최넷' }));
  assert.equal(ctx.personText(3), 'j1'); // 재직·휴직 둘이 같은 이름이면 아이디로 내려받는다
  assert.deepEqual(tcol.read(ctx.personText(4), ctx).set, { membership_id: 4 });
});

test('21 고정·금지 줄을 지우는 UPDATE 는 모두 학교 조건을 단다', () => {
  const src = readFileSync(new URL('../server/export/loadsImport.js', import.meta.url), 'utf8');
  const ups = [...src.matchAll(/UPDATE pin SET [^`]*`/g)].map((m) => m[0]);
  assert.ok(ups.length >= 3, String(ups.length));
  for (const u of ups) assert.match(u, /org_id = \$/, u);
});

test('학기 잠금 — 세로표·가로표 새 줄 넣기와 지난 학기 가져오기가 같은 잠금을 기다린다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'lk');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const prev = await one(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 1, '보관') RETURNING id`, [orgId]);
  const cur = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  await pool.query(`INSERT INTO teaching_load (org_id, term_id, subject_id, weekly_hours) VALUES ($1,$2,$3,2)`, [orgId, prev, sub]);
  const ctx = { term: { id: cur } };
  // 넣기 하나가 잠금을 쥐는가 — 열린 거래 안에서 넣고, 그 거래의 advisory 잠금 수를 센다
  for (const [name, spec] of [['loads', loadsSpec], ['wide', wideSpec]]) {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const pid = (await c.query('SELECT pg_backend_pid() AS p')).rows[0].p;
      await spec.insert(c, orgId, { subject_id: sub, weekly_hours: 1 }, ctx);
      const n = (await pool.query(`SELECT count(*)::int AS n FROM pg_locks WHERE locktype = 'advisory' AND pid = $1 AND granted`, [pid])).rows[0].n;
      assert.equal(n, 1, name);
    } finally { await c.query('ROLLBACK'); c.release(); }
  }
  // 지난 학기 가져오기 — 다른 거래가 지금 학기 잠금을 쥐면 풀릴 때까지 기다린다
  const holder = await pool.connect();
  try {
    await holder.query('BEGIN');
    await lockLoadTerm(holder, cur);
    let done = false;
    const pending = call('POST', `${P}/terms/import-previous`, {}).then((r) => { done = true; return r; });
    await new Promise((r) => setTimeout(r, 500));
    assert.equal(done, false, '잠금을 안 기다렸다');
    await holder.query('COMMIT');
    const r = await pending;
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.loads, 1);
  } finally { holder.release(); }
});
