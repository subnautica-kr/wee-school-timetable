// T-1593 · 8번: 총괄관리자 길목(requireSystemAction)도 「비밀번호 먼저 바꾸기」를 본다 — 임시 비밀번호 그대로면 403. DB 없이 돈다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { requireSystemAction } from '../server/guard.js';
import { ROLE } from '../shared/codes.js';
import { PERMISSIONS } from '../shared/permissions.js';
import { t } from '../shared/text/index.js';

const action = Object.keys(PERMISSIONS).find((k) => PERMISSIONS[k].includes(ROLE.SYSADMIN) && PERMISSIONS[k].length === 1);
const run = (session) => {
  const out = { status: 200, body: null, next: false };
  const res = { status(c) { out.status = c; return this; }, json(b) { out.body = b; return this; } };
  requireSystemAction(action)({ session }, res, () => { out.next = true; });
  return out;
};

test('임시 비밀번호 총괄관리자 → 403 mustChange · 바꾼 뒤엔 통과 · 다른 역할은 404', () => {
  assert.ok(action, '총괄관리자만 하는 동작이 있어야 시험이 뜻을 가진다');
  const must = run({ userId: 1, role: ROLE.SYSADMIN, mustChange: true });
  assert.equal(must.status, 403);
  assert.equal(must.next, false);
  assert.equal(must.body.mustChange, true);
  assert.equal(must.body.error, t('admin.srv_guard.change_pw_first'));
  const ok = run({ userId: 1, role: ROLE.SYSADMIN, mustChange: false });
  assert.equal(ok.next, true);
  const staff = run({ userId: 2, role: ROLE.STAFF, mustChange: true });
  assert.equal(staff.status, 404);
  assert.equal(run({}).status, 404);
});
