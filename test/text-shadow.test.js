// 가림 검사 — 문구 도우미(fail · t · failTx)를 가져오는 파일이 같은 이름을 안에서 다시 정의하면 빨강.
// 배경: trash.js 지역 fail(res, e) 가 공용 fail 을 가려 학기 비우기가 300초 멈췄다(T-1318a).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../scripts/text-scan.js';

const NAMES = ['fail', 't', 'failTx'];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist') continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (/\.(js|jsx)$/.test(e.name)) out.push(f);
  }
  return out;
}

const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

// 가져온 이름 목록
function importedNames(src) {
  const got = new Set();
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from/g)) {
    for (const part of m[1].split(',')) {
      const [orig, alias] = part.split(/\s+as\s+/).map((x) => x.trim());
      const local = alias || orig;
      if (NAMES.includes(local)) got.add(local);
    }
  }
  return got;
}

// 가림 = 가져온 이름을 안쪽 칸(블록)에서 다시 만들어, 그 칸 안에서 가려진 이름이 불리는 것.
//  · 함수꼴 재정의(function fail( · const fail = (…) => · const fail = async · = function)는 불리지 않아도 짚는다 — 지역 fail(res, e) 사고(trash.js)
//  · 값꼴 재정의(const t = 학기 줄 …)는 같은 칸 안에서 t( 로 불릴 때만 짚는다 — 안 부르면 가림이 아니다
export function shadowHits(source) {
  const src = strip(source);
  const hits = [];
  for (const name of importedNames(src)) {
    const re = new RegExp(
      '(?:^|[\\s;{(])(function\\s*\\*?\\s+' + name + '\\s*\\(|(?:const|let|var)\\s+' + name
      + '(?![\\w$])\\s*(=\\s*(?:async\\b|function\\b|\\([^)]*\\)\\s*=>|[A-Za-z_$][\\w$]*\\s*=>))?)', 'gm');
    for (const m of src.matchAll(re)) {
      const isFn = m[1].startsWith('function') || Boolean(m[2]);
      // 정의가 든 칸의 끝 — 여는 괄호보다 닫는 괄호가 많아지는 자리
      let depth = 0, end = src.length;
      for (let i = m.index + m[0].length; i < src.length; i++) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}' && --depth < 0) { end = i; break; }
      }
      const scope = src.slice(m.index + m[0].length, end);
      const called = new RegExp('(?<![\\w$.])' + name + '\\s*\\(').test(scope);
      if (isFn || called) hits.push({ name, line: src.slice(0, m.index).split('\n').length });
    }
  }
  return hits;
}

test('text-shadow: 심은 지역 fail 은 잡힌다 (검사기 검산)', () => {
  const bad = `import { fail } from '../fail.js';\nexport function r() {\n  const fail = (res, e) => res.status(500).json({ error: e.message });\n}\n`;
  assert.equal(shadowHits(bad).length, 1);
  assert.equal(shadowHits(`import { fail } from '../fail.js';\nfunction r() {\n  function fail(res, e) { return 1; }\n}\n`).length, 1);
  assert.equal(shadowHits(`import { t } from './x.js';\nfunction t(k) { return k; }\n`).length, 1);
  assert.equal(shadowHits(`import { t } from './x.js';\nfunction g() {\n  const t = rows[0];\n  return t('k');\n}\n`).length, 1);
  // 안 부르면 가림이 아니다 · 다른 칸의 t( 도 아니다
  assert.equal(shadowHits(`import { t } from './x.js';\nfunction g() {\n  const t = rows[0];\n  return t.id;\n}\nfunction h() { return t('k'); }\n`).length, 0);
  // 안 가져오면 지역 정의는 가림이 아니다 · 매개변수 t 는 정의 줄이 아니다
  assert.equal(shadowHits(`const fail = () => 1;\n`).length, 0);
  assert.equal(shadowHits(`import { t } from './x.js';\nconst f = (t) => t + 1;\n`).length, 0);
});

test('text-shadow: server · shared · web/src 에서 가져온 fail · t · failTx 를 안에서 다시 정의한 파일이 없다', () => {
  const files = ['server', 'shared', 'web/src'].flatMap((d) => walk(path.join(ROOT, d)));
  const bad = [];
  for (const f of files) {
    for (const h of shadowHits(fs.readFileSync(f, 'utf8'))) bad.push(`${path.relative(ROOT, f)}:${h.line} ${h.name}`);
  }
  assert.deepEqual(bad, [], `가져온 이름을 지역으로 다시 정의함(가림): ${bad.join(' · ')}`);
});
