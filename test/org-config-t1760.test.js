// T-1760 — 설정 화면의 전출 자동 승인 스위치도 켤 때는 되묻는다(끌 때는 안 물음)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderHTML } from './render-helpers.js';

const TR = 'web/src/admin/Transfers.jsx';
// TransferAutoSwitch useState 순서: on, busy, err, msg, ask
const sw = (ask) => renderHTML(TR, { exportName: 'TransferAutoSwitch', props: { P: '/api/x', value: false }, seed: { 'Transfers.jsx': [false, false, '', '', ask] } });

test('스위치를 켜려 하면 되묻는 창이 뜬다(닫힌 때는 없다)', async () => {
  assert.doesNotMatch(await sw(false), /transfer-auto-ask/);
  assert.match(await sw(true), /transfer-auto-ask/);
});

test('켤 때만 되묻고 PUT 은 「자동 승인 켜기」 뒤에만 나간다(끌 때는 바로)', () => {
  const src = readFileSync(TR, 'utf8');
  assert.match(src, /checked \? setAsk\(true\) : flip\(false\)/);
  assert.match(src, /setAsk\(false\); flip\(true\)/);
  assert.doesNotMatch(src, /onChange=\{\(e\) => flip\(e\.currentTarget\.checked\)\}/);
});
