// T-1746 — 기관 설정 읽기 실패 땐 저장을 잠근다 · 전출 「자동 승인 켜기」는 되묻고 처리 중인 카드만 잠근다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHTML, skipStates, tagWith, textOf } from './render-helpers.js';
import { DEFAULTS } from '../web/src/orgConfig.js';

const ORG = 'web/src/settings/OrgConfig.jsx';
// useState 순서: c, msg, warn, loadFailed, tick, monthBad
const orgHtml = (loadFailed) => renderHTML(ORG, { props: { P: '/api/x' }, seed: { 'OrgConfig.jsx': [DEFAULTS, null, [], loadFailed] } });

test('설정 읽기에 실패하면 저장 단추가 잠기고 다시 읽기 단추가 뜬다', async () => {
  const html = await orgHtml(true);
  assert.match(tagWith(html, 'data-testid', 'org-save'), /disabled/);
  assert.match(html, /data-testid="org-reload"/);
});

test('읽기에 성공했으면 저장 단추가 열려 있고 다시 읽기 단추는 없다', async () => {
  const html = await orgHtml(false);
  assert.doesNotMatch(tagWith(html, 'data-testid', 'org-save'), /disabled/);
  assert.doesNotMatch(html, /org-reload/);
});

const TR = 'web/src/admin/Transfers.jsx';
// useState 순서: data, err, msg, busy, autoAsk, ask, stale, rej
const cards = [{ id: 1, text: '가 선생님', createdAt: '2026-12-01T00:00:00Z' }, { id: 2, text: '나 선생님', createdAt: '2026-12-01T00:00:00Z' }];
const trHtml = (...rest) => renderHTML(TR, { props: { orgId: 1 }, seed: { 'Transfers.jsx': [{ received: cards, autoApprove: false }, '', '', ...rest] } });

test('자동 승인 링크를 누르면 되묻는 창이 뜬다(창이 닫힌 때는 없다)', async () => {
  assert.doesNotMatch(await trHtml(new Set(), false), /transfer-auto-ask/);
  assert.match(await trHtml(new Set(), true), /transfer-auto-ask/);
});

test('한 카드를 처리 중이면 그 카드 단추만 잠긴다', async () => {
  const html = await trHtml(new Set([1]), false);
  const cardsHtml = html.split('data-testid="transfer-card"').slice(1);
  assert.equal(cardsHtml.length, 2);
  assert.match(cardsHtml[0], /data-loading/);
  assert.doesNotMatch(cardsHtml[1], /data-loading|disabled/);
});
