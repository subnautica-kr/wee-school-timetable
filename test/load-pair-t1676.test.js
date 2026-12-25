// T-1676 — 시수표 세 길(탭·세로·가로)의 맞댐 검사 공용 · 교과 줄임말 · 점심 뒤 교시 범위 (DB 없이 도는 순수 함수)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPairCheck, findSubject } from '../server/export/loadPair.js';
import { parseLoadRows, loadsSpec, pickSubject } from '../server/export/loadsImport.js';
import { gradeSpec, lunchAfterFits } from '../server/export/schoolImport.js';
import { t } from '../shared/text/index.js';

const keys = (a) => a.map((e) => e.key).sort().join(',');

test('공용 함수 — 맞댐 넷이 다 걸리고 멀쩡한 줄은 통과', () => {
  assert.equal(keys(loadPairCheck({ hours: 2, block: 3 })), 'block');
  assert.equal(keys(loadPairCheck({ hours: 2, secondSame: true })), 'second');
  assert.equal(keys(loadPairCheck({ hours: 2, hasSecond: false, secondHours: 1 })), 'second_hours');
  assert.equal(keys(loadPairCheck({ hours: 2, hasSecond: true, secondHours: 3 })), 'second_hours');
  assert.deepEqual(loadPairCheck({ hours: 4, block: 2, hasSecond: true, secondHours: 2 }), []);
  assert.deepEqual(loadPairCheck({ hours: 0, block: 3, hasSecond: true, secondHours: 9 }), []); // 시수를 모르면 시수 비교는 건너뜀
});

const people = [{ membership_id: 1, name: '가나', login_id: 'a1' }, { membership_id: 2, name: '다라', login_id: 'b1' }];
const subjects = [{ id: 7, name: '체육', short_name: 'PE' }, { id: 8, name: 'English', short_name: null }];
const tab = (row) => parseLoadRows([['교사', '교과', '학년', '반', '주당 시수', '연강', '둘째 교사', '함께 시수'], row], { people, classrooms: [], subjects })[0];

test('탭 길 — 네 가지 모두 오류, 줄임말 교과는 기존 교과', () => {
  assert.match(tab(['가나', '체육', '', '', '2', '3', '', '']).reason, new RegExp(t('output.load_err.block_over')));
  assert.match(tab(['가나', '체육', '', '', '2', '', '가나', '']).reason, new RegExp(t('output.load_err.second_same')));
  assert.match(tab(['가나', '체육', '', '', '2', '', '', '1']).reason, new RegExp(t('output.load_err.hours2_alone')));
  assert.match(tab(['가나', '체육', '', '', '2', '', '다라', '3']).reason, new RegExp(t('output.load_err.hours2_over')));
  const ok = tab(['가나', 'pe', '', '', '2', '', '다라', '1']);
  assert.equal(ok.ok, true); assert.equal(ok.subject_id, 7);
});

const ctx = { subjects, findPerson: (s) => people.filter((p) => p.name === s).map((p) => ({ id: p.membership_id })) };
const specRead = (key, cells) => { const c = loadsSpec.cols.find((x) => x.key === key); return c.read(cells[key], ctx, cells); };

test('세로 시수표 — 네 가지 모두 오류', () => {
  const base = { teacher: '가나', subject: '체육', hours: '2', block: '', second: '', second_hours: '' };
  assert.equal(specRead('block', { ...base, block: '3' }).error, t('output.load_err.block_over'));
  assert.equal(specRead('second', { ...base, second: '가나' }).error, t('output.load_err.second_same'));
  assert.equal(specRead('second_hours', { ...base, second_hours: '1' }).error, t('output.load_err.hours2_alone'));
  assert.equal(specRead('second_hours', { ...base, second: '다라', second_hours: '3' }).error, t('output.load_err.hours2_over'));
  assert.ok(specRead('second_hours', { ...base, second: '다라', second_hours: '2' }).set);
});

test('교과 찾기 — 줄임말·대소문자, 이름이 먼저', () => {
  assert.equal(pickSubject(ctx, 'pe').id, 7);
  assert.equal(pickSubject(ctx, 'ENGLISH').id, 8);
  assert.ok(pickSubject(ctx, '없는과목').unknown);
  assert.equal(findSubject([{ id: 1, name: 'A', short_name: null }, { id: 2, name: 'B', short_name: 'a' }], 'a').id, 1);
});

test('점심 뒤 교시 — 하루 교시 수보다 크면 오류', () => {
  const col = gradeSpec.cols.find((c) => c.key === 'lunch_after');
  assert.equal(col.read('8', {}, { periods: '7' }).error, t('school.excel_err.lunch_after_over'));
  assert.deepEqual(col.read('4', {}, { periods: '7' }).set, { lunch_after: 4 });
  assert.ok(col.read('4', {}, { periods: '' }).set);
  assert.equal(lunchAfterFits(7, '7'), true);
});

// 가로 시수표 — 가짜 DB(물음 글자로 가려 빈 표를 돌려줌)로 planWide 를 돌린다
import { planWide } from '../server/export/loadsWide.js';
const fakeDb = { async query(sql) {
  if (/FROM term/.test(sql)) return { rows: [{ id: 1 }] };
  if (/FROM membership m/.test(sql)) return { rows: [{ id: 1, name: '가나', login_id: null }, { id: 2, name: '다라', login_id: null }] };
  if (/FROM classroom/.test(sql)) return { rows: [{ id: 11, grade: 1, class_no: 1 }] };
  if (/FROM subject/.test(sql)) return { rows: [{ id: 7, name: '체육', short_name: 'PE' }] };
  return { rows: [] };
} };
const head = ['선생님', '교과', '학년', '주당 시수', '연강', '둘째 선생님', '함께 시수', '1반'];
const wide = async (row) => (await planWide(fakeDb, 1, [head, row])).errors.map((e) => e.msg);

test('가로 시수표 — 네 가지 모두 오류, 줄임말 교과는 통과', async () => {
  assert.deepEqual(await wide(['가나', 'pe', '1', '2', '3', '', '', '○']), [t('output.load_err.block_over')]);
  assert.deepEqual(await wide(['가나', 'pe', '1', '2', '', '가나', '', '○']), [t('output.load_err.second_same')]);
  assert.deepEqual(await wide(['가나', 'pe', '1', '2', '', '', '1', '○']), [t('output.load_err.hours2_alone')]);
  assert.deepEqual(await wide(['가나', 'pe', '1', '2', '', '다라', '3', '○']), [t('output.load_err.hours2_over')]);
  assert.deepEqual(await wide(['가나', 'pe', '1', '2', '', '다라', '1', '○']), []);
});
