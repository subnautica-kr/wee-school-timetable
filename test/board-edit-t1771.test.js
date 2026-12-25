// T-1771 요청 보드 — 글·답글 고치기·내리기(소프트 삭제, 첨부 함께) · 관리자 딱지는 그 학교 살아 있는 소속만 · 첨부 5개 상한 동시성 · 목록 쪽 넘김
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';

const skip = !HAS_DB && 'DB 없음';
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('x')]);
const OCTET = { 'content-type': 'application/octet-stream' };

async function world(t) {
  const f = await setup(t);
  const who = { author: await f.as('staffA'), adminA: await f.as('adminA'), adminB: await f.as('adminB'), sys: await f.as('sys'), viewA: await f.as('viewA') };
  const write = async (c, visibility, title) => {
    const r = await c.call('POST', '/api/board/posts', { kind: 'bug', visibility, title, body: '연락처 010-1234-5678' });
    assert.equal(r.status, 201, r.text);
    return r.json.id;
  };
  return { f, who, write };
}

test('글쓴이는 자기 글·답글을 고친다 — 남은 못 고친다 · 고친 표시가 선다', { skip }, async (t) => {
  const { who, write } = await world(t);
  const pid = await write(who.author, 'public', '고칠 글');
  assert.equal((await who.adminA.call('PATCH', `/api/board/posts/${pid}`, { body: '관리자가 고침' })).status, 403);
  assert.equal((await who.sys.call('PATCH', `/api/board/posts/${pid}`, { body: '총괄이 고침' })).status, 403);
  assert.equal((await who.author.call('PATCH', `/api/board/posts/${pid}`, {})).status, 400);
  assert.equal((await who.author.call('PATCH', `/api/board/posts/${pid}`, { body: '연락처 지움' })).status, 200);
  const one = await who.author.call('GET', `/api/board/posts/${pid}`);
  assert.equal(one.json.post.body, '연락처 지움');
  assert.equal(one.json.post.title, '고칠 글');
  assert.ok(one.json.post.editedAt);
  assert.equal(one.json.post.canEdit, true);
  assert.equal((await who.adminA.call('GET', `/api/board/posts/${pid}`)).json.post.canEdit, false);

  const cid = (await who.author.call('POST', `/api/board/posts/${pid}/comments`, { body: '내 답글 010-9999-8888' })).json.id;
  const aid = (await who.adminA.call('POST', `/api/board/posts/${pid}/comments`, { body: '관리자 답글' })).json.id;
  assert.equal((await who.adminA.call('PATCH', `/api/board/comments/${cid}`, { body: '남의 답글 고침' })).status, 403);
  assert.equal((await who.author.call('PATCH', `/api/board/comments/${aid}`, { body: '남의 답글 고침' })).status, 403);
  assert.equal((await who.author.call('PATCH', `/api/board/comments/${cid}`, { body: '번호 지움' })).status, 200);
  const cm = (await who.author.call('GET', `/api/board/posts/${pid}`)).json.comments;
  const mine = cm.find((c) => c.id === cid);
  assert.equal(mine.body, '번호 지움');
  assert.ok(mine.editedAt);
  assert.equal(mine.canEdit, true);
  assert.equal(cm.find((c) => c.id === aid).canEdit, false);
});

test('내리기: 글쓴이 · 우리 학교 관리자 · 총괄관리자만 — 다른 학교 관리자·같은 학교 선생님은 못 한다 · 첨부·답글도 함께 내려간다', { skip }, async (t) => {
  const { f, who, write } = await world(t);
  const pid = await write(who.author, 'public', '내릴 글');
  const att = await who.author.call('POST', `/api/board/posts/${pid}/attachments?name=a.png`, PNG, OCTET);
  assert.equal(att.status, 201, att.text);
  await who.adminA.call('POST', `/api/board/posts/${pid}/comments`, { body: '답글' });
  assert.equal((await who.adminB.call('DELETE', `/api/board/posts/${pid}`)).status, 403);
  assert.equal((await who.viewA.call('DELETE', `/api/board/posts/${pid}`)).status, 403);
  assert.equal((await who.adminB.call('DELETE', `/api/board/attachments/${att.json.id}`)).status, 403);
  assert.equal((await who.adminB.call('GET', `/api/board/posts/${pid}`)).json.post.canTakeDown, false);
  assert.equal((await who.adminA.call('GET', `/api/board/posts/${pid}`)).json.post.canTakeDown, true);

  const del = await who.adminA.call('DELETE', `/api/board/posts/${pid}`);
  assert.equal(del.status, 200, del.text);
  assert.equal(del.json.attachments, 1);
  assert.equal(del.json.comments, 1);
  for (const c of Object.values(who)) {
    assert.equal((await c.call('GET', `/api/board/posts/${pid}`)).status, 404);
    assert.equal((await c.call('GET', `/api/board/attachments/${att.json.id}`)).status, 404);
    assert.ok(!(await c.call('GET', '/api/board/posts')).json.items.some((x) => x.id === pid));
  }
  // 소프트 삭제 — 줄은 남고 deleted_at 만 찬다
  const row = (await f.pool.query(`SELECT deleted_at FROM board_post WHERE id = $1`, [pid])).rows[0];
  assert.ok(row.deleted_at);
  const a = (await f.pool.query(`SELECT deleted_at FROM board_attachment WHERE post_id = $1`, [pid])).rows;
  assert.equal(a.length, 1);
  assert.ok(a[0].deleted_at);
  assert.equal((await who.adminA.call('DELETE', `/api/board/posts/${pid}`)).status, 404); // 두 번째는 없음

  // 글쓴이 본인도 · 총괄관리자도 내린다
  const p2 = await write(who.author, 'org_admins', '본인이 내릴 글');
  assert.equal((await who.author.call('DELETE', `/api/board/posts/${p2}`)).status, 200);
  const p3 = await write(who.author, 'sysadmin', '총괄이 내릴 글');
  assert.equal((await who.adminA.call('DELETE', `/api/board/posts/${p3}`)).status, 404); // 못 보는 글
  assert.equal((await who.sys.call('DELETE', `/api/board/posts/${p3}`)).status, 200);
});

test('묶음 머리 글을 내리면 묶인 글은 풀려 따로 선다', { skip }, async (t) => {
  const { who, write } = await world(t);
  const head = await write(who.author, 'org_admins', '머리 글');
  const kid = await write(who.author, 'org_admins', '묶일 글');
  assert.equal((await who.adminA.call('PUT', `/api/board/posts/${kid}/group`, { groupId: head })).status, 200);
  const del = await who.author.call('DELETE', `/api/board/posts/${head}`);
  assert.equal(del.json.ungrouped, 1);
  assert.equal((await who.author.call('GET', `/api/board/posts/${kid}`)).json.post.groupId, null);
});

test('답글·첨부 하나씩 내리기 — 답글 쓴 본인 · 관리자 · 글쓴이(첨부)', { skip }, async (t) => {
  const { who, write } = await world(t);
  const pid = await write(who.author, 'public', '하나씩 내릴 글');
  const mine = (await who.author.call('POST', `/api/board/posts/${pid}/comments`, { body: '내 답글' })).json.id;
  const adm = (await who.adminA.call('POST', `/api/board/posts/${pid}/comments`, { body: '관리자 답글' })).json.id;
  assert.equal((await who.author.call('DELETE', `/api/board/comments/${adm}`)).status, 403); // 글쓴이라도 남의 답글은 ✗
  assert.equal((await who.adminB.call('DELETE', `/api/board/comments/${mine}`)).status, 403);
  assert.equal((await who.author.call('DELETE', `/api/board/comments/${mine}`)).status, 200);
  assert.equal((await who.sys.call('DELETE', `/api/board/comments/${adm}`)).status, 200);
  assert.equal((await who.author.call('GET', `/api/board/posts/${pid}`)).json.comments.length, 0);
  const a = (await who.author.call('POST', `/api/board/posts/${pid}/attachments?name=a.png`, PNG, OCTET)).json.id;
  assert.equal((await who.author.call('DELETE', `/api/board/attachments/${a}`)).status, 200);
  assert.equal((await who.author.call('GET', `/api/board/posts/${pid}`)).json.attachments.length, 0);
  assert.equal((await who.author.call('GET', `/api/board/attachments/${a}`)).status, 404);
});

test('「기관 관리자」 딱지는 그 글 학교의 살아 있는 관리자 소속만 — 다른 학교 관리자 겸임은 ✗', { skip }, async (t) => {
  const { f, who, write } = await world(t);
  const dualA = await f.as('dual', f.orgA); // A 교직원 · B 기관 관리자(겸임)
  const pid = await write(dualA, 'org_admins', '겸임 선생님 글');
  await dualA.call('POST', `/api/board/posts/${pid}/comments`, { body: '제가 더 적어요' });
  await who.adminA.call('POST', `/api/board/posts/${pid}/comments`, { body: '관리자 답' });
  const cm = (await dualA.call('GET', `/api/board/posts/${pid}`)).json.comments;
  assert.equal(cm[0].byAdmin, false, 'B 학교 관리자 소속으로 A 글에 딱지가 붙으면 안 된다');
  assert.equal(cm[1].byAdmin, true);
  // A 관리자 소속을 지우면 딱지도 내려간다
  await f.pool.query(`UPDATE membership SET deleted_at = now() WHERE id = $1`, [f.users.adminA.mid]);
  const cm2 = (await dualA.call('GET', `/api/board/posts/${pid}`)).json.comments;
  assert.equal(cm2[1].byAdmin, false);
});

test('첨부 5개 상한 — 동시에 8개를 올려도 5개만 들어간다', { skip }, async (t) => {
  const { f, who, write } = await world(t);
  const pid = await write(who.author, 'public', '첨부 동시 글');
  const out = await Promise.all(Array.from({ length: 8 }, (_, i) => who.author.call('POST', `/api/board/posts/${pid}/attachments?name=a${i}.png`, PNG, OCTET)));
  assert.equal(out.filter((r) => r.status === 201).length, 5, out.map((r) => r.status).join(','));
  assert.equal(out.filter((r) => r.status === 409).length, 3);
  const n = (await f.pool.query(`SELECT count(*)::int AS n FROM board_attachment WHERE post_id = $1 AND deleted_at IS NULL`, [pid])).rows[0].n;
  assert.equal(n, 5);
});

test('목록 쪽 넘김 — next 로 이어 읽으면 빠짐·겹침 없이 다 나온다', { skip }, async (t) => {
  const { who, write } = await world(t);
  const ids = [];
  for (let i = 0; i < 5; i++) ids.push(await write(who.author, 'org_admins', `쪽 넘김 ${i}`));
  const seen = [];
  let next = 0;
  let pages = 0;
  while (next != null) {
    const r = await who.author.call('GET', `/api/board/posts?mine=1&limit=2&offset=${next}`);
    assert.equal(r.status, 200);
    seen.push(...r.json.items.map((x) => x.id));
    next = r.json.next;
    pages += 1;
  }
  assert.equal(pages, 3);
  assert.deepEqual([...seen].sort(), [...ids].sort());
  assert.equal((await who.author.call('GET', '/api/board/posts?limit=2&offset=-1')).status, 400);
});
