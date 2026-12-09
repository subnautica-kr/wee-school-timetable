// 옛 파일 시험(T-1453 · 4차 바퀴 2 끝 검사 9) — 0.3.15(커밋 aa66d92)가 내려준 엑셀 파일을 학교가 들고 있다가 지금 코드에 그대로 올려도 바뀜 0 · 지움 0.
// 옛 파일은 `git archive aa66d92 server shared package.json` 으로 임시 폴더(os.tmpdir)에 풀어 낸 0.3.15 코드가 지금 시험 DB 의 같은 학교로 직접 만든다(손 흉내 아님).
// 종류: 학교 기본 · 특별실 · 명단 · 한 줄 한 반 시수표 · 고정·금지 · 학교 자료 전체 한 파일. 가로표(숫자 반 칸)는 test/loads-wide-roundtrip.test.js (다) 가 0.3.15 코드가 읽은 결과와 맞대어 이미 못박았다 — 여기선 넘어간다.
// 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { planSheet, readWorkbook, EXCEL_SPECS } from '../server/export/import.js';
import { previewWhole, sheetCounts, WHOLE_ORDER } from '../server/export/wholeFile.js';
import { isWideRows } from '../server/export/loadsWide.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OLD_REV = 'aa66d92';

// 0.3.15 코드를 임시 폴더에 푼다(node_modules 는 지금 것을 이어 쓴다)
function unpackOld() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'old0315-'));
  const tar = execFileSync('git', ['archive', OLD_REV, 'server', 'shared', 'package.json'], { cwd: ROOT, maxBuffer: 1 << 28 });
  execFileSync('tar', ['-x', '-C', dir], { input: tar });
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'));
  return dir;
}

async function seed(env) {
  const { pool, orgId } = env;
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [orgId]);
  const cls = {};
  for (const [g, n] of [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1]]) cls[`${g}-${n}`] = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1,$2,$3,$4) RETURNING id`, [orgId, term, g, n]);
  const who = {};
  for (const n of ['가나다', '라마바', '사아자']) who[n] = await one(`INSERT INTO membership (org_id, role, name) VALUES ($1, '교직원', $2) RETURNING id`, [orgId, n]);
  await pool.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [who['가나다'], cls['1-1']]);
  const sub = {};
  for (const n of ['별보기', '물놀이', '노래']) sub[n] = await one(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, n]);
  const room = await one(`INSERT INTO special_room (org_id, name) VALUES ($1, '달방') RETURNING id`, [orgId]);
  const load = (w, s, c, h, x = {}) => pool.query(
    `INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours, block, second_membership_id, second_hours, special_room_id, room_hours, gather_singles) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [orgId, term, who[w], sub[s], c ? cls[c] : null, h, x.block ?? 1, x.second ? who[x.second] : null, x.second_hours ?? null, x.room ?? null, x.room_hours ?? null, x.g ?? false]);
  await load('가나다', '별보기', '1-1', 2, { g: true });
  await load('가나다', '별보기', '1-2', 3);
  await load('가나다', '별보기', '2-1', 1);
  await load('라마바', '물놀이', null, 2);
  for (const c of ['2-1', '2-2']) await load('라마바', '노래', c, 2, { block: 2, second: '사아자', second_hours: 1, room, room_hours: 1 });
  await load('사아자', '노래', '3-1', 1);
  const pin = (kind, id, wd, pd, k, s = null) => pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [orgId, term, kind, id, wd, pd, k, s]);
  await pin('교사', who['가나다'], 1, 1, '금지');
  await pin('교사', who['가나다'], 1, 2, '금지');
  await pin('반', cls['1-1'], 3, 4, '고정', sub['별보기']);
  await pin('특별실', room, 5, 5, '금지');
  return { term, cls, who, sub, room };
}
const live = async (pool, orgId) => {
  const q = async (sql) => (await pool.query(sql, [orgId])).rows;
  return {
    load: await q(`SELECT * FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
    pin: await q(`SELECT * FROM pin WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
    cls: await q(`SELECT * FROM classroom WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
    room: await q(`SELECT * FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
    who: await q(`SELECT * FROM membership WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`),
  };
};
const zero = (p) => [p.errors.length, p.add.length, p.change.length, p.remove.length];

test('옛 파일(0.3.15) → 지금 코드: 바뀜 0 · 지움 0', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const env = await setupSchoolEnv(tt, 'old0315');
  const { pool, orgId, adminMid } = env;
  await seed(env);
  const before = await live(pool, orgId);
  const dir = unpackOld();
  tt.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const imp = (f) => import(pathToFileURL(path.join(dir, f)).href);
  const oldImport = await imp('server/export/import.js');
  const oldWhole = await imp('server/export/wholeFile.js');
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).version, '0.3.15', '옛 코드는 0.3.15');

  // 0.3.15 가 한 탭만 내려주던 파일(탭 양식) — 그 탭 스펙의 rows 로 만든다
  const oldTab = async (name) => {
    const spec = oldWhole.WHOLE_ORDER.find((s) => s.name === name);
    const ctx = await spec.context(pool, orgId);
    const data = { [name]: await spec.rows(pool, orgId, ctx) };
    return oldImport.makeWorkbook([spec], data, { ctx: { [name]: ctx }, path: 'board' });
  };
  const KINDS = [['school', '학교 기본'], ['rooms', '특별실'], ['roster', '명단'], ['loads', '한 줄 한 반 시수표'], ['pins', '고정·금지']];
  for (const [name, label] of KINDS) {
    await tt.test(`${label} 탭 파일(0.3.15) → 지금 올리기 = 바뀜 0 · 지움 0`, async () => {
      const buf = await oldTab(name);
      const spec = EXCEL_SPECS.find((s) => s.name === name) ?? WHOLE_ORDER.find((s) => s.name === name);
      const rows = (await readWorkbook(buf))[spec.sheet];
      assert.ok(rows && rows.length > 1, '옛 파일에 내용 줄이 있다');
      if (name === 'loads') assert.equal(isWideRows(rows), false, '한 줄 한 반 꼴(가로표 아님)');
      const p = await planSheet(pool, orgId, spec, rows);
      assert.deepEqual(zero(p), [0, 0, 0, 0], JSON.stringify({ e: p.errors, a: p.add, c: p.change, r: p.remove }));
      assert.equal(p.same.length, rows.length - 1 - (p.skipped ?? 0), '모든 줄이 「같음」');
    });
  }

  await tt.test('학교 자료 전체 한 파일(0.3.15 wholeWorkbook) → 지금 미리 보기 = 시트마다 바뀜 0 · 지움 0 · 묻는 것 0', async () => {
    const buf = await oldWhole.wholeWorkbook(pool, orgId);
    const got = await previewWhole(pool, orgId, adminMid, buf);
    assert.deepEqual(got.ask, [], '처음 보는 이름 없음');
    assert.deepEqual(got.drop, { rooms: 0, items: 0, classes: 0, classItems: 0, cells: 0 }, '지울 방·반·칸 없음');
    const cnt = got.sheets.map(sheetCounts);
    assert.ok(cnt.length >= 4, `내용 있는 시트 ${cnt.length}장`);
    for (const c of cnt) assert.deepEqual([c.add, c.change, c.remove, c.unread], [0, 0, 0, 0], `${c.name}: ${JSON.stringify(c)}`);
    assert.equal(got.total.batchId, null, '쓸 것이 없어 되돌리기 묶음도 안 열림');
  });

  await tt.test('(끝) 위 올리기들이 학교 자료를 하나도 안 바꿨다', async () => {
    assert.deepEqual(await live(pool, orgId), before);
  });
});
