// 엑셀(맥 Microsoft Excel)이 다시 저장한 시수표 양식을 서버가 받아들이는지(T-1488) — 가로표 양식 · 한 파일 양식을 엑셀로 열어 그대로 저장한 파일을 올려 「바뀜 0」.
// 파일 둘은 test/fixtures/ 에 둔 실물(osascript 로 엑셀에서 열어 저장). 학교 틀은 loads-wide-roundtrip 시험과 같은 지어낸 이름.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const fx = (n) => fs.readFileSync(new URL(`./fixtures/${n}`, import.meta.url));
// 학교 틀(학년별 반 수가 다르다: 1학년 3반 · 2학년 2반 · 3학년 1반) — loads=false 면 시수 없이 명단·교과·반만
async function seed(env, { loads = true } = {}) {
  const { pool, orgId } = env;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [3, 1]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  const sub = {};
  for (const n of ['별보기', '물놀이', '노래', '흙빚기']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const room = await one(`INSERT INTO special_room (org_id, name) VALUES ($1, '달방') RETURNING id`, [orgId]);
  const load = (w, s, c, h, x = {}) => one(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
    [orgId, term, who[w], sub[s], c ? cls[c] : null, h, x.block ?? 1, x.second ? who[x.second] : null, x.second_hours ?? null, x.room ?? null, x.room_hours ?? null, x.g ?? false]);
  const ids = {};
  if (loads) {
    ids.a11 = await load('가나다', '별보기', '1-1', 2, { g: true }); // 한 학년 안에서 반마다 시수 다르고 낱개 모으기도 섞임 → 시수 2·2·3 / 「일부」
    ids.a12 = await load('가나다', '별보기', '1-2', 2);
    ids.a13 = await load('가나다', '별보기', '1-3', 3);
    await load('가나다', '별보기', '2-1', 1, { g: true }); await load('가나다', '별보기', '2-2', 1, { g: true }); // 모두 켬 → ○
    await load('가나다', '물놀이', null, 2); // 학교 전체 줄
    for (const c of ['1-1', '1-2', '1-3']) await load('라마바', '노래', c, 2, { block: 2, second: '사아자', second_hours: 1, room, room_hours: 1 }); // 줄 값 모두
    await load('사아자', '흙빚기', '3-1', 1); // 한 학년만 맡은 전담 · 한 반 학년
    await load('사아자', '노래', '2-1', 0); // 시수 0 칸
  }
  return { ...env, term, cls, who, sub, room, ids };
}

test('엑셀이 다시 저장한 시수표 양식', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const env = await seed(await setupSchoolEnv(tt, 'lxr'));
  const { call, P } = env;
  await tt.test('가로표 양식 재저장 → 미리보기 바뀜 0 · 반영해도 0', async () => {
    for (const path of ['/school-setup/loads-wide/preview', '/school-setup/loads/preview']) {
      const r = await call('POST', P + path, fx('loads-wide-excel-resave.xlsx'));
      assert.equal(r.status, 200, JSON.stringify(r.json));
      assert.deepEqual([r.json.add, r.json.change, r.json.remove, r.json.drop, r.json.errors.length], [0, 0, 0, 0, 0]);
      assert.equal(r.json.same, 11);
    }
    const a = await call('POST', `${P}/school-setup/loads-wide/apply`, fx('loads-wide-excel-resave.xlsx'));
    assert.equal(a.status, 200, JSON.stringify(a.json));
    assert.deepEqual([a.json.added, a.json.changed, a.json.removed], [0, 0, 0]);
  });
  await tt.test('옛 탭 올리기도 가로표로 알아본다', async () => {
    const r = await call('POST', `${P}/loads/preview`, fx('loads-wide-excel-resave.xlsx'));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.wide, true);
  });
  await tt.test('한 파일 양식 재저장 → 시수표 시트 바뀜 0', async () => {
    const r = await call('POST', `${P}/school-setup/whole/preview`, fx('whole-excel-resave.xlsx'));
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const s = r.json.sheets.find((x) => x.name === 'loads');
    assert.deepEqual([s.add, s.change, s.remove, s.errors.length, s.same], [0, 0, 0, 0, 11]);
  });
});
