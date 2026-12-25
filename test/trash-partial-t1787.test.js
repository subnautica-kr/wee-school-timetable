// T-1787 휴지통 화면: 안내(notice)만 와도 노란 안내 · partial 이면 「일부 되살림」 배지
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const s = fs.readFileSync(new URL('../web/src/admin/TrashBox.jsx', import.meta.url), 'utf8');

test('못 살린 줄이 없어도 notice 가 오면 노란 안내', () => {
  assert.match(s, /r\.skipped \|\| r\.notice \? \{ color: 'yellow'/);
});
test('partial 이면 그 줄에 배지 · 값이 없으면 그리지 않는다', () => {
  assert.match(s, /r\.partial \? \[\.\.\.new Set\(\[\.\.\.p, b\.id\]\)\]/);
  assert.match(s, /partialIds\.includes\(b\.id\) && <Badge color="yellow"/);
  assert.match(s, /t\('admin\.trash\.partial_badge'\)/);
});
test('배지 문구 · 「기관」 없음', () => {
  assert.notEqual(t('admin.trash.partial_badge'), 'admin.trash.partial_badge');
  assert.ok(!t('admin.trash.partial_badge').includes('기관'));
});
