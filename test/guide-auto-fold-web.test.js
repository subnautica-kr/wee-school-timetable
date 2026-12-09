// T-1409w 안내 한 층 — 「한 번 보면 저절로」 판정(isFirstView) · 배지는 내가 할 일만(badgeCount) · 닫기 단추가 사라졌는지 정적 점검
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isFirstView } from '../shared/feature-guide.js';
import { badgeCount, isActionKind, ACTION_KINDS } from '../shared/notify-badge.js';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('봤다 판정: 저장값이 없거나 비면 처음 · 값이 있으면 이미 봄', () => {
  assert.equal(isFirstView(null), true);
  assert.equal(isFirstView(undefined), true);
  assert.equal(isFirstView(''), true);
  assert.equal(isFirstView('1'), false);
  assert.equal(isFirstView('0'), false, '값이 뭐든 적혀 있으면 본 것');
});

test('배지 숫자: 안내성 소식은 빼고 할 일 건수 + 내가 할 일 종류 소식만', () => {
  assert.equal(badgeCount({ 'board.reply': 3, 'me.leave': 1 }, []), 0, '안내성만 있으면 0');
  assert.equal(badgeCount({ 'board.reply': 3 }, [{ count: 2 }, { count: 1 }]), 3, '할 일 건수는 그대로');
  assert.equal(badgeCount({ 'substitute.posted': 2, 'roster_vacated': 1, 'transfer.approved': 5 }, [{ count: 1 }]), 4);
  assert.equal(badgeCount(undefined, undefined), 0);
  assert.ok(isActionKind('substitute.assigned') && !isActionKind('substitute.taken') && !isActionKind('board.reply'));
  assert.ok(ACTION_KINDS.length >= 3);
});

test('닫기를 눌러야 사라지는 다섯이 없다 — 순서 안내·홈 화면 추가·새 버전 점·종의 새', () => {
  const screens = src('web/src/admin/Screens.jsx');
  assert.ok(!/ORDER_KEY[^;]*localStorage\.setItem|setItem\(ORDER_KEY|setItem\(A2HS_KEY/.test(screens), '직접 쓰는 닫기 저장이 없다');
  assert.match(screens, /useSeenOnce\(ORDER_KEY/);
  assert.match(screens, /useSeenOnce\(A2HS_KEY/);
  assert.ok(!/withCloseButton onClose=\{close\}/.test(screens));
  const guide = src('web/src/grid/Guide.jsx');
  assert.doesNotMatch(guide, /MenuIntro|isFirstView|writeSeen\(/, '소개 상자와 「처음 봤나」 기억을 걷었다(T-1478)');
  const hist = src('web/src/admin/VersionHistory.jsx');
  assert.match(hist, /writeSeenVersion\(__APP_VERSION__\)/);
  const bell = src('web/src/admin/Bell.jsx');
  assert.ok(!/\(isNew \? 1 : 0\)/.test(bell), '종 배지에 새 기능 1 을 더하지 않는다');
  assert.match(bell, /writeSeenVersion/);
});

test('문구: 필수 규칙 풀이 한 줄 · 메뉴 새 이름', () => {
  assert.ok(t('generate.gen_intro.hard_note').startsWith('필수 규칙:'), '낱말 옆 풀이 한 줄은 문구 키에서 읽는다');
  assert.match(t('generate.gen_intro.notice'), /^필수 규칙\(/);
  assert.ok(!/gen_intro/.test(src('web/src/generate/AutoGen.jsx')), '소개 본문은 도움말 몫(T-1480 걷음 · 옆 판이 옮김)');
  assert.equal(t('guide.order.s1'), '학교 자료 › ' + t('school.tabs.loads')); // T-1481: 순서 첫머리는 시수표
});
