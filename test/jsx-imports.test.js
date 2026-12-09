// JSX 에 쓴 대문자 컴포넌트 이름이 그 파일 안에서 정의(import·선언·매개변수)돼 있는지 센다.
// vite 빌드는 정의 안 된 JSX 이름을 통과시켜 화면에서야 ReferenceError 가 난다(T-1310c).
// 방법: 주석을 걷고, `<Name` · `</Name` 자리가 아닌 곳에 Name 이 한 번이라도 나오면 정의된 것으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'src');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (p.endsWith('.jsx')) out.push(p);
  }
  return out;
}

function undefinedTags(src) {
  // 두 주석을 한 번에 앞에서부터 걷는다 — 줄 주석 안의 `/*`(예: `// 서버: /x/*`)가 블록 주석 시작으로 읽혀
  // 뒤 수백 줄을 먹지 않게(T-1444: SchoolSetup.jsx 8줄 `/school-setup/*` 가 300줄 `*/` 까지 삼켰다).
  const code = src.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`])\/\/.*$/gm, (m, pre) => pre ?? '');
  const used = new Set([...code.matchAll(/<\/?([A-Z]\w*)/g)].map((m) => m[1]));
  return [...used].filter((n) => !new RegExp(String.raw`(?<!<|</)\b${n}\b`).test(code));
}

test('undefinedTags 는 import 빠진 이름을 잡는다 (검사기 자체 검산)', () => {
  assert.deepStrictEqual(undefinedTags('const a = <Foo x={1} />;'), ['Foo']);
  assert.deepStrictEqual(undefinedTags("import Foo from './F.jsx';\nconst a = <Foo />;"), []);
  assert.deepStrictEqual(undefinedTags('// import Foo\nconst a = <Foo.Bar />;'), ['Foo']);
  // 줄 주석 안의 `/*` 는 블록 주석을 열지 않는다 — 열면 아래 정의가 걷혀 헛 NG 가 난다
  assert.deepStrictEqual(undefinedTags('// 서버: /a/*\nfunction Foo() {}\n/* x */\nconst a = <Foo />;'), []);
});

test('web/src 의 모든 .jsx: JSX 컴포넌트 이름이 정의돼 있다', () => {
  const bad = [];
  for (const f of walk(ROOT)) {
    const miss = undefinedTags(fs.readFileSync(f, 'utf8'));
    if (miss.length) bad.push(`${path.relative(ROOT, f)}: ${miss.join(', ')}`);
  }
  assert.deepStrictEqual(bad, []);
});
