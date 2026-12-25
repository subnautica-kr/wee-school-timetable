// T-1700 되묻기 겹쳐 부르면 앞 약속을 false 로 푼다 · 시수 초과 단추 겹침 없음(첫 반 단추와 같은 곳으로 가는 앞단추 뺌) · 화면 이름 「고정·금지·피하기」
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('useConfirm: 새로 부를 때 앞 약속을 false 로 풀고 바꾼다', () => {
  const s = src('web/src/Confirm.jsx');
  assert.match(s, /res\.current\?\.\(false\); res\.current = ok;/);
});
test('OverFix: 반마다 단추만 · 첫 반과 같은 곳으로 가는 앞 단추 없음', () => {
  const s = src('web/src/generate/OverFix.jsx');
  assert.doesNotMatch(s, /go-loads-alert|targets\[0\]/);
  assert.match(s, /over-fix-class/);
});
test('화면 이름을 가리키는 문구는 「고정·금지·피하기」', () => {
  assert.match(t('grid.help.order'), /명단 → 고정·금지·피하기 순서/);
  assert.match(t('grid.welcome.lead'), /명단 → 고정·금지·피하기 순서/);
  assert.match(t('rules.detail.avoid_moved_link'), /^고정·금지·피하기 화면에서/);
});
