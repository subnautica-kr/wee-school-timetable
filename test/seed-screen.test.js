// 화면 판용 씨앗(scripts/seed-screen.js) — 운영 주소 거부 안전줄. DB 에 닿기 전에 exit 1 로 끝나야 한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'seed-screen.js');
const run = (url) => spawnSync(process.execPath, [script], { env: { ...process.env, DATABASE_URL: url, DATABASE_URL_FILE: '' }, encoding: 'utf8', timeout: 15000 });

for (const url of ['postgres://u:p@db.example.com:5432/x', 'postgres://u:p@localhost.evil.com/x', 'postgres://u:p@10.0.0.5/x', 'postgres://u:p@127.0.0.1.evil.com/x', 'not a url']) {
  test(`운영·낯선 주소는 거부하고 exit 1: ${url}`, () => {
    const r = run(url);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /아무것도 하지 않았다/);
  });
}
