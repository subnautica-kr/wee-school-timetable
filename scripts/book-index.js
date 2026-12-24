#!/usr/bin/env node
// 설명서 합본 찾아보기 뽑기 — 책 본문의 <!-- 찾아보기: … --> 표식을 긁어 docs/설명서/찾아보기.md 를 만든다.
//   node scripts/book-index.js            찾아보기.md 쓰고 링크를 제목과 대조
//   node scripts/book-index.js --check    찾아보기.md 가 지금 책과 다르면 exit 1
//   node scripts/book-index.js --verify   쓰지 않고 찾아보기.md 링크만 제목과 대조
//   --dir <설명서 폴더>                    (기본 docs/설명서 · 시험용)
// 표식 꼴(_편집 규칙.md 10절): <!-- 찾아보기: 낱말 --> · <!-- 찾아보기: 낱말 | 다른 이름 → 낱말 -->
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const DIR = path.resolve(di >= 0 ? args[di + 1] : path.join(__dirname, '..', 'docs', '설명서'));
const OUT = path.join(DIR, '찾아보기.md');

const read = (p) => fs.readFileSync(p, 'utf8');

// 앵커 꼴은 book-shots-toc.js 와 같다: 소문자 · 글자·숫자·_·- 만 남김 · 공백은 -
const slug = (t) => t.trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');

// 책 파일 목록(밑줄로 시작하는 파일·폴더, 목차.md, 찾아보기.md 제외) — 책 차례대로
const rank = (rel) => { const t = rel.split('/')[0]; return t === '머리말.md' ? 0 : t === '부록' ? 9 : /^\d/.test(t) ? +t[0] : 5; };
function walk(d, pre = '') {
  let out = [];
  for (const n of fs.readdirSync(d, { withFileTypes: true })) {
    if (n.name.startsWith('_')) continue;
    const rel = pre + n.name;
    if (n.isDirectory()) out = out.concat(walk(path.join(d, n.name), rel + '/'));
    else if (n.name.endsWith('.md') && rel !== '목차.md' && rel !== '찾아보기.md') out.push(rel);
  }
  return out;
}
const bookFiles = () => walk(DIR).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'ko', { numeric: true }));

// 코드 블록 밖의 모든 제목(#~######)과 표식
function scan(file) {
  const heads = [], marks = [];
  let fence = null, cur = null;
  read(file).split(/\r?\n/).forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (fence) return;
    const m = line.match(/^(#{1,6}) (.+?)\s*#*\s*$/);
    if (m) { cur = m[2]; heads.push(m[2]); }
    for (const x of line.matchAll(/<!--\s*찾아보기:(.*?)-->/g)) marks.push({ raw: x[1].trim(), head: cur, line: i + 1 });
  });
  return { heads, marks };
}

const enc = (rel) => rel.replace(/ /g, '%20');

function collect() {
  const words = new Map(); // 낱말 → [{rel, head}]
  const sees = new Map();  // 다른 이름 → Set(낱말)
  const bad = [];
  let marks = 0;
  for (const rel of bookFiles()) {
    const { marks: ms } = scan(path.join(DIR, rel));
    for (const m of ms) {
      marks++;
      const where = `${rel}:${m.line}`;
      if (!m.head) { bad.push(`${where} 앞 제목 없음 — ${m.raw}`); continue; }
      if (!m.raw) { bad.push(`${where} 빈 표식`); continue; }
      for (const part of m.raw.split('|').map((s) => s.trim())) {
        if (!part) { bad.push(`${where} 빈 칸 — ${m.raw}`); continue; }
        const ar = part.split('→').map((s) => s.trim());
        if (ar.length > 2 || ar.some((s) => !s)) { bad.push(`${where} 「→」 꼴 틀림 — ${part}`); continue; }
        if (ar.length === 2) {
          if (!sees.has(ar[0])) sees.set(ar[0], new Set());
          sees.get(ar[0]).add(ar[1]);
        } else {
          if (!words.has(part)) words.set(part, []);
          const l = words.get(part);
          if (!l.some((x) => x.rel === rel && x.head === m.head)) l.push({ rel, head: m.head });
        }
      }
    }
  }
  for (const [from, to] of sees) for (const t of to) if (!words.has(t)) bad.push(`보기 대상 낱말 없음 — ${from} → ${t}`);
  return { words, sees, bad, marks };
}

// 첫소리 머리
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const BASE = { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' };
const initial = (w) => {
  const c = w.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) { const k = CHO[Math.floor((c - 0xac00) / 588)]; return BASE[k] || k; }
  return '영문·숫자·기호';
};
const GROUPS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', '영문·숫자·기호'];
const esc = (t) => t.replace(/([\[\]])/g, '\\$1');

function build() {
  const plan = read(path.join(DIR, '_쪽 목록.md'));
  const book = (plan.match(/^# (.+?) 쪽 목록/m) || [, '책'])[1];
  const { words, sees, bad, marks } = collect();
  const all = [...new Set([...words.keys(), ...sees.keys()])].sort((a, b) => a.localeCompare(b, 'ko'));
  const out = [`# ${book} 찾아보기`, '', '> `scripts/book-index.js` 가 만든 결과다. 손으로 고치지 않는다. 책이 바뀌면 다시 돌린다(`--check` 로 낡음 확인). 낱말 표식 규칙은 `_편집 규칙.md` 10절.', ''];
  out.push(`낱말 ${all.length}개 · 표식 ${marks}개 · 처음 읽는 목차는 [목차](목차.md)`, '');
  for (const g of GROUPS) {
    const list = all.filter((w) => initial(w) === g);
    if (!list.length) continue;
    out.push(`## ${g}`, '');
    for (const w of list) {
      const parts = [];
      for (const l of words.get(w) || []) parts.push(`[${esc(l.head)}](${enc(l.rel)}#${slug(l.head)})`);
      const seeTo = [...(sees.get(w) || [])].filter((t) => !(words.get(w) || []).length || t !== w);
      if (seeTo.length) parts.push(`보기 → ${seeTo.join(' · ')}`);
      out.push(`- **${w}** — ${parts.join(' · ')}`);
    }
    out.push('');
  }
  return { text: out.join('\n'), bad, marks, nWords: all.length };
}

// 찾아보기.md 의 링크를 실제 파일·제목과 대조한다
function verify(text) {
  const bad = [], cache = {};
  let n = 0;
  for (const m of text.matchAll(/\[([^\]]|\\\])*?\]\(([^)#]+\.md)#([^)]*)\)/g)) {
    if (m[2] === '목차.md') continue;
    n++;
    const rel = m[2].replace(/%20/g, ' ');
    const fp = path.join(DIR, rel);
    if (!fs.existsSync(fp)) { bad.push(`파일 없음: ${rel}`); continue; }
    cache[rel] = cache[rel] || scan(fp).heads.map(slug);
    if (!cache[rel].includes(m[3])) bad.push(`앵커 없음: ${rel}#${m[3]}`);
  }
  return { n, bad };
}

const report = (r) => {
  console.log(`링크 ${r.n}개 대조 — 어긋남 ${r.bad.length}`);
  r.bad.forEach((b) => console.log('  ' + b));
  return r.bad.length === 0;
};
const reportBad = (bad) => { if (bad.length) { console.log(`꼴 틀린 표식 ${bad.length}`); bad.forEach((b) => console.log('  ' + b)); } };

if (args.includes('--verify')) process.exit(report(verify(read(OUT))) ? 0 : 1);

const { text, bad, marks, nWords } = build();
reportBad(bad);
if (args.includes('--check')) {
  const cur = fs.existsSync(OUT) ? read(OUT) : null;
  if (cur !== text) { console.log('찾아보기.md 가 낡았다 — node scripts/book-index.js 로 다시 만든다'); process.exit(1); }
  console.log('찾아보기.md 최신');
  process.exit(0);
}
fs.writeFileSync(OUT, text);
console.log(`쓴 곳: ${OUT} · 표식 ${marks} · 낱말 ${nWords}`);
process.exit(report(verify(text)) ? 0 : 1);
