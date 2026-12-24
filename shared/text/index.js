// 문구 읽기 — 화면·서버·출력물이 같은 t() 하나로 shared/text/<영역>.js 의 문구를 읽는다.
// 설계: 볼트 「화면 문구 분리 설계 (2026-11-25)」 1·2·4절. 언어는 하나라 언어 상태·번역 라이브러리는 없다.
// 키는 「영역.묶음.쓰임」(영역 = 파일 이름). 변수는 한글 이름 {이름}. 변수 바로 뒤 (을/를) 같은 조사 표시는 받침을 보고 고른다.
// 꾸밈은 둘만: [[낱말]] = 낱말 풀이(화면은 <T> 가 <Term> 으로 그림) · **굵게**. t() 는 꾸밈을 벗긴 글자를 준다.
import common from './common.js';
import roster from './roster.js';
import signup from './signup.js';
import notify from './notify.js';
import board from './board.js';
import school from './school.js';
import grid from './grid.js';
import generate from './generate.js';
import rules from './rules.js';
import operations from './operations.js';
import attendance from './attendance.js';
import output from './output.js';
import admin from './admin.js';
import settings from './settings.js';
import guide from './guide.js';
import audit from './audit.js';
import glossary from './glossary.js';
import labels from './labels.js';

// 영역 파일 — 파일 이름이 키의 첫 토막이다. 새 영역 파일을 만들면 여기와 scripts/text-scan.js 의 AREA_FILES 를 같이 늘린다.
export const AREAS = { common, roster, signup, notify, board, school, grid, generate, rules, operations, attendance, output, admin, settings, guide, audit };
export const GLOSSARY_TABLE = glossary;
export const LABELS = labels;

// 시험(node --test) 안에서는 없는 키·빠진 변수를 던지고, 운영에선 ⟦키⟧ 를 내고 죽지 않는다.
const env = globalThis.process?.env ?? {};
export const STRICT = Boolean(env.NODE_TEST_CONTEXT) || env.NODE_ENV === 'test';

// 변수와 조사 표시 사이에 닫는 꺾쇠·괄호(」 』 ))가 하나 끼어도 받는다: 「{이름}」(을/를) → 「학교」를
const VAR = /\{([^{}\s]+)\}(?:([」』)])?(\((?:을\/를|를\/을|이\/가|가\/이|은\/는|는\/은|와\/과|과\/와|으로\/로|로\/으로|이랑\/랑|아\/야|이에요\/예요)\)))?/g;
const PAIRS = { // [받침 있을 때, 없을 때]
  '을/를': ['을', '를'], '를/을': ['을', '를'], '이/가': ['이', '가'], '가/이': ['이', '가'],
  '은/는': ['은', '는'], '는/은': ['은', '는'], '와/과': ['과', '와'], '과/와': ['과', '와'],
  '이랑/랑': ['이랑', '랑'], '아/야': ['아', '야'], '이에요/예요': ['이에요', '예요'],
};
// 숫자·영문으로 끝나면 읽는 소리로 받침을 본다(0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔 · 10 십 → 받침, ㄹ 은 으로/로 에서 「로」).
const DIGIT_JONG = { 0: 21, 1: 8, 2: 0, 3: 16, 4: 0, 5: 0, 6: 1, 7: 8, 8: 8, 9: 0 };
function jongOf(word) {
  const s = String(word).trim();
  if (!s) return 0; // 빈 글(시험이 이름을 비워 부르는 경우)은 받침 없음
  const c = s.charCodeAt(s.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28;
  const ch = s[s.length - 1];
  if (ch >= '0' && ch <= '9') return DIGIT_JONG[ch];
  if (/[lmnLMN]/.test(ch)) return ch.toLowerCase() === 'l' ? 8 : 4;
  return 0; // 그 밖(영문 모음·기호)은 받침 없음으로 본다
}

// 변수 바로 뒤 조사 표시를 받침으로 고른다. 예: josa('학교', '으로/로') → '로'
export function josa(word, pair) {
  const j = jongOf(word);
  if (pair === '으로/로' || pair === '로/으로') return j === 0 || j === 8 ? '로' : '으로';
  const p = PAIRS[pair];
  if (!p) throw new Error(`unknown josa pair: ${pair}`);
  return j ? p[0] : p[1];
}

// 우리 학교 낱말(T-1359) — 학교마다 부르는 말이 갈리는 낱말. 문구엔 {낱말:기본}(조사) 로 적고, 그릴 때 학교가 고른 말로 채운다.
// 고를 수 있는 말은 labels.js 의 school_word(칸 이름 = 기본 낱말 · 첫 값이 기본). 학교 값은 기관 설정 words 에 { 기본: 고른 말 } 로 둔다.
const WORD = '낱말:';
const WORD_TABLE = Object.fromEntries(Object.entries(labels.school_word).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, Object.keys(v)]));
export const WORD_SLOTS = Object.keys(WORD_TABLE);
export const wordChoices = (base) => WORD_TABLE[base] ?? [];
export const wordOk = (base, v) => wordChoices(base).includes(v);
// 받은 값에서 아는 칸·고를 수 있는 말만 남긴다
export const cleanWords = (w) => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([k, v]) => wordOk(k, v)));
// 같은 낱말 묶음은 같은 객체 하나로(liveText 가 묶음마다 만든 표를 다시 쓰게)
const interned = new Map();
export function internWords(w) {
  const c = cleanWords(w);
  const key = JSON.stringify(WORD_SLOTS.filter((b) => b in c).map((b) => [b, c[b]]));
  if (!interned.has(key)) interned.set(key, Object.freeze(c));
  return interned.get(key);
}
const BASE_WORDS = internWords({});
let schoolWords = BASE_WORDS;
// 서버는 요청마다 학교가 달라 전역 값을 못 쓴다 — 요청 범위의 낱말을 주는 함수를 건다(T-1364 · server/words.js).
// 함수가 undefined 를 주면(요청 밖·기관 밖) 전역 값(화면은 setSchoolWords 로 넣은 값 · 서버는 기본 낱말).
let wordsSource = null;
export function setWordsSource(fn) { wordsSource = typeof fn === 'function' ? fn : null; }
let forceBase = 0;
const activeWords = () => (forceBase ? BASE_WORDS : wordsSource?.() ?? schoolWords);
// fn 을 기본 낱말로 잠깐 돌린다(동기 함수만) — 올리기가 학교가 낱말을 바꾸기 전의 옛 양식 머리·시트 이름도 알아보게(T-1364)
export function inBaseWords(fn) { forceBase += 1; try { return fn(); } finally { forceBase -= 1; } }
// 지금 낱말 글과 기본 낱말 글(같으면 하나)
export const bothWords = (fn) => [...new Set([fn(), inBaseWords(fn)])];
// 화면이 학교 설정을 받으면 부른다
export function setSchoolWords(w) { schoolWords = internWords(w); }
export const schoolWord = (base) => activeWords()[base] ?? base;
// 지금 고른 낱말(워커처럼 따로 도는 곳에 넘길 때)
export const currentWords = () => ({ ...activeWords() });

// 파일 읽을 때 만드는 문구 표(이름표 묶음 등)를 「고른 낱말」에 따라가게 한다(T-1361).
// make() 가 만든 객체·배열처럼 읽히고, 낱말 묶음마다 make() 를 한 번 부른다(서버는 요청마다 학교가 달라 묶음별로 쥔다 · T-1364). 쓰는 쪽은 그대로 RULE_TEXT[k]·Object.entries(…)·.map(…).
export function liveText(make) {
  const made = new WeakMap();
  const now = () => { const w = activeWords(); if (!made.has(w)) made.set(w, make()); return made.get(w); };
  const arr = Array.isArray(now());
  return new Proxy(arr ? [] : {}, {
    get: (_, k) => { const v = now(); const x = Reflect.get(v, k); return arr && typeof x === 'function' ? x.bind(v) : x; },
    has: (_, k) => k in now(),
    ownKeys: () => Reflect.ownKeys(now()),
    getOwnPropertyDescriptor: (_, k) => { const d = Reflect.getOwnPropertyDescriptor(now(), k); return d && (arr && k === 'length' ? d : { ...d, configurable: true }); },
    set: () => false,
  });
}
// 고른 말 → 기본 낱말(낱말 풀이를 찾을 때). 모르는 말은 그대로.
export const wordBase = (word) => WORD_SLOTS.find((b) => wordOk(b, word)) ?? word;
// 글 안의 {낱말:…} 만 채운다(다른 변수는 그대로)
export const fillWords = (s) => String(s).replace(VAR, (whole, name, closer, pair) => (name.startsWith(WORD) ? fill(whole, {}) : whole));

// 문구 안의 변수 이름 목록(같은 이름은 한 번 · {낱말:…} 은 넘길 변수가 아니라 빠진다)
export function varsOf(s) {
  const out = new Set();
  for (const m of String(s).matchAll(VAR)) if (!m[1].startsWith(WORD)) out.add(m[1]);
  return [...out];
}

// [[낱말]] 목록({낱말:보결} 꼴은 기본 낱말로)
export function termsOf(s) {
  return [...String(s).matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].replace(/^\{낱말:([^{}]+)\}$/, '$1'));
}

export const stripMarks = (s) => String(s).replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');

// 키로 문구 원문(꾸밈·변수 그대로)을 찾는다. 없으면 undefined.
export function makeLookup(areas) {
  return (key) => {
    const [area, group, use, ...rest] = String(key).split('.');
    if (rest.length || use === undefined) return undefined;
    const v = areas[area]?.[group]?.[use];
    return typeof v === 'string' && !group.startsWith('_') && !use.startsWith('_') && !use.endsWith('?') ? v : undefined;
  };
}

// 변수 채우기(꾸밈은 그대로 둔다 — <T> 가 그린다)
export function fill(raw, vars = {}, key = '', strict = STRICT) {
  return raw.replace(VAR, (whole, name, closer, pair) => {
    if (name.startsWith(WORD)) {
      const base = name.slice(WORD.length);
      if (!(base in WORD_TABLE)) {
        if (strict) throw new Error(`school word unknown: ${key} {${name}}`);
        return whole;
      }
      const w = schoolWord(base);
      return pair ? w + (closer ?? '') + josa(w, pair.slice(1, -1)) : w;
    }
    if (!(name in vars) || vars[name] == null) {
      if (strict) throw new Error(`text var missing: ${key} {${name}}`);
      return whole;
    }
    const v = String(vars[name]);
    return pair ? v + (closer ?? '') + josa(v, pair.slice(1, -1)) : v;
  });
}

// t 만들기 — 시험이 가짜 영역 표를 넣어 볼 수 있게 표를 받는다.
export function makeT(areas, strict = STRICT) {
  const lookup = makeLookup(areas);
  const raw = (key, vars) => {
    const r = lookup(key);
    if (r === undefined) {
      if (strict) throw new Error(`text key missing: ${key}`);
      return `⟦${key}⟧`;
    }
    return fill(r, vars, key, strict);
  };
  const t = (key, vars) => stripMarks(raw(key, vars));
  t.raw = raw; // 꾸밈을 벗기지 않은 글(<T> 용)
  t.has = (key) => lookup(key) !== undefined;
  return t;
}

export const t = makeT(AREAS);

// 낱말 풀이 — { 낱말: 풀이 }. 풀이가 있는 낱말만. 화면의 <Term> 과 도움말 용어표가 읽는다.
// 다섯 낱말은 학교가 고른 말로 적힌다(표제어 보결 → 대강 · 풀이 안 {낱말:…} 도 채움).
export const GLOSSARY = liveText(() => Object.fromEntries(
  Object.entries(glossary).filter(([k, v]) => !k.startsWith('_') && v && typeof v.풀이 === 'string' && v.풀이).map(([k, v]) => [schoolWord(k), fillWords(v.풀이)]),
));

// 저장 값 → 화면 낱말. 예: 값이름('membership.status', '사용') → labels.js 의 membership.status.사용
export function makeValueName(table, strict = STRICT) {
  return (field, value) => {
    const [tbl, col] = String(field).split('.');
    const v = table[tbl]?.[col]?.[value];
    if (typeof v === 'string') return fillWords(v);
    if (strict) throw new Error(`label missing: ${field} = ${value}`);
    return value == null ? '' : String(value);
  };
}
export const 값이름 = makeValueName(labels);
