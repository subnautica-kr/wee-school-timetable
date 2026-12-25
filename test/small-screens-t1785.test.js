// T-1785 못 놓은 수업 · 연락처 권유 · 계정 연결 날짜 계산
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { daysLeft, dateText, contactLooksOdd } from '../web/src/admin/linkView.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('24 기한이 비거나 깨지면 NaN 대신 null · 빈 글', () => {
  assert.equal(daysLeft(undefined), null);
  assert.equal(daysLeft('엉터리'), null);
  assert.equal(dateText(''), '');
  assert.equal(dateText('엉터리'), '');
  assert.equal(daysLeft('2026-12-25T00:00:00Z', Date.parse('2026-11-25T00:00:00Z')), 30);
});
test('25 날짜는 한국 시각으로 — UTC 15시는 한국 다음 날', () => {
  assert.equal(dateText('2026-12-04T15:30:00Z'), '2026-12-05');
  assert.equal(dateText('2026-12-05T14:59:00Z'), '2026-12-05');
});
test('23 연락처에 숫자도 @ 도 없으면 수상', () => {
  assert.equal(contactLooksOdd('abc'), true);
  assert.equal(contactLooksOdd(''), true);
  assert.equal(contactLooksOdd('내선 123'), false);
  assert.equal(contactLooksOdd('a@b'), false);
});
test('11 시수표(loads) 실패는 오류로 안 바꾸고 gen-info 실패만 다시 불러오기', () => {
  const s = src('web/src/grid/UnplacedList.jsx');
  assert.match(s, /\/loads`\)\.then\([^\n]*\.catch\(\(\) => \{ if \(!off\) setLines\(null\)/);
  assert.match(s, /unplaced-retry/);
  assert.match(s, /\}, \[P, tid, again\]\)/);
});
test('21 저장하면 한 줄 안내 · 덤 학교 이름이 눌린다', () => {
  assert.match(src('web/src/admin/ContactNudge.jsx'), /contact-saved/);
  assert.match(src('web/src/admin/AdminAccounts.jsx'), /onGo\(s\)/);
  assert.match(src('web/src/admin/AdminOrgs.jsx'), /<AdminAccounts onGo=/);
});
