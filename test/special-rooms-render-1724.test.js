// T-1724 — 특별실 화면을 실제로 그려서 정원 칸이 나오는지 잰다(T-1719 가 capBad 를 엉뚱한 컴포넌트에 둬 화면이 깨졌다)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHTML, skipStates, textOf } from './render-helpers.js';

const FILE = 'web/src/school/SpecialRooms.jsx';
const rooms = [{ id: 7, name: '과학실', purpose: '수업용', capacity: 30 }];
// useState 순서: rooms, groups, room, grp, notes, error, busy, failN, capDraft
const render = (capDraft) => renderHTML(FILE, {
  props: { P: '/api/x', admin: true },
  seed: { 'SpecialRooms.jsx': [rooms, [], ...(capDraft ? skipStates(6, capDraft) : [])] },
});

test('특별실이 있으면 오류 없이 그려지고 정원 칸이 나온다', async () => {
  const html = await render();
  assert.match(html, /과학실/);
  assert.match(html, /aria-label="[^"]*과학실[^"]*"/);
  assert.doesNotMatch(textOf(html), /정원은 0~5000/);
});

test('정원에 5001 을 적고 있으면 칸 아래 안내가 뜬다', async () => {
  const html = await render({ 7: 5001 });
  assert.match(textOf(html), /정원은 0~5000/);
});
