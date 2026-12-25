// 가입 셈 문제(T-1631) — 한 자리 수 두 개의 덧셈을 한글 낱말로 낸다. 답과 만료는 세션에 둔다(바깥 서비스 안 씀).
import crypto from 'node:crypto';
import { t } from '../shared/text/index.js';

export const CAPTCHA_TTL_MS = 10 * 60_000;
const word = (n) => t(`signup.captcha.n${n}`);

export function newCaptcha(req, now = Date.now()) {
  const a = crypto.randomInt(1, 10);
  const b = crypto.randomInt(1, 10);
  req.session.captcha = { answer: a + b, expires: now + CAPTCHA_TTL_MS };
  return { question: t('signup.captcha.question', { 가: word(a), 나: word(b) }) };
}

// 맞대고 맞든 틀리든 지운다(한 번만 씀). 숫자와 한글 둘 다 받는다
export function checkCaptcha(req, given, now = Date.now()) {
  const c = req.session.captcha;
  delete req.session.captcha;
  if (!c || typeof given !== 'string' || now > c.expires) return false;
  const g = given.trim();
  return g === String(c.answer) || g === word(c.answer);
}
