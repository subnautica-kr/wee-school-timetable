// 설명서 책 화면 사진을 자동으로 찍는다(T-1507). 앱이 바뀌면 명령 하나로 다시 찍는다.
//   PLAYWRIGHT_DIR=<playwright 가 든 node_modules> node scripts/book-shots.js --serve [--only <id 접두>] [--list]
//
// 표식(docs/설명서/**/*.md) — 한 줄, 칸은 `|` 로 나눈다:
//   <!-- 그림: <id> | <화면 경로 #/…> | <누를 곳 글자, 쉼표로> | <설명> [| 계정=… | 창=… | 상태=… | 누름=…] -->
//   ![설명](그림/<id>.png)      ← 같은 줄 또는 바로 다음 줄. 경로는 그 md 파일 폴더 기준
// 확장 칸(없으면 기본값):
//   상태=빈학교 | 견본 | 시간표있음 | 선생님 | 총괄 (기본 견본) — 아래 STATES
//   계정=<로그인 ID> | 없음                          (기본은 상태마다 · 없음 = 로그인 안 한 화면)
//   창=기본(1280×800) | 폰(390×844) | <폭>x<높이>     (기본 기본)
//   누름=<글자>><글자>                               찍기 전에 차례로 누를 곳(창 열기 등) — `>` 로 잇는다
//   (화면 경로 자리에 `도해` = 손으로 그려 넣는 그림 — --list 로 세고 꼴만 보며 찍지 않는다. 누를 곳이 없으면 칸을 비운다 · `-`·①②③ ⛔)
//   기다림=<글자>                                    그 글자가 보일 때까지 기다렸다 찍는다(최대 120초 — 자동 생성 결과 등)
// 누를 곳 글자로 요소를 찾아(역할·이름 → 라벨 → 글자) 빨간 테두리와 번호 동그라미를 그려 넣고 찍는다.
// 못 찾으면 그 글자는 번호 없이 찍고 「못 찾음」 목록에 올린다(멈추지 않는다).
// 결과: 표식의 png 경로 + /tmp/book-shots/결과.json. 끝 코드: 0 다 찍음 · 2 못 찾음 있음 · 1 찍기 실패 있음.
// DB: BOOK_DATABASE_URL(기본 postgres://localhost:5432/tt_book) — localhost 만 허용(seed-screen.js 안전줄과 같음).
// --serve 없이 돌리면 --url(기본 http://127.0.0.1:3000)의 서버를 쓴다 — 그 서버도 같은 DB 를 봐야 한다.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BOOK = path.join(ROOT, 'docs', '설명서');
const OUT = '/tmp/book-shots';
const PW = 'Sample-4cha!'; // seed-screen.js 의 견본 비밀번호(로컬 전용)
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

// 상태 — 자료 꼴(seed)과 기본 계정. 같은 seed 를 쓰는 상태는 한 번만 심는다.
export const STATES = {
  빈학교: { seed: 'screen', account: 'solbaram-admin', note: '솔바람초 — 관리자만 있는 빈 학교' },
  견본: { seed: 'screen', account: 'hanbit-admin', note: '한빛중학교 — 교사 4 · 1학년 2반 · 시수 8줄' },
  시간표있음: { seed: 'gen', account: 'hanbit-admin', note: '견본 + 자동 생성 1순위 시안을 저장해 둔 상태' },
  선생님: { seed: 'gen', account: 'hanbit-t1', note: '시간표있음 자료에 교사(문이슬) 계정으로 로그인' },
  총괄: { seed: 'screen', account: 'admin', note: '견본 자료에 총괄관리자(「상위 기관」 시스템관리자) 계정으로 로그인' },
};
export const WINDOWS = { 기본: { width: 1280, height: 800 }, 폰: { width: 390, height: 844, phone: true } };
const ROLES = ['button', 'tab', 'link', 'menuitem', 'checkbox', 'radio', 'switch', 'textbox', 'combobox', 'spinbutton'];

// ── 표식 긁기 ──
export function parseMarker(text) {
  const parts = text.split('|').map((s) => s.trim());
  const [id = '', route = '', targets = '', desc = ''] = parts;
  const opt = {};
  for (const p of parts.slice(4)) {
    const i = p.indexOf('=');
    if (i > 0) opt[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  return {
    id, route, desc,
    targets: targets ? targets.split(',').map((s) => s.trim()).filter(Boolean) : [],
    state: opt['상태'] || '견본',
    account: opt['계정'],
    window: opt['창'] || '기본',
    clicks: opt['누름'] ? opt['누름'].split('>').map((s) => s.trim()).filter(Boolean) : [],
    wait: opt['기다림'] || '',
    unknown: Object.keys(opt).filter((k) => !['상태', '계정', '창', '누름', '기다림'].includes(k)),
  };
}

function mdFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? mdFiles(p) : d.name.endsWith('.md') ? [p] : [];
  });
}

// id 꼴 — `<권>-<장>-<쪽>-<a~z>`(예 2-8-3-a). 부록은 `<A~Z>-<쪽>-<a~z>`. 밑줄로 시작하는 파일(_시범·_사진 틀)은 견본이라 자유 꼴도 받는다.
// 머리말(docs/설명서/머리말.md)만 권·장이 없어 `0-0-<쪽>-<a~z>`(예 0-0-2-a).
const ID_BOOK = /^([1-5])-(\d+)-\d+-[a-z]$/;
const ID_APPX = /^[A-Z]-\d+-[a-z]$/;
const ID_PREFACE = /^0-0-\d+-[a-z]$/;
function idProblems(id, file) {
  const base = path.basename(file);
  if (base.startsWith('_')) return [];
  if (path.resolve(file) === path.join(BOOK, '머리말.md') && ID_PREFACE.test(id)) return [];
  const m = id.match(ID_BOOK);
  if (!m && !ID_APPX.test(id)) return [`id 「${id}」 꼴이 <권>-<장>-<쪽>-<a~z> 가 아님(예 2-8-3-a)`];
  const f = file.split(path.sep).join('/').match(/\/([1-5])권\/(\d+)-[^/]*$/);
  if (m && f && (m[1] !== f[1] || Number(m[2]) !== Number(f[2]))) return [`id 「${id}」 의 권·장이 파일 위치(${f[1]}권 ${Number(f[2])}장)와 다름`];
  return [];
}
// 그림 이름 — 표식 바로 다음의 그림 파일 이름은 `<id>.png`
function pngProblems(id, img) {
  if (!img) return [];
  const name = path.posix.basename(img[1]);
  return name === `${id}.png` ? [] : [`그림 이름 「${name}」 이 id 와 다름(${id}.png 여야 함)`];
}

export function scanFile(file, src = fs.readFileSync(file, 'utf8')) {
  const lines = src.split('\n');
  const out = [];
  let fence = false; // ``` 안의 표식은 보기 글이라 안 찍는다
  lines.forEach((line, n) => {
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence) return;
    const m = line.match(/<!--\s*그림:\s*(.*?)\s*-->/);
    if (!m) return;
    const mk = parseMarker(m[1]);
    mk.cells = m[1].split('|').map((x) => x.trim());
    const after = line.slice(line.indexOf('-->') + 3);
    const img = (after.match(/!\[[^\]]*\]\(([^)]+)\)/) || (lines[n + 1] || '').match(/!\[[^\]]*\]\(([^)]+)\)/));
    const problems = [];
    if (!mk.id) problems.push('id 없음');
    // 칸 수 — 앞 4칸(id | 경로 | 누를 곳 | 설명)이 다 있어야 한다. 누를 곳만은 비워 둘 수 있다(도해 등)
    if (mk.cells.length < 4) problems.push(`칸이 모자람 — 앞 4칸(id | 경로 | 누를 곳 | 설명) 중 ${mk.cells.length}칸뿐`);
    else {
      if (!mk.desc) problems.push('설명 칸이 빔');
    }
    if (mk.id) problems.push(...idProblems(mk.id, file), ...pngProblems(mk.id, img));
    if (!img) problems.push('바로 다음 줄에 ![…](그림/…png) 없음');
    if (!STATES[mk.state]) problems.push(`모르는 상태 「${mk.state}」`);
    if (!WINDOWS[mk.window] && !/^\d+x\d+$/.test(mk.window)) problems.push(`모르는 창 「${mk.window}」`);
    if (mk.unknown.length) problems.push(`모르는 칸 ${mk.unknown.join(',')}`);
    if (mk.route !== '도해' && !/^#?\//.test(mk.route)) problems.push(`화면 경로 「${mk.route}」 — #/… 이나 도해`);
    if (mk.targets.includes('-')) problems.push('누를 곳이 없으면 칸을 비워 둔다(「-」 ⛔)');
    if (mk.targets.some((x) => /[①-⑳]/.test(x))) problems.push('누를 곳에 ①②③ ⛔ — 화면 글자를 쉼표로');
    out.push({ ...mk, file: path.relative(ROOT, file), line: n + 1, png: img ? path.resolve(path.dirname(file), img[1]) : null, problems });
  });
  return out;
}

// 겹친 id — 같은 id 가 여러 자리에 나오면 뒤쪽 것들에 문제를 단다
export function markDuplicates(items) {
  const first = new Map();
  for (const it of items) {
    if (!it.id) continue;
    const at = first.get(it.id);
    if (at) it.problems.push(`id 겹침 — ${at.file}:${at.line} 에도 있음`);
    else first.set(it.id, it);
  }
  return items;
}
const scanAll = () => markDuplicates(mdFiles(BOOK).sort().flatMap((f) => scanFile(f)));

// ── 플레이라이트 들여오기(레포 의존성을 늘리지 않는다) ──
function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_DIR, ROOT].filter(Boolean);
  for (const d of tries) {
    try { return createRequire(path.join(d, 'x.js'))('playwright'); } catch { /* 다음 자리 */ }
  }
  throw new Error('playwright 를 못 찾음 — PLAYWRIGHT_DIR=<playwright 가 든 node_modules 의 부모 폴더> 로 알려 주세요');
}

// ── 서버 ──
function isLocalUrl(u) { try { return ['localhost', '127.0.0.1'].includes(new URL(u).hostname); } catch { return false; } }

async function serve(dbUrl) {
  const dist = path.join(OUT, 'dist');
  const vite = path.join(ROOT, 'web', 'node_modules', 'vite', 'bin', 'vite.js');
  const b = spawnSync(process.execPath, [vite, 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error'], { cwd: path.join(ROOT, 'web'), stdio: 'inherit', timeout: 180_000 });
  if (b.status !== 0) throw new Error('화면 빌드 실패');
  Object.assign(process.env, { DATABASE_URL: dbUrl, WEB_DIST: dist, SESSION_SECRET: process.env.SESSION_SECRET || 'book-shots-local', TRUST_PROXY: '0', COOKIE_SECURE: 'false' });
  const { createPool } = await import('../server/db.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  // 수백 장을 한 번에 찍으면 분당 API 한도(300)에 걸린다 — 책 찍기 서버만 한도를 넓힌다
  const app = createApp(pool, { apiLimit: 1e6, loginLimit: 1e6, cookieSecure: false });
  const srv = await new Promise((res, rej) => { const s = app.listen(0, '127.0.0.1', () => res(s)); s.on('error', rej); });
  return { url: `http://127.0.0.1:${srv.address().port}`, close: async () => { srv.closeAllConnections?.(); await new Promise((r) => srv.close(r)); await pool.end(); } };
}

function seed(dbUrl) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'seed-screen.js')], { env: { ...process.env, DATABASE_URL: dbUrl }, encoding: 'utf8', timeout: 120_000 });
  if (r.status !== 0) throw new Error(`seed-screen 실패: ${r.stderr || r.stdout}`);
}

// ── 브라우저 ──
function viewportOf(w) {
  if (WINDOWS[w]) return WINDOWS[w];
  const [width, height] = w.split('x').map(Number);
  return { width, height };
}

async function newContext(browser, win, storageState) {
  const v = viewportOf(win);
  const ctx = await browser.newContext({
    viewport: { width: v.width, height: v.height }, deviceScaleFactor: 2, locale: 'ko-KR',
    isMobile: !!v.phone, hasTouch: !!v.phone, storageState,
  });
  await ctx.addInitScript((ver) => { try { localStorage.setItem('wee.seenVersion', ver); } catch { /* 없어도 됨 */ } }, VERSION); // 새 판 알림 점이 안 찍히게
  return ctx;
}

async function login(browser, base, account) {
  const ctx = await newContext(browser, '기본');
  const page = await ctx.newPage();
  await page.goto(`${base}/`);
  await page.getByRole('textbox', { name: /^아이디/ }).fill(account); // 필수 칸 라벨 끝에 「*」가 붙는다
  await page.getByRole('textbox', { name: /^비밀번호/ }).fill(PW);
  const resp = page.waitForResponse((r) => r.url().includes('/api/auth/login'));
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  if (!(await resp).ok()) throw new Error(`${account} 로그인 실패`);
  await page.getByRole('heading', { name: '우리학교 시간표' }).waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {});
  const st = await ctx.storageState();
  await ctx.close();
  return st;
}

// 시간표있음: 자동 생성 화면에서 만들고 1순위 시안을 저장한다(생성기는 브라우저 워커에서만 돈다)
async function makeTimetable(browser, base, st) {
  const ctx = await newContext(browser, '기본', st);
  const page = await ctx.newPage();
  await page.goto(`${base}/#/gen`);
  await page.getByRole('button', { name: /^자동 생성 \(/ }).click({ timeout: 20_000 });
  await page.getByRole('button', { name: '이 시안 저장', exact: true }).click({ timeout: 180_000 });
  await page.getByText('시안으로 저장했어요').waitFor({ timeout: 20_000 });
  await ctx.close();
}

async function firstVisible(loc) {
  for (const el of await loc.all()) if (await el.isVisible().catch(() => false)) return el;
  return null;
}

// 누를 곳 글자 → 화면 요소. 역할+이름(딱 맞음) → 라벨·글자(딱 맞음) → 라벨(포함 — 필수 칸 「*」) → 단추·탭(포함) → 글자(포함)
export async function findTarget(page, text) {
  for (const role of ROLES) { const el = await firstVisible(page.getByRole(role, { name: text, exact: true })); if (el) return el; }
  for (const loc of [page.getByLabel(text, { exact: true }), page.getByText(text, { exact: true }), page.getByLabel(text), page.getByRole('button', { name: text }), page.getByRole('tab', { name: text }), page.getByText(text)]) {
    const el = await firstVisible(loc);
    if (el) return el;
  }
  return null;
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await page.waitForTimeout(300);
}

async function drawMarks(page, boxes) {
  await page.evaluate((marks) => {
    document.querySelectorAll('[data-book-mark]').forEach((e) => e.remove());
    for (const m of marks) {
      const ring = document.createElement('div');
      ring.dataset.bookMark = '';
      Object.assign(ring.style, { position: 'fixed', left: `${m.x - 4}px`, top: `${m.y - 4}px`, width: `${m.w + 8}px`, height: `${m.h + 8}px`, border: '3px solid #e03131', borderRadius: '8px', zIndex: 2147483646, pointerEvents: 'none', boxSizing: 'border-box' });
      const dot = document.createElement('div');
      dot.dataset.bookMark = '';
      dot.textContent = String(m.n);
      const r = 13;
      Object.assign(dot.style, { position: 'fixed', left: `${Math.max(0, m.x - 4 - r)}px`, top: `${Math.max(0, m.y - 4 - r)}px`, width: `${2 * r}px`, height: `${2 * r}px`, borderRadius: '50%', background: '#e03131', color: '#fff', font: 'bold 15px/26px sans-serif', textAlign: 'center', zIndex: 2147483647, pointerEvents: 'none', boxShadow: '0 0 0 2px #fff' });
      document.body.append(ring, dot);
    }
  }, boxes);
}

async function shoot(browser, base, mk, st) {
  const ctx = await newContext(browser, mk.window, st);
  const page = await ctx.newPage();
  try {
    await page.goto(`${base}/${mk.route.startsWith('#') ? mk.route : `#${mk.route}`}`);
    await settle(page);
    for (const c of mk.clicks) {
      const el = await findTarget(page, c);
      if (!el) throw new Error(`누름 「${c}」 못 찾음`);
      await el.click();
      await settle(page);
    }
    if (mk.wait) { await page.getByText(mk.wait).first().waitFor({ timeout: 120_000 }); await settle(page); }
    if (mk.targets[0]) await page.getByText(mk.targets[0]).first().waitFor({ timeout: 5_000 }).catch(() => {});
    const found = [];
    const missing = [];
    for (const [i, text] of mk.targets.entries()) {
      const el = await findTarget(page, text);
      if (el) found.push({ n: i + 1, el }); else missing.push(text);
    }
    if (found[0]) await found[0].el.scrollIntoViewIfNeeded().catch(() => {});
    const boxes = [];
    for (const f of found) { const b = await f.el.boundingBox(); if (b) boxes.push({ n: f.n, x: b.x, y: b.y, w: b.width, h: b.height }); }
    await drawMarks(page, boxes);
    fs.mkdirSync(path.dirname(mk.png), { recursive: true });
    await page.screenshot({ path: mk.png });
    return missing;
  } finally {
    await ctx.close();
  }
}

// ── 본체 ──
async function main() {
  const argv = process.argv.slice(2);
  const arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const only = arg('--only');
  let marks = scanAll();
  if (only) marks = marks.filter((m) => m.id.startsWith(only));
  const bad = marks.filter((m) => m.problems.length);

  if (argv.includes('--list')) {
    for (const m of marks) console.log(`${m.id}\t${m.state}\t${m.window}\t${m.route}\t${m.targets.join(',') || '-'}\t${m.file}:${m.line}${m.problems.length ? `\t⚠ ${m.problems.join(' · ')}` : ''}`);
    const byState = Object.entries(marks.reduce((a, m) => ({ ...a, [m.state]: (a[m.state] || 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(' · ');
    console.log(`표식 ${marks.length}개(${byState || '없음'}) · 꼴 틀림 ${bad.length}개`);
    process.exit(bad.length ? 1 : 0);
  }
  if (bad.length) {
    for (const m of bad) console.error(`꼴 틀림 ${m.file}:${m.line} ${m.id} — ${m.problems.join(' · ')}`);
    process.exit(1);
  }
  marks = marks.filter((m) => m.route !== '도해'); // 도해는 손으로 그려 넣는 그림 — 세기만 하고 찍지 않는다
  if (!marks.length) { console.log('찍을 표식 없음'); return; }

  const dbUrl = process.env.BOOK_DATABASE_URL || 'postgres://localhost:5432/tt_book';
  if (!isLocalUrl(dbUrl)) { console.error('BOOK_DATABASE_URL 이 localhost 가 아니다 — 거부'); process.exit(1); }
  const { chromium } = loadPlaywright();
  fs.mkdirSync(OUT, { recursive: true });
  const server = argv.includes('--serve') ? await serve(dbUrl) : { url: arg('--url') || 'http://127.0.0.1:3000', close: async () => {} };
  const browser = await chromium.launch();
  const results = [];
  try {
    // 같은 seed 끼리 묶어 한 번만 심는다(screen → gen 순)
    for (const kind of ['screen', 'gen']) {
      const group = marks.filter((m) => STATES[m.state].seed === kind);
      if (!group.length) continue;
      const sessions = {};
      const sessionOf = async (acc) => (sessions[acc] ??= await login(browser, server.url, acc));
      try {
        seed(dbUrl);
        if (kind === 'gen') await makeTimetable(browser, server.url, await sessionOf('hanbit-admin'));
      } catch (e) { // 처음 꼴을 못 만들면 그 묶음은 다 실패로 적고 다음 묶음으로
        for (const mk of group) results.push({ id: mk.id, 결과: '실패', 오류: `상태 준비 실패: ${e.message.split('\n')[0]}`, 못찾음: [], 초: 0 });
        console.log(`× ${kind} 상태 준비 실패 — ${e.message.split('\n')[0]}`);
        continue;
      }
      for (const mk of group) {
        const t0 = Date.now();
        const acc = mk.account || STATES[mk.state].account;
        try {
          const st = acc === '없음' ? undefined : await sessionOf(acc);
          const missing = await shoot(browser, server.url, mk, st);
          results.push({ id: mk.id, 결과: '성공', 파일: path.relative(ROOT, mk.png), 못찾음: missing, 초: (Date.now() - t0) / 1000 });
        } catch (e) {
          results.push({ id: mk.id, 결과: '실패', 오류: e.message.split('\n')[0], 못찾음: [], 초: (Date.now() - t0) / 1000 });
        }
        const r = results.at(-1);
        console.log(`${r.결과 === '성공' ? (r.못찾음.length ? '△' : '○') : '×'} ${r.id} ${r.초.toFixed(1)}초${r.못찾음.length ? ` 못 찾음: ${r.못찾음.join(', ')}` : ''}${r.오류 ? ` ${r.오류}` : ''}`);
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
  fs.writeFileSync(path.join(OUT, '결과.json'), JSON.stringify(results, null, 2));
  const ok = results.filter((r) => r.결과 === '성공');
  const miss = results.filter((r) => r.못찾음.length);
  const avg = results.reduce((a, r) => a + r.초, 0) / results.length;
  console.log(`찍음 ${ok.length}/${results.length} · 못 찾음 ${miss.length}장 · 한 장 평균 ${avg.toFixed(1)}초 → ${OUT}/결과.json`);
  process.exit(ok.length < results.length ? 1 : miss.length ? 2 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
