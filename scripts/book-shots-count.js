// 설명서 분량을 한 가지 셈으로 전 장 다시 잰다(T-1559). 사용: node scripts/book-shots-count.js [설명서 폴더]
// 기준은 docs/설명서/_편집 규칙.md 7절 「글자(공백 포함, 그림 표식·코드 제외)」다. 고른 셈:
//  - 뺀다: 코드 펜스 블록(``` 안) · HTML 주석(<!-- -->, 그림 표식·찾아보기·확인 주석 모두) · 그림 줄 `![..](..)`
//          · 표 구분줄 `|---|` · 링크 주소 `[글](주소)` 는 글만 센다 · 줄바꿈 문자.
//  - 센다: 공백 포함 나머지 전부(굵게 `**`·표의 `|`·인라인 `코드`·캡션 포함). 7절에 안 적힌 곳이라 이쪽으로 골랐다.
//  - 장 글자 = 파일 전체(장 머리·끝 포함, 쪽 목록 장 목표가 머리·끝 700자를 합에 넣었으므로).
//  - 쪽 = `## ` 절 하나. 쪽 상한은 7절 꼴별 상한: 가 2,000 · 나 1,800 · 다 2,500 (꼴은 쪽 목록 표의 「꼴」 칸).
//  - 목표: 쪽 목록 `### …— \`파일\`` 아래 `목표 N자`. 90~110% 밖이면 ⚠.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const 기본 = path.join(__dirname, '..', 'docs', '설명서');
const 상한 = { 가: 2000, 나: 1800, 다: 2500 };

function 센다(본문) {
  const 줄들 = 본문.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/);
  let 코드 = false, 합 = 0;
  for (let 줄 of 줄들) {
    if (/^\s*```/.test(줄)) { 코드 = !코드; continue; }
    if (코드) continue;
    if (/^\s*!\[[^\]]*\]\([^)]*\)\s*$/.test(줄)) continue;
    if (/^\s*\|[\s:|-]+\|\s*$/.test(줄)) continue;
    줄 = 줄.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
    합 += [...줄].length;
  }
  return 합;
}

function 쪽별(본문) {
  const 결과 = {};
  const 조각 = 본문.split(/^(?=## )/m);
  for (const 덩이 of 조각) {
    const m = /^## (\S+)/.exec(덩이);
    if (m) 결과[m[1]] = 센다(덩이);
  }
  return 결과;
}

function 목록읽기(글) {
  const 장들 = [];
  let 지금 = null;
  for (const 줄 of 글.split(/\r?\n/)) {
    const h = /^### (.+?) — `([^`]+\.md)`/.exec(줄);
    if (h) { 지금 = { 이름: h[1], 파일: h[2], 목표: 0, 쪽: {} }; 장들.push(지금); continue; }
    if (!지금) continue;
    const t = /^쪽 \d+ · 그림 \d+ · 목표 ([\d,]+)자/.exec(줄);
    if (t) { 지금.목표 = +t[1].replace(/,/g, ''); continue; }
    const r = /^\| (\S+) \| .*? \| (가|나|다) \|.*\| ([\d,]+) \|\s*$/.exec(줄);
    if (r) 지금.쪽[r[1]] = { 꼴: r[2], 목표: +r[3].replace(/,/g, '') };
  }
  return 장들;
}

function 실행(폴더) {
  const 장들 = 목록읽기(fs.readFileSync(path.join(폴더, '_쪽 목록.md'), 'utf8'));
  let 밖 = 0, 넘음 = [];
  for (const 장 of 장들) {
    const p = path.join(폴더, 장.파일);
    if (!fs.existsSync(p)) { console.log(`${장.이름} · 파일 없음 · 목표 ${장.목표} ⚠`); 밖++; continue; }
    const 본문 = fs.readFileSync(p, 'utf8');
    const 글자 = 센다(본문);
    const 퍼 = Math.round((글자 / 장.목표) * 100);
    const 경고 = 퍼 < 90 || 퍼 > 110;
    if (경고) 밖++;
    console.log(`${장.이름} · ${글자} · ${장.목표} · ${퍼}%${경고 ? ' ⚠' : ''}`);
    const 쪽 = 쪽별(본문);
    for (const [절, 정보] of Object.entries(장.쪽)) {
      const g = 쪽[절];
      if (g != null && g > 상한[정보.꼴]) 넘음.push(`${절}(${정보.꼴}) ${g}자 > 상한 ${상한[정보.꼴]}`);
    }
  }
  console.log(넘음.length ? `쪽 상한 넘음: ${넘음.join(' · ')}` : '쪽 상한 넘음: 없음');
  console.log(`밖 ${밖}장`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) 실행(process.argv[2] || 기본);
export { 센다, 쪽별, 목록읽기 };
