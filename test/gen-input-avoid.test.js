// T-1458 생성 재료(/gen/input) — 피하기를 회피 칸 꼴로 · 선생님 세부값 넷을 선생님 줄에.
// ① 피하기 → 회피 칸 {선생님: [{weekday, period}]} · 금지와 겹친 칸은 빠진다(금지가 이김)
// ② 회피 칸 = 남은 옛 회피 칸 ∪ 피하기(겹침 없이) · 피하기가 없으면 옛 값 그대로(같은 객체)
// ③ 선생님 줄: 값이 있는 세부값만 싣는다(NULL = 키 없음 · false 는 싣는다)
// ④ 스위치: 「이번만 권장 규칙 끔」은 피하기도 끈다 · 「이번만 고정·금지 끔」은 못 끈다
// ⑤ 생성기: 피하기를 회피 칸으로 실은 결과 = 옛 회피 칸으로 실은 결과 · pins 에 피하기가 섞여도 막기로 안 읽는다 · 빈 학교 지문 같음
import test from 'node:test';
import assert from 'node:assert/strict';
import { avoidOf, teacherPrefsOf, TEACHER_PREF_COLS } from '../server/routes/generate.js';
import { relaxInput } from '../web/src/generate/relaxInput.js';
import { PIN_KIND, PIN_TARGET } from '../shared/codes.js';
import { genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';
import { smallSchool, seedPeople, seedStructure } from './fixtures/schools.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const { FIXED, BAN, AVOID } = PIN_KIND;
const { TEACHER, CLASS } = PIN_TARGET;
const av = (target_id, weekday, period) => ({ target_id, weekday, period });
const pin = (target_kind, target_id, weekday, period, kind, extra = {}) => ({ target_kind, target_id, weekday, period, kind, subject_id: null, ...extra });

test('① 피하기가 회피 칸 꼴로 실린다 · 금지와 겹친 칸은 빠진다', () => {
  const out = avoidOf({}, [av(7, 1, 1), av(7, 2, 3), av(8, 5, 6)], [pin(TEACHER, 7, 1, 1, BAN)]);
  assert.deepEqual(out, { 7: [{ weekday: 2, period: 3 }], 8: [{ weekday: 5, period: 6 }] });
  // 겸임 다른 기관 금지도 금지다 · 반 금지·선생님 고정은 선생님 피하기를 빼지 않는다
  const out2 = avoidOf({}, [av(7, 1, 1), av(7, 2, 2), av(7, 3, 3)], [pin(TEACHER, 7, 1, 1, BAN, { external: true }), pin(CLASS, 7, 2, 2, BAN), pin(TEACHER, 7, 3, 3, FIXED)]);
  assert.deepEqual(out2, { 7: [{ weekday: 2, period: 2 }, { weekday: 3, period: 3 }] });
  // 피하기가 전부 금지와 겹치면 옛 값 그대로
  const old = { 7: [{ weekday: 4, period: 4 }] };
  assert.equal(avoidOf(old, [av(7, 1, 1)], [pin(TEACHER, 7, 1, 1, BAN)]), old);
});

test('② 회피 칸 = 옛 회피 칸 ∪ 피하기(겹침 없이) · 옛 값은 안 바뀐다 · 피하기 없으면 같은 객체', () => {
  const old = { 7: [{ weekday: 4, period: 4 }, { weekday: 1, period: 1 }], 9: [{ weekday: 2, period: 2 }] };
  const snap = JSON.parse(JSON.stringify(old));
  const out = avoidOf(old, [av(7, 1, 1), av(7, 5, 5), av(8, 3, 3)], []);
  assert.deepEqual(out, {
    7: [{ weekday: 4, period: 4 }, { weekday: 1, period: 1 }, { weekday: 5, period: 5 }],
    8: [{ weekday: 3, period: 3 }],
    9: [{ weekday: 2, period: 2 }],
  });
  assert.deepEqual(old, snap, '옛 회피 칸 원본을 건드리지 않는다');
  // 옛 회피 칸에 있는 칸은 금지와 겹쳐도 그대로(옛 결과 불변) — 빼는 건 피하기뿐
  assert.deepEqual(avoidOf({ 7: [{ weekday: 1, period: 1 }] }, [av(7, 1, 1)], [pin(TEACHER, 7, 1, 1, BAN)]), { 7: [{ weekday: 1, period: 1 }] });
  // 피하기 없음 → 옛 값 그대로(틀 ①) · 옛 값도 없으면 {}
  assert.equal(avoidOf(old, [], []), old);
  assert.deepEqual(avoidOf(undefined, [], []), {});
  assert.deepEqual(avoidOf(null, [av(7, 1, 1)], []), { 7: [{ weekday: 1, period: 1 }] });
  // 옛 값이 틀린 꼴이어도 죽지 않는다
  assert.deepEqual(avoidOf({ 7: 'x' }, [av(7, 1, 1)], []), { 7: [{ weekday: 1, period: 1 }] });
});

test('③ 선생님 세부값 넷: 값 있는 칸만 · false 는 싣는다 · 다 비면 옛 줄과 같다', () => {
  assert.deepEqual([...TEACHER_PREF_COLS], ['gen_max_consec', 'gen_max_per_day', 'gen_day_mode', 'gen_one_subject_day']);
  const base = { id: 1, name: '가나', gather_by_subject: false };
  assert.deepEqual(teacherPrefsOf({ ...base, gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null }), base);
  assert.deepEqual(teacherPrefsOf({ ...base, gen_max_consec: 2, gen_max_per_day: null, gen_day_mode: '몰기', gen_one_subject_day: false }), { ...base, gen_max_consec: 2, gen_day_mode: '몰기', gen_one_subject_day: false });
});

test('④ 스위치: 권장 규칙 끔 → 피하기도 꺼짐 · 고정·금지 끔 → 피하기 남음', () => {
  const input = { pins: [pin(TEACHER, 7, 1, 1, BAN)], avoid: avoidOf({ 7: [{ weekday: 4, period: 4 }] }, [av(7, 2, 2)], []), weights: {}, options: {}, levels: {} };
  assert.deepEqual(relaxInput(input, { soft: false }).avoid, {});
  const noPins = relaxInput(input, { pins: false });
  assert.deepEqual(noPins.pins, []);
  assert.deepEqual(noPins.avoid, { 7: [{ weekday: 4, period: 4 }, { weekday: 2, period: 2 }] });
});

test('⑤ 생성기: 피하기로 실은 회피 칸 = 옛 회피 칸 결과 · pins 에 섞인 피하기는 막기 아님 · 빈 학교 같음', () => {
  // 지문 학교 「avoid」의 회피 칸을 피하기 핀으로 바꿔 실어도 결과가 글자째 같다
  const old = genSchool('avoid');
  const pins = Object.entries(old.avoid).flatMap(([tid, list]) => list.map((a) => av(Number(tid), a.weekday, a.period)));
  const viaPins = { ...genSchool('plain'), avoid: avoidOf({}, pins, []) };
  for (const seed of [1, 42]) assert.equal(fingerprintOf(runGen(viaPins, seed)), fingerprintOf(runGen(old, seed)), `씨앗 ${seed}`);
  // pins 에 피하기가 잘못 섞여 와도 막기로 읽지 않는다(core.js · soft-adapter.js 방어 줄)
  const plain = genSchool('plain');
  const leaked = { ...genSchool('plain'), pins: [pin(TEACHER, 201, 1, 1, AVOID), pin(TEACHER, 201, 1, 2, AVOID), pin(TEACHER, 101, 2, 1, AVOID), pin(CLASS, 1, 3, 3, AVOID)] };
  for (const seed of [1, 42]) assert.equal(fingerprintOf(runGen(leaked, seed)), fingerprintOf(runGen(plain, seed)), `씨앗 ${seed}`);
  // 피하기·세부값이 빈 학교: 새 재료 함수를 지나도 결과가 같다
  const empty = { ...genSchool('plain'), avoid: avoidOf(plain.avoid, [], []), teachers: plain.teachers.map((t) => teacherPrefsOf({ ...t, gen_max_consec: null, gen_max_per_day: null, gen_day_mode: null, gen_one_subject_day: null })) };
  assert.deepEqual(empty.teachers, plain.teachers);
  for (const seed of [1, 42]) assert.equal(fingerprintOf(runGen(empty, seed)), fingerprintOf(runGen(plain, seed)), `씨앗 ${seed}`);
});

test('서버 /gen/input: 피하기 → avoid · 금지 겹침 빠짐 · 옛 회피 칸 ∪ · pins 엔 막기만 · 선생님 세부값', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'gi1458');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  await seedStructure(pool, orgId, school, mids);
  const s1 = mids.s1;
  const input = async () => {
    const r = await call('GET', `${P}/gen/input`);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return r.json;
  };
  // 아무것도 없는 학교: 회피 칸 {} · 선생님 줄에 세부값 키 없음
  const before = await input();
  assert.deepEqual(before.avoid, {});
  for (const t of before.teachers) for (const k of TEACHER_PREF_COLS) assert.ok(!(k in t), `${t.id} ${k}`);

  await pool.query(`UPDATE org SET soft_weights = $2 WHERE id = $1`, [orgId, JSON.stringify({ avoid: { [s1]: [{ weekday: 5, period: 5 }] } })]);
  for (const [w, p, kind] of [[1, 1, BAN], [1, 1, AVOID], [2, 2, AVOID], [5, 5, AVOID]]) {
    const r = await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: s1, weekday: w, period: p, kind });
    assert.equal(r.status, 201, JSON.stringify(r.json));
  }
  await pool.query(`UPDATE membership SET gen_max_consec = 2, gen_day_mode = '몰기', gen_one_subject_day = FALSE WHERE id = $1`, [s1]);

  const after = await input();
  assert.deepEqual(after.avoid, { [s1]: [{ weekday: 5, period: 5 }, { weekday: 2, period: 2 }] });
  assert.ok(after.pins.every((p) => p.kind !== AVOID), '피하기는 pins 에 안 실린다');
  assert.ok(after.pins.some((p) => p.kind === BAN && Number(p.target_id) === s1));
  const row = after.teachers.find((t) => Number(t.id) === s1);
  assert.deepEqual([row.gen_max_consec, row.gen_day_mode, row.gen_one_subject_day, 'gen_max_per_day' in row], [2, '몰기', false, false]);
  for (const t of after.teachers.filter((x) => Number(x.id) !== s1)) for (const k of TEACHER_PREF_COLS) assert.ok(!(k in t));
  // 금지를 풀면 피하기가 남아 회피 칸에 실린다
  await pool.query(`UPDATE pin SET deleted_at = now() WHERE org_id = $1 AND kind = $2`, [orgId, BAN]);
  assert.deepEqual((await input()).avoid, { [s1]: [{ weekday: 5, period: 5 }, { weekday: 1, period: 1 }, { weekday: 2, period: 2 }] });
});
