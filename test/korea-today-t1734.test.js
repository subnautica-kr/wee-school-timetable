import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const mod = fileURLToPath(new URL('../web/src/today.js', import.meta.url));
const run = (tz, iso) => execFileSync(process.execPath, ['--input-type=module', '-e',
  `import { koreaToday, todayStr } from ${JSON.stringify('file://' + mod)}; const n = new Date(${JSON.stringify(iso)}); console.log(koreaToday(n) + ' ' + todayStr(n));`],
  { env: { ...process.env, TZ: tz }, encoding: 'utf8' }).trim().split(' ');

test('한국 날짜는 기기 시각대와 무관하다', () => {
  // 2026-12-25 23:30 KST = 14:30 UTC = 06:30 LA(같은 날) / 2026-12-26 00:30 KST = 15:30 UTC 12-25
  for (const tz of ['America/Los_Angeles', 'UTC', 'Asia/Seoul', 'Pacific/Auckland']) {
    assert.equal(run(tz, '2026-12-25T14:30:00Z')[0], '2026-12-25', tz);
    assert.equal(run(tz, '2026-12-25T15:30:00Z')[0], '2026-12-26', tz);
  }
});

test('Date 를 넘기면 기기 달력 날짜(칸 변환)', () => {
  assert.equal(run('America/Los_Angeles', '2026-12-26T03:00:00Z')[1], '2026-12-25');
});
