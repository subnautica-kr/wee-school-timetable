// 문구 읽기 도우미 t·T 를 쓰는 파일이 그것을 가져오거나 안에서 정의하는지 소스로 본다(audit-log 가져오기 빠짐 재발 방지).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../scripts/text-scan.js';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist') continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (/\.(js|jsx)$/.test(e.name)) out.push(f);
  }
  return out;
}

const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
// 가져오기 · 선언 · 매개변수 · 화살표 매개변수 · 구조분해 중 하나로 이름이 묶이는가
const binds = (src, name) => new RegExp(
  String.raw`import\s[^;]*\b${name}\b[^;]*from|\bas\s+${name}\b|\b(?:const|let|var|function)\s+${name}\b|\(\s*${name}\s*[,)]|\b${name}\s*=>|[{,]\s*${name}\s*[,}]\s*=`,
).test(src);

test('text-import: t( · <T 를 쓰는 파일은 t · T 를 가져오거나 정의한다', () => {
  const files = ['server', 'shared', 'web/src'].flatMap((d) => walk(path.join(ROOT, d)))
    .filter((f) => !/[\\/]shared[\\/]text[\\/]/.test(f));
  const bad = [];
  for (const f of files) {
    const src = strip(fs.readFileSync(f, 'utf8'));
    if (/(^|[^\w.$])t\(/.test(src) && !binds(src, 't')) bad.push(`${path.relative(ROOT, f)}: t`);
    if (/<T[\s>/]/.test(src) && !binds(src, 'T')) bad.push(`${path.relative(ROOT, f)}: T`);
  }
  assert.deepEqual(bad, []);
});
