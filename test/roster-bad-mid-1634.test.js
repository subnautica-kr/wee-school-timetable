// T-1634 명단 줄 주소가 숫자가 아니면 DB 오류(500) 대신 404. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('명단 줄 주소가 숫자가 아니면 404 (고치기 · 지우기 · 비번 초기화)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}/roster`;
  assert.equal((await c.call('PATCH', `${P}/abc`, { name: '가나' })).status, 404);
  assert.equal((await c.call('DELETE', `${P}/abc`)).status, 404);
  assert.equal((await c.call('POST', `${P}/abc/reset-password`, {})).status, 404);
});
