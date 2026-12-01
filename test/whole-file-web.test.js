// 전체 올리기 화면의 순수 함수(T-1397w) — 시트 수 → 표시 줄
import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetLine, wholeLines, sheetTitle } from '../web/src/school/wholeResult.js';
import { t } from '../shared/text/index.js';

test('시트 줄 — 새로·고침·그대로·못 읽음 · 지움은 있을 때만', () => {
  const a = sheetLine({ name: '시수표', add: 3, change: 1, same: 20, unread: 2 });
  assert.equal(a, '시수표 · 새로 3 · 고침 1 · 그대로 20 · 못 읽음 2');
  const b = sheetLine({ name: '명단', add: 0, change: 0, same: 5, unread: 0, remove: 4 });
  assert.ok(b.endsWith(' · 지움 4'));
  assert.ok(!a.includes('지움'));
});

test('결과 전체 — 합계 · 빈 시트 줄 · 바뀜 없음 판정', () => {
  const r = wholeLines({ sheets: [{ name: 'A', add: 1, change: 2, same: 0, unread: 1 }, { name: 'B', add: 0, change: 0, same: 9, unread: 0, remove: 3 }], empty: ['고정·금지'] });
  assert.deepEqual(r.total, { add: 1, change: 2, remove: 3, unread: 1 });
  assert.equal(r.todo, 6);
  assert.equal(r.unread, 1);
  assert.equal(r.lines.length, 3);
  assert.equal(r.lines[2], t('school.whole_up.empty_skip', { 시트: '고정·금지' }));
  const none = wholeLines({ sheets: [{ name: 'A', add: 0, change: 0, same: 4, unread: 0 }], empty: [] });
  assert.equal(none.todo, 0);
  assert.equal(none.lines.length, 1);
  assert.equal(wholeLines(null).todo, 0);
});

test('시트 이름 — 서버가 주는 한글 시트 이름(sheet)이 속 키(name: school·rooms·roster·loads)보다 먼저(T-1403w)', () => {
  const line = sheetLine({ sheet: '시수표', name: 'loads', add: 1, change: 0, same: 0, unread: 0 });
  assert.ok(line.startsWith('시수표 · '), line);
  assert.ok(!/school|rooms|roster|loads/.test(line));
  assert.equal(sheetTitle({ sheet: '명단', name: 'roster' }), '명단');
  assert.equal(sheetTitle({ name: 'A' }), 'A');
  assert.equal(sheetTitle(null), '');
});
