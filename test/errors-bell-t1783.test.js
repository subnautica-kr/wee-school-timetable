// T-1783 오류 기록 거름·큰 번호·글 제목 · 알림 종 더 보기
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { notify } from '../server/notify.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

test('오류 기록: 큰 번호는 400 · 화면·기간 거름 · 도움 글 제목이 붙는다', { skip }, async (t) => {
  const f = await setup(t);
  const sys = await f.as('sys');
  const scr = `${f.tag}-화면`;
  const ids = [];
  const ins = async (screen, days, post = null) => {
    const r = await f.pool.query(
      `INSERT INTO error_report (message, screen, board_post_id, created_at) VALUES ($1, $2, $3, now() - make_interval(days => $4)) RETURNING id`,
      [`${f.tag}-오류`, screen, post, days]);
    ids.push(Number(r.rows[0].id));
    return ids[ids.length - 1];
  };
  const post = Number((await f.pool.query(
    `INSERT INTO board_post (kind, visibility, title) VALUES ('bug', 'sysadmin', $1) RETURNING id`, [`${f.tag}-글제목`])).rows[0].id);
  try {
    const fresh = await ins(scr, 0, post);
    const old = await ins(scr, 10);
    await ins(`${scr}-딴`, 0);

    assert.equal((await sys.call('GET', '/api/admin/error-reports?id=123456789012345678901234')).status, 400, '스무 자리 넘는 번호');

    const byScreen = await sys.call('GET', `/api/admin/error-reports?screen=${encodeURIComponent(scr)}`);
    assert.equal(byScreen.status, 200, byScreen.text);
    assert.deepEqual(byScreen.json.items.map((x) => x.id), [old, fresh].sort((a, b) => b - a));
    assert.ok(byScreen.json.screens.includes(scr) && byScreen.json.screens.includes(`${scr}-딴`), '거름 고르기 목록');

    const recent = await sys.call('GET', `/api/admin/error-reports?screen=${encodeURIComponent(scr)}&days=7`);
    assert.deepEqual(recent.json.items.map((x) => x.id), [fresh], '기간 거름');

    const one = await sys.call('GET', `/api/admin/error-reports?id=${fresh}`);
    assert.equal(one.json.boardPostTitle, `${f.tag}-글제목`);
  } finally {
    await f.pool.query(`DELETE FROM error_report WHERE id = ANY($1::bigint[])`, [ids]);
    await f.pool.query(`DELETE FROM board_post WHERE id = $1`, [post]);
  }
});

test('알림 종: 50건 넘으면 more · ?before= 로 지난 소식 · 잘못된 before 는 400', { skip }, async (t) => {
  const f = await setup(t);
  const made = [];
  try {
    for (let i = 0; i < 53; i++) made.push((await notify(f.pool, { kind: 't1783', userId: f.users.staffA.uid, orgId: f.orgA, text: `${f.tag}-${i}` })).id);
    const staff = await f.as('staffA');
    const first = await staff.call('GET', '/api/notifications');
    assert.equal(first.status, 200, first.text);
    assert.equal(first.json.items.length, 50);
    assert.equal(first.json.more, true);
    const last = first.json.items[first.json.items.length - 1].id;
    const next = await staff.call('GET', `/api/notifications?before=${last}`);
    assert.equal(next.status, 200, next.text);
    const seen = new Set(first.json.items.map((x) => x.id));
    assert.ok(next.json.items.length >= 3 && next.json.items.every((x) => !seen.has(x.id)), '겹치지 않는 지난 소식');
    const mine = new Set(made.map(Number));
    const got = [...first.json.items, ...next.json.items].filter((x) => mine.has(x.id)).length;
    assert.equal(got, 53, '내 소식 53건이 두 쪽에 다 나온다');
    assert.ok(!('todos' in next.json), '더 보기엔 할 일·배지 없음');
    assert.equal((await staff.call('GET', '/api/notifications?before=abc')).status, 400);
  } finally {
    await f.pool.query(`DELETE FROM notification WHERE id = ANY($1::bigint[])`, [made]);
  }
});
