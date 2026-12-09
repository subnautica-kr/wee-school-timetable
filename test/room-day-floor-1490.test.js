// T-1490 「특별실 날·교실 날」이 다 안 나뉘는 날의 바닥(하한) — gen/roomDayFloor.js(순수) · 화면 한 줄(genNotes roomDayFloorText) · 문구 키.
// 하한은 어떤 배치로도 이보다 적게 못 나누는 날 수다 — 시험의 기둥은 「잰 값 ≥ 하한」(씨앗 다섯 × 학교 다섯). 같으면 화면이 「더 줄일 수 없는 날」을 말한다.
// 학교는 T-1472 재기 시험(반 n · 전담 둘이 방 하나를 나눠 씀) 꼴 · 지문 학교 ④(과학실 묶음) · 일부러 좁힌 학교(하한 > 0). 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, currentConflicts } from '../web/src/gen/core.js';
import { makeSoftScore } from '../web/src/gen/soft-adapter.js';
import { roomDayFloor, mixedFloorOf, sharedFloorOf } from '../web/src/gen/roomDayFloor.js';
import { roomDayFloorText } from '../web/src/generate/genNotes.js';
import { GEN_SCHOOLS } from './fixtures/gen-schools.js';
import { t } from '../shared/text/index.js';

const SEEDS = [1, 7, 42, 1234, 98765];
const ON = { roomDaySplit: true };

// T-1472 꼴: 반 n(1학년 · 주 30 = 5일 × 6교시 꽉 참) · 방 11(정원 1)을 전담 201(과학 3 · 실과 2)·202(음악 2 · 미술 2)가 나눠 쓴다
const sharedSchool = (n) => {
  const classrooms = Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 1, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 900;
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    for (const [m, s, w, more] of [[h, 1, 7], [h, 2, 6, { sync_progress: true }], [h, 3, 4], [h, 4, 4], [201, 7, 3, { special_room_id: 11 }], [201, 8, 2], [202, 6, 2, { special_room_id: 11 }], [202, 9, 2]]) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: m, subject_id: s, weekly_hours: w, ...(more ?? {}) });
    }
  }
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [], options: ON,
    periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }],
  };
};
// 좁힌 학교: 3일 × 4교시 · 반 둘 · 201 은 과학(방 11) 3 + 실과 3, 202 는 음악(방 11) 3 — 섞인 날 ⌈6/4⌉+⌈6/4⌉−3 = 1 · 나눠 쓴 날 ⌈6/4⌉+⌈6/4⌉−3 = 1
const narrowSchool = () => {
  const classrooms = [1, 2].map((i) => ({ id: i, grade: 1, class_no: i, homeroom_membership_id: 100 + i }));
  const lines = [];
  let id = 700;
  for (const c of classrooms) {
    for (const [m, s, w, more] of [[c.homeroom_membership_id, 1, 3], [201, 7, 3, { special_room_id: 11 }], [201, 8, 3], [202, 6, 3, { special_room_id: 11 }]]) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: m, subject_id: s, weekly_hours: w, ...(more ?? {}) });
    }
  }
  return {
    classrooms, lines, pins: [], days: 3, small: {}, room_groups: [], options: ON,
    periods: { grades: { 1: { periods: 4, lunchAfter: 2 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }],
    teachers: [{ id: 101, name: '하늘1' }, { id: 102, name: '하늘2' }, { id: 201, name: '바다' }, { id: 202, name: '구름' }],
  };
};
const SCHOOLS = {
  '반 둘': () => sharedSchool(2),
  '반 넷': () => sharedSchool(4),
  '반 여섯': () => sharedSchool(6),
  '과학실 학교(지문 ④)': () => ({ ...GEN_SCHOOLS.rooms(), options: ON }),
  '좁힌 학교': narrowSchool,
};
// 화면과 같은 고르기: 워커 부르기(k 8)의 1순위 후보(못 놓음 → 진도 → 권장 점수)
const best = (inp, seed) => generate(inp, { k: 8, perMs: 600000, seed, softScore: makeSoftScore(inp) }).candidates[0];

test('식: 섞인 날 ⌈R/cap⌉+⌈C/cap⌉−요일 · 나눠 쓴 날 Σ⌈방 시수/cap⌉−요일 · 한쪽이 0 이면 섞인 날 0', () => {
  assert.equal(mixedFloorOf(18, 12, 6, 5), 0);
  assert.equal(mixedFloorOf(6, 6, 4, 3), 1);
  assert.equal(mixedFloorOf(11, 7, 3, 5), 2); // 4 + 3 − 5
  assert.equal(mixedFloorOf(30, 0, 6, 5), 0);
  assert.equal(mixedFloorOf(0, 9, 6, 1), 0);
  assert.equal(sharedFloorOf([[6, 4], [6, 4]], 3), 1);
  assert.equal(sharedFloorOf([[18, 6], [12, 6]], 5), 0);
  assert.equal(sharedFloorOf([[5, 2], [5, 2], [1, 6]], 5), 2); // 3 + 3 + 1 − 5
});

test('학교별 하한: 반 n 꼴·지문 ④ 는 0 · 좁힌 학교는 섞인 1 · 나눠 씀 1 · 정원 2 방(강당)과 묶음 수업은 나눠 쓴 날에 안 센다', () => {
  for (const n of ['반 둘', '반 넷', '반 여섯', '과학실 학교(지문 ④)']) {
    const f = roomDayFloor(SCHOOLS[n]());
    assert.deepEqual([f.mixedDays, f.sharedRoomDays], [0, 0], n);
  }
  const f = roomDayFloor(narrowSchool());
  assert.deepEqual([f.mixedDays, f.sharedRoomDays], [1, 1]);
  assert.deepEqual(f.teachers.find((x) => x.teacher_id === '201'), { teacher_id: '201', room: 6, cls: 6, cap: 4, floor: 1 });
  assert.deepEqual(roomDayFloor(SCHOOLS['과학실 학교(지문 ④)']()).rooms, []);
});

test('하루 상한은 시각 칸 수 — 점심이 다른 두 학년을 맡으면 칸이 하나 는다 · 선생님 하루 상한(권장)은 안 쓴다', () => {
  const inp = narrowSchool();
  inp.classrooms[1] = { ...inp.classrooms[1], grade: 2 };
  inp.periods.grades[2] = { periods: 4, lunchAfter: 3 };
  assert.equal(roomDayFloor(inp).teachers.find((x) => x.teacher_id === '201').cap, 5); // 1·2·4·5 ∪ 1·2·3·5
  const pref = narrowSchool();
  pref.teachers[2] = { ...pref.teachers[2], gen_max_per_day: 2 };
  assert.equal(roomDayFloor(pref).teachers.find((x) => x.teacher_id === '201').cap, 4);
});

test('잰 값 ≥ 하한 — 학교 다섯 × 씨앗 다섯(1순위 후보) · 표를 찍는다', () => {
  const rows = [];
  for (const [name, make] of Object.entries(SCHOOLS)) {
    const inp = make();
    const f = roomDayFloor(inp);
    const got = SEEDS.map((s) => {
      const c = best(inp, s);
      assert.equal(c.hard, 0, `${name} 씨앗 ${s} 못 놓음`);
      const k = c.roomDayKinds;
      assert.ok(k.mixedDays >= f.mixedDays, `${name} 씨앗 ${s} 섞인 날 ${k.mixedDays} < 하한 ${f.mixedDays}`);
      assert.ok(k.sharedRoomDays >= f.sharedRoomDays, `${name} 씨앗 ${s} 나눠 쓴 날 ${k.sharedRoomDays} < 하한 ${f.sharedRoomDays}`);
      return k;
    });
    const gap = got.reduce((a, k) => a + (k.mixedDays - f.mixedDays) + (k.sharedRoomDays - f.sharedRoomDays), 0);
    rows.push(`| ${name} | ${f.mixedDays}/${f.sharedRoomDays} | ${got.map((k) => `${k.mixedDays}/${k.sharedRoomDays}`).join(' ')} | ${gap} |`);
  }
  console.log(['# | 학교 | 하한 섞인/나눔 | 잰 값(씨앗 1·7·42·1234·98765) | 차이 합 |', ...rows.map((r) => `# ${r}`)].join('\n'));
});

// 좁힌 학교의 하한 1/1 은 닿는 값이다 — 손으로 짠 표(필수 충돌 0 · 시수 그대로)가 섞인 1 · 나눠 씀 1 을 낸다.
// 월: 과학만(201 이 두 반을 번갈아 · 다른 반은 담임) · 화: 실과만(다른 반은 202 음악) · 수: 앞 두 칸 과학 · 뒤 두 칸 실과
test('좁힌 학교: 하한(1/1)에 닿는 배치가 실제로 있다 — 손으로 짠 표 · 충돌 0', () => {
  const inp = narrowSchool();
  const SCI = { subject_id: 7, membership_id: 201, special_room_id: 11 };
  const SUB8 = { subject_id: 8, membership_id: 201, special_room_id: null };
  const MUS = { subject_id: 6, membership_id: 202, special_room_id: 11 };
  const HR = (c) => ({ subject_id: 1, membership_id: 100 + c, special_room_id: null });
  const cells = [];
  const put = (d, p, a, b) => { cells.push({ classroom_id: 1, weekday: d, period: p, ...a }, { classroom_id: 2, weekday: d, period: p, ...b }); };
  for (const p of [1, 2, 3, 4]) put(1, p, p % 2 ? SCI : HR(1), p % 2 ? HR(2) : SCI);
  for (const p of [1, 2, 3, 4]) put(2, p, p % 2 ? SUB8 : MUS, p % 2 ? MUS : SUB8);
  for (const p of [1, 2]) put(3, p, p % 2 ? SCI : HR(1), p % 2 ? HR(2) : SCI);
  for (const p of [3, 4]) put(3, p, p % 2 ? SUB8 : MUS, p % 2 ? MUS : SUB8);
  assert.equal(currentConflicts(cells, { 1: { L: 2 }, 2: { L: 2 } }).size, 0);
  for (const l of inp.lines) assert.equal(cells.filter((c) => c.classroom_id === l.classroom_id && c.subject_id === l.subject_id).length, l.weekly_hours, `줄 ${l.id}`);
  const k = makeSoftScore(inp).kindCounts({ cells });
  assert.deepEqual([k.mixedDays, k.sharedRoomDays], [1, 1]);
});

test('화면 한 줄: 잰 값 == 하한(둘 다)이고 0 보다 클 때만 · 하나라도 다르거나 하한 0·키 없음이면 빈 값', () => {
  const floor = { mixedDays: 1, sharedRoomDays: 1 };
  assert.equal(roomDayFloorText({ roomDayKinds: { mixedDays: 1, scatteredRoomDays: 4, sharedRoomDays: 1 } }, floor), '이 가운데 2일은 이 학교 시수로는 더 줄일 수 없는 날이에요');
  assert.equal(roomDayFloorText({ roomDayKinds: { mixedDays: 2, sharedRoomDays: 1 } }, floor), '');
  assert.equal(roomDayFloorText({ roomDayKinds: { mixedDays: 1, sharedRoomDays: 2 } }, floor), '');
  assert.equal(roomDayFloorText({ roomDayKinds: { mixedDays: 0, sharedRoomDays: 0 } }, { mixedDays: 0, sharedRoomDays: 0 }), '');
  for (const c of [undefined, null, {}, { soft: 3 }]) assert.equal(roomDayFloorText(c, floor), '');
  assert.equal(roomDayFloorText({ roomDayKinds: { mixedDays: 1, sharedRoomDays: 1 } }, null), '');
  assert.notEqual(t('generate.gen_cand.room_day_floor', { 날: 1 }), 'generate.gen_cand.room_day_floor'); // 문구-예외: 문구 변수 이름
});
