// T-1502 — Dockerfile 웹 단계가 web 이 들여오는 레포 밖 파일을 다 복사하는지(0.2.1 부터 빠져 있던 것).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const 도커 = fs.readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8');
const 웹단계 = 도커.split(/^FROM /m).find((s) => /AS web/.test(s)) || '';
const 복사 = 웹단계.split('\n').filter((l) => /^COPY\s/.test(l)).map((l) => l.trim().split(/\s+/).slice(1));
const 있나 = (원본, 대상) => 복사.some(([a, b]) => a.replace(/\/$/, '') === 원본 && b === 대상);

test('웹 단계(WORKDIR /web)에 web 이 상대경로로 들여오는 파일이 제 자리로 복사된다', () => {
  assert.match(웹단계, /WORKDIR \/web\b/);
  assert.ok(있나('shared', '/shared'), 'shared → /shared');
  assert.ok(있나('package.json', '/package.json'), 'vite.config.js 가 읽는 ../package.json');
  assert.ok(있나('CHANGELOG.md', '/CHANGELOG.md'), 'VersionHistory.jsx 가 들여오는 CHANGELOG.md');
  assert.ok(있나('scripts/precompress.js', '/scripts/precompress.js'), '빌드 후처리 ../scripts/precompress.js');
});
test('web 소스가 실제로 그 파일들을 가리킨다(복사 목록이 낡지 않게)', () => {
  assert.match(fs.readFileSync(new URL('../web/vite.config.js', import.meta.url), 'utf8'), /\.\.\/package\.json/);
  assert.match(fs.readFileSync(new URL('../web/src/admin/VersionHistory.jsx', import.meta.url), 'utf8'), /\.\.\/\.\.\/\.\.\/CHANGELOG\.md/);
  assert.match(fs.readFileSync(new URL('../web/package.json', import.meta.url), 'utf8'), /\.\.\/scripts\/precompress\.js/);
});
