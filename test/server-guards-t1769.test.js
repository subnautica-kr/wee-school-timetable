// T-1769 서버 지킴 묶음 — 칸 저장 경합(3) · 칸 교사·요일 검사(4) · 날짜 쿼리 400·범위(5) · 되돌리기 권한(6)
// · 시수 줄 고치기 중복·학기(16) · 새 줄 동시 넣기(17) · 명단 한 줄 한 거래(18) · 재직 아닌 사람 상태 감추기(19). DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { PERMISSIONS } from '../shared/permissions.js';
import { MEMBER_STATUS } from '../shared/codes.js';

test('T-1769 서버 지킴', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (t) => {
  const f = await setup(t);
  const { pool, A, orgA } = f;
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const admin = await f.as('adminA');
  const staff = await f.as('staffA');
  const P = `/api/orgs/${orgA}`;
  const sys = (await one(`SELECT m.id FROM membership m JOIN app_user u ON u.id = m.user_id WHERE m.org_id = $1 AND m.role = '시스템관리자' LIMIT 1`, [orgA]))?.id
    ?? (await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '시스템관리자', '총괄') RETURNING id`, [orgA])).id;
  const retired = (await one(`INSERT INTO membership (org_id, role, name, status) VALUES ($1, '교직원', '떠난이', $2) RETURNING id`, [orgA, MEMBER_STATUS.RETIRED])).id;
  const cur = (await admin.call('GET', `${P}/loads`)).json.term.id; // 지금 학기(없으면 만들어진다)
  const cls = (await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 2, 1) RETURNING id`, [orgA, cur])).id;
  const cls2 = (await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 2, 2) RETURNING id`, [orgA, cur])).id;
  const tt = (await one(`INSERT INTO timetable (org_id, term_id, name) VALUES ($1, $2, 'T1769') RETURNING id`, [orgA, cur])).id;
  const live = async (wd, pd, c = cls) => (await pool.query(`SELECT second_membership_id FROM cell WHERE timetable_id = $1 AND classroom_id = $2 AND weekday = $3 AND period = $4 AND deleted_at IS NULL`, [tt, c, wd, pd])).rows;

  await t.test('3 · 같은 빈 칸에 동시에 두 번 저장해도 산 줄은 하나 · 둘째 교사는 안 보내면 그대로', async () => {
    const body = { classroom_id: cls, weekday: 1, period: 1, subject_id: A.subject };
    const rs = await Promise.all([1, 2, 3, 4].map(() => admin.call('PUT', `${P}/timetables/${tt}/cells`, body)));
    assert.deepEqual(rs.map((r) => r.status), [200, 200, 200, 200]);
    assert.equal((await live(1, 1)).length, 1);
    assert.equal((await admin.call('PUT', `${P}/timetables/${tt}/cells`, { ...body, second_membership_id: f.users.staffA.mid })).status, 200);
    assert.equal((await admin.call('PUT', `${P}/timetables/${tt}/cells`, { ...body, membership_id: f.users.adminA.mid })).status, 200);
    assert.equal(String((await live(1, 1))[0].second_membership_id), String(f.users.staffA.mid));
  });

  await t.test('4 · 시스템관리자·걸린 데 없는 재직 아님 교사 ⛔ · 학교 요일 밖은 비우기만', async () => {
    const put = (b) => admin.call('PUT', `${P}/timetables/${tt}/cells`, { classroom_id: cls, weekday: 2, period: 1, subject_id: A.subject, ...b });
    assert.equal((await put({ membership_id: sys })).status, 404);
    assert.equal((await put({ membership_id: retired })).status, 404);
    assert.equal((await put({ second_membership_id: retired })).status, 404);
    // 시수 줄에 걸린 재직 아님(담당 비었음)은 되돌리기로 다시 들어올 수 있다
    await pool.query(`INSERT INTO teaching_load (org_id, term_id, classroom_id, subject_id, membership_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,1)`, [orgA, cur, cls2, A.subject, retired]);
    assert.equal((await put({ membership_id: retired })).status, 200);
    assert.equal((await put({ membership_id: f.users.staffA.mid })).status, 200);
    assert.equal((await admin.call('PUT', `${P}/timetables/${tt}/cells`, { classroom_id: cls, weekday: 6, period: 1, subject_id: A.subject })).status, 400);
    assert.equal((await live(6, 1)).length, 0);
    assert.equal((await admin.call('PUT', `${P}/timetables/${tt}/cells`, { classroom_id: cls, weekday: 6, period: 1 })).status, 200);
  });

  await t.test('5 · 주 범위 — 끝이 없거나 6주 넘거나 거꾸로면 400', async () => {
    const g = (q) => staff.call('GET', `${P}/timetables/applied/mine${q}`);
    assert.equal((await g('')).status, 200);
    assert.equal((await g('?weekFrom=2026-12-21&weekTo=2026-12-27&date=2026-12-23')).status, 200);
    assert.equal((await g('?weekFrom=가나다')).status, 400); // 틀린 꼴은 400(T-1782 판정)
    assert.equal((await g('?weekFrom=2026-13-45&weekTo=2026-12-27')).status, 400);
    assert.equal((await g('?weekTo=abc')).status, 400);
    assert.equal((await g('?weekFrom=2000-01-01')).status, 400);
    assert.equal((await g('?weekFrom=2000-01-01&weekTo=x')).status, 400);
    assert.equal((await g('?weekFrom=2026-01-01&weekTo=2026-12-31')).status, 400);
    assert.equal((await g('?weekFrom=2026-12-27&weekTo=2026-12-21')).status, 400);
    await pool.query(`UPDATE timetable SET status = '확정' WHERE id = $1`, [tt]);
    assert.equal((await staff.call('GET', `${P}/timetables/${tt}/mine?weekFrom=2000-01-01`)).status, 400);
    await pool.query(`UPDATE timetable SET status = '시안' WHERE id = $1`, [tt]);
  });

  await t.test('6 · 되돌리기는 올린 단계의 권한으로', async () => {
    const mk = async (step) => {
      const b = (await one(`INSERT INTO delete_batch (org_id, kind, target_id, label) VALUES ($1, 'excel', $2, 'T1769') RETURNING id`, [orgA, tt])).id;
      await pool.query(`INSERT INTO audit_log (org_id, user_id, action, table_name, row_id) VALUES ($1, $2, $3, 'delete_batch', $4)`, [orgA, f.users.adminA.uid, `school-setup.${step}`, b]);
      return b;
    };
    const loadsBatch = await mk('loads');
    const rosterBatch = await mk('roster');
    const saved = PERMISSIONS['school.manage'];
    PERMISSIONS['school.manage'] = []; // 권한을 가른 날 — 학교 관리 권한은 없고 시수 권한만
    try {
      assert.notEqual((await admin.call('POST', `${P}/school-setup/undo`, { batchId: loadsBatch })).status, 404, '시수를 올린 사람이 되돌린다');
      assert.equal((await admin.call('POST', `${P}/school-setup/undo`, { batchId: rosterBatch })).status, 404, '명단 묶음은 학교 관리 권한');
    } finally { PERMISSIONS['school.manage'] = saved; }
    assert.equal((await staff.call('POST', `${P}/school-setup/undo`, { batchId: rosterBatch })).status, 404);
  });

  await t.test('16·17 · 시수 줄 — 동시 넣기도 하나 · 고쳐서 같아지면 409 · 지난 학기 줄은 되묻기 그대로', async () => {
    const line = { classroom_id: cls, subject_id: A.subject, membership_id: f.users.staffA.mid, weekly_hours: 2 };
    const rs = await Promise.all([1, 2, 3].map(() => admin.call('POST', `${P}/loads`, line)));
    assert.deepEqual(rs.map((r) => r.status).sort(), [201, 409, 409]);
    const n = (await one(`SELECT count(*)::int AS n FROM teaching_load WHERE term_id = $1 AND classroom_id = $2 AND membership_id = $3 AND deleted_at IS NULL`, [cur, cls, f.users.staffA.mid])).n;
    assert.equal(n, 1);
    const other = await admin.call('POST', `${P}/loads`, { ...line, membership_id: f.users.adminA.mid });
    assert.equal(other.status, 201);
    assert.equal((await admin.call('PATCH', `${P}/loads/${other.json.id}`, { membership_id: f.users.staffA.mid })).status, 409);
    assert.equal(String((await one(`SELECT membership_id FROM teaching_load WHERE id = $1`, [other.json.id])).membership_id), String(f.users.adminA.mid));
    assert.equal((await admin.call('PATCH', `${P}/loads/${other.json.id}`, { weekly_hours: 3 })).status, 200);
    const old = (await one(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2001, 1, '보관') RETURNING id`, [orgA])).id;
    const oldLine = (await one(`INSERT INTO teaching_load (org_id, term_id, subject_id, weekly_hours) VALUES ($1,$2,$3,1) RETURNING id`, [orgA, old, A.subject])).id;
    // 지난 학기 줄은 그대로 되묻기(409 archived) → force 로 고친다 — 학기로 막지 않는다(그 길은 설계)
    assert.equal((await admin.call('PATCH', `${P}/loads/${oldLine}`, { weekly_hours: 5 })).json?.archived, true);
    assert.equal((await admin.call('PATCH', `${P}/loads/${oldLine}`, { weekly_hours: 5, force: true })).status, 200);
  });

  await t.test('18 · 명단 한 줄 — 아이디가 그 사이 잡히면 409 · 재직 상태도 안 바뀐다', async () => {
    const who = f.users.viewA;
    const taken = `${f.tag}-taken`;
    // 「미리 본 뒤 다른 사람이 잡음」을 흉내 — 이 계정의 아이디 바꾸기만 유일 위반을 낸다
    await pool.query(`CREATE OR REPLACE FUNCTION t1769_race() RETURNS trigger AS $$ BEGIN IF NEW.login_id = '${taken}' THEN RAISE unique_violation USING MESSAGE = 't1769'; END IF; RETURN NEW; END $$ LANGUAGE plpgsql`);
    await pool.query(`CREATE TRIGGER t1769_race BEFORE UPDATE ON app_user FOR EACH ROW EXECUTE FUNCTION t1769_race()`);
    try {
      const r = await admin.call('PATCH', `${P}/roster/${who.mid}`, { status: MEMBER_STATUS.LEAVE, loginId: taken, name: '바뀐이름' });
      assert.equal(r.status, 409);
      const m = await one(`SELECT status, name FROM membership WHERE id = $1`, [who.mid]);
      assert.equal(m.status, MEMBER_STATUS.ACTIVE);
      assert.notEqual(m.name, '바뀐이름');
    } finally {
      await pool.query(`DROP TRIGGER IF EXISTS t1769_race ON app_user`);
      await pool.query(`DROP FUNCTION IF EXISTS t1769_race()`);
    }
    assert.equal((await admin.call('PATCH', `${P}/roster/${who.mid}`, { name: '바뀐이름' })).status, 200);
  });

  await t.test('19 · 재직 아닌 사람 상태는 관리자에게만', async () => {
    const pick = (list) => list.find((x) => String(x.id) === String(retired));
    const s = pick((await staff.call('GET', `${P}/loads`)).json.inactive_teachers);
    assert.ok(s && s.name === '떠난이');
    assert.equal('status' in s, false);
    assert.equal(pick((await admin.call('GET', `${P}/loads`)).json.inactive_teachers).status, MEMBER_STATUS.RETIRED);
    await pool.query(`UPDATE timetable SET status = '확정' WHERE id = $1`, [tt]); // 교직원은 확정본만 본다
    const g = pick((await staff.call('GET', `${P}/timetables/${tt}`)).json.inactive_teachers);
    assert.equal('status' in g, false);
  });
});
