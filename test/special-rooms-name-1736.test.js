// T-1736 — 지워져서 이름을 못 찾는 특별실·교과가 화면에 `#12` 꼴 번호로 나오지 않고 뜻이 통하는 글로 나오는지 잰다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHTML, textOf } from './render-helpers.js';

const FILE = 'web/src/school/SpecialRooms.jsx';
const rooms = [{ id: 7, name: '과학실', purpose: '수업용', capacity: 30 }];
const groups = [{ id: 1, name: '과학 묶음', room_ids: [7, 912] }];
const rules = [{ id: 5, special_room_id: 913, subject_id: 914, grade: 3, classes: [], hours: null }];
// useState 순서: SpecialRooms(rooms, groups, room, grp, notes, error, busy, failN, capDraft) → RoomRules(rules, subjects)
const render = () => renderHTML(FILE, {
  props: { P: '/api/x', admin: false },
  seed: { 'SpecialRooms.jsx': [rooms, groups, undefined, undefined, undefined, undefined, undefined, undefined, undefined, rules, []] },
});

test('이름을 못 찾는 특별실·교과는 #번호 대신 안내 글로 나온다', async () => {
  const text = textOf(await render());
  assert.match(text, /과학 묶음/);
  assert.doesNotMatch(text, /#\d+/);
  assert.match(text, /\(지워진 항목\)/);
});
