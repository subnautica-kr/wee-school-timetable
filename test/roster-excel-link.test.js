// T-1302a① 엑셀 명단 아이디 열 — 연결 요청·전출 요청·확인 필요 · 빈 아이디는 연결 유지 · 되돌리기는 줄 값만
// T-1703 소속 없는 계정·없는 아이디는 바로 잇지 않고 연결 요청(일괄 연결과 같은 길) · 미리 보기로 아이디 유무가 갈리지 않음 · 다른 학교 승인 대기는 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorkbook, rosterSpec } from '../server/export/import.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';
import { MEMBER_STATUS, UNLINKED_REASON } from '../shared/codes.js';

const skip = !HAS_DB && 'DATABASE_URL 없음';
const sheet = (rows) => makeWorkbook([rosterSpec], { roster: rows.map((r) => ({ id: r.id ?? '', text: { name: r.name, duty: '', birth: '', loginId: r.loginId ?? '' } })) });

test('명단 엑셀 아이디 열: 연결 요청·전출·확인 · 빈 칸 유지 · 되돌리기', { skip }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'rx');
  const { pool, orgId, tag, call, P } = env;
  const one = async (sql, args) => (await pool.query(sql, args)).rows[0];
  const user = async (key, name) => Number((await one(
    `INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,'x',FALSE) RETURNING id`, [name, `${tag}-${key}`])).id);
  const other = Number((await one(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-타교`])).id);
  const uLink = await user('ok', '연결샘');
  const uPend = await user('pend', '대기샘');
  const uChk = await user('chk', '딴사람');
  const uWait = await user('wait', '기다림샘');
  await pool.query(`INSERT INTO membership (org_id, user_id, role, name, status) VALUES ($1,$2,'교직원','대기샘',$3)`, [other, uPend, MEMBER_STATUS.ACTIVE]);
  await pool.query(`INSERT INTO membership (org_id, user_id, role, name, status) VALUES ($1,$2,'교직원','딴사람',$3)`, [other, uChk, MEMBER_STATUS.ACTIVE]);
  // 다른 학교 승인을 기다리는 계정(코드 가입 · 승인 대기 묶음 줄)
  await pool.query(`INSERT INTO unlinked_account (org_id, user_id, reason, expires_at) VALUES ($1,$2,$3, now() + interval '7 days')`, [other, uWait, UNLINKED_REASON.PENDING_APPROVAL]);
  const reqs = async () => (await pool.query(`SELECT login_id, user_id, status FROM link_request WHERE org_id = $1 ORDER BY id`, [orgId])).rows;
  const mid = async (name) => (await one(`SELECT id, user_id FROM membership WHERE org_id = $1 AND name = $2 AND deleted_at IS NULL`, [orgId, name]));

  try {
    const rows = [
      { name: '연결샘', loginId: `${tag}-ok` },
      { name: '대기샘', loginId: `${tag}-pend` },
      { name: '확인샘', loginId: `${tag}-chk` },
      { name: '없음샘', loginId: `${tag}-nobody` },
      { name: '기다림샘', loginId: `${tag}-wait` },
    ];
    const buf = await sheet(rows);
    let batchId;
    await tt.test('미리 보기 → 연결 요청·전출·확인 · 아이디 유무가 안 갈림 · 아무것도 안 씀', async () => {
      const pv = await call('POST', `${P}/roster/excel/preview`, buf);
      assert.equal(pv.status, 200, JSON.stringify(pv.json));
      assert.deepEqual(pv.json.links.map((l) => l.kind), ['requested', 'pending', 'check', 'requested', 'requested']);
      assert.ok(pv.json.links.every((l) => l.msg && l.userId === undefined));
      assert.deepEqual(pv.json.links.map((l) => l.group), ['pending', 'pending', 'check', 'pending', 'pending']); // 일괄 연결과 같은 셋
      // 있는 계정(연결샘)과 없는 아이디(없음샘)가 줄 번호·아이디 말고는 같은 꼴
      const shape = ({ line, id, loginId, ...x }) => x;
      assert.deepEqual(shape(pv.json.links[0]), shape(pv.json.links[3]));
      assert.equal((await one(`SELECT count(*)::int AS n FROM membership WHERE org_id = $1 AND name = '연결샘'`, [orgId])).n, 0);
      assert.deepEqual(await reqs(), []);
    });

    await tt.test('반영 → 아무 계정도 바로 붙지 않고 · 연결 요청 셋 · 전출 요청 하나 · 다른 학교 승인 대기는 그대로', async () => {
      const ap = await call('POST', `${P}/roster/excel/apply`, buf);
      assert.equal(ap.status, 200, JSON.stringify(ap.json));
      batchId = ap.json.batchId;
      assert.deepEqual(ap.json.links.map((l) => [l.kind, l.done, !!l.requested]),
        [['requested', true, true], ['pending', true, false], ['check', false, false], ['requested', true, true], ['requested', true, true]]);
      for (const n of ['연결샘', '대기샘', '확인샘', '없음샘', '기다림샘']) assert.equal((await mid(n)).user_id, null, n);
      assert.deepEqual((await reqs()).map((r) => [r.login_id, r.user_id == null ? null : Number(r.user_id)]),
        [[`${tag}-ok`, uLink], [`${tag}-nobody`, null], [`${tag}-wait`, uWait]]);
      assert.equal((await one(`SELECT count(*)::int AS n FROM transfer_request WHERE user_id = $1 AND to_org = $2`, [uPend, orgId])).n, 1);
      assert.equal((await one(`SELECT count(*)::int AS n FROM unlinked_account WHERE user_id = $1 AND org_id = $2 AND resolved_at IS NULL`, [uWait, other])).n, 1, '승인 대기 그대로');
      // 같은 파일을 다시 미리 봐도 요청을 겹쳐 세우지 않는다(반영 때 같은 요청을 돌려줌)
      await call('POST', `${P}/roster/excel/preview`, buf);
      assert.equal((await reqs()).length, 3);
    });

    await tt.test('아이디 칸을 비워 다시 올려도 연결 유지 · 연결 계획 없음', async () => {
      const m = await mid('연결샘');
      await pool.query(`UPDATE membership SET user_id = $2 WHERE id = $1`, [m.id, uLink]); // 주인이 승낙했다고 치고(승낙 길은 link-request 시험 몫)
      const again = await sheet([{ id: m.id, name: '연결샘', loginId: '' }]);
      const pv = await call('POST', `${P}/roster/excel/preview`, again);
      assert.deepEqual(pv.json.links, []);
      const ap = await call('POST', `${P}/roster/excel/apply`, again);
      assert.equal(ap.status, 200);
      assert.equal(Number((await mid('연결샘')).user_id), uLink);
    });

    await tt.test('되돌리기는 줄 값만 — 계정 붙은 새 줄은 지우지 않고 skipped(linked)', async () => {
      const keep = await mid('연결샘');
      const un = await call('POST', `${P}/roster/excel/undo`, { batchId });
      assert.equal(un.status, 200, JSON.stringify(un.json));
      assert.deepEqual(un.json.skipped.filter((s) => s.linked).map((s) => s.rowId), [Number(keep.id)]);
      assert.equal(Number((await mid('연결샘')).user_id), uLink, '연결 줄 그대로');
      for (const n of ['대기샘', '확인샘', '없음샘', '기다림샘']) assert.equal(await mid(n), undefined, `${n} 줄은 지워짐`);
    });
  } finally {
    await pool.query(`DELETE FROM notification WHERE org_id IN (SELECT id FROM org WHERE name LIKE $1)`, [`${tag}-%`]);
    await pool.query(`DELETE FROM link_request WHERE org_id IN (SELECT id FROM org WHERE name LIKE $1)`, [`${tag}-%`]);
    await pool.query(`DELETE FROM unlinked_account WHERE org_id IN (SELECT id FROM org WHERE name LIKE $1)`, [`${tag}-%`]);
    await pool.query(`DELETE FROM transfer_request WHERE to_org IN (SELECT id FROM org WHERE name LIKE $1) OR from_org IN (SELECT id FROM org WHERE name LIKE $1)`, [`${tag}-%`]);
  }
});
