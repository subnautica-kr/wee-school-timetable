// T-1495 시험 서버는 127.0.0.1 로만 받는다 — `::`(모든 주소)로 받으면 맥에선 다른 프로세스가 같은 포트의 127.0.0.1 을
// 찍어서 묶을 수 있고, 그러면 우리가 127.0.0.1 로 보낸 요청(방금 만든 계정 로그인 등)을 그쪽이 받아 404 를 낸다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// 다른 프로세스가 127.0.0.1:port 를 묶어 보고 결과(bound | EADDRINUSE …)를 돌려준다
const steal = (port) => new Promise((resolve, reject) => {
  const src = `const s=require('node:http').createServer((q,r)=>{r.statusCode=404;r.end('foreign')});`
    + `s.on('error',(e)=>{process.stdout.write(e.code);process.exit(0)});`
    + `s.listen(${port},'127.0.0.1',()=>{process.stdout.write('bound');setTimeout(()=>process.exit(0),1500)});`;
  const c = spawn(process.execPath, ['-e', src], { stdio: ['ignore', 'pipe', 'inherit'] });
  let out = '';
  c.stdout.on('data', (d) => { out += d; if (out) resolve({ out, c }); });
  c.on('error', reject);
  c.on('exit', () => resolve({ out, c }));
});

test('가짜 학교 틀의 서버 포트는 다른 프로세스가 127.0.0.1 로 가로챌 수 없다 · 로그인 뒤 요청이 그대로 우리 서버로 간다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (t) => {
  const E = await setupSchoolEnv(t, 'lb');
  assert.equal(E.server.address().address, '127.0.0.1');
  const { out, c } = await steal(E.server.address().port);
  t.after(() => c.kill());
  assert.equal(out, 'EADDRINUSE', '다른 프로세스가 같은 포트의 127.0.0.1 을 묶었다');
  const r = await E.call('GET', '/api/auth/session');
  assert.equal(r.status, 200);
  assert.equal(Number(r.json.user.orgId), Number(E.orgId));
});

test('시험 파일에 모든 주소로 받는 listen(0) 이 없다', () => {
  const bad = [];
  const walk = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) { if (f.name !== 'node_modules') walk(p); continue; }
      if (!/\.(m?js)$/.test(f.name)) continue;
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        if (/\.listen\(\s*0\s*(,\s*\(|\))/.test(line)) bad.push(`${path.relative(here, p)}:${i + 1}`);
      });
    }
  };
  walk(here);
  assert.deepEqual(bad, [], `127.0.0.1 을 넣어라: ${bad.join(' ')}`);
});
