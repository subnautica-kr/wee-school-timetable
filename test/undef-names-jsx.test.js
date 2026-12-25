// 정의 안 된 이름 검사 — web/src 의 모든 jsx(·js) 를 읽어 선언 안 된 식별자를 찾는다(바퀴 8 의 capBad 흰 화면 사고 방지).
// 새 의존성 없이 web/node_modules 의 @babel/parser·@babel/traverse(vite 플러그인이 끌어온 것)만 쓴다. 그리지 않고 읽기만 해서 빠르다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = path.join(ROOT, 'web', 'src');
const webRequire = createRequire(path.join(ROOT, 'web', 'package.json'));
const { parse } = webRequire('@babel/parser');
const traverseMod = webRequire('@babel/traverse');
const traverse = traverseMod.default?.default || traverseMod.default || traverseMod;

// 브라우저·표준 전역 — 여기 없는 이름이 선언 없이 쓰이면 걸린다
const GLOBALS = new Set(`undefined NaN Infinity globalThis window document navigator location history localStorage sessionStorage console
Object Array String Number Boolean Symbol BigInt Function Date RegExp Error TypeError RangeError SyntaxError ReferenceError Math JSON Promise Map Set WeakMap WeakSet Proxy Reflect Intl
parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape
setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame queueMicrotask structuredClone
fetch Headers Request Response URL URLSearchParams FormData Blob File FileReader AbortController AbortSignal Event CustomEvent EventTarget
Node Element HTMLElement HTMLInputElement HTMLTextAreaElement HTMLCanvasElement MutationObserver ResizeObserver IntersectionObserver
alert confirm prompt getComputedStyle matchMedia atob btoa TextEncoder TextDecoder Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array ArrayBuffer DataView
Image Audio WebSocket BroadcastChannel Notification crypto performance screen open print scrollTo
KeyboardEvent MouseEvent PointerEvent DOMParser XMLSerializer Worker indexedDB caches self top parent frames
createImageBitmap __APP_VERSION__ process arguments require module exports __dirname __filename import`.split(/\s+/));

// 지금 코드에 있는 진짜 정의 안 된 이름 — 「파일 상대경로:이름」. 고치면 여기서 뺀다(남아 있으면 실패해 알려 준다).
const KNOWN = new Set([
  'school/SpecialRooms.jsx:onSaved', // 바퀴 8 보고: 143째 줄 onSaved 가 props 에 없는 판(121줄은 있음) — 다른 판이 고치는 중
]);

function listSrc(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listSrc(p));
    else if (/\.(jsx|js)$/.test(e.name)) out.push(p);
  }
  return out;
}

export function undefinedNames(code, file = 'x.jsx') {
  const ast = parse(code, { sourceType: 'module', plugins: ['jsx'], errorRecovery: false });
  const found = new Set();
  traverse(ast, {
    Program(p) {
      for (const name of Object.keys(p.scope.globals)) if (!GLOBALS.has(name)) found.add(name);
    },
  });
  return [...found].sort();
}

test('web/src 의 jsx·js 에 정의 안 된 이름이 없다(알려진 예외만 빼고)', () => {
  const files = listSrc(SRC);
  assert.ok(files.length >= 50, `읽은 파일이 너무 적다: ${files.length}`);
  const hits = [];
  for (const f of files) {
    const rel = path.relative(SRC, f).split(path.sep).join('/');
    for (const n of undefinedNames(fs.readFileSync(f, 'utf8'), f)) hits.push(`${rel}:${n}`);
  }
  const fresh = hits.filter((h) => !KNOWN.has(h));
  const stale = [...KNOWN].filter((k) => !hits.includes(k));
  assert.deepEqual(fresh, [], `정의 안 된 이름: ${fresh.join(', ')}`);
  assert.deepEqual(stale, [], `이미 고쳐진 예외(목록에서 뺄 것): ${stale.join(', ')}`);
});

test('검사기 자체 검산 — 심은 정의 안 된 이름을 잡고 선언된 것은 놓아 준다', () => {
  assert.deepEqual(undefinedNames('export const A = () => <div>{capBad}</div>;'), ['capBad']);
  assert.deepEqual(undefinedNames('const x = 1; export const A = ({y}) => { const z = y + x; return <b>{z}{window.a}</b>; };'), []);
});
