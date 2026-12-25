// T-1747: 초대 코드가 주소에 남던 것(2) · 대기 정보 읽기 실패를 가입 안내로 감추던 것(3). 화면 원본을 읽어 지킨다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('T-1747 #2 초대 코드는 상태로 읽은 뒤 주소에서 code 만 뗀다(replaceState)', () => {
  const app = read('../web/src/App.jsx');
  assert.match(app, /history\.replaceState\(/);
  assert.match(app, /searchParams\.delete\('code'\)/);
  assert.match(app, /useEffect\(\(\) => \{ stripCodeFromUrl\(\); \}, \[\]\)/);
  // 먼저 읽는 쪽(useState 초기값)이 뗀 뒤에 돌지 않도록, 떼는 효과는 상태 선언 뒤에 있다
  assert.ok(app.indexOf('useState(codeFromUrl)') < app.indexOf('stripCodeFromUrl(); }, []'));
});

test('T-1747 #3 대기 정보 읽기 실패는 오류 글 + 다시 시도로 보이고 가입 안내로 떨어지지 않는다', () => {
  const src = read('../web/src/signup/Pending.jsx');
  assert.match(src, /setLoadFail\(true\)/);
  assert.match(src, /if \(loadFail\)/);
  assert.match(src, /signup\.pending\.load_fail/);
  assert.match(src, /signup\.pending\.load_retry/);
  assert.ok(src.indexOf('if (loadFail)') < src.indexOf("signup.pending.no_code"));
});
