// T-1728 — 반 수·정원 칸이 소수점을 버려 다른 정수(2.5 → 25)로 만들던 일을 막는다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { intOutOfRange } from '../web/src/school/numberText.js';
import { renderHTML, skipStates, textOf } from './render-helpers.js';

test('순수: 소수 글자·숫자는 범위 밖(정수 아님), 정수는 통과', () => {
  for (const v of ['2.5', 2.5, '2.', '1.0']) assert.equal(intOutOfRange(v, 1, 100), true, String(v));
  for (const v of ['25', 25, ' 7 ']) assert.equal(intOutOfRange(v, 1, 100), false, String(v));
  assert.equal(intOutOfRange('2.5', 0, 5000, true), true);
});

test('정원 칸에 2.5 를 적고 있으면 렌더에 안내가 뜬다', async () => {
  const rooms = [{ id: 7, name: '과학실', purpose: '수업용', capacity: 30 }];
  const html = await renderHTML('web/src/school/SpecialRooms.jsx', {
    props: { P: '/api/x', admin: true },
    seed: { 'SpecialRooms.jsx': [rooms, [], ...skipStates(6, { 7: '2.5' })] },
  });
  assert.match(textOf(html), /정원은 0~5000/);
});

test('반 수·정원 칸이 소수점을 받는다(allowDecimal={false} 없음)', () => {
  const page = readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');
  const line = page.split('\n').find((l) => l.includes('school.basics.count_label'));
  assert.ok(line && !/allowDecimal/.test(line));
  const sr = readFileSync(new URL('../web/src/school/SpecialRooms.jsx', import.meta.url), 'utf8');
  assert.ok(!/allowDecimal/.test(sr.split('\n').find((l) => l.includes('capacity_range'))));
});
