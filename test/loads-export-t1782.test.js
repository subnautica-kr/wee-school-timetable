// T-1782 시수·출력 서버 묶음 — 시수 줄 교사 거름(11) · 담임 없는 반 알림·다시 넣기 채움(12) · 출력 설정 합쳐 저장(13)
// · 생성 입력의 재직 아닌 사람 상태 감춤(T-1769 남은 것). DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { PERMISSIONS } from '../shared/permissions.js';
import { MEMBER_STATUS, ROLE } from '../shared/codes.js';

test('T-1782 시수·출력 서버', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (t) => {
  const f = await setup(t);
  const { pool, A, orgA } = f;
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const admin = await f.as('adminA');
  const P = `/api/orgs/${orgA}`;
  const cur = (await admin.call('GET', `${P}/loads`)).json.term.id;
  const mem = (role, name, status = MEMBER_STATUS.ACTIVE) => one(`INSERT INTO membership (org_id, role, name, status) VALUES ($1, $2, $3, $4) RETURNING id`, [orgA, role, name, status]).then((r) => Number(r.id));
  const leave = await mem(ROLE.STAFF, '쉬는이', MEMBER_STATUS.LEAVE);
  const sys = await mem(ROLE.SYSADMIN, '총괄1782');
  const live = await mem(ROLE.STAFF, '일하는이');
  const cls = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 4, 1) RETURNING id`, [orgA, cur])).id);
  const cls2 = Number((await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 4, 2) RETURNING id`, [orgA, cur])).id);

  await t.test('11 · 시수 줄에 둘째 = 첫째 · 휴직자 · 시스템 관리자는 못 단다', async () => {
    const base = { subject_id: A.subject, classroom_id: cls, weekly_hours: 2 };
    assert.equal((await admin.call('POST', `${P}/loads`, { ...base, membership_id: live, second_membership_id: live })).status, 400);
    assert.equal((await admin.call('POST', `${P}/loads`, { ...base, membership_id: leave })).status, 404);
    assert.equal((await admin.call('POST', `${P}/loads`, { ...base, membership_id: live, second_membership_id: sys })).status, 404);
    const ok = await admin.call('POST', `${P}/loads`, { ...base, membership_id: live });
    assert.equal(ok.status, 201);
    assert.equal((await admin.call('PATCH', `${P}/loads/${ok.json.id}`, { second_membership_id: live })).status, 400); // 한쪽만 보내도 고친 뒤 같으면 거절
    assert.equal((await one(`SELECT second_membership_id FROM teaching_load WHERE id = $1`, [ok.json.id])).second_membership_id, null);
    const up = await admin.call('POST', `${P}/loads/apply`, { rows: [
      { membership_id: leave, subject_id: A.subject, classroom_ids: [cls2], hours: 1 },
      { membership_id: live, second_membership_id: live, subject_id: A.subject, classroom_ids: [cls2], hours: 1 },
    ] });
    assert.equal(up.status, 200);
    assert.equal(up.json.skipped, 2);
    await pool.query(`DELETE FROM teaching_load WHERE org_id = $1 AND classroom_id = ANY($2::bigint[])`, [orgA, [cls, cls2]]);
  });

  await t.test('12 · 담임 없는 반은 알림 · 담임을 정해 다시 넣으면 빈 줄을 채운다(두 벌 아님)', async () => {
    const rows = [{ classroom_id: cls, subject_id: A.subject, hours: 3 }];
    const a1 = await admin.call('POST', `${P}/homeroom-subjects/apply`, { rows });
    assert.equal(a1.status, 200);
    assert.equal(a1.json.noHomeroom, 1);
    await pool.query(`UPDATE classroom SET homeroom_membership_id = $2 WHERE id = $1`, [cls, live]);
    const a2 = await admin.call('POST', `${P}/homeroom-subjects/apply`, { rows: [{ ...rows[0], hours: 4 }] });
    assert.equal(a2.json.noHomeroom, 0);
    assert.equal(a2.json.filled, 1);
    const got = (await pool.query(`SELECT membership_id, weekly_hours FROM teaching_load WHERE org_id = $1 AND classroom_id = $2 AND deleted_at IS NULL`, [orgA, cls])).rows;
    assert.deepEqual(got.map((r) => [Number(r.membership_id), r.weekly_hours]), [[live, 4]]);
    // 되돌리면 다시 선생님 빈 줄(시수 3)로
    assert.equal((await admin.call('POST', `${P}/school-setup/undo`, { batchId: a2.json.batchId })).status, 200);
    const back = (await pool.query(`SELECT membership_id, weekly_hours FROM teaching_load WHERE org_id = $1 AND classroom_id = $2 AND deleted_at IS NULL`, [orgA, cls])).rows;
    assert.deepEqual(back.map((r) => [r.membership_id, r.weekly_hours]), [[null, 3]]);
  });

  await t.test('13 · 출력 설정은 보낸 칸만 바꾼다', async () => {
    assert.equal((await admin.call('PUT', `${P}/export/settings`, { lunchMinutes: 35, shadeColor: '#abcdef' })).status, 200);
    const r = await admin.call('PUT', `${P}/export/settings`, { lunchMinutes: 40 });
    assert.equal(r.json.lunchMinutes, 40);
    assert.equal(r.json.shadeColor, '#abcdef');
  });

  await t.test('생성 입력 · 재직 아닌 사람 상태는 학교 관리자에게만', async () => {
    const pick = (list) => list.find((x) => Number(x.id) === leave);
    assert.equal(pick((await admin.call('GET', `${P}/gen/input`)).json.inactive_teachers).status, MEMBER_STATUS.LEAVE);
    const saved = PERMISSIONS['school.manage'];
    PERMISSIONS['school.manage'] = []; // 학교 관리 권한은 없고 시간표 권한만 있는 날
    try {
      const g = pick((await admin.call('GET', `${P}/gen/input`)).json.inactive_teachers);
      assert.ok(g && g.name === '쉬는이');
      assert.equal('status' in g, false);
    } finally { PERMISSIONS['school.manage'] = saved; }
  });
});
