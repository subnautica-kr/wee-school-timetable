// T-1786 요청 보드 덧판 — 글·첨부를 내리면 첨부 파일 내용도 비운다(줄은 남김) · 공개 범위는 좁히기만
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';

const skip = !HAS_DB && 'DB 없음';
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('x')]);
const OCTET = { 'content-type': 'application/octet-stream' };

async function world(t) {
  const f = await setup(t);
  const who = { author: await f.as('staffA'), adminA: await f.as('adminA'), sys: await f.as('sys') };
  const write = async (visibility, title) => {
    const r = await who.author.call('POST', '/api/board/posts', { kind: 'bug', visibility, title, body: '본문' });
    assert.equal(r.status, 201, r.text);
    return r.json.id;
  };
  const attach = async (pid) => {
    const r = await who.author.call('POST', `/api/board/posts/${pid}/attachments?name=a.png`, PNG, OCTET);
    assert.equal(r.status, 201, r.text);
    return r.json.id;
  };
  const bytes = async (aid) => (await f.pool.query(`SELECT bytes, deleted_at FROM board_attachment WHERE id = $1`, [aid])).rows[0];
  return { f, who, write, attach, bytes };
}

test('글을 내리면 그 글의 첨부 내용이 비워진다 — 줄은 남고 내려받기는 404', { skip }, async (t) => {
  const { who, write, attach, bytes } = await world(t);
  const pid = await write('public', '첨부 비울 글');
  const a1 = await attach(pid);
  const a2 = await attach(pid);
  assert.ok((await bytes(a1)).bytes);
  assert.equal((await who.author.call('DELETE', `/api/board/posts/${pid}`)).status, 200);
  for (const a of [a1, a2]) {
    const row = await bytes(a);
    assert.ok(row, '줄은 남는다');
    assert.ok(row.deleted_at);
    assert.equal(row.bytes, null);
    assert.equal((await who.sys.call('GET', `/api/board/attachments/${a}`)).status, 404);
  }
});

test('첨부 하나를 내려도 내용이 비워진다 · 다른 글 첨부는 그대로', { skip }, async (t) => {
  const { who, write, attach, bytes } = await world(t);
  const pid = await write('public', '첨부 하나');
  const keep = await attach(pid);
  const gone = await attach(pid);
  assert.equal((await who.adminA.call('DELETE', `/api/board/attachments/${gone}`)).status, 200);
  assert.equal((await bytes(gone)).bytes, null);
  assert.ok((await bytes(keep)).bytes);
  assert.equal((await who.author.call('GET', `/api/board/attachments/${gone}`)).status, 404);
  assert.equal((await who.author.call('GET', `/api/board/attachments/${keep}`)).status, 200);
});

test('공개 범위 좁히기: 전체 → 학교·총괄 → 학교 관리자만 · 넓히기·옆으로는 409', { skip }, async (t) => {
  const { who, write } = await world(t);
  const pid = await write('public', '좁힐 글');
  const patch = (v) => who.author.call('PATCH', `/api/board/posts/${pid}`, { visibility: v });
  const get = async (c = who.author) => (await c.call('GET', `/api/board/posts/${pid}`)).json?.post;
  assert.deepEqual((await get()).narrowTo, ['org_and_sysadmin', 'org_admins', 'sysadmin']);
  assert.deepEqual((await get(who.adminA)).narrowTo, []); // 글쓴이가 아니면 고르개 없음
  assert.equal((await patch('org_and_sysadmin')).status, 200);
  assert.equal((await patch('public')).status, 409);
  assert.equal((await patch('org_admins')).status, 200);
  assert.equal((await get()).visibility, 'org_admins');
  assert.deepEqual((await get()).narrowTo, []);
  const side = await patch('sysadmin'); // 학교 관리자만 → 총괄만 은 좁히기가 아니다
  assert.equal(side.status, 409);
  assert.equal(side.json.code, 'board.err.widen_forbidden');
  assert.equal((await patch('org_admins')).status, 200); // 같은 범위는 그대로 통과
  assert.equal((await who.sys.call('GET', `/api/board/posts/${pid}`)).status, 404);
});
