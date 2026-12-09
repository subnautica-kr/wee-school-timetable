// 두 번 부팅 시험(T-1431 · 런13): 빈 DB 에 마이그레이션 전부를 연달아 두 번 돌려 둘 다 성공하고, 둘째 뒤 스키마가 첫째와 같은지 본다.
// 시험 전용 DB 를 새로 만들어 쓰고 끝에 지운다 — 다른 시험 DB 를 건드리지 않는다. 마이그레이션 파일은 있는 것 전부 돈다(새 판이 붙어도 안 고쳐도 된다).
import test from 'node:test';
import { dropDb } from './fresh-db.js';
import assert from 'node:assert/strict';
import pg from 'pg';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { HAS_DB } from './sec-helpers.js';
import { migrate } from '../server/migrate.js';
import { databaseUrl } from '../server/db.js';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));

// 표·열·제약·색인·순서열·보기·함수 목록을 글줄로 뽑는다(순서 고정)
async function snapshot(pool) {
  const q = async (sql) => (await pool.query(sql)).rows.map((r) => Object.values(r).join('|'));
  return {
    열: await q(`SELECT table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema='public' ORDER BY 1,2`),
    제약: await q(`SELECT conrelid::regclass::text, conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE connamespace='public'::regnamespace ORDER BY 1,2`),
    색인: await q(`SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname='public' ORDER BY 1,2`),
    순서열: await q(`SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema='public' ORDER BY 1`),
    보기: await q(`SELECT viewname, definition FROM pg_views WHERE schemaname='public' ORDER BY 1`),
    함수: await q(`SELECT proname, pg_get_functiondef(oid) FROM pg_proc WHERE pronamespace='public'::regnamespace ORDER BY 1`),
    방아쇠: await q(`SELECT tgrelid::regclass::text, tgname FROM pg_trigger WHERE NOT tgisinternal ORDER BY 1,2`),
  };
}

// migrate 가 읽는 파일 줄을 가짜로 끼우려면 마이그레이션 폴더를 건드려야 해서, 가짜 한 겹은 별도 함수로 둔다(버그 심기 검산용)
export async function 두번돌기(pool, 끼울SQL) {
  await migrate(pool);
  const 첫째 = await snapshot(pool);
  if (끼울SQL) await pool.query(끼울SQL);
  await migrate(pool);
  const 둘째 = await snapshot(pool);
  return { 첫째, 둘째 };
}

test('두 번 부팅: 빈 DB 에 마이그레이션 두 번 · 스키마 같음 · 서버 부팅 길 한 번 더', { skip: !HAS_DB && 'DB 없음' }, async (t) => {
  const base = new URL(databaseUrl());
  const name = `tt_twoboot_${process.pid}_${Date.now() % 100000}`;
  const admin = new pg.Pool({ connectionString: base.toString(), max: 1 });
  await admin.query(`CREATE DATABASE ${name}`);
  base.pathname = '/' + name;
  const url = base.toString();
  const pool = new pg.Pool({ connectionString: url, max: 4 });
  t.after(async () => {
    await pool.end().catch(() => {});
    await admin.end().catch(() => {});
    await dropDb(databaseUrl(), name).catch(() => {}); // FORCE 는 autovacuum 작업자에 42501 로 죽는다(T-1486 · fresh-db.js)
  });

  const files = readdirSync(new URL('../server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql'));
  assert.ok(files.length >= 21, `마이그레이션 파일이 ${files.length}개뿐`);

  const { 첫째, 둘째 } = await 두번돌기(pool);
  assert.ok(첫째.열.length > 50, '첫 돌기 뒤 열이 너무 적다 — 빈 스키마를 비교하고 있나');
  for (const k of Object.keys(첫째)) assert.deepEqual(둘째[k], 첫째[k], `둘째 돌기 뒤 ${k} 목록이 첫째와 다르다`);

  // 이미 다 깔린 DB 에서 서버 부팅 길(`node server/migrate.js`)로 한 번 더 — 실제 부팅과 같은 진입점
  await run(process.execPath, ['server/migrate.js'], { cwd: ROOT, env: { ...process.env, DATABASE_URL: url, DATABASE_URL_FILE: '' }, timeout: 120000 });
  const 셋째 = await snapshot(pool);
  for (const k of Object.keys(첫째)) assert.deepEqual(셋째[k], 첫째[k], `부팅 길 뒤 ${k} 목록이 첫째와 다르다`);
});
