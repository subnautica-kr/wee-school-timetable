#!/usr/bin/env node
// 설명서 합본 목차 뽑기 — docs/설명서/목차.md 를 만든다.
//   node scripts/book-shots-toc.js            목차.md 쓰고 링크를 제목과 대조
//   node scripts/book-shots-toc.js --check    목차.md 가 지금 책과 다르면 exit 1
//   node scripts/book-shots-toc.js --verify   쓰지 않고 목차.md 링크만 제목과 대조
//   --dir <설명서 폴더>                        (기본 docs/설명서 · 시험용)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const DIR = path.resolve(di >= 0 ? args[di + 1] : path.join(__dirname, '..', 'docs', '설명서'));
const OUT = path.join(DIR, '목차.md');

const read = (p) => fs.readFileSync(p, 'utf8');

// 책이 쓰는 앵커 꼴: 소문자 · 글자·숫자·_·- 만 남김 · 공백은 -
const slug = (t) => t.trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');

// 코드 블록 밖의 # · ## 제목과 그림 표식 수
function scan(file) {
  const heads = [];
  let fence = null, figs = 0;
  for (const line of read(file).split(/\r?\n/)) {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    figs += (line.match(/<!--\s*그림:/g) || []).length;
    const m = line.match(/^(#{1,2}) (.+?)\s*#*\s*$/);
    if (m) heads.push({ lv: m[1].length, text: m[2] });
  }
  return { heads, figs };
}

const files = (d) => fs.readdirSync(d).filter((n) => n.endsWith('.md') && !n.startsWith('_')).sort();

function build() {
  const plan = read(path.join(DIR, '_쪽 목록.md'));
  const book = (plan.match(/^# (.+?) 쪽 목록/m) || [, '책'])[1];
  const volName = {};
  for (const m of plan.matchAll(/^## \d+\. (\d)권 (.+)$/gm)) volName[m[1]] = m[2].trim();

  const groups = [{ name: '머리말', list: ['머리말.md'], dir: '' }];
  for (let v = 1; v <= 5; v++) groups.push({ name: `${v}권 ${volName[v] || ''}`.trim(), list: files(path.join(DIR, v + '권')).map((n) => v + '권/' + n), vol: true });
  groups.push({ name: '부록', list: files(path.join(DIR, '부록')).map((n) => '부록/' + n) });

  const out = [`# ${book} 목차`, '', '> `scripts/book-shots-toc.js` 가 만든 결과다. 손으로 고치지 않는다. 책이 바뀌면 다시 돌린다(`--check` 로 낡음 확인).', '', '낱말로 찾으려면 [찾아보기](찾아보기.md)를 봅니다.', ''];
  for (const g of groups) {
    const items = g.list.map((rel) => ({ rel, ...scan(path.join(DIR, rel)) }));
    const chapters = items.reduce((s, i) => s + i.heads.filter((h) => h.lv === 1).length, 0);
    const figs = items.reduce((s, i) => s + i.figs, 0);
    out.push(`## ${g.name}` + (g.vol ? ` (장 ${chapters} · 그림 ${figs})` : ` (그림 ${figs})`), '');
    for (const it of items) {
      const enc = it.rel.replace(/ /g, '%20');
      for (const h of it.heads) {
        const ind = h.lv === 1 ? '' : '  ';
        out.push(`${ind}- [${h.text.replace(/([\[\]|])/g, '\\$1')}](${enc}#${slug(h.text)})`);
      }
    }
    out.push('');
  }
  return out.join('\n');
}

// 목차.md 의 링크를 실제 파일·제목과 대조한다. 어긋난 것을 돌려준다.
function verify(text) {
  const bad = [];
  const cache = {};
  let n = 0;
  for (const m of text.matchAll(/^\s*- \[(.+)\]\(([^)#]+)#([^)]*)\)$/gm)) {
    n++;
    const rel = m[2].replace(/%20/g, ' ');
    const fp = path.join(DIR, rel);
    if (!fs.existsSync(fp)) { bad.push(`파일 없음: ${rel}`); continue; }
    cache[rel] = cache[rel] || scan(fp).heads.map((h) => slug(h.text));
    if (!cache[rel].includes(m[3])) bad.push(`앵커 없음: ${rel}#${m[3]}`);
  }
  return { n, bad };
}

const report = (r) => {
  console.log(`링크 ${r.n}개 대조 — 어긋남 ${r.bad.length}`);
  r.bad.forEach((b) => console.log('  ' + b));
  return r.bad.length === 0;
};

if (args.includes('--verify')) process.exit(report(verify(read(OUT))) ? 0 : 1);

const text = build();
if (args.includes('--check')) {
  const cur = fs.existsSync(OUT) ? read(OUT) : null;
  if (cur !== text) { console.log('목차.md 가 낡았다 — node scripts/book-shots-toc.js 로 다시 만든다'); process.exit(1); }
  console.log('목차.md 최신');
  process.exit(0);
}
const r = verify(text); // 쓰기 전에 만든 글을 그대로 대조
fs.writeFileSync(OUT, text);
console.log(`쓴 곳: ${OUT} · 장·절 줄 ${r.n}`);
process.exit(report(r) ? 0 : 1);
