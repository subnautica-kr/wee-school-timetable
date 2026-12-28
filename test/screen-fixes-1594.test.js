// T-1594 화면 결함 — 겹침 알림 요일 글자 · 특별실 주간 보기 정원 · 끌기 한 번 = 되돌리기 한 번 · 가입 코드 확인 실패 · 다른 주의 내 시간표 윗줄
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findOverlaps as sharedOverlaps } from '../shared/overlap.js';
import { findOverlaps } from '../server/violations.js';
import { isClash, dropSwap } from '../shared/ttDrag.js';
import { renderHTML } from './render-helpers.js';
import { t } from '../shared/text/index.js';

const c = (classroom_id, weekday, period, o = {}) => ({ classroom_id, weekday, period, subject_id: 1, membership_id: null, special_room_id: null, ...o });

test('겹침 알림은 「1요일」 이 아니라 「월요일」(화면 공용 셈)', () => {
  const r = sharedOverlaps([c(1, 1, 3, { membership_id: 9 }), c(2, 1, 3, { membership_id: 9 })]);
  assert.equal(r.length, 1);
  assert.match(r[0].detail, /월요일 3교시/);
  assert.doesNotMatch(r[0].detail, /\d요일/);
  assert.equal(r[0].weekday, 1); // 칸 자리 값은 숫자 그대로
});

test('특별실 정원 초과 알림도 요일 글자', () => {
  const r = sharedOverlaps([c(1, 2, 1, { special_room_id: 5 }), c(2, 2, 1, { special_room_id: 5 })], { roomCap: { 5: 1 } });
  const cap = r.find((x) => x.rule === 'room_capacity');
  assert.ok(cap);
  assert.match(cap.detail, /화요일 1교시/);
});

test('서버 겹침: 다른 학교 수업과 겹침도 요일 글자', () => {
  const r = findOverlaps([c(1, 3, 2, { membership_id: 9 })], { external: [{ membership_id: 9, weekday: 3, period: 2 }] });
  const o = r.find((x) => x.other_org);
  assert.ok(o);
  assert.match(o.detail, /수요일 2교시/);
  assert.doesNotMatch(o.detail, /\d요일/);
});

test('특별실 주간 보기: 정원 2 방에 두 반은 겹침 아님 · 세 반은 겹침 · 정원 없음은 1', () => {
  const two = [c(1, 1, 1), c(2, 1, 1)];
  assert.ok(!isClash(two, 2));
  assert.ok(isClash([...two, c(3, 1, 1)], 2));
  assert.ok(isClash(two));
  assert.ok(isClash(two, 0));
  assert.ok(isClash(two, null));
});

// 서버 POST cells/swap 과 같은 셈: to 에 from 의 내용, from 에 to 의 내용(없으면 빔)
const applySwap = (cells, { from, to }) => {
  const at = (x) => (k) => k.classroom_id === x.classroom_id && k.weekday === x.weekday && k.period === x.period;
  const a = cells.find(at(from));
  const b = cells.find(at(to));
  const rest = cells.filter((k) => k !== a && k !== b);
  return [...rest, ...(a ? [{ ...a, ...to }] : []), ...(b ? [{ ...b, ...from }] : [])];
};
const view = (cells) => cells.map((k) => `${k.weekday}:${k.period}=${k.subject_id}`).sort().join(' ');

test('끌기 한 번 = 맞바꿈 요청 하나 · 되돌리기 한 번에 두 칸 다 돌아옴(빈 자리로 옮김 · 맞바꿈 둘 다)', () => {
  for (const start of [[c(1, 1, 1, { subject_id: 7 })], [c(1, 1, 1, { subject_id: 7 }), c(1, 2, 3, { subject_id: 8 })]]) {
    const req = dropSwap(1, { weekday: 1, period: 1 }, { weekday: 2, period: 3 });
    assert.deepEqual(req, { from: { classroom_id: 1, weekday: 1, period: 1 }, to: { classroom_id: 1, weekday: 2, period: 3 } });
    const moved = applySwap(start, req);
    assert.notEqual(view(moved), view(start));
    assert.ok(moved.some((k) => k.weekday === 2 && k.period === 3 && k.subject_id === 7));
    // 되돌리기 줄 하나({swap: req}) = 같은 맞바꿈 한 번 더
    assert.equal(view(applySwap(moved, req)), view(start));
  }
});

test('격자 끌어 놓기는 저장을 한 번만 부르고 되돌리기에 한 줄만 쌓는다(소스)', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');
  const drop = src.slice(src.indexOf('const drop = async'), src.indexOf('// 끌어 옮기기는 포인터 이벤트'));
  assert.equal((drop.match(/await (save|swapCells)\(/g) || []).length, 1, drop);
  assert.match(drop, /const req = admin \? dropRequest\(/); // 맞바꿈 요청은 dropRequest(= dropSwap 한 번) · T-1847 부터 반 번호는 끈 칸에서
  assert.match(drop, /const plan = dropPlan\(req, fpv\);/); // T-1852: 선생님별 두 수업 서로 바꾸기면 두 쌍 한 요청({pairs}) — 그래도 보내기는 한 번
  assert.match(drop, /await swapCells\(plan\.req\)/);
  assert.match(src, /if \(prev\.swap\) \{ const ok = await swapCells\(prev\.swap, \{ record: false \}\)/); // 성공했을 때만 되돌리기 줄을 뺀다(T-1686)
});

test('가입 코드 확인이 실패(null)해도 화면이 죽지 않고 이름 없는 초대 문구', async () => {
  const html = await renderHTML('web/src/signup/Signup.jsx', { exportName: 'CodeGate', props: { code: 'X', onLogin() {}, onSignup() {} }, seed: { 'Signup.jsx': [null] } });
  assert.ok(html.includes(t('signup.gate.invite_plain')), html);
  const ok = await renderHTML('web/src/signup/Signup.jsx', { exportName: 'CodeGate', props: { code: 'X', onLogin() {}, onSignup() {} }, seed: { 'Signup.jsx': [{ orgName: '견본학교' }] } });
  assert.ok(ok.includes(t('signup.gate.invite', { 학교: '견본학교' })));
});

test('내 시간표: 다른 주로 넘기면 윗줄이 「오늘 적용 중」 이 아니다', async () => {
  const data = { timetable: { name: '1학기', starts_on: '2026-03-02' }, cells: [], substitutes: [] };
  const now = await renderHTML('web/src/grid/Mine.jsx', { props: { P: '/orgs/3' }, seed: { 'Mine.jsx': [data, [], '', 0] } });
  assert.ok(now.includes('오늘 적용 중'));
  const other = await renderHTML('web/src/grid/Mine.jsx', { props: { P: '/orgs/3' }, seed: { 'Mine.jsx': [data, [], '', 1] } });
  assert.ok(!other.includes('오늘 적용 중'), other);
  assert.ok(other.includes(t('grid.mine.that_week', { 이름: '1학기', 시작: t('grid.mine.since', { 날짜: '2026-03-02' }) })));
});

test('학교 요일 밖 칸 알림은 토·일도 글자로(주 5일 학교)', () => {
  for (const [wd, name] of [[6, '토'], [7, '일']]) {
    const r = findOverlaps([c(1, wd, 2, { membership_id: 1 })], { weekdays: 5 });
    const w = r.find((x) => x.rule === 'weekday_range');
    assert.ok(w);
    assert.equal(w.detail, `${name}요일 칸 1개가 학교 요일(5일) 밖에 있어요`);
    assert.doesNotMatch(w.detail, /\d요일/);
    assert.equal(w.weekday, wd); // 칸 자리 값은 숫자 그대로
  }
});
