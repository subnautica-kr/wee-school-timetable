// T-1808 게시판 창 — 단추가 act 를 부르는 길은 전부 run(잠금) 하나를 지난다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/board/BoardModal.jsx', import.meta.url), 'utf8');

test('api 를 직접 부르는 동작은 run 안과 읽기뿐 — act 는 run 을 감싼다', () => {
  assert.match(src, /const act = async \(method, path, body\) => \{ const ok = await run\(method, `\/board\/posts\/\$\{id\}\$\{path\}`, body, \{ keep: true \}\);/);
  assert.equal((src.match(/api\('(?:POST|PUT|PATCH|DELETE)'|api\(method,/g) || []).length, 3); // 글쓰기 글·첨부(submit 이 busy 로 잠금) · run
});

test('act 를 부르는 단추 여섯은 잠긴다(loading/disabled=busy)', () => {
  const lines = src.split('\n').filter((l) => /\bact\('/.test(l));
  assert.equal(lines.length, 6);
  for (const l of lines) assert.match(l, /loading=\{busy\}|disabled=\{busy\}/);
});
