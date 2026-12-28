// T-1828 보결 「기록」 탭 화면 — 관리자에게만 탭 · monthRange · 쿼리 · 문구 키
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { monthRange } from '../web/src/today.js';
import { subTabValues, periodRange, recordQuery } from '../web/src/operations/subRecordLogic.js';
import { can } from '../shared/permissions.js';
import { ROLE } from '../shared/codes.js';
import { t as tx } from '../shared/text/index.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('기록 탭은 관리자에게만 보인다 (설계 9)', () => {
  assert.deepEqual(subTabValues(true), ['list', 'new', 'fair', 'rec']);
  assert.deepEqual(subTabValues(false), ['list', 'new', 'fair']);
  assert.equal(can(ROLE.ORG_ADMIN, 'substitute.record'), true);
  assert.equal(can(ROLE.STAFF, 'substitute.record'), false);
  const sub = src('web/src/operations/Substitute.jsx');
  assert.match(sub, /\.\.\.\(admin \? \[\{ value: 'rec'/); // 탭 단추도 관리자에게만
  assert.match(sub, /tab === 'rec' && admin && <SubRecord/); // 주소로 들어와도 교직원은 본문이 안 뜬다
});

test('monthRange: 이번 달·지난달·해 넘김 (설계 10)', () => {
  assert.deepEqual(monthRange('2026-12-28'), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(monthRange('2026-12-28', 1), { from: '2026-11-01', to: '2026-11-30' });
  assert.deepEqual(monthRange('2027-01-15', 1), { from: '2026-12-01', to: '2026-12-31' }, '1월의 지난달 = 전년 12월');
  assert.deepEqual(monthRange('2028-03-31', 1), { from: '2028-02-01', to: '2028-02-29' }, '윤년 2월');
  assert.deepEqual(monthRange('2026-03-31', 1), { from: '2026-02-01', to: '2026-02-28' });
});

test('기간 고르기·쿼리: 엑셀 길과 화면 길이 같은 쿼리', () => {
  assert.deepEqual(periodRange('last', '2027-01-02'), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(periodRange('custom', '2027-01-02', { from: '2027-01-03', to: '2027-01-09' }), { from: '2027-01-03', to: '2027-01-09' });
  assert.equal(recordQuery({ from: '2026-12-01', to: '2026-12-31' }), 'from=2026-12-01&to=2026-12-31');
  assert.equal(recordQuery({ from: 'a', to: 'b', open: true, cancelled: true, hideEntered: true, who: '김 선생' }), 'from=a&to=b&open=1&cancelled=1&hide_entered=1&who=%EA%B9%80+%EC%84%A0%EC%83%9D');
  const rec = src('web/src/operations/SubRecord.jsx');
  assert.match(rec, /substitutes\/record\?\$\{query\}/);
  assert.match(rec, /substitutes\/record\.xlsx\?\$\{query\}/);
  assert.match(rec, /substitutes\/\$\{x\.id\}\/entered/);
  assert.match(rec, /overflowX: 'auto'/);
  assert.doesNotMatch(rec.split('\n').filter((l) => !l.includes('문구-예외')).join('\n').replace(/\/\/.*$/gm, ''), /[가-힣]/, 'jsx 에 한글 직접 ⛔(한 줄 예외 주석 빼고)');
});

test('문구 키가 모두 있다', () => {
  for (const k of ['sub_tabs.rec', 'sub_rec.period_this', 'sub_rec.period_last', 'sub_rec.period_custom', 'sub_rec.hide_entered', 'sub_rec.more_open', 'sub_rec.more_cancelled', 'sub_rec.download', 'sub_rec.entered_on', 'sub_rec.entered_off', 'sub_rec.none', 'sub_rec.more_show', 'sub_rec.more_hide', 'sub_rec.who_label',
    ...['date', 'period', 'grade', 'class', 'subject', 'absent', 'taken', 'kind', 'entered'].map((c) => `sub_rec.th_${c}`)]) assert.ok(!tx(`operations.${k}`, { 내용: 'x', 줄수: 1 }).startsWith('operations.'), k);
});
