// 순수: 시안 이름 기본값 「시안 n (날짜)」 — 이미 있는 이름과 겹치지 않는 가장 작은 n(T-1371). 이름을 비워 둬도 저장이 막히지 않게.
import { t } from '../../../shared/text/index.js';

// relaxed 면 「 · 규칙 끔」을 끝에 붙이고, 번호는 그 꼬리를 뗀 이름끼리 겹치지 않게 센다.
export function defaultDraftName(existing, today, relaxed = false) {
  const tail = t('generate.gen_save.relaxed_suffix');
  const suffix = relaxed ? tail : '';
  const strip = (x) => { const s = String(x ?? '').trim(); return s.endsWith(tail) ? s.slice(0, -tail.length) : s; };
  const used = new Set((existing || []).map((x) => strip(x)));
  for (let n = 1; n < 10000; n++) {
    const name = t('generate.gen_save.default_name', { 번호: n, 날짜: today }); // 문구-예외: 문구 변수 이름
    if (!used.has(name)) return name + suffix;
  }
  return t('generate.gen_save.default_name', { 번호: used.size + 1, 날짜: today }) + suffix; // 문구-예외: 문구 변수 이름
}
