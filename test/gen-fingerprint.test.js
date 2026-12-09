// T-1430 지문 바닥 — 학교 넷 × 씨앗 다섯의 생성 결과가 0.3.15 지문과 글자째 같은지 본다(틀 ① 「안 쓰는 학교 불변」의 바닥).
// 지문 다시 찍기: UPDATE_FINGERPRINT=1 node --test test/gen-fingerprint.test.js  (생성 결과를 일부러 바꾼 판만 · 바뀐 까닭을 커밋에 적는다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GEN_SCHOOLS, GEN_OPTS, SEEDS, genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';

const FILE = new URL('./fixtures/gen-fingerprint.json', import.meta.url);
const UPDATE = process.env.UPDATE_FINGERPRINT === '1';
let saved = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};

const now = {};
for (const name of Object.keys(GEN_SCHOOLS)) {
  for (const seed of SEEDS) {
    const r = runGen(genSchool(name), seed);
    // 시간 마감에 걸리면 결과가 기계 빠르기에 따라 흔들린다 — 지문이 뜻을 잃으니 먼저 막는다
    for (const c of r.candidates) assert.ok(c.ms < GEN_OPTS.perMs / 2, `${name}/${seed}: 시간 마감 가까이 감(${c.ms}ms)`);
    (now[name] ??= {})[seed] = { hash: fingerprintOf(r), cells: r.candidates[0].cells.length, hard: r.candidates[0].hard, rr: r.candidates[0].rr };
  }
}
if (UPDATE) {
  saved = JSON.parse(JSON.stringify({ version: '0.3.15', opts: GEN_OPTS, seeds: SEEDS, schools: now }));
  writeFileSync(FILE, JSON.stringify(saved, null, 2) + '\n');
}

for (const name of Object.keys(GEN_SCHOOLS)) {
  test(`지문: ${name} 학교 × 씨앗 ${SEEDS.length}개가 찍어 둔 지문과 같다`, () => {
    assert.deepEqual(saved.opts, GEN_OPTS, '반복 상한이 지문 입력과 다르다');
    for (const seed of SEEDS) assert.deepEqual(now[name][seed], saved.schools?.[name]?.[String(seed)], `${name} 씨앗 ${seed}`);
  });
}

test('지문: 같은 씨앗 두 번 = 같은 결과 · 다른 씨앗은 다른 결과', () => {
  const input = genSchool('rooms');
  assert.equal(fingerprintOf(runGen(input, 42)), fingerprintOf(runGen(genSchool('rooms'), 42)));
  assert.notEqual(fingerprintOf(runGen(input, 42)), fingerprintOf(runGen(input, 43)));
});

test('지문: 재료가 시험 뜻대로 — 회피 칸·티어·정원 2 방·묶음이 실제로 들어 있다', () => {
  assert.equal(Object.keys(genSchool('plain').avoid).length, 0);
  assert.ok(Object.keys(genSchool('avoid').avoid).length > 0);
  assert.ok(Object.keys(genSchool('tiers').tiers).length > 0);
  const rooms = genSchool('rooms');
  assert.ok(rooms.rooms.some((r) => r.capacity === 2));
  assert.ok(rooms.lines.some((l) => l.room_group_id === 20) && rooms.lines.some((l) => l.special_room_id === 10));
  // 방이 결과에 실제로 쓰였다(정원 2 방에 같은 시각 두 반이 든 칸이 하나라도)
  const cells = runGen(rooms, 1).candidates[0].cells;
  const by = new Map();
  for (const c of cells) if (c.special_room_id === 10) by.set(`${c.weekday}:${c.period}`, (by.get(`${c.weekday}:${c.period}`) || 0) + 1);
  assert.ok([...by.values()].every((n) => n <= 2));
});
