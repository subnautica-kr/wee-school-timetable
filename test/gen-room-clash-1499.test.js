// T-1499 특별실 날 다듬기의 두 칸 돌리기가 같은 방·같은 교시에 수업 둘을 넣던 회귀(T-1496 에서 들어옴).
// 방 묶음 {11,12} 를 쓰는 수업 줄(방 후보 여럿)과 방 11 만 쓰는 수업 줄이 섞이면, 돌리기를 되돌릴 때 묶음 수업이 방을 다시 골라
// 11 을 잡고 11 만 쓰는 수업이 그 위에 놓였다(퍼즈 360판 중 81판 겹침). 되돌릴 땐 원래 방 그대로 놓는다.
// 학교·이름·ID 는 전부 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, prepare } from '../web/src/gen/core.js';

// v=0: 전담 둘(11 만 · 묶음) · v=1: 전담 셋(11 만 · 묶음 둘 · 12 만)
const mk = (n, v, avoid) => {
  const classrooms = Array.from({ length: n }, (_, i) => ({ id: i + 1, grade: 1, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 900;
  for (const c of classrooms) {
    const h = c.homeroom_membership_id;
    const set = v === 0
      ? [[h, 1, 7], [h, 2, 6], [h, 3, 4], [h, 4, 4], [201, 7, 3, { special_room_id: 11 }], [201, 8, 2], [202, 6, 2, { room_group_id: 1 }], [202, 9, 2]]
      : [[h, 1, 7], [h, 2, 5], [h, 3, 4], [h, 4, 3], [201, 7, 3, { special_room_id: 11 }], [201, 8, 2], [202, 6, 2, { room_group_id: 1 }], [203, 9, 2, { room_group_id: 1 }], [203, 5, 2, { special_room_id: 12 }]];
    for (const [m, s, w, more] of set) lines.push({ id: id++, classroom_id: c.id, membership_id: m, subject_id: s, weekly_hours: w, ...(more ?? {}) });
  }
  const AV = Object.fromEntries([201, 202, 203].map((t) => [t, [2, 4].flatMap((w) => [1, 2, 3].map((p) => ({ weekday: w, period: p })))]));
  return {
    classrooms, lines, pins: [], days: 5, small: {}, room_groups: [{ id: 1, room_ids: [11, 12] }], options: { roomDaySplit: true },
    periods: { grades: { 1: { periods: 6, lunchAfter: 4 } } },
    rooms: [{ id: 11, name: '별빛실', capacity: 1 }, { id: 12, name: '달빛실', capacity: 1 }],
    teachers: [...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `하늘${c.class_no}` })), { id: 201, name: '바다' }, { id: 202, name: '구름' }, { id: 203, name: '바람' }],
    ...(avoid ? { avoid: AV } : {}),
  };
};

const clashes = (cells) => {
  const seen = new Set();
  const out = [];
  for (const c of cells) {
    for (const k of [`반${c.classroom_id}`, c.membership_id != null ? `교사${c.membership_id}` : null, c.special_room_id != null ? `방${c.special_room_id}` : null]) {
      if (!k) continue;
      const kk = `${k}@${c.weekday}-${c.period}`;
      if (seen.has(kk)) out.push(kk);
      seen.add(kk);
    }
  }
  return out;
};

test('방 묶음 + 단일 방 섞인 학교(반 3~7 × 씨앗 둘 × 전략 셋 × 피하기 켬·끔 × 꼴 둘): 같은 방·교사·반이 같은 교시에 둘 없음', (t) => {
  let runs = 0, moves = 0;
  const bad = [];
  for (const v of [0, 1]) for (const av of [false, true]) for (const n of [3, 4, 5, 6, 7]) for (const seed of [1, 6]) for (const strategy of [0, 1, 2]) {
    const inp = mk(n, v, av);
    const r = solve(prepare(inp), { seed: seed * 131 + n, strategy, deadline: Date.now() + 60000 });
    runs++;
    moves += r.roomDayPolish?.moves ?? 0;
    const e = clashes(r.cells);
    if (!r.hard) {
      const hours = inp.lines.reduce((a, l) => a + l.weekly_hours, 0);
      if (r.cells.length !== hours) e.push(`칸 ${r.cells.length} ≠ ${hours}`);
    }
    if (e.length) bad.push(`꼴${v} 피하기${av ? '켬' : '끔'} 반${n} 씨앗${seed} 전략${strategy}: ${e.slice(0, 3).join(' ')}`);
  }
  t.diagnostic(`${runs}판 · 다듬기 옮김 합 ${moves} · 겹친 판 ${bad.length}`);
  assert.ok(moves > 0, '다듬기가 한 번도 안 옮기면 시험이 돌리기를 안 지난다');
  assert.deepEqual(bad.slice(0, 5), []);
});
