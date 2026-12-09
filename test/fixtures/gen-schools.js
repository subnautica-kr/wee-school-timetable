// T-1430 지문 바닥 — 생성기 결과 지문 시험의 고정 재료. 학교·이름·ID 는 전부 지어낸 것(실명 ⛔).
// 학교 넷(생성 재료 input 꼴 · server/routes/generate.js 의 GET 응답과 같은 칸):
//   plain  ① 회피 칸 없음 · rooms   ④ 정원 2 특별실 + 특별실 묶음
//   avoid  ② 회피 칸 있음 · tiers   ③ 교사 티어 있음(회피 칸도 조금)
// 뒤 판이 쓰는 도움: genSchool(이름) · GEN_SCHOOLS · SEEDS · GEN_OPTS · runGen(input, seed) · fingerprintOf(결과)
import { createHash } from 'node:crypto';
import { generate } from '../../web/src/gen/core.js';
import { makeSoftScore } from '../../web/src/gen/soft-adapter.js';

// 씨앗 다섯 · 반복 상한 — 지문의 입력이다(바꾸면 지문을 다시 찍는다)
export const SEEDS = [1, 7, 42, 1234, 98765];
// k: 후보 수(워커 기본과 같은 8 · 학교가 작아 네 학교 다 합쳐 1초 안쪽) · perMs: 시간 마감이 결과를 흔들지 않게 아주 넉넉히(작은 학교는 반복 상한에서 먼저 끝난다)
export const GEN_OPTS = Object.freeze({ k: 8, perMs: 600000 });

// 교과 id: 1 국어 · 2 수학 · 3 사회 · 4 영어 · 5 체육 · 6 음악 · 7 과학
// 담임 101~ · 전담 201 영어 · 202 체육 · 203 음악 · 204 과학
// 반마다 주 30시수 = 5일 × 6교시 꽉 참 — 탐욕 배치로 안 끝나고 고치기·진도 맞춤 단계까지 돌게
const HOMEROOM_SUBJECTS = [[1, 7], [2, 5, true], [3, 4]]; // [교과, 주당 시수, 진도 맞춤]
const SPECIALISTS = [[201, 4, 4, true], [202, 5, 4], [203, 6, 3], [204, 7, 3]]; // [교사, 교과, 주당 시수, 진도 맞춤]

function baseSchool(nClasses, roomOf = () => ({})) {
  const classrooms = Array.from({ length: nClasses }, (_, i) => ({ id: i + 1, grade: 3, class_no: i + 1, homeroom_membership_id: 101 + i }));
  const lines = [];
  let id = 1;
  for (const c of classrooms) {
    for (const [subject, hours, sync] of HOMEROOM_SUBJECTS) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: c.homeroom_membership_id, subject_id: subject, weekly_hours: hours, sync_progress: !!sync });
    }
    for (const [teacher, subject, hours, sync] of SPECIALISTS) {
      lines.push({ id: id++, classroom_id: c.id, membership_id: teacher, subject_id: subject, weekly_hours: hours, sync_progress: !!sync, ...roomOf(subject) });
    }
  }
  const teachers = [
    ...classrooms.map((c) => ({ id: c.homeroom_membership_id, name: `가람${c.class_no}`, gather_by_subject: false })),
    { id: 201, name: '나래', gather_by_subject: false },
    { id: 202, name: '다솜', gather_by_subject: false },
    { id: 203, name: '라온', gather_by_subject: false },
    { id: 204, name: '마루', gather_by_subject: false },
  ];
  return {
    weights: {},
    avoid: {},
    options: {},
    params: {},
    tiers: {},
    small: {},
    classrooms,
    lines,
    pins: [],
    periods: { grades: { 3: { periods: 6, lunchAfter: 4 } } },
    days: 5,
    teachers,
    rooms: [],
    room_groups: [],
    levels: {},
  };
}

const AVOID = {
  201: [{ weekday: 1, period: 1 }, { weekday: 1, period: 2 }, { weekday: 5, period: 6 }],
  202: [{ weekday: 3, period: 5 }, { weekday: 3, period: 6 }],
  101: [{ weekday: 2, period: 1 }],
};

export const GEN_SCHOOLS = {
  // ① 회피 칸 없음 — 반 5
  plain: () => baseSchool(5),
  // ② 회피 칸 있음 — 반 5
  avoid: () => ({ ...baseSchool(5), avoid: AVOID }),
  // ③ 교사 티어 있음 — 반 4 · 티어1·티어3 섞고 회피 칸 둘(티어 배수가 회피 점수에 걸리게)
  tiers: () => ({ ...baseSchool(4), tiers: { 201: 1, 202: 3, 101: 1, 204: 3 }, avoid: { 201: AVOID[201], 202: AVOID[202] } }),
  // ④ 정원 2 특별실(체육 → 강당) · 특별실 묶음(과학 → 과학실 둘 중 아무 방) — 반 6
  rooms: () => ({
    ...baseSchool(6, (subject) => (subject === 5 ? { special_room_id: 10 } : subject === 7 ? { room_group_id: 20 } : {})),
    rooms: [
      { id: 10, name: '바람강당', purpose: null, capacity: 2 },
      { id: 11, name: '과학실1', purpose: null, capacity: 1 },
      { id: 12, name: '과학실2', purpose: null, capacity: 1 },
    ],
    room_groups: [{ id: 20, room_ids: [11, 12] }],
  }),
};

export const genSchool = (name) => GEN_SCHOOLS[name]();

// 웹 워커(web/src/gen/worker.js)와 같은 부르기 — 권장 점수까지 같이 매긴다
export const runGen = (input, seed) => generate(input, { ...GEN_OPTS, seed, softScore: makeSoftScore(input) });

// 결과 → 지문. 시간 값(ms)만 빼고 전부 담는다 · 칸은 정렬 · 객체 열쇠도 정렬해 직렬화
const cellKey = (c) => JSON.stringify(canon(c));
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).filter((k) => k !== 'ms').sort().map((k) => [k, canon(v[k])]));
  return v;
}
export function fingerprintBody(result) {
  const body = canon(result);
  for (const c of body.candidates) c.cells = [...c.cells].sort((a, b) => (cellKey(a) < cellKey(b) ? -1 : cellKey(a) > cellKey(b) ? 1 : 0));
  return JSON.stringify(body);
}
export const fingerprintOf = (result) => createHash('sha256').update(fingerprintBody(result)).digest('hex');
