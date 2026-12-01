// T-1416w 모바일·가입 안내 — 윗메뉴 390 폭 묶음 이름 감춤 · 가입 화면 첫 관리자 안내 · 서버 시작 경고 · 홈 화면 추가는 저절로 걷힘
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('윗메뉴: 390 폭에서 묶음 이름 글자는 감추고 구분선만 둔다(데스크톱 규칙은 그대로)', () => {
  const css = src('web/src/grid/print.css');
  assert.match(css, /@media \(max-width: 480px\) \{[^@]*\.app-tab-group \{ font-size: 0 !important/);
  assert.match(css, /^\.app-tab-group \{ padding: 8px 12px 2px;/m, '데스크톱 묶음 머리 규칙 유지');
});

test('가입 화면: 처음 관리자 안내 문구가 있고 화면이 그린다', () => {
  assert.match(t('signup.form.admin_first'), /총괄\(교육지원청\)이 만들어 드려요/);
  assert.match(src('web/src/signup/Signup.jsx'), /signup\.form\.admin_first/);
});

test('서버 시작: COOKIE_SECURE 가 켜져 있으면 http 로그인 불가 경고 한 줄', () => {
  assert.match(src('server/index.js'), /COOKIE_SECURE !== 'false'\) console\.warn\(t\('admin\.srv_boot\.cookie_secure_http'\)\)/);
  assert.match(t('admin.srv_boot.cookie_secure_http'), /COOKIE_SECURE=false TRUST_PROXY=0/);
});

test('홈 화면 추가 안내는 닫기 없이 한 번만 보이고 저절로 걷힌다', () => {
  const s = src('web/src/admin/Screens.jsx');
  assert.match(s, /useSeenOnce\(A2HS_KEY, \{ enabled: !!phone && !standalone, hideAfter: 15000 \}\)/);
});
