// T-1461 옛 회피 칸(org.soft_weights.avoid) → 선생님 「피하기」 핀 옮기기(마이그레이션 028)
// ① 틀린 값이 섞여도 028 이 성공하고 그 칸만 버린다 · 다른 기관·지운 사람 번호도 버린다
// ② 끝나지 않은 학기(진행) 전부에 넣고 끝난(보관)·지운 학기엔 안 넣는다 · 학기가 없는 기관은 회피 칸을 그대로 둔다
// ③ 두 번 부팅 = 같은 결과 · 선생님이 지운 피하기는 다시 부팅해도 안 되살아난다
// ④ 옮기기 전(회피 칸)·후(피하기) 둘 다 새 코드로 — 생성 재료 avoid 가 같고 생성 결과(지문)가 같다
// ⑤ 권장 가중 저장은 avoid 를 버린다(거부 아님) · 아직 못 옮긴 옛 칸은 저장으로 안 지운다
// ⑥ 새 학기: 학기 넘기기·저절로 만드는 길 둘 다 피하기가 따라온다(저절로 길은 피하기만)
import test from 'node:test';
import assert from 'node:assert/strict';
import { PIN_KIND, PIN_TARGET, TERM_STATUS } from '../shared/codes.js';
import { migrate } from '../server/migrate.js';
import { runGen, fingerprintOf } from './fixtures/gen-schools.js';
import { smallSchool, seedPeople, seedStructure } from './fixtures/schools.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const { AVOID, BAN } = PIN_KIND;
const { TEACHER } = PIN_TARGET;
const skip = !HAS_DB && 'DATABASE_URL 없음';
const cellsOf = (rows) => rows.map((r) => `${r.target_id}:${r.weekday}:${r.period}`).sort();

async function avoidPins(pool, termId) {
  return (await pool.query(`SELECT id, target_id, weekday, period FROM pin WHERE term_id = $1 AND kind = $2 AND target_kind = $3 AND deleted_at IS NULL ORDER BY id`, [termId, AVOID, TEACHER])).rows;
}
const softOf = async (pool, orgId) => (await pool.query(`SELECT soft_weights FROM org WHERE id = $1`, [orgId])).rows[0].soft_weights;
const setAvoid = (pool, orgId, avoid) => pool.query(`UPDATE org SET soft_weights = soft_weights || jsonb_build_object('avoid', $2::jsonb) WHERE id = $1`, [orgId, JSON.stringify(avoid)]);

test('옮기기: 틀린 값은 그 칸만 버림 · 진행 학기 전부 · 두 번 부팅 같음 · 지운 피하기 안 되살아남', { skip }, async (tt) => {
  const { pool, orgId, tag } = await setupSchoolEnv(tt, 'am1461');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  const { term: now } = await seedStructure(pool, orgId, school, mids);
  const ins = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const next = await ins(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2027, 1) RETURNING id`, [orgId]); // 미리 만든 다음 학기(진행)
  const old = await ins(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 1, $2) RETURNING id`, [orgId, TERM_STATUS.ARCHIVED]);
  const gone = await ins(`INSERT INTO term (org_id, year, semester, deleted_at) VALUES ($1, 2025, 2, now()) RETURNING id`, [orgId]);
  const deadMid = await ins(`INSERT INTO membership (org_id, role, name, deleted_at) VALUES ($1, '교직원', '지운사람', now()) RETURNING id`, [orgId]);
  // 다른 기관(진행 학기 있음)의 사람 번호 · 학기가 하나도 안 끝나지 않은 기관(보관뿐)
  const org2 = await ins(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-둘`]);
  const otherMid = await ins(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '남의사람') RETURNING id`, [org2]);
  const org3 = await ins(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-셋`]);
  const mid3 = await ins(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', '셋사람') RETURNING id`, [org3]);
  await pool.query(`INSERT INTO term (org_id, year, semester, status) VALUES ($1, 2026, 1, $2)`, [org3, TERM_STATUS.ARCHIVED]);
  await setAvoid(pool, org3, { [mid3]: [{ weekday: 1, period: 1 }] });

  // 다음 학기엔 같은 칸 피하기가 이미 하나 있다 → 건너뜀(pin_uq 충돌 없이)
  await pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,$3,$4,2,3,$5)`, [orgId, next, TEACHER, mids.s1, AVOID]);
  // 같은 칸 금지도 옮긴다(저장은 둘 다 · 금지가 이기는 건 생성 재료에서)
  await pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,$3,$4,1,1,$5)`, [orgId, now, TEACHER, mids.s1, BAN]);
  const raw = `{
    "${mids.s1}": [{"weekday":1,"period":1}, {"weekday":2,"period":3}, {"weekday":3,"period":2.0}, {"weekday":1,"period":1},
                    {"weekday":"1","period":1}, {"weekday":8,"period":1}, {"weekday":0,"period":1}, {"weekday":1,"period":13},
                    {"weekday":1.5,"period":2}, {"weekday":1,"period":1e40}, {"weekday":4}, null, "x", 5, []],
    "${mids.s2}": "배열 아님",
    "${mids.h1}": [{"weekday":5,"period":6}],
    "abc": [{"weekday":1,"period":1}],
    "-3": [{"weekday":1,"period":1}],
    "123456789012345678901234": [{"weekday":1,"period":1}],
    "${deadMid}": [{"weekday":1,"period":1}],
    "${otherMid}": [{"weekday":1,"period":1}]
  }`;
  await pool.query(`UPDATE org SET soft_weights = jsonb_build_object('avoid', $2::jsonb, 'bands', '{"선호": 3}'::jsonb) WHERE id = $1`, [orgId, raw]);

  await migrate(pool);
  const want = [`${mids.s1}:1:1`, `${mids.s1}:2:3`, `${mids.s1}:3:2`, `${mids.h1}:5:6`].sort();
  const a1 = await avoidPins(pool, now);
  const b1 = await avoidPins(pool, next);
  assert.deepEqual(cellsOf(a1), want, '진행 학기 — 맞는 칸만');
  assert.deepEqual(cellsOf(b1), want, '미리 만든 다음 학기도 같다');
  assert.deepEqual(await avoidPins(pool, old), [], '끝난 학기엔 안 넣는다');
  assert.deepEqual(await avoidPins(pool, gone), [], '지운 학기엔 안 넣는다');
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM pin WHERE org_id = $1 AND kind = $2`, [orgId, BAN])).rows[0].n, 1, '금지는 그대로');
  const sw = await softOf(pool, orgId);
  assert.ok(!('avoid' in sw), '옮긴 기관은 회피 칸을 비운다');
  assert.deepEqual(sw.bands, { 선호: 3 }, '다른 가중은 그대로');
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM pin WHERE org_id = $1`, [org2])).rows[0].n, 0, '다른 기관에 안 넣는다');
  // 끝나지 않은 학기가 없는 기관: 회피 칸 그대로 · 핀 없음
  assert.deepEqual((await softOf(pool, org3)).avoid, { [mid3]: [{ weekday: 1, period: 1 }] });
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM pin WHERE org_id = $1`, [org3])).rows[0].n, 0);

  // 두 번째 부팅 — 같은 결과(같은 줄 번호 그대로)
  await migrate(pool);
  assert.deepEqual(await avoidPins(pool, now), a1);
  assert.deepEqual(await avoidPins(pool, next), b1);

  // 선생님이 피하기 하나를 지운 뒤 다시 부팅 — 되살아나지 않는다
  const victim = a1.find((r) => Number(r.target_id) === mids.h1);
  await pool.query(`UPDATE pin SET deleted_at = now() WHERE id = $1`, [victim.id]);
  await migrate(pool);
  assert.deepEqual(cellsOf(await avoidPins(pool, now)), want.filter((c) => c !== `${mids.h1}:5:6`));
});

test('옮기기 전·후 생성 재료 avoid 같음 · 생성 결과 같음(같은 씨앗 · 둘 다 새 코드)', { skip }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'am1461g');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  await seedStructure(pool, orgId, school, mids);
  // 회피 칸 — 선생님 번호 차례 · 칸은 요일·교시 차례(피하기 핀을 싣는 차례와 같게)
  const avoid = {
    [mids.h1]: [{ weekday: 1, period: 1 }, { weekday: 1, period: 2 }, { weekday: 3, period: 4 }],
    [mids.s1]: [{ weekday: 1, period: 1 }, { weekday: 1, period: 2 }, { weekday: 1, period: 3 }, { weekday: 2, period: 1 }],
    [mids.s2]: [{ weekday: 5, period: 5 }, { weekday: 5, period: 6 }],
  };
  await setAvoid(pool, orgId, avoid);
  const input = async () => {
    const r = await call('GET', `${P}/gen/input`);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return { ...r.json, weekdays: [1, 2, 3, 4, 5], days: 5, maxPeriods: 12 };
  };
  const before = await input();
  assert.deepEqual(before.avoid, avoid, '옮기기 전 = 옛 회피 칸');
  await migrate(pool);
  assert.ok(!('avoid' in (await softOf(pool, orgId))), '옮겼다');
  const after = await input();
  assert.deepEqual(after.avoid, before.avoid, '생성 재료 avoid 가 같다');
  const strip = ({ weights, ...rest }) => ({ ...rest, weights: { ...weights, avoid: undefined } });
  assert.deepEqual(JSON.parse(JSON.stringify(strip(after))), JSON.parse(JSON.stringify(strip(before))), '나머지 재료도 같다');
  let sensed = false;
  for (const seed of [1, 42]) {
    const fp = fingerprintOf(runGen(after, seed));
    assert.equal(fp, fingerprintOf(runGen(before, seed)), `씨앗 ${seed}`);
    if (fp !== fingerprintOf(runGen({ ...before, avoid: {}, weights: {} }, seed))) sensed = true;
  }
  assert.ok(sensed, '회피 칸이 결과를 바꾸는 학교여야 이 비교가 뜻이 있다');
});

test('권장 가중 저장: avoid 는 버림(거부 아님) · 남은 옛 칸은 저장으로 안 지움', { skip }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'am1461w');
  const put = await call('PUT', `${P}/soft-weights`, { weights: { bands: { 선호: 4 }, avoid: { 1: [{ weekday: 1, period: 1 }], x: 'y' } } });
  assert.equal(put.status, 200, JSON.stringify(put.json));
  assert.deepEqual(put.json.weights, { bands: { 선호: 4 } });
  assert.deepEqual(await softOf(pool, orgId), { bands: { 선호: 4 } }, 'avoid 가 저장되지 않는다');
  // 아직 못 옮긴 옛 칸이 남은 기관 — 저장해도 그 칸은 그대로(다음 부팅에 028 이 옮긴다)
  await setAvoid(pool, orgId, { 5: [{ weekday: 2, period: 2 }] });
  const put2 = await call('PUT', `${P}/soft-weights`, { weights: { bands: { 선호: 5 }, avoid: {} } });
  assert.equal(put2.status, 200);
  assert.deepEqual(await softOf(pool, orgId), { bands: { 선호: 5 }, avoid: { 5: [{ weekday: 2, period: 2 }] } });
  // 다른 칸의 형식 검사는 그대로
  assert.equal((await call('PUT', `${P}/soft-weights`, { weights: { bands: { 선호: -1 } } }, { expect: 400 })).status, 400);
});

test('새 학기: 학기 넘기기·저절로 만드는 길 둘 다 피하기가 따라온다', { skip }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'am1461t');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  const { term } = await seedStructure(pool, orgId, school, mids);
  await pool.query(`UPDATE term SET year = 2020 WHERE id = $1`, [term]); // 저절로 만드는 학기(오늘 날짜)와 안 겹치게
  for (const [w, p, kind] of [[1, 1, AVOID], [2, 2, AVOID], [3, 3, BAN]]) {
    const r = await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: mids.s1, weekday: w, period: p, kind });
    assert.equal(r.status, 201, JSON.stringify(r.json));
  }
  // ① 학기 넘기기(복사 켬) — 종류째 복사라 피하기도 따라온다
  const ns = await call('POST', `${P}/terms/new-semester`, { confirm: true, year: 2030, semester: 1 });
  assert.equal(ns.status, 200, JSON.stringify(ns.json));
  const t2 = Number(ns.json.term.id);
  assert.deepEqual(cellsOf(await avoidPins(pool, t2)), [`${mids.s1}:1:1`, `${mids.s1}:2:2`]);
  assert.deepEqual(cellsOf(await avoidPins(pool, term)), [`${mids.s1}:1:1`, `${mids.s1}:2:2`], '지난 학기 것은 그대로');

  // ② 진행 학기가 없을 때 저절로 만드는 길 — 직전 학기의 피하기만(금지는 안 따라온다)
  await pool.query(`UPDATE term SET status = $2 WHERE org_id = $1`, [orgId, TERM_STATUS.ARCHIVED]);
  const auto = await call('GET', `${P}/term`);
  assert.equal(auto.status, 200);
  assert.ok(!('made' in auto.json), '안쪽 표식은 응답에 안 나간다');
  const t3 = Number(auto.json.id);
  assert.ok(![term, t2].includes(t3), '새 학기가 섰다');
  assert.deepEqual(cellsOf(await avoidPins(pool, t3)), [`${mids.s1}:1:1`, `${mids.s1}:2:2`]);
  assert.equal((await pool.query(`SELECT count(*)::int AS n FROM pin WHERE term_id = $1 AND kind <> $2`, [t3, AVOID])).rows[0].n, 0, '고정·금지는 안 따라온다');
  // 다시 불러도(이미 있는 학기) 더 안 넣는다
  assert.equal(Number((await call('GET', `${P}/term`)).json.id), t3);
  assert.equal((await avoidPins(pool, t3)).length, 2);
});
