// npm test 앞 안전줄(pretest): 시험은 DATABASE_URL 의 DB 에 표를 만들고 지운다(test/dbdump.test.js 는 스키마째 지운다).
// 운영 DB 로 보이는 주소(DB 이름에 test 가 없음)면 거부한다. 일부러 쓰려면 ALLOW_TEST_ON_THIS_DB=1.
// DATABASE_URL 이 없으면 통과(DB 시험은 스스로 건너뛴다). 주소는 자격증명이라 찍지 않는다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export function dbNameOf(url) {
  try { return decodeURIComponent(new URL(url).pathname.replace(/^\//, '')); } catch { return ''; }
}

// 통과면 null, 거부면 사유 글
export function checkTestDb(env = process.env) {
  let url = env.DATABASE_URL;
  if (env.DATABASE_URL_FILE) {
    try { url = fs.readFileSync(env.DATABASE_URL_FILE, 'utf8').trim(); } catch { return '시험 안전줄: DATABASE_URL_FILE 을 읽지 못했다'; }
  }
  if (!url) return null;
  if (env.ALLOW_TEST_ON_THIS_DB === '1') return null;
  if (/test/i.test(dbNameOf(url))) return null;
  return '시험 안전줄: 이 DB 는 시험용으로 안 보인다(DB 이름에 test 가 없다). 시험은 표를 만들고 지우므로 운영 DB 에 돌리면 안 된다. 시험용 DB 주소를 쓰거나, 정말 이 DB 에 돌릴 거면 ALLOW_TEST_ON_THIS_DB=1 을 준다.';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const why = checkTestDb();
  if (why) { console.error(why); process.exit(1); }
}
