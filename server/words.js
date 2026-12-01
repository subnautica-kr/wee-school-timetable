// 우리 학교 낱말을 서버 글에도(T-1364) — 요청마다 그 학교가 고른 낱말을 요청 범위(AsyncLocalStorage)에 실어 둔다.
// shared/text 의 t()·liveText 표는 이 범위의 낱말을 읽어서, 쓰는 곳(t('…') 부르는 자리)은 고칠 것이 없다.
// 학교: URL 의 /orgs/:id 가 있으면 그 학교, 없으면 세션의 학교. 로그인 전·기관 밖이면 기본 낱말(지금과 같은 글).
import { AsyncLocalStorage } from 'node:async_hooks';
import { internWords, setWordsSource } from '../shared/text/index.js';

const store = new AsyncLocalStorage();
setWordsSource(() => store.getStore()?.words);

// 학교 하나의 고른 낱말(정리된 같은 객체) — 학교가 없거나 못 읽으면 기본(빈 묶음)
export async function orgWords(db, orgId) {
  if (!orgId) return internWords({});
  const { rows } = await db.query(`SELECT config->'words' AS words FROM org WHERE id = $1 AND deleted_at IS NULL`, [orgId]);
  return internWords(rows[0]?.words);
}

// 다른 학교 낱말로 글을 만들 때(예: 받는 학교에 가는 알림) — fn 안의 t() 가 그 학교 낱말을 쓴다
export async function withOrgWords(db, orgId, fn) {
  return store.run({ words: await orgWords(db, orgId) }, fn);
}

// 미들웨어 — 세션 뒤에 건다. 낱말을 못 읽어도 요청은 기본 낱말로 그대로 돈다.
export function wordsScope(pool) {
  return async (req, res, next) => {
    const m = /^\/api\/orgs\/(\d+)(?:\/|$)/.exec(req.originalUrl);
    const orgId = req.session?.userId ? (m ? Number(m[1]) : req.session.orgId) : null;
    let words;
    try { words = await orgWords(pool, orgId); } catch { words = internWords({}); }
    store.run({ words }, next);
  };
}
