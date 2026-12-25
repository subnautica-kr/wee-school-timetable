// T-1636 — 불러오기 실패가 말없이 사라지지 않는다 (내 시간표 · 출력 설정 · 잠근 칸 목록)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { t } from '../shared/text/index.js';

const read = (p) => fs.readFileSync(new URL(`../web/src/${p}`, import.meta.url), 'utf8');

test('내 시간표 — 불러오기 성공 때 오류를 지우고, 오류 화면에도 주 넘기기와 다시 불러오기가 남는다', () => {
  const src = read('grid/Mine.jsx');
  assert.match(src, /setError\(''\); setData\(d\)/);
  assert.match(src, /if \(!data && error\) return <Stack><Alert[^\n]*\{retry\}\{weekNav\}/);
  assert.equal(t('grid.mine.reload'), '다시 불러오기');
});

test('출력 설정 — 못 읽으면 한 줄 안내', () => {
  const src = read('export/Output.jsx');
  assert.match(src, /catch\(\(e\) => setFailed\(e\.message/);
  assert.match(src, /output\.screen_setting\.load_failed/);
  assert.match(t('output.screen_setting.load_failed'), /불러오지 못했어요/);
});

test('특별실 — 잠근 칸 목록을 못 읽으면 한 줄 안내', () => {
  const src = read('operations/Rooms.jsx');
  assert.match(src, /catch\(\(\) => setLocksFailed\(true\)\)/);
  assert.match(src, /operations\.rooms_lock\.locks_failed/);
  assert.match(t('operations.rooms_lock.locks_failed'), /불러오지 못했어요/);
});
