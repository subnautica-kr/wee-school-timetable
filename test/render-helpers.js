// 화면을 실제로 그려서 재는 시험 도우미(T-1503) — 새 의존성 없이 web/node_modules 의 esbuild·react·react-dom·@mantine/core 만 쓴다.
// 컴포넌트 파일을 esbuild 로 메모리 번들(cjs · jsx automatic) → MantineProvider 로 감싸 renderToStaticMarkup → HTML 문자열.
// 서버 그리기라 useEffect·fetch 는 돌지 않는다. 처음 상태가 비어 있어 안 그려지는 칸은 seed 로 그 파일의 useState 첫 값을 차례로 바꿔 넣는다.
import { createRequire, Module } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WEB = path.join(ROOT, 'web');
const WEB_NM = path.join(WEB, 'node_modules');
const webRequire = createRequire(path.join(WEB, 'package.json'));
const esbuild = webRequire('esbuild');

const SEED_NS = 'render-seed-react';
const cache = new Map();

// seedFiles: useState 첫 값을 바꿔 넣을 파일 이름(끝 이름) 목록 — 그 파일이 들여오는 'react' 만 갈아 끼운다(Mantine 쪽 useState 는 그대로)
function seedPlugin(seedFiles) {
  return {
    name: 'render-seed',
    setup(b) {
      b.onResolve({ filter: /^react$/ }, (a) => {
        const base = path.basename(a.importer || '');
        if (a.namespace === 'file' && seedFiles.includes(base)) return { path: base, namespace: SEED_NS };
        return undefined;
      });
      b.onLoad({ filter: /.*/, namespace: SEED_NS }, (a) => ({
        resolveDir: WEB,
        loader: 'js',
        contents: `import * as R from ${JSON.stringify(path.join(WEB_NM, 'react', 'index.js'))};
export * from ${JSON.stringify(path.join(WEB_NM, 'react', 'index.js'))};
export default R;
const kind = (x) => (x === null || x === undefined || typeof x === 'function' ? null : Array.isArray(x) ? 'array' : typeof x);
export function useState(init) {
  const name = ${JSON.stringify(a.path)};
  const q = globalThis.__renderSeed?.[name];
  if (q && q.length) {
    const v = q.shift();
    const n = ++globalThis.__renderSeedUsed[name];
    const ki = kind(init), kv = kind(v);
    if (v !== undefined && ki && kv && ki !== kv) throw new Error('seed 가 ' + name + ' 의 useState 순서와 안 맞음(' + n + '번째: 첫 값은 ' + ki + ' 인데 seed 는 ' + kv + ')');
    if (v !== undefined) return R.useState(v);
  }
  return R.useState(init);
}`,
      }));
    },
  };
}

async function bundle(file, exportName, seedFiles) {
  const key = `${file}#${exportName}#${seedFiles.join(',')}`;
  if (cache.has(key)) return cache.get(key);
  const abs = path.resolve(ROOT, file);
  const entry = `
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MantineProvider, Modal } from '@mantine/core';
import * as M from ${JSON.stringify(abs)};
const C = M[${JSON.stringify(exportName)}];
if (!C) throw new Error('내보내기 없음: ' + ${JSON.stringify(exportName)});
// 창(Modal)은 문서 끝 포털로 빠지면 서버 그리기에 안 잡힌다 — 제자리에 그린다
const theme = { components: { Modal: Modal.extend({ defaultProps: { withinPortal: false, lockScroll: false, trapFocus: false, transitionProps: { duration: 0 } } }) } };
module.exports = (props) => renderToStaticMarkup(createElement(MantineProvider, { theme, defaultColorScheme: 'light' }, createElement(C, props)));
`;
  const out = await esbuild.build({
    stdin: { contents: entry, resolveDir: WEB, sourcefile: 'render-entry.jsx', loader: 'jsx' },
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    jsx: 'automatic',
    loader: { '.js': 'jsx', '.css': 'empty' },
    nodePaths: [WEB_NM],
    alias: { react: path.join(WEB_NM, 'react'), 'react-dom': path.join(WEB_NM, 'react-dom') },
    define: { __APP_VERSION__: '"0.0.0-test"', 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
    plugins: [seedPlugin(seedFiles)],
  });
  const m = new Module(abs);
  m.filename = path.join(WEB, 'render-entry.cjs');
  m.paths = Module._nodeModulePaths(WEB);
  m._compile(out.outputFiles[0].text, m.filename);
  cache.set(key, m.exports);
  return m.exports;
}

// 그리는 동안만 깔아 두는 최소 브라우저 흉내 — 끝나면 원래대로
function withBrowser(hash, fn) {
  const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }; };
  const win = {
    location: { pathname: '/', search: '', hash: hash || '', href: `http://localhost/${hash || ''}` },
    history: { pushState() {}, replaceState() {} },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    localStorage: store(), sessionStorage: store(),
  };
  const keys = ['window', 'localStorage', 'sessionStorage', 'fetch'];
  const saved = keys.map((k) => Object.getOwnPropertyDescriptor(globalThis, k));
  const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  set('window', win); set('localStorage', win.localStorage); set('sessionStorage', win.sessionStorage);
  set('fetch', () => new Promise(() => {})); // 그리기 중엔 답이 오지 않는다(서버 그리기는 effect 를 안 돌린다)
  try { return fn(); } finally {
    keys.forEach((k, i) => { if (saved[i]) Object.defineProperty(globalThis, k, saved[i]); else delete globalThis[k]; });
  }
}

// renderHTML('web/src/board/BoardModal.jsx', { props, exportName, hash, seed: { 'LoadUpload.jsx': [첫 useState 값, ...] } })
export async function renderHTML(file, { props = {}, exportName = 'default', hash = '', seed = {} } = {}) {
  const render = await bundle(file, exportName, Object.keys(seed).sort());
  globalThis.__renderSeed = Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, [...v]]));
  globalThis.__renderSeedUsed = Object.fromEntries(Object.keys(seed).map((k) => [k, 0]));
  try {
    const html = withBrowser(hash, () => render(props));
    // 준 seed 가 다 쓰였나 — 덜 쓰였으면 그 파일의 useState 가 seed 보다 적다(순서·개수가 밀림)
    for (const [k, v] of Object.entries(seed)) {
      const used = globalThis.__renderSeedUsed[k];
      if (used < v.length) throw new Error(`seed 가 ${k} 의 useState 순서와 안 맞음(${used + 1}번째: seed ${v.length}개 중 ${used}개만 쓰임)`);
    }
    return html;
  } finally { delete globalThis.__renderSeed; delete globalThis.__renderSeedUsed; }
}

// 앞 n 개 useState 는 건너뛰고(원래 첫 값) 그다음 값들을 seed 로 — [...Array(10), x] 대신 skipStates(10, x)
export const skipStates = (n, ...vals) => [...Array(n), ...vals];

// 아주 작은 HTML 읽기 도우미 — 속성으로 여는 태그 하나를 찾고, 그 태그 문자열을 돌려준다
export function tagWith(html, attr, value) {
  const re = new RegExp(`<[a-zA-Z]+[^>]*\\s${attr}="${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
  return html.match(re)?.[0] ?? null;
}

// 태그 이름·속성으로 찾은 요소의 안쪽 HTML(같은 이름 태그 중첩을 센다)
export function innerOf(html, attr, value) {
  const open = tagWith(html, attr, value);
  if (!open) return null;
  const name = open.match(/^<([a-zA-Z]+)/)[1];
  const start = html.indexOf(open) + open.length;
  const re = new RegExp(`<${name}[\\s>]|</${name}>`, 'g');
  re.lastIndex = start;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index);
  }
  return null;
}

export const textOf = (html) => (html ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
