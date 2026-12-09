// T-1456 「피하기」 바닥 — 고정·금지의 셋째 종류(막지 않고 되도록 피하는 칸 · 선생님 대상만).
// ① 마이그레이션 두 번 · 옛 좁은 제약 DB 도 026 이 넓힌다 · 제약을 거는 파일은 026 하나
// ② 선생님 피하기 저장 OK · 반·특별실 피하기는 그 요청만 400 · 같은 칸 금지+피하기 둘 다 저장
// ③ 엑셀: 받은 파일 그대로 올림 바뀜 0 · 같은 칸 같은 핀으로 고친 줄은 건너뜀(바뀜 0) · 반 피하기 줄만 오류
// ④ 생성 재료(/gen/input)의 고정·금지 목록에 피하기를 싣지 않는다(지금 생성기 입력이 피하기 전과 같다)
// ⑤ 백업 내려받기·DB 통째 되넣기가 피하기 핀을 받는다 · 옛 덤프(026 전 · 피하기 없음)도 그대로 되넣힌다
import test from 'node:test';
import { dropDb } from './fresh-db.js';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import pg from 'pg';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { migrate } from '../server/migrate.js';
import { databaseUrl } from '../server/db.js';
import { applyPlans, makeWorkbook, planSheet, readWorkbook } from '../server/export/import.js';
import { pinsSpec } from '../server/export/loadsImport.js';
import { inTx } from '../server/cascade.js';
import { dumpDb } from '../scripts/dump-db.js';
import { restoreDb } from '../scripts/restore-db.js';
import { PIN_KIND, PIN_TARGET, PIN_KINDS, PIN_BLOCK_KINDS } from '../shared/codes.js';
import { pinKindFits } from '../server/routes/pins.js';
import { t, 값이름 } from '../shared/text/index.js';
import ExcelJS from 'exceljs';
import { smallSchool, seedPeople, seedStructure } from './fixtures/schools.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const { FIXED, BAN, AVOID } = PIN_KIND;
const { TEACHER, CLASS, ROOM } = PIN_TARGET;

test('상수: 종류 셋 · 막기 둘 · 피하기는 선생님만', () => {
  assert.deepEqual([...PIN_KINDS], [FIXED, BAN, AVOID]);
  assert.deepEqual([...PIN_BLOCK_KINDS], [FIXED, BAN]);
  assert.ok(pinKindFits(AVOID, TEACHER) && !pinKindFits(AVOID, CLASS) && !pinKindFits(AVOID, ROOM));
  assert.ok(pinKindFits(BAN, CLASS) && pinKindFits(FIXED, ROOM));
  // 화면 낱말 표가 세 값을 다 안다
  for (const k of PIN_KINDS) assert.ok(값이름('pin.kind', k), k);
});

test('pin_kind_check 를 거는 마이그레이션은 026 하나뿐(부팅마다 다시 돌아 둘이면 둘째 부팅이 깨진다)', () => {
  const dir = new URL('../server/migrations/', import.meta.url);
  const hits = readdirSync(dir).filter((f) => f.endsWith('.sql') && /pin_kind_check/.test(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual(hits, ['026_pin_avoid.sql']);
});

// 시험 전용 DB 를 만들고 끝에 지운다
async function tempDb(t, label) {
  const base = new URL(databaseUrl());
  const name = `tt_avoid_${label}_${process.pid}_${Date.now() % 100000}`;
  const admin = new pg.Pool({ connectionString: base.toString(), max: 1 });
  await admin.query(`CREATE DATABASE ${name}`);
  base.pathname = '/' + name;
  const url = base.toString();
  const pool = new pg.Pool({ connectionString: url, max: 3 });
  t.after(async () => {
    await pool.end().catch(() => {});
    await admin.end().catch(() => {});
    await dropDb(databaseUrl(), name).catch(() => {}); // FORCE 는 autovacuum 작업자에 42501 로 죽는다(T-1486 · fresh-db.js)
  });
  return { url, pool };
}
const kindDef = async (pool) => (await pool.query(`SELECT pg_get_constraintdef(oid) AS d FROM pg_constraint WHERE conname = 'pin_kind_check'`)).rows.map((r) => r.d);

test('마이그레이션: 두 번 돌아도 같고 · 옛 좁은 제약 DB 도 넓힌다 · 피하기 줄이 들어간다', { skip: !HAS_DB && 'DB 없음' }, async (t) => {
  const { pool } = await tempDb(t, 'mig');
  await migrate(pool);
  const first = await kindDef(pool);
  await migrate(pool);
  const second = await kindDef(pool);
  assert.equal(first.length, 1, '제약이 하나');
  assert.deepEqual(second, first, '둘째 돌기 뒤 제약이 같다');
  assert.match(first[0], new RegExp(AVOID), '깨끗한 DB(schema.sql) = 옮긴 DB(026) — 피하기를 받는다');
  // 옛 DB 흉내: 좁은 제약으로 되돌린 뒤 부팅 → 026 이 넓힌다(두 번)
  await pool.query(`ALTER TABLE pin DROP CONSTRAINT pin_kind_check; ALTER TABLE pin ADD CONSTRAINT pin_kind_check CHECK (kind IN ('${FIXED}','${BAN}'))`);
  await migrate(pool);
  await migrate(pool);
  assert.deepEqual(await kindDef(pool), first);
  const org = (await pool.query(`INSERT INTO org (name, kind) VALUES ('가상학교', '초') RETURNING id`)).rows[0].id;
  const term = (await pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id;
  await pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,$3,1,1,1,$4)`, [org, term, TEACHER, AVOID]);
  await assert.rejects(pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,$3,1,1,2,'없는종류')`, [org, term, TEACHER]), /pin_kind_check/);
});

test('DB 통째 되넣기: 피하기 핀 왕복 · 옛 덤프(026 전 · 피하기 없음)도 그대로', { skip: !HAS_DB && 'DB 없음' }, async (t) => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'pin-avoid-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const src = await tempDb(t, 'src');
  const dst = await tempDb(t, 'dst');
  const old = await tempDb(t, 'old');
  await migrate(src.pool);
  const org = (await src.pool.query(`INSERT INTO org (name, kind) VALUES ('가상학교', '초') RETURNING id`)).rows[0].id;
  const term = (await src.pool.query(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2026, 2) RETURNING id`, [org])).rows[0].id;
  for (const [p, k] of [[1, BAN], [1, AVOID], [2, AVOID]]) await src.pool.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind) VALUES ($1,$2,$3,7,1,$4,$5)`, [org, term, TEACHER, p, k]);
  const file = path.join(tmp, 'd.json.gz');
  await dumpDb(src.url, file);
  await restoreDb(dst.url, file);
  const kinds = async (pool) => (await pool.query(`SELECT period, kind FROM pin ORDER BY id`)).rows.map((r) => `${r.period}:${r.kind}`);
  assert.deepEqual(await kinds(dst.pool), [`1:${BAN}`, `1:${AVOID}`, `2:${AVOID}`]);
  // 옛 덤프: 026 을 모르는 파일 · 피하기 줄 없음 → 되넣고 서버 부팅(migrate) 두 번
  const doc = JSON.parse(zlib.gunzipSync(readFileSync(file)).toString('utf8'));
  doc.schemaMigrations = doc.schemaMigrations.filter((n) => n < '026');
  doc.tables.pin.rows = doc.tables.pin.rows.filter((r) => r.kind !== AVOID);
  const oldFile = path.join(tmp, 'old.json.gz');
  writeFileSync(oldFile, zlib.gzipSync(JSON.stringify(doc)));
  await restoreDb(old.url, oldFile);
  await migrate(old.pool);
  await migrate(old.pool);
  assert.deepEqual(await kinds(old.pool), [`1:${BAN}`]);
});

test('서버·엑셀·생성 재료·백업: 피하기 바닥', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, tag, call, P } = await setupSchoolEnv(tt, 'av1456');
  const school = smallSchool();
  const mids = await seedPeople(pool, orgId, tag, school);
  const seeded = await seedStructure(pool, orgId, school, mids);
  const room = Number((await pool.query(`INSERT INTO special_room (org_id, name) VALUES ($1, '가상실') RETURNING id`, [orgId])).rows[0].id);
  const cls = seeded.classrooms['1-1'];
  const teacher = mids.s1;
  const live = async () => (await pool.query(`SELECT target_kind, target_id, weekday, period, kind FROM pin WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => `${r.target_kind}:${r.target_id}:${r.weekday}-${r.period}:${r.kind}`);
  const genPins = async () => {
    const r = await call('GET', `${P}/gen/input`);
    assert.equal(r.status, 200, JSON.stringify(r.json));
    return r.json.pins;
  };

  // 피하기 넣기 전의 생성 재료(고정·금지 한 줄씩)
  await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: teacher, weekday: 1, period: 1, kind: BAN });
  await call('POST', `${P}/pins`, { target_kind: CLASS, target_id: cls, weekday: 2, period: 1, kind: FIXED, subject_id: seeded.subjects['국어'] });
  const before = await genPins();
  assert.equal(before.length, 2);

  await tt.test('한 칸 넣기: 선생님 피하기 OK · 같은 칸 금지+피하기 둘 다 · 반·특별실 피하기는 400', async () => {
    const ok = await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: teacher, weekday: 1, period: 1, kind: AVOID });
    assert.equal(ok.status, 201, JSON.stringify(ok.json));
    assert.equal(ok.json.kind, AVOID);
    const again = await call('POST', `${P}/pins`, { target_kind: TEACHER, target_id: teacher, weekday: 1, period: 1, kind: AVOID }, { expect: 409 });
    assert.equal(again.status, 409);
    for (const [tk, id] of [[CLASS, cls], [ROOM, room]]) {
      const bad = await call('POST', `${P}/pins`, { target_kind: tk, target_id: id, weekday: 3, period: 1, kind: AVOID }, { expect: 400 });
      assert.equal(bad.status, 400, tk);
      assert.equal(bad.json.code, 'school.pin.avoid_teacher_only');
      assert.equal(bad.json.error, t('school.pin.avoid_teacher_only'));
    }
    assert.ok((await live()).includes(`${TEACHER}:${teacher}:1-1:${BAN}`) && (await live()).includes(`${TEACHER}:${teacher}:1-1:${AVOID}`));
  });

  await tt.test('여러 칸 넣기: 선생님 피하기 OK · 다시 넣으면 그대로 · 반 피하기는 400(안 들어감)', async () => {
    const ok = await call('POST', `${P}/pins/bulk`, { target_kind: TEACHER, target_id: teacher, action: AVOID, cells: [{ weekday: 2, period: 2 }, { weekday: 2, period: 3 }] });
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.deepEqual([ok.json.added, ok.json.same], [2, 0]);
    const same = await call('POST', `${P}/pins/bulk`, { target_kind: TEACHER, target_id: teacher, action: AVOID, cells: [{ weekday: 2, period: 2 }] });
    assert.deepEqual([same.json.added, same.json.same], [0, 1]);
    const n = (await live()).length;
    const bad = await call('POST', `${P}/pins/bulk`, { target_kind: CLASS, target_id: cls, action: AVOID, cells: [{ weekday: 4, period: 1 }] }, { expect: 400 });
    assert.equal(bad.status, 400);
    assert.equal(bad.json.code, 'school.pin.avoid_teacher_only');
    assert.equal((await live()).length, n);
  });

  await tt.test('생성 재료: 피하기는 고정·금지 목록에 안 실린다 — 피하기 넣기 전과 같다', async () => {
    const now = await genPins();
    assert.ok(now.every((p) => p.kind !== AVOID));
    assert.deepEqual(now, before);
  });

  const download = async () => makeWorkbook([pinsSpec], { pins: await pinsSpec.rows(pool, orgId, await pinsSpec.context(pool, orgId)) });
  const plan = async (buf) => planSheet(pool, orgId, pinsSpec, (await readWorkbook(buf))[pinsSpec.sheet]);
  const apply = (p) => inTx(pool, (c) => applyPlans(c, orgId, null, [p]));
  const head = (ws, key) => { const want = pinsSpec.cols.find((c) => c.key === key).head; let n = 0; ws.getRow(1).eachCell((c, i) => { if (c.value === want) n = i; }); return n; };
  const edit = async (buf, fn) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); fn(wb.getWorksheet(pinsSpec.sheet)); return Buffer.from(await wb.xlsx.writeBuffer()); };

  await tt.test('엑셀: 받은 파일 그대로 올리면 바뀜 0(피하기 줄 포함)', async () => {
    const was = await live();
    const p = await plan(await download());
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0], JSON.stringify(p.errors));
    assert.equal(p.same.length, was.length);
    const out = await apply(p);
    assert.deepEqual([out.added, out.changed, out.removed, out.failed.length], [0, 0, 0, 0]);
    assert.deepEqual(await live(), was);
  });

  await tt.test('엑셀 한 칸 줄 고치기: 같은 칸에 같은 핀이 이미 있으면 건너뜀(바뀜 0 · 겹침 오류 없음)', async () => {
    const was = await live();
    // 선생님 월 1교시 금지 줄의 종류를 피하기로 — 같은 칸 피하기가 이미 있다
    const buf = await edit(await download(), (ws) => {
      const kc = head(ws, 'kind'); const pc = head(ws, 'period'); const wc = head(ws, 'weekday'); const tc = head(ws, 'target_kind');
      ws.eachRow((row, i) => {
        if (i === 1) return;
        if (row.getCell(tc).value === 값이름('pin.target_kind', TEACHER) && row.getCell(wc).value === t('school.excel_pins.weekdays')[0] && String(row.getCell(pc).value) === '1' && row.getCell(kc).value === 값이름('pin.kind', BAN)) row.getCell(kc).value = 값이름('pin.kind', AVOID);
      });
    });
    const p = await plan(buf);
    assert.deepEqual([p.add.length, p.change.length, p.errors.length], [0, 1, 0], JSON.stringify(p.errors));
    const out = await apply(p);
    assert.deepEqual([out.added, out.changed, out.removed, out.failed.length], [0, 0, 0, 0], JSON.stringify(out));
    assert.deepEqual(await live(), was);
  });

  await tt.test('엑셀: 반·특별실 줄의 피하기는 그 줄만 오류 · 선생님 피하기 새 줄과 반 금지 새 줄은 들어간다', async () => {
    const who = (await pinsSpec.rows(pool, orgId, await pinsSpec.context(pool, orgId))).find((r) => r.text.target_kind === 값이름('pin.target_kind', TEACHER)).text.target;
    const wd = t('school.excel_pins.weekdays');
    const row = (tk, target, d, p, k) => {
      const v = { target_kind: 값이름('pin.target_kind', tk), target, weekday: wd[d - 1], period: String(p), kind: 값이름('pin.kind', k), subject: '' };
      return pinsSpec.cols.map((c) => v[c.key] ?? '');
    };
    const buf = await edit(await download(), (ws) => {
      ws.addRow(row(CLASS, '1-1', 5, 1, AVOID)); // 줄 오류
      ws.addRow(row(ROOM, '가상실', 5, 2, AVOID)); // 줄 오류
      ws.addRow(row(TEACHER, who, 5, 3, AVOID)); // 들어감
      ws.addRow(row(CLASS, '1-1', 5, 4, BAN)); // 들어감
    });
    const p = await plan(buf);
    const badLines = [...new Set(p.errors.map((e) => e.line))];
    assert.equal(badLines.length, 2, JSON.stringify(p.errors));
    assert.ok(p.errors.every((e) => e.msg === t('school.excel_err.pin_avoid_target')), JSON.stringify(p.errors));
    assert.equal(p.add.length, 2);
    const out = await apply(p);
    assert.equal(out.added, 2);
    const now = await live();
    assert.ok(now.includes(`${TEACHER}:${teacher}:5-3:${AVOID}`));
    assert.ok(now.includes(`${CLASS}:${cls}:5-4:${BAN}`));
    assert.ok(!now.some((x) => x.startsWith(`${CLASS}:`) && x.endsWith(`:${AVOID}`)) && !now.some((x) => x.startsWith(`${ROOM}:`)));
  });

  await tt.test('백업 내려받기에 피하기 핀이 그대로 실린다', async () => {
    const r = await call('GET', `${P}/backup`);
    assert.equal(r.status, 200);
    assert.ok(r.json.tables.pin.some((x) => x.kind === AVOID && Number(x.target_id) === teacher));
  });
});
