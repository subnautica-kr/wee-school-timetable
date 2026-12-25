// T-1748: 기록 탭 대상 칸 한국어 이름표 · 「더 보기」 두 번 누르기 잠금
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TABLE_LABEL } from '../shared/audit-labels.js';
import { renderHTML } from './render-helpers.js';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
// AuditLog 의 useState 순서: orgs · pick · f · items · next · err · busy
const ROW = { id: 1, at: '2026-12-01T00:00:00Z', who: '김', action: 'link-request.send', table: 'link_request', rowId: 5, before: null, after: null };

test('9 서버가 audit 에 남기는 모든 표 이름에 한국어 이름표가 있다', () => {
  const found = new Set();
  for (const f of walk('server')) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = /action: *'[^']+'.*table: *'([a-z_]+)'/.exec(l); if (m) found.add(m[1]); }
  assert.ok(found.has('link_request'));
  assert.deepEqual([...found].filter((k) => !TABLE_LABEL[k]), []);
});

test('9 기록 탭 대상 칸에 link_request 가 아니라 「계정 연결 요청」이 나온다', async () => {
  const html = await renderHTML('web/src/admin/AuditLog.jsx', { props: { orgId: 3 }, seed: { 'AuditLog.jsx': [undefined, undefined, undefined, [ROW]] } });
  assert.match(html, /계정 연결 요청/);
  assert.doesNotMatch(html.replace(/<details[\s\S]*?<\/details>/g, ''), /link_request/);
});

test('8 불러오는 중이면 「찾기」·「더 보기」가 잠긴다', async () => {
  const seed = [undefined, undefined, undefined, [ROW], 'cursor', undefined, true];
  const busy = await renderHTML('web/src/admin/AuditLog.jsx', { props: { orgId: 3 }, seed: { 'AuditLog.jsx': seed } });
  const idle = await renderHTML('web/src/admin/AuditLog.jsx', { props: { orgId: 3 }, seed: { 'AuditLog.jsx': [undefined, undefined, undefined, [ROW], 'cursor', undefined, false] } });
  const btn = (h, label) => new RegExp(`<button[^>]*?(data-disabled|disabled)[^>]*>(?:(?!</button>)[\\s\\S])*${label}`).test(h);
  assert.ok(btn(busy, '더 보기'));
  assert.ok(btn(busy, '찾기'));
  assert.ok(!btn(idle, '더 보기'));
});
