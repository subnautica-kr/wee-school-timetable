// T-1404w 바퀴 4 칸4 — 낱개 모으기 켜기 전·후 재기 + 「다 끈 결과가 앞 판과 같다」 대조
// 쓰기: node scripts/measure-gather.js            (재기 표)
//       node scripts/measure-gather.js --old <옛 web/src/gen 폴더>   (다 끈 입력을 옛 core.js 와 배치 대조까지)
// 옛 폴더는 `git archive 2b2019a web/src/gen` 등으로 임시 폴더에 풀어 둔 것(web/src/gen 통째).
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const argOld = process.argv.indexOf('--old');
const OLD = argOld > 0 ? path.resolve(process.argv[argOld + 1]) : null;
const NEW_DIR = path.resolve(import.meta.dirname, '../web/src/gen');
const load = async (dir, f) => import(pathToFileURL(path.join(dir, f)).href);
const core = await load(NEW_DIR, 'core.js');
const { makeSoftScore } = await load(NEW_DIR, 'soft-adapter.js');
const { SOFT_RULES } = await load(NEW_DIR, 'soft.js');

const SEEDS = [1, 7, 13, 21, 42, 57, 77, 99, 123, 256];
const LUNCH = 4;

// 반 6 개마다 한 묶음: 선생님 11(교과 둘: 1학년·2학년 반에서 다름)·12·13 은 주 3 · 연강 2 라 반마다 낱개 하나. 묶음마다 특별실 하나.
// on: gather_singles · sep: gather_by_subject 켠 선생님 id 들
function school(nClass, on = false, sep = []) {
  const groups = Math.ceil(nClass / 6);
  const classrooms = Array.from({ length: nClass }, (_, k) => ({ id: k + 1, grade: 1 + Math.floor(k / Math.ceil(nClass / 3)), class_no: k + 1 }));
  const rooms = [], teachers = [], lines = [];
  let id = 700;
  for (let g = 0; g < groups; g++) {
    rooms.push({ id: 10 + g, name: `과학실${g}`, capacity: 1 });
    for (const t of [11, 12, 13]) teachers.push({ id: g * 100 + t, gather_by_subject: sep.includes(t) });
  }
  classrooms.forEach((c, k) => {
    const g = Math.floor(k / 6), inGrp = k % 6;
    lines.push({ id: id++, classroom_id: c.id, membership_id: g * 100 + 11, subject_id: inGrp < 3 ? 1 : 2, weekly_hours: 3, block: 2, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: g * 100 + 12, subject_id: 3, weekly_hours: 3, block: 2, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: g * 100 + 13, subject_id: 4, weekly_hours: 3, block: 2, special_room_id: 10 + g, gather_singles: on });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 1000 + c.id, subject_id: 5, weekly_hours: 5 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 2000 + c.id, subject_id: 6, weekly_hours: 4 });
    lines.push({ id: id++, classroom_id: c.id, membership_id: 3000 + g * 3 + (c.id % 3), subject_id: 7, weekly_hours: 2, block: 2 });
  });
  const grades = {};
  for (const c of classrooms) grades[c.grade] = { periods: 6, lunchAfter: LUNCH };
  return { classrooms, periods: { grades }, days: 5, rooms, lines, pins: [], teachers };
}

const mkRun = (mod) => (inp, seed) => mod.solve(mod.prepare(inp), { seed, strategy: 0, deadline: Date.now() + 60000 });
const runNew = mkRun(core);

const singleDays = (cells, keyOf, only = () => true) => {
  const m = new Map();
  for (const c of cells) {
    if (!c.single || !only(c)) continue;
    const k = keyOf(c);
    (m.get(k) ?? m.set(k, new Set()).get(k)).add(c.weekday);
  }
  return [...m.values()].reduce((a, s) => a + s.size, 0);
};
const byTeacher = (c) => `${c.membership_id}`;
const bySubj = (c) => `${c.membership_id}|${c.subject_id}`;
const keyFor = (nClass, sepOn) => (c) => (sepOn && c.membership_id % 100 === 11 && c.membership_id < 1000 ? bySubj(c) : byTeacher(c));

const onlyGather = Object.fromEntries(Object.keys(SOFT_RULES).filter((k) => k !== 'gatherSingles').map((k) => [k, '끔']));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const fmt = (x) => x.toFixed(2);

function measure(label, nClass, on, sep) {
  const inp = school(nClass, on, sep);
  const keyOf = keyFor(nClass, sep.length > 0);
  const score = makeSoftScore({ ...inp, levels: onlyGather });
  const days = [], un = [], sc = [], ms = [];
  for (const seed of SEEDS) {
    const t0 = performance.now();
    const r = runNew(inp, seed);
    ms.push(performance.now() - t0);
    days.push(singleDays(r.cells, keyOf));
    un.push(r.unplaced.length);
    sc.push(score({ cells: r.cells }));
  }
  console.log(`${label.padEnd(26)} 요일수합 ${fmt(mean(days))} · 못놓은시수 ${fmt(mean(un))} · 권장점수 ${fmt(mean(sc))} · ${fmt(mean(ms))}ms`);
}

for (const [name, n] of [['작은 학교(6반)', 6], ['중간 학교(18반)', 18]]) {
  measure(`${name} 끔`, n, false, []);
  measure(`${name} 켬`, n, true, []);
  measure(`${name} 켬+교과별(11)`, n, true, [11]);
}

if (OLD) {
  const oldCore = await load(OLD, 'core.js');
  const runOld = mkRun(oldCore);
  const key = (cells) => cells.map((c) => [c.classroom_id, c.weekday, c.period, c.subject_id, c.membership_id, c.special_room_id ?? ''].join(':')).sort().join('|');
  let same = 0, total = 0;
  for (const n of [6, 18]) {
    const inp = school(n, false, []);
    for (const seed of SEEDS) {
      total++;
      const a = key(runNew(inp, seed).cells), b = key(runOld(inp, seed).cells);
      if (a === b) same++; else console.log(`다름: 학급 ${n} 씨앗 ${seed}`);
    }
  }
  console.log(`다 끈 대조(새 f70b2f4 vs 옛): 같음 ${same}/${total}`);
}
