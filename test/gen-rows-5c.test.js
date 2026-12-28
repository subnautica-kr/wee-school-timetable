// T-1848 — 생성 설정 줄 정의(web/src/rules/rows.js) 순수 함수: 왕복 · 고르개 셋 · 짝 세기 안 건드림 · 보임 판정 · 바꾼 수 · 기본값으로
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, ROW_BY_ID, GROUP, PICK, readRow, writeRow, readPick, rowVisible, rowChanged, foldedChangedCount, secondBandRule, shownParams, leadRules, resetRows, visibleRows } from '../web/src/rules/rows.js';
import { SOFT_RULES, BAND, DAY_MODE } from '../web/src/gen/soft.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
// 학교 꼴 여럿(지어낸 값)
const SCHOOLS = {
  empty: {},
  defaultsWritten: { ruleBand: { lunchBreak: BAND.MUST, consecutive: BAND.IMPORTANT }, params: { maxConsec: 6, teacherDayMode: DAY_MODE.SPREAD } },
  strongPairs: { ruleBand: { prefConsec: BAND.MUST, consecutive: BAND.MUST, cycleSpread: BAND.MUST, subjAdjacent: BAND.MUST }, params: { maxConsec: 3 } },
  packRound: { params: { teacherDayMode: DAY_MODE.PACK, maxPerDay: 4, roundSubjects: [3, 7] }, bands: { 거의필수: 90, 중요: 20, 선호: 3 }, tierMult: { 1: 2, 2: 1, 3: 1 } },
  allOn: { options: { roomClassSplit: true, oneSubjectDay: true, roomDaySplit: true }, ruleBand: { gradeBlock: BAND.PREFER } },
  withOff: { off: ['prefConsec', 'cycleSpread', 'subjAdjacent', 'teacherDayCompact'], params: { teacherDayMode: DAY_MODE.PACK } },
  oddOff: { off: ['subjAdjacent', 'consecutive'] }, // 짝 한쪽만 꺼진 이상한 꼴
};

test('줄 정의가 스무 규칙을 한 번씩 덮고, 늘 보임 여섯 · 더 보기 여덟', () => {
  const all = ROWS.flatMap((r) => r.rules).sort();
  assert.deepEqual(all, Object.keys(SOFT_RULES).sort());
  assert.equal(ROWS.filter((r) => r.group === GROUP.ALWAYS).length, 6);
  assert.equal(ROWS.filter((r) => r.group === GROUP.MORE).length, 8);
  assert.equal(new Set(ROWS.map((r) => r.id)).size, ROWS.length);
});

test('왕복: 줄마다 읽고 그대로 쓰면 원래 설정과 글자째 같다', () => {
  for (const [name, s] of Object.entries(SCHOOLS)) {
    let w = clone(s);
    for (const r of ROWS) w = writeRow(w, r, readRow(r, w));
    assert.deepEqual(w, s, name);
    assert.equal(JSON.stringify(w), JSON.stringify(s), name);
  }
});

test('쓰기는 받은 저장값을 안 바꾼다', () => {
  const s = clone(SCHOOLS.strongPairs);
  writeRow(s, 'consec', { pick: PICK.NONE, bands: { prefConsec: BAND.PREFER } });
  assert.deepEqual(s, SCHOOLS.strongPairs);
});

test('옛 학교는 전부 기본 고름으로 비친다', () => {
  for (const s of [SCHOOLS.empty, SCHOOLS.strongPairs]) {
    assert.equal(readPick(ROW_BY_ID.sameSubject, s), PICK.SPREAD);
    assert.equal(readPick(ROW_BY_ID.consec, s), PICK.JOIN);
    assert.equal(readPick(ROW_BY_ID.teacherDay, s), null); // 비워 두고 자리표시 「기본 고르게」
  }
  assert.equal(readPick(ROW_BY_ID.teacherDay, SCHOOLS.packRound), PICK.PACK);
  assert.equal(readPick(ROW_BY_ID.teacherDay, SCHOOLS.defaultsWritten), PICK.EVEN);
});

test('고르개 셋 — 설계 대응표대로 off 에 넣고, 다시 읽으면 같은 고름', () => {
  const cases = [
    ['sameSubject', PICK.ADJACENT, ['cycleSpread']], ['sameSubject', PICK.NONE, ['cycleSpread', 'subjAdjacent']], ['sameSubject', PICK.SPREAD, []],
    ['consec', PICK.REDUCE, ['prefConsec']], ['consec', PICK.NONE, ['prefConsec', 'consecutive']], ['consec', PICK.JOIN, []],
    ['teacherDay', PICK.NONE, ['teacherDayCompact']], ['teacherDay', PICK.PACK, []], ['teacherDay', PICK.EVEN, []],
  ];
  for (const [id, pick, off] of cases) {
    for (const base of Object.values(SCHOOLS)) {
      if (readPick(ROW_BY_ID[id], base) === pick) continue; // 같은 고름이면 안 쓴다(왕복 시험 몫 · oddOff 는 그대로 남는다)
      const w = writeRow(base, id, { pick });
      const mine = new Set(Object.values(ROW_BY_ID[id].offOf).flat());
      assert.deepEqual((w.off || []).filter((k) => mine.has(k)).sort(), [...off].sort(), `${id} ${pick}`);
      assert.equal(readPick(ROW_BY_ID[id], w), pick, `${id} ${pick}`);
      // 남의 off 키는 그대로
      assert.deepEqual((w.off || []).filter((k) => !mine.has(k)), (base.off || []).filter((k) => !mine.has(k)));
    }
  }
  assert.equal(writeRow({}, 'teacherDay', { pick: PICK.PACK }).params.teacherDayMode, DAY_MODE.PACK);
  assert.equal(writeRow({}, 'teacherDay', { pick: PICK.EVEN }).params.teacherDayMode, DAY_MODE.SPREAD);
  assert.deepEqual(writeRow(SCHOOLS.packRound, 'teacherDay', { pick: null }).params, { maxPerDay: 4, roundSubjects: [3, 7] });
  assert.deepEqual(writeRow({ off: ['prefConsec'] }, 'consec', { pick: PICK.JOIN }), {}); // 비면 off 칸을 뺀다
});

test('고르개는 짝의 다른 쪽 세기를 안 건드린다', () => {
  const s = SCHOOLS.strongPairs;
  for (const [id, pick] of [['consec', PICK.REDUCE], ['consec', PICK.NONE], ['sameSubject', PICK.ADJACENT], ['sameSubject', PICK.NONE]]) {
    const w = writeRow(s, id, { pick });
    assert.deepEqual(w.ruleBand, s.ruleBand, `${id} ${pick}`);
    assert.deepEqual(w.params, s.params);
  }
});

test('세기·세부값·켜기 쓰기 — 기본으로 돌리면 칸을 뺀다', () => {
  let w = writeRow({}, 'lunchBreak', { bands: { lunchBreak: BAND.PREFER } });
  assert.deepEqual(w, { ruleBand: { lunchBreak: BAND.PREFER } });
  w = writeRow(w, 'lunchBreak', { bands: { lunchBreak: SOFT_RULES.lunchBreak.band } });
  assert.deepEqual(w, {});
  w = writeRow({}, 'roundSync', { params: { roundSubjects: ['5'] } });
  assert.deepEqual(w, { params: { roundSubjects: [5] } });
  assert.deepEqual(writeRow(w, 'roundSync', { params: { roundSubjects: [] } }), {});
  w = writeRow({}, 'oneSubjectDay', { on: true });
  assert.deepEqual(w, { options: { oneSubjectDay: true } });
  assert.deepEqual(writeRow(w, 'oneSubjectDay', { on: false }), {});
  // 남의 규칙 키는 무시
  assert.deepEqual(writeRow({}, 'lunchBreak', { bands: { classGap: BAND.PREFER }, params: { maxConsec: 2 } }), {});
});

test('둘째 세기 고르개 — 딸린 쪽이 기본과 다를 때만', () => {
  assert.equal(secondBandRule('consec', {}), null);
  assert.equal(secondBandRule('consec', SCHOOLS.strongPairs), 'consecutive');
  assert.equal(secondBandRule('sameSubject', SCHOOLS.strongPairs), 'subjAdjacent');
  assert.equal(secondBandRule('sameSubject', writeRow(SCHOOLS.strongPairs, 'sameSubject', { pick: PICK.ADJACENT })), null);
  assert.deepEqual(leadRules('consec', { off: ['prefConsec'] }), ['consecutive']);
  assert.deepEqual(leadRules('teacherDay', SCHOOLS.withOff), []);
});

test('줄 안 세부값 — 몰기면 하루 상한, 상관없음이면 한도 칸 숨김', () => {
  assert.deepEqual(shownParams('teacherDay', {}), []);
  assert.deepEqual(shownParams('teacherDay', SCHOOLS.packRound), ['maxPerDay']);
  assert.deepEqual(shownParams('consec', {}), ['maxConsec']);
  assert.deepEqual(shownParams('consec', { off: ['prefConsec', 'consecutive'] }), []);
  assert.deepEqual(shownParams('amBalance', {}), ['amTolerance']);
});

test('낱개 모으기 보임 판정 넷', () => {
  const r = 'gatherSingles';
  assert.equal(rowVisible(r, {}, { gather: false, sync: true, rooms: true }), false); // 켠 줄 없음 = 숨김
  assert.equal(rowVisible(r, {}, { gather: true }), true); // 있음 = 보임
  assert.equal(rowVisible(r, { ruleBand: { gatherSingles: BAND.MUST } }, { gather: false }), true); // 세기를 바꿔 둠 = 보임
  assert.equal(rowVisible(r, {}, undefined), true); // 신호 못 받음 = 보임
  assert.equal(rowVisible(r, {}, {}), true);
  // 켜기 줄: 켜 두면 신호가 없어도 보임 · 늘 보임 줄은 신호와 무관
  assert.equal(rowVisible('roomDaySplit', SCHOOLS.allOn, { rooms: false }), true);
  assert.equal(rowVisible('roomDaySplit', {}, { rooms: false }), false);
  assert.equal(rowVisible('roundSync', SCHOOLS.packRound, { sync: false }), true);
  assert.equal(rowVisible('lunchBreak', {}, { gather: false }), true);
  assert.equal(visibleRows({}, { gather: false, sync: false, rooms: false }, GROUP.USED).length, 0);
});

test('「더 보기」 바꾼 수 — 접힌 줄 가운데 기본과 다른 줄', () => {
  assert.equal(foldedChangedCount({}), 0);
  assert.equal(foldedChangedCount(SCHOOLS.defaultsWritten), 0); // 기본을 글자로 적은 것은 안 셈
  assert.equal(foldedChangedCount(SCHOOLS.allOn), 2); // oneSubjectDay 켬 · gradeBlock 세기
  assert.equal(foldedChangedCount({ params: { amTolerance: 3, dailySubjectCap: 4 } }), 1);
  assert.equal(foldedChangedCount(SCHOOLS.strongPairs), 0); // 늘 보임 줄은 안 셈
  assert.equal(rowChanged('sameSubject', SCHOOLS.oddOff), true);
  assert.equal(rowChanged('teacherDay', SCHOOLS.defaultsWritten), false);
});

test('기본값으로 — 카드 값만 걷고 묶음 가중은 남긴다', () => {
  assert.deepEqual(resetRows(SCHOOLS.packRound), { bands: SCHOOLS.packRound.bands, tierMult: SCHOOLS.packRound.tierMult });
  assert.deepEqual(resetRows(SCHOOLS.withOff), {});
  for (const s of Object.values(SCHOOLS)) for (const r of ROWS) assert.equal(rowChanged(r, resetRows(s)), false);
});
