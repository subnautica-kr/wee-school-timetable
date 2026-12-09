// T-1500 — 도움·요청 창 글쓰기 칸을 보일지(화면 판정 순수 함수). 서버 길목과 같은 답이어야 한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { canWriteBoard } from '../web/src/board/canWrite.js';
import { ROLE } from '../shared/codes.js';

test('소속 없는 계정은 글쓰기 칸이 없다', () => {
  assert.equal(canWriteBoard({ role: ROLE.SYSADMIN, orgId: null }), false);
  assert.equal(canWriteBoard({ role: ROLE.ORG_ADMIN, orgId: null }), false);
});
test('총괄관리자는 소속이 있어도 글쓰기 권한이 없다', () => {
  assert.equal(canWriteBoard({ role: ROLE.SYSADMIN, orgId: 3 }), false);
});
test('학교 소속 관리자·선생님·보기만은 쓴다', () => {
  for (const role of [ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER]) assert.equal(canWriteBoard({ role, orgId: 3 }), true, role);
});
test('세션을 모르는 자리(user 없음)는 막지 않는다 — 서버가 방어선', () => {
  assert.equal(canWriteBoard(undefined), true);
});

import { boardWriteBlock } from '../web/src/board/canWrite.js';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

test('T-1502 왜 못 쓰나 — 총괄은 sysadmin, 소속 없음·권한 없음은 no_school, 쓸 수 있으면 null', () => {
  assert.equal(boardWriteBlock({ role: ROLE.SYSADMIN, orgId: null }), 'sysadmin');
  assert.equal(boardWriteBlock({ role: ROLE.SYSADMIN, orgId: 3 }), 'sysadmin');
  assert.equal(boardWriteBlock({ role: ROLE.ORG_ADMIN, orgId: null }), 'no_school');
  assert.equal(boardWriteBlock({ role: ROLE.STAFF, orgId: 3 }), null);
  assert.equal(boardWriteBlock(undefined), null);
});

test('T-1502 웹 소스는 server/ 를 들여오지 않는다(도커 웹 빌드는 shared·web 만 복사)', () => {
  const bad = [];
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (n === 'node_modules') continue;
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(jsx?|mjs)$/.test(n) && /(from|import)\s*\(?\s*['"][^'"]*\/server\//.test(readFileSync(p, 'utf8'))) bad.push(p);
    }
  };
  walk(new URL('../web/src', import.meta.url).pathname);
  assert.deepEqual(bad, []);
});

// T-1503 — 순수 함수만이 아니라 도움·요청 창을 실제로 그려서 「글쓰기」 탭에 무엇이 나오는지 잰다
import { renderHTML, innerOf, tagWith, textOf } from './render-helpers.js';
import { t } from '../shared/text/index.js';

const drawWrite = (user) => renderHTML('web/src/board/BoardModal.jsx', { props: { opened: true, onClose() {}, prefill: {}, user } }); // prefill 이 있으면 글쓰기 탭으로 열린다

test('T-1503 그린 창: 학교 소속 관리자는 글쓰기 칸이 있고 막힘 안내가 없다', async () => {
  const html = await drawWrite({ role: ROLE.ORG_ADMIN, orgId: 3 });
  const box = innerOf(html, 'data-testid', 'board-write');
  assert.ok(box, '글쓰기 칸');
  assert.ok(textOf(box).includes(t('board.write.submit')), '올리기 단추');
  assert.match(box, /<textarea/, '본문 칸');
  assert.equal(tagWith(html, 'data-testid', 'board-write-blocked'), null);
});

test('T-1503 그린 창: 총괄관리자는 글쓰기 칸 없이 sysadmin_no_write 안내', async () => {
  const html = await drawWrite({ role: ROLE.SYSADMIN, orgId: 3 });
  assert.equal(tagWith(html, 'data-testid', 'board-write'), null);
  assert.equal(textOf(innerOf(html, 'data-testid', 'board-write-blocked')), t('board.err.sysadmin_no_write'));
});

test('T-1503 그린 창: 소속 없는 계정은 글쓰기 칸 없이 no_school 안내', async () => {
  const html = await drawWrite({ role: ROLE.ORG_ADMIN, orgId: null });
  assert.equal(tagWith(html, 'data-testid', 'board-write'), null);
  assert.equal(textOf(innerOf(html, 'data-testid', 'board-write-blocked')), t('board.err.no_school'));
});
