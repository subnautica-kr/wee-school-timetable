// T-1847(바퀴 3 B3): 격자 끌기·고르기 상태에 반 번호 — 설계 「2번」 통과 조건 6·7·12
// 선생님별 보기(여러 반이 섞인 한 주)에서 끈 칸도 반별 보기와 같은 요청을 만든다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import argon2 from 'argon2';
import { spotOf, spotKey, dropTarget, dropRequest } from '../web/src/grid/dragState.js';
import { ownerGrid } from '../web/src/grid/owners.js';
import { movePreview } from '../shared/ttDrag.js';
import { cleanupOrgs } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const grid = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');

// 지어낸 학교 — 가선생이 3-1·3-2 두 반을 가르친다
const base = {
  classrooms: [{ id: 11, grade: 3, class_no: 1 }, { id: 12, grade: 3, class_no: 2 }],
  subjects: [{ id: 1, name: '국어', short_name: '국' }, { id: 2, name: '과학', short_name: '과' }],
  teachers: [{ id: 7, name: '가선생', duty: '전담' }],
  inactive_teachers: [],
  rooms: [],
  periods: { grades: { 3: { periods: 5 } } },
  violations: [],
};
const cells = [
  { classroom_id: 11, weekday: 1, period: 1, subject_id: 1, membership_id: 7, special_room_id: null },
  { classroom_id: 12, weekday: 1, period: 2, subject_id: 2, membership_id: 7, special_room_id: null },
  { classroom_id: 12, weekday: 3, period: 4, subject_id: 1, membership_id: null, special_room_id: null },
];
const d = { ...base, cells };
// 선생님별 표에서 (요일, 교시) 자리의 첫 칸 덩이 — 화면이 끌기를 시작할 때 쥐는 것
const ownerSpot = (w, p) => {
  const slot = ownerGrid(d, 'teacher', 7, 5).find((r) => r.period === p).slots.find((s) => s.weekday === w);
  return spotOf(slot.cells[0].classroom_id, w, p);
};

test('6 선생님별에서 끈 칸의 요청 = 반별에서 같은 칸을 끌 때의 요청(두 반 다)', () => {
  for (const [cls, w, p] of [[11, 1, 1], [12, 1, 2]]) {
    const fromOwner = ownerSpot(w, p);
    assert.equal(fromOwner.classroom_id, cls, '선생님별 칸 덩이는 그 칸의 반을 싣는다');
    const fromClass = spotOf(cls, w, p); // 반별 보기: 지금 고른 반
    const to = { weekday: 4, period: 3 };
    assert.deepEqual(dropRequest(fromOwner, to), dropRequest(fromClass, to));
    assert.deepEqual(dropRequest(fromOwner, to), { from: { classroom_id: cls, weekday: w, period: p }, to: { classroom_id: cls, weekday: 4, period: 3 } });
    // 미리보기 셈도 같은 반 자리로 — 놓을 자리는 끈 칸의 반
    assert.deepEqual(dropTarget(fromOwner, to), spotOf(cls, 4, 3));
    assert.deepEqual(movePreview(cells, fromOwner, dropTarget(fromOwner, to), { periods: base.periods }), movePreview(cells, fromClass, dropTarget(fromClass, to), { periods: base.periods }));
  }
  // 3-2 의 1요일 2교시를 3-1 로 잘못 읽으면 칸이 없다 — 반 번호가 없으면 엉뚱한 반을 건드린다
  assert.equal(cells.some((c) => spotKey(c) === spotKey(spotOf(11, 1, 2))), false);
  assert.equal(cells.some((c) => spotKey(c) === spotKey(ownerSpot(1, 2))), true);
  assert.equal(dropRequest(ownerSpot(1, 2), { weekday: 1, period: 2 }), null, '같은 자리에 놓으면 요청 없음');
  assert.equal(dropRequest(null, { weekday: 1, period: 2 }), null);
});

test('6 격자의 끌기·고르기·고치기 자리는 반 번호를 상태에서 꺼낸다(지금 고른 반 cls.id 를 끼워 넣지 않는다)', () => {
  assert.match(grid, /setDrag\(spotOf\(cls\.id, w, p\)\)/, '반별 끌기 시작: 지금 반');
  assert.match(grid, /open\(spotOf\(cls\.id, w, p\)\)/, '반별 칸 누르기: 지금 반');
  assert.match(grid, /const c = cellMap\.get\(spotKey\(at\)\);\s*setSel\(at\);/, '고치기 창 칸 읽기');
  assert.match(grid, /const base = \{ classroom_id: sel\.classroom_id,/, '저장 자리');
  assert.match(grid, /teacherClashes\(d\.cells, \{ classroom_id: sel\.classroom_id,/, '둘째 선생님 겹침 알림');
  assert.match(grid, /movePreview\(d\.cells, drag, dropTarget\(drag, over\),/, '미리보기');
  assert.match(grid, /dropRequest\(from, \{ weekday: w, period: p \}\)/, '놓기 요청');
  assert.match(grid, /cellMap\.get\(spotKey\(from\)\)/, '놓기 전 끈 칸 확인');
  assert.match(grid, /vModal\(findById\(d\.classrooms, sel\.classroom_id\) \|\| cls,/, '창 제목은 고른 칸의 반');
  // 표 그리기(지금 반의 칸·위반)만 cls.id 를 쓴다
  const body = grid.slice(grid.indexOf('const open = (at)'), grid.indexOf('// 끌어 옮기기는 포인터 이벤트'));
  assert.doesNotMatch(body, /cls\.id/, body.match(/.*cls\.id.*/)?.[0]);
});

test('12 확정본에서도 끌기는 재확인 창을 지나는 한 길(write)뿐 — 보기에 따라 갈리지 않는다', () => {
  const drop = grid.slice(grid.indexOf('const drop = async'), grid.indexOf('// 끌어 옮기기는 포인터 이벤트'));
  assert.equal((drop.match(/await (save|swapCells|api)\(/g) || []).length, 1, drop);
  assert.match(drop, /await swapCells\(req\)/);
  assert.doesNotMatch(drop, /curView|view ===|'teacher'/, '보기별 다른 길이 없다');
  assert.match(grid, /const swapCells = \(req, \{ record = true \} = \{\}\) => write\(/);
  const write = grid.slice(grid.indexOf('async function write('), grid.indexOf('async function save('));
  assert.match(write, /d\.timetable\.status === CONFIRMED && levelOf\('edit_confirmed'\) === RECHECK/);
  assert.match(write, /await ask\(t\('grid\.confirm\.edit_ask'\)/);
});

test('7 선생님별에서 만든 요청을 보내면 반별 보기에서 그 반의 수업이 옮겨져 있고, 다시 보내면 돌아온다', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `t1847${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-O`])).rows[0].id;
  const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('adm',$1,$2,FALSE) RETURNING id`, [`${tag}-adm`, hash])).rows[0].id;
  const m = (await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자') RETURNING id`, [org, u])).rows[0].id;
  const term = (await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id;
  const c1 = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,3,1) RETURNING id`, [org, term])).rows[0].id;
  const c2 = (await pool.query(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,3,2) RETURNING id`, [org, term])).rows[0].id;
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const host = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.close(); await cleanupOrgs(pool, org, tag); await pool.end(); });
  let cookie = '';
  let csrf = '';
  const call = async (method, path, body) => {
    const res = await fetch(host + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    const json = await res.json().catch(() => null);
    if (json?.csrf) csrf = json.csrf;
    return { status: res.status, json };
  };
  await call('GET', '/api/auth/session');
  assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-adm`, password: 'pw-test-1234' })).status, 200);
  const P = `/api/orgs/${org}`;
  // 같은 선생님이 두 반에: 3-1 월1 · 3-2 월2 · 3-2 수4(다른 수업)
  const g = await call('POST', `${P}/timetables/generated`, { name: '끌기 시안', cells: [
    { classroom_id: c1, weekday: 1, period: 1, subject_id: null, membership_id: m },
    { classroom_id: c2, weekday: 1, period: 2, subject_id: null, membership_id: m },
    { classroom_id: c2, weekday: 3, period: 4, subject_id: null, membership_id: null },
  ] });
  assert.equal(g.status, 201);
  const tid = g.json.id;
  const get = async () => (await call('GET', `${P}/timetables/${tid}`)).json;
  const before = await get();
  const view = (dd, cls) => dd.cells.filter((c) => c.classroom_id === cls).map((c) => `${c.weekday}:${c.period}=${c.membership_id ?? '-'}`).sort().join(' ');
  // 선생님별 표에서 월2(3-2 칸)를 쥐어 목3 으로 끈다
  const slot = ownerGrid({ ...before, violations: [] }, 'teacher', m, 5).find((r) => r.period === 2).slots.find((s) => s.weekday === 1);
  assert.equal(slot.cells.length, 1);
  const drag = spotOf(slot.cells[0].classroom_id, 1, 2);
  assert.equal(drag.classroom_id, c2);
  const req = dropRequest(drag, { weekday: 4, period: 3 });
  assert.deepEqual(req, dropRequest(spotOf(c2, 1, 2), { weekday: 4, period: 3 }), '반별에서 같은 칸을 끈 요청과 같다');
  assert.equal((await call('POST', `${P}/timetables/${tid}/cells/swap`, req)).status, 200);
  const after = await get();
  assert.ok(after.cells.some((c) => c.classroom_id === c2 && c.weekday === 4 && c.period === 3 && c.membership_id === m), '3-2 반별 보기에서 목3 으로 옮겨짐');
  assert.ok(!after.cells.some((c) => c.classroom_id === c2 && c.weekday === 1 && c.period === 2), '옛 자리는 빔');
  assert.equal(view(after, c1), view(before, c1), '다른 반(3-1)은 그대로');
  // 되돌리기 = 같은 요청 한 번 더
  assert.equal((await call('POST', `${P}/timetables/${tid}/cells/swap`, req)).status, 200);
  const back = await get();
  assert.equal(view(back, c2), view(before, c2));
  assert.equal(view(back, c1), view(before, c1));
});
