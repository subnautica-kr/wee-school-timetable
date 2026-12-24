// 설명서 도해(그려 넣는 그림)를 찍는다(T-1582). 화면 사진은 book-shots.js, 도해는 이 파일.
//   node scripts/book-diagrams.js            원본 전부를 찍는다
//   node scripts/book-diagrams.js --id <id>  하나만 찍는다(여러 번 줄 수 있다)
//   node scripts/book-diagrams.js --list     원본 수 · 표식 수 · 없는 PNG 수만 센다(찍지 않음)
//
// 원본: scripts/도해/<id>.html — 머리에 <link rel="stylesheet" href="_공통.css"> 를 걸고 몸통을 <main class="도해"> 하나에 담는다.
// 결과: docs/설명서/그림/<id>.png — 너비 1280 · 배율 2(화면 사진과 같은 2560 px 폭) · 높이는 그림 몸통만큼.
// 표식: 본문의 `<!-- 그림: <id> | 도해 | … -->` — 표식은 있는데 원본이 없으면 --list 와 찍기 끝에 「원본 없음」으로 알린다.
// 끝 코드: 0 다 찍음 · 1 찍기 실패나 원본 없는 표식 있음.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BOOK = path.join(ROOT, 'docs', '설명서');
const SRC = path.join(ROOT, 'scripts', '도해');
const OUT = path.join(BOOK, '그림');
const WIDTH = 1280; // book-shots 기본 창(1280×800)과 같은 폭
const SCALE = 2; // book-shots deviceScaleFactor 와 같음

function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_DIR, ROOT].filter(Boolean);
  for (const d of tries) {
    try { return createRequire(path.join(d, 'x.js'))('playwright'); } catch { /* 다음 자리 */ }
  }
  throw new Error('playwright 를 못 찾음 — PLAYWRIGHT_DIR=<playwright 가 든 node_modules 의 부모 폴더> 로 알려 주세요');
}

// 원본 id 목록(_ 로 시작하는 공통 파일은 뺀다)
function sources() {
  return fs.readdirSync(SRC).filter((f) => f.endsWith('.html') && !f.startsWith('_')).map((f) => f.slice(0, -5)).sort();
}

// 본문 표식 가운데 경로 칸이 `도해` 인 것 — 틀 문서(_사진 틀·_편집 규칙)는 보기라 뺀다
function markers() {
  const out = [];
  const skip = new Set(['_사진 틀.md', '_편집 규칙.md']);
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (!f.endsWith('.md') || skip.has(path.relative(BOOK, p))) continue;
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/<!--\s*그림:\s*([^|\s]+)\s*\|\s*도해\s*\|/g)) out.push({ id: m[1], file: path.relative(BOOK, p) });
    }
  })(BOOK);
  return out;
}

function parseArgs(argv) {
  const a = { list: false, ids: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--list') a.list = true;
    else if (argv[i] === '--id') a.ids.push(argv[++i]);
    else throw new Error(`모르는 칸: ${argv[i]}`);
  }
  return a;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const have = sources();
  const marks = markers();
  const noSrc = marks.filter((m) => !have.includes(m.id));
  const noPng = marks.filter((m) => !fs.existsSync(path.join(OUT, `${m.id}.png`)));
  const unused = have.filter((id) => !marks.some((m) => m.id === id));

  if (args.list) {
    for (const m of noSrc) console.log(`원본 없음  ${m.id}  (${m.file})`);
    for (const m of noPng) console.log(`PNG 없음   ${m.id}  (${m.file})`);
    for (const id of unused) console.log(`표식 없음  ${id}  (scripts/도해/${id}.html 을 가리키는 본문 표식이 없음)`);
    console.log(`원본 ${have.length}개 · 도해 표식 ${marks.length}개 · 원본 없음 ${noSrc.length}개 · PNG 없음 ${noPng.length}개`);
    process.exit(noSrc.length ? 1 : 0);
  }

  for (const id of args.ids) if (!have.includes(id)) throw new Error(`원본 없음: scripts/도해/${id}.html`);
  const todo = args.ids.length ? args.ids : have;
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  let fail = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 800 }, deviceScaleFactor: SCALE, locale: 'ko-KR' });
    const page = await ctx.newPage();
    for (const id of todo) {
      try {
        await page.goto(pathToFileURL(path.join(SRC, `${id}.html`)).href);
        await page.evaluate(() => document.fonts.ready);
        const body = page.locator('main.도해');
        if ((await body.count()) !== 1) throw new Error('<main class="도해"> 가 하나가 아님');
        // 글자가 상자 밖으로 넘친 곳이 있으면 찍지 않고 알린다(잘림 방지)
        const over = await page.evaluate(() => [...document.querySelectorAll('main.도해 *')]
          .filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible')
          .map((e) => e.textContent.trim().slice(0, 20)));
        if (over.length) throw new Error(`넘침: ${over.join(' / ')}`);
        await body.screenshot({ path: path.join(OUT, `${id}.png`) });
        console.log(`찍음  ${id}`);
      } catch (e) {
        fail++;
        console.log(`실패  ${id}  ${e.message.split('\n')[0]}`);
      }
    }
  } finally {
    await browser.close();
  }
  for (const m of noSrc) console.log(`원본 없음  ${m.id}  (${m.file})`);
  console.log(`찍음 ${todo.length - fail}개 · 실패 ${fail}개 · 원본 없는 표식 ${noSrc.length}개`);
  process.exit(fail || noSrc.length ? 1 : 0);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
