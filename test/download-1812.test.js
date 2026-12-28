// T-1812 내려받기 — revokeObjectURL 을 직접 부르는 자리는 도우미(web/src/download.js) 하나뿐이다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../web/src/', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(root).filter((p) => /\.(jsx?|mjs)$/.test(p));

test('revokeObjectURL·createObjectURL 은 download.js 한 곳에만 있다', () => {
  const hit = files.filter((p) => /revokeObjectURL|createObjectURL/.test(readFileSync(p, 'utf8'))).map((p) => p.slice(root.length));
  assert.deepEqual(hit, ['download.js']);
});

test('도우미는 주소를 1초 뒤에 풀고 링크를 문서에 붙였다 누른다(사파리)', () => {
  const s = readFileSync(root + 'download.js', 'utf8');
  assert.match(s, /document\.body\.appendChild\(a\); a\.click\(\); a\.remove\(\);/);
  assert.match(s, /setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1000\)/);
});

// T-1839(5차): 탭 엑셀 부품(TabExcel.jsx)이 도우미를 쓰는 화면으로 하나 늘어 아홉 곳.
// T-1833(5차): 명단 화면의 「다른 꼴」 양식 받기를 걷어 아홉 곳 → 여덟 곳. 뜻(내려받는 화면은 모두 도우미를 쓴다)은 그대로.
test('내려받기 화면 아홉 곳이 도우미를 쓴다', () => {
  const users = files.filter((p) => /import \{ saveBlob \} from '(\.\.?)\/download\.js'/.test(readFileSync(p, 'utf8')));
  assert.equal(users.length, 9);
});
