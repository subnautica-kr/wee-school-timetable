// T-1851 · 5차 5번 — rows.js 가 쓰는 문구 키가 shared/text 에 다 있고, 줄 부품 RuleRow 가 키로 그려진다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROWS } from '../web/src/rules/rows.js';
import { t } from '../shared/text/index.js';
import { renderHTML } from './render-helpers.js';

const keys = () => [
  ...ROWS.map((r) => r.textKey),
  ...ROWS.filter((r) => r.picks).flatMap((r) => r.picks.map((p) => `rules.pick.${r.textKey.split('.').pop()}_${p}`)),
];

test('rows.js 의 줄 이름·고름 키가 문구 파일에 다 있다', () => {
  const ks = keys();
  assert.equal(ROWS.length, 18);
  assert.ok(ks.length >= 27);
  for (const k of ks) {
    const s = t(k); // 없으면 시험 중 던진다
    assert.ok(typeof s === 'string' && s.length > 0 && !s.includes('⟦'), k);
  }
});

test('RuleRow: 고르개 줄은 고름 낱말로 · 바뀐 줄엔 바꿈 표시', async () => {
  const base = await renderHTML('web/src/rules/RuleRow.jsx', { props: { row: 'consec', weights: {} } });
  for (const k of ['rules.row.consec', 'rules.pick.consec_join', 'rules.pick.consec_reduce', 'rules.pick.consec_none']) assert.ok(base.includes(t(k)), k);
  assert.ok(base.includes('data-changed="0"'));
  const chg = await renderHTML('web/src/rules/RuleRow.jsx', { props: { row: 'consec', weights: { off: ['prefConsec'] } } });
  assert.ok(chg.includes('data-changed="1"') && chg.includes(t('rules.rowui.changed')));
});

test('RuleRow: 켜기 줄·세기 줄', async () => {
  const sw = await renderHTML('web/src/rules/RuleRow.jsx', { props: { row: 'oneSubjectDay', weights: {} } });
  assert.ok(sw.includes(t('rules.rowui.on')) && sw.includes('type="checkbox"'));
  const bd = await renderHTML('web/src/rules/RuleRow.jsx', { props: { row: 'lunchBreak', weights: {} } });
  assert.ok(bd.includes(t('rules.row.lunch_break')));
});
