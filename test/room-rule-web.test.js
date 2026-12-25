// 특별실 규칙 화면의 순수 함수(T-1392w) — 반 글자 풀이·묶기 · 서버 본문 만들기 · 시수표 줄의 「규칙으로 붙은 방」 표시 판정
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseClassText, parseGradeText, classesText, ruleBody, ruleBodies, ruleChange, ruleRoomName, afterAdd, ruleMissing } from '../web/src/school/roomRuleInput.js';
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
  assert.equal(ruleRoomName({ rule_source: 'rule', rule_room: 99 }, rooms), t('school.room.name_gone'));
});

test('새 문구 — 특별실 낱말이 풀려 나온다', () => {
  assert.match(t('school.room.rule_title'), /특별실/);
  assert.match(t('school.room.rule_bad', { 칸: '반' }), /반 칸/);
});

test('학년 글자 — 3~6 · 4,6 · 3학년 · 비움 · 못 읽음(T-1403w)', () => {
  assert.deepEqual(parseGradeText('3~6'), { nums: [3, 4, 5, 6] });
  assert.deepEqual(parseGradeText('4, 6'), { nums: [4, 6] });
  assert.deepEqual(parseGradeText('3학년'), { nums: [3] });
  assert.deepEqual(parseGradeText(''), { nums: null });
  assert.equal(parseGradeText('6~3').bad, true);
  assert.equal(parseGradeText('0').bad, true);
  assert.equal(parseGradeText('99').bad, true);
});

test('더하기 본문 — 학년 범위면 학년마다 한 줄 · 하나·비움은 한 줄 · 반 칸 범위는 그대로(T-1403w)', () => {
  const base = { room: '5', subject: '7', classes: '', hours: '' };
  const many = ruleBodies({ ...base, grade: '3~6' });
  assert.deepEqual(many.bodies.map((b) => b.grade), [3, 4, 5, 6]);
  assert.ok(many.bodies.every((b) => b.special_room_id === 5 && b.subject_id === 7 && b.classes === null));
  assert.deepEqual(ruleBodies({ ...base, grade: '4,6', classes: '1~2' }).bodies.map((b) => [b.grade, b.classes]), [[4, [1, 2]], [6, [1, 2]]]);
  assert.deepEqual(ruleBodies({ ...base, grade: '3' }).bodies.map((b) => b.grade), [3]);
  assert.deepEqual(ruleBodies({ ...base, grade: '' }).bodies.map((b) => b.grade), [null]);
  assert.deepEqual(ruleBodies({ ...base, grade: '', classes: '3~6' }).bodies[0].classes, [3, 4, 5, 6]);
  assert.equal(ruleBodies({ ...base, grade: '가' }).bad, 'grade');
  assert.equal(ruleBodies({ ...base, room: '', grade: '3~6' }).bad, 'room');
  assert.equal(ruleBodies({ ...base, grade: '3~4', hours: 'x' }).bad, 'hours');
});

test('이미 있는 줄의 학년 칸에 범위 → 하나만 적으라는 알림(grade_one)', () => {
  const r = { grade: 3, classes: null, hours: null };
  assert.equal(ruleChange(r, 'grade', '3~6').bad, 'grade_one');
  assert.equal(ruleChange(r, 'grade', '가').bad, 'grade');
  assert.match(t('school.room.rule_grade_one'), /3~6/);
});

test('더하기 뒤 입력 줄 — 보낸 칸만 비우고, 그사이 새로 친 칸은 남긴다(T-1401w ❌1b 연달아 더하기)', () => {
  const sent = { room: '5', subject: '7', grade: '3', classes: '', hours: '2' };
  // 응답이 오기 전에 사람이 학년을 4 로 고쳐 쳤다 — 지워지면 다음 더하기가 「전 학년」 줄이 된다
  const cur = { ...sent, grade: '4' };
  assert.deepEqual(afterAdd(cur, sent), { room: '5', subject: '7', grade: '4', classes: '', hours: '' });
  assert.deepEqual(afterAdd(sent, sent), { room: '5', subject: '7', grade: '', classes: '', hours: '' });
});

test('더하기 빈 칸 — 방·교과 중 빈 칸을 알려 준다(T-1410w)', () => {
  assert.deepEqual(ruleMissing({ room: '', subject: '' }), { room: true, subject: true });
  assert.deepEqual(ruleMissing({ room: '5', subject: '' }), { room: false, subject: true });
  assert.deepEqual(ruleMissing({ room: '', subject: '7' }), { room: true, subject: false });
  assert.equal(ruleMissing({ room: '5', subject: '7' }), null);
  assert.equal(ruleBodies({ room: '', subject: '7' }).bad, 'room');
});

test('학년 칸 — 고치기 줄도 「3학년」을 받고 상한 넘는 학년은 두 길 모두 잘못(T-1749)', () => {
  const r = { grade: 4, classes: null, hours: 2 };
  assert.deepEqual(ruleChange(r, 'grade', '3학년').body, { grade: 3 });
  assert.equal(ruleChange(r, 'grade', '99').bad, 'grade');
  assert.equal(ruleBody({ room: '1', subject: '1', grade: '99', classes: '', hours: '' }).bad, 'grade');
  assert.deepEqual(ruleBody({ room: '1', subject: '1', grade: '3학년', classes: '', hours: '' }).body.grade, 3);
});
