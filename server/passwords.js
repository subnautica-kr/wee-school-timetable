import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { t } from '../shared/text/index.js';

// 흔한 비밀번호 상위 1만(SecLists 10k-most-common) — 소문자로 비교한다
const here = path.dirname(fileURLToPath(import.meta.url));
const COMMON = new Set(fs.readFileSync(path.join(here, 'common-passwords.txt'), 'utf8').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean));

// 규칙: 8자 이상 · 흔한 1만 거부 · 그 외 강제 없음. 문제가 없으면 null, 있으면 사용자에게 보일 한국어 문장.
export function passwordProblem(pw, loginId) {
  if (typeof pw !== 'string' || pw.length < 8) return t('admin.srv_password.too_short');
  if (pw.length > 200) return t('admin.srv_password.too_long');
  if (COMMON.has(pw.toLowerCase())) return t('admin.srv_password.too_common');
  if (loginId && pw.toLowerCase() === String(loginId).toLowerCase()) return t('admin.srv_password.same_as_id');
  return null;
}

// 임시 비밀번호 8자(헷갈리는 글자 뺌). 흔한 목록에 걸리면 다시 뽑는다.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export function tempPassword() {
  for (;;) {
    const t = Array.from(crypto.randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join('');
    if (!COMMON.has(t)) return t;
  }
}
