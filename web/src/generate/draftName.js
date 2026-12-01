// 순수: 시안 이름 기본값 「시안 n (날짜)」 — 이미 있는 이름과 겹치지 않는 가장 작은 n(T-1371). 이름을 비워 둬도 저장이 막히지 않게.
import { t } from '../../../shared/text/index.js';

export function defaultDraftName(existing, today) {
  const used = new Set((existing || []).map((x) => String(x ?? '').trim()));
  for (let n = 1; n < 10000; n++) {
    const name = t('generate.gen_save.default_name', { 번호: n, 날짜: today }); // 문구-예외: 문구 변수 이름
    if (!used.has(name)) return name;
  }
  return t('generate.gen_save.default_name', { 번호: used.size + 1, 날짜: today }); // 문구-예외: 문구 변수 이름
}
