// T-1788 오류 기록 「처리함」 — 기본 목록은 처리 안 한 것만 · ?handled=1 이면 다 · 되돌리기 · 없는 번호 404 · 잘못된 입력 400
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

test('오류 기록 처리함: 거름 · 되돌리기 · 404 · 400', { skip }, async (t) => {
  const f = await setup(t);
  const sys = await f.as('sys');
  const scr = `${f.tag}-처리화면`;
  const ids = [];
  try {
    for (let i = 0; i < 2; i++) ids.push(Number((await f.pool.query(`INSERT INTO error_report (message, screen) VALUES ($1, $2) RETURNING id`, [`${f.tag}-오류${i}`, scr])).rows[0].id));
    const [a, b] = ids;
    const list = async (q = '') => (await sys.call('GET', `/api/admin/error-reports?screen=${encodeURIComponent(scr)}${q}`)).json.items.map((x) => x.id);

    const r = await sys.call('POST', `/api/admin/error-reports/${a}/handled`, { handled: true });
    assert.equal(r.status, 200, r.text);
    assert.ok(r.json.handledAt);
    assert.deepEqual(await list(), [b], '기본은 처리 안 한 것만');
    assert.deepEqual(await list('&handled=1'), [b, a], '?handled=1 이면 다 · 처리 줄에 handledAt');
    assert.ok((await sys.call('GET', `/api/admin/error-reports?id=${a}`)).json.handledAt, '한 건 읽기에도 handledAt');

    assert.equal((await sys.call('POST', `/api/admin/error-reports/${a}/handled`, { handled: false })).status, 200);
    assert.deepEqual(await list(), [b, a], '되돌리면 다시 보인다');
    assert.equal((await f.pool.query(`SELECT handled_at FROM error_report WHERE id = $1`, [a])).rows[0].handled_at, null);

    assert.equal((await sys.call('POST', `/api/admin/error-reports/999999999999/handled`, { handled: true })).status, 404);
    assert.equal((await sys.call('POST', `/api/admin/error-reports/${a}/handled`, { handled: 'x' })).status, 400);
    assert.equal((await sys.call('POST', `/api/admin/error-reports/abc/handled`, { handled: true })).status, 400);
    const staff = await f.as('staffA');
    assert.notEqual((await staff.call('POST', `/api/admin/error-reports/${a}/handled`, { handled: true })).status, 200, '총괄 아니면 못 한다');
  } finally {
    await f.pool.query(`DELETE FROM audit_log WHERE action = 'admin.error-handled' AND row_id = ANY($1::bigint[])`, [ids]);
    await f.pool.query(`DELETE FROM error_report WHERE id = ANY($1::bigint[])`, [ids]);
  }
});
