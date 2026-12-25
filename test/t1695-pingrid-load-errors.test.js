// T-1695 고정·금지 격자 — 읽기 실패를 빈 목록으로 삼키지 않나 · 대상 0개 안내 · 거부 사유 「외 n개」. 화면 원문 검사.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const src = readFileSync(new URL('../web/src/school/PinGrid.jsx', import.meta.url), 'utf8');

test('useList 는 실패를 빈 목록으로 바꾸지 않고 오류를 돌려준다', () => {
  assert.doesNotMatch(src, /catch\(\(\) => \{[^}]*setData\(\[\]\)/);
  assert.doesNotMatch(src, /setData\(\[\]\)/);
  assert.match(src, /setError\(/);
  assert.match(src, /data-testid="pin-load-error"/);
});

test('대상 0개 안내와 거부 「외 n개」가 화면에 있다', () => {
  assert.match(src, /pin-no-target/);
  assert.match(src, /grid_rejected_more/);
  for (const k of ['load_failed', 'no_target_class', 'no_target_teacher', 'no_target_room']) assert.ok(t(`school.pin.grid_${k}`, { 사유: 'x' }).length > 5, k);
  assert.match(t('school.pin.grid_rejected_more', { 개수: 3 }), /외 3개/);
});
