// 특별실 규칙 화면의 순수 함수(T-1392w) — 반 글자 풀이·묶기 · 서버 본문 만들기 · 시수표 줄의 「규칙으로 붙은 방」 표시 판정
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseClassText, classesText, ruleBody, ruleChange, ruleRoomName } from '../web/src/school/roomRuleInput.js';
import { t } from '../shared/text/index.js';

test('반 글자 — 3~6 · 4,6 · 비움 · 못 읽음', () => {
  assert.deepEqual(parseClassText('3~6'), { nums: [3, 4, 5, 6] });
  assert.deepEqual(parseClassText(' 4, 6 '), { nums: [4, 6] });
  assert.deepEqual(parseClassText('3-4반'), { nums: [3, 4] });
  assert.deepEqual(parseClassText(''), { nums: null });
  assert.equal(parseClassText('가').bad, true);
  assert.equal(parseClassText('6~3').bad, true);
  assert.equal(parseClassText('0').bad, true);
});

test('반 목록 → 글자: 이어진 셋 이상만 ~ 로 묶는다', () => {
  assert.equal(classesText([3, 4, 5, 6]), '3~6');
  assert.equal(classesText([4, 6]), '4,6');
  assert.equal(classesText([1, 2]), '1,2');
  assert.equal(classesText(null), '');
  assert.deepEqual(parseClassText(classesText([1, 2, 3, 5, 7, 8, 9])).nums, [1, 2, 3, 5, 7, 8, 9]);
});

test('서버 본문 — 비운 칸은 null · 방·교과 없으면 bad', () => {
  assert.deepEqual(ruleBody({ room: '5', subject: '7', grade: '3', classes: '1~2', hours: '' }).body, { special_room_id: 5, subject_id: 7, grade: 3, classes: [1, 2], hours: null });
  assert.deepEqual(ruleBody({ room: '5', subject: '7', grade: '', classes: '', hours: '2' }).body, { special_room_id: 5, subject_id: 7, grade: null, classes: null, hours: 2 });
  assert.equal(ruleBody({ room: '', subject: '7' }).bad, 'room');
  assert.equal(ruleBody({ room: '5', subject: '' }).bad, 'subject');
  assert.equal(ruleBody({ room: '5', subject: '7', grade: 'x' }).bad, 'grade');
  assert.equal(ruleBody({ room: '5', subject: '7', grade: '0' }).bad, 'grade');
  assert.equal(ruleBody({ room: '5', subject: '7', classes: '??' }).bad, 'classes');
});

test('고친 칸 — 같으면 안 보내고, 비우면 null 을 보낸다', () => {
  const r = { grade: 3, classes: [3, 4, 5], hours: null };
  assert.equal(ruleChange(r, 'classes', '3~5').body, null);
  assert.deepEqual(ruleChange(r, 'classes', '').body, { classes: null });
  assert.deepEqual(ruleChange(r, 'grade', '4').body, { grade: 4 });
  assert.equal(ruleChange(r, 'hours', '').body, null);
  assert.deepEqual(ruleChange(r, 'hours', '2').body, { hours: 2 });
  assert.equal(ruleChange(r, 'grade', 'x').bad, 'grade');
});

test('규칙 방 표시 — 직접 고른 방·묶음이 있거나 규칙이 없으면 null', () => {
  const rooms = [{ id: 1, name: '과학실' }, { id: 2, name: '과학2실' }];
  assert.equal(ruleRoomName({ rule_source: 'rule', rule_room: 1 }, rooms), '과학실');
  assert.equal(ruleRoomName({ rule_source: 'rules', rule_rooms: [1, 2] }, rooms), '과학실 · 과학2실');
  assert.equal(ruleRoomName({ special_room_id: 2, rule_source: 'rule', rule_room: 1 }, rooms), null);
  assert.equal(ruleRoomName({ room_group_id: 9, rule_source: 'rule', rule_room: 1 }, rooms), null);
  assert.equal(ruleRoomName({ rule_source: null, rule_room: null }, rooms), null);
  assert.equal(ruleRoomName({}, rooms), null);
  assert.equal(ruleRoomName({ rule_source: 'rule', rule_room: 99 }, rooms), '#99');
});

test('새 문구 — 특별실 낱말이 풀려 나온다', () => {
  assert.match(t('school.room.rule_title'), /특별실/);
  assert.match(t('school.room.rule_bad', { 칸: '반' }), /반 칸/);
});
