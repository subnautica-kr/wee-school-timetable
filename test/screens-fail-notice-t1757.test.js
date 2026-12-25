// T-1757 묶음 나: 화면 셋의 실패 안내 · 두 번 누르기 잠금 · 타이머 걷기. 화면 글은 소스 꼴로, 계산은 함수로 잰다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pendingCount } from '../web/src/admin/pendingCount.js';

const src = (p) => readFileSync(new URL(`../web/src/${p}`, import.meta.url), 'utf8');
const ok = (value) => ({ status: 'fulfilled', value });
const bad = { status: 'rejected', reason: new Error('x') };

test('pendingCount: 전출 읽기가 실패해도 가입 승인 수는 센다', () => {
  assert.equal(pendingCount(ok([1, 2]), bad), 2);
  assert.equal(pendingCount(bad, ok({ received: [1] })), 1);
  assert.equal(pendingCount(ok([1]), ok({ received: [1, 2] })), 3);
  assert.equal(pendingCount(bad, bad), 0);
});

test('Screens: 학교 바꾸기 실패 안내 + 잠금 · 안내 타이머 걷기 · allSettled', () => {
  const s = src('admin/Screens.jsx');
  assert.match(s, /async function switchOrg[\s\S]*?catch[\s\S]*?switch_fail/);
  assert.match(s, /if \(switching\) return/);
  assert.match(s, /clearTimeout\(tipTimer\.current\)/);
  assert.match(s, /Promise\.allSettled/);
  assert.doesNotMatch(s, /Promise\.all\(\[/);
});

test('DangerZone: 학기 읽기 실패 안내 · term 을 넘겨 받으면 스스로 안 읽는다', () => {
  const s = src('settings/DangerZone.jsx');
  assert.match(s, /'term' in props/);
  assert.match(s, /term_fail/);
  assert.match(s, /data-testid="term-fail"/);
});

test('Signup: 404 코드는 쓸 수 없는 초대 · 가입 뒤 로그인 실패는 가입됐다고 안내', () => {
  const s = src('signup/Signup.jsx');
  assert.match(s, /status === 404/);
  assert.match(s, /invite_bad/);
  assert.match(s, /posted = true;\s*await onSession/);
  assert.match(s, /signed_up_login_fail/);
});
