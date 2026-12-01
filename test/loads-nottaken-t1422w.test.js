// 시수 올리기(엑셀 파일 길) 못 넣은 줄 알림(T-1422w) — notTaken:[{line, reason}] · 나머지 줄은 들어간다. 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { makeLoadTemplate } from '../server/export/loadsImport.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

const tabFile = async (rows) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await makeLoadTemplate());
  const ws = wb.worksheets[0];
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('시수 올리기 파일 — 못 넣은 줄은 줄 번호·이유와 함께, 나머지는 들어간다', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'nt');
  const loads = async () => (await pool.query(`SELECT count(*)::int AS n FROM teaching_load WHERE org_id = $1 AND deleted_at IS NULL`, [orgId])).rows[0].n;
  const seed = await call('POST', `${P}/loads/apply`, await tabFile([['가나다', '별보기', 1, '1', 3]]));
  assert.equal(seed.status, 200, JSON.stringify(seed.json));
  assert.equal(await loads(), 1);
  const base = await loads();

  const file = await tabFile([
    ['가나다', '별보기', 1, '1', 2], // 들어감(있는 줄 고침)
    ['가나다', '별보기', 1, '', 4], // 들어감(1학년 전체)
    ['가나다', '별보기', 1, '', 'abc'], // 숫자 아닌 시수
    ['가나다', '', 1, '1', 2], // 빈 교과
    ['가나다', '별보기', 1, '7', 2], // 처음 보는 반(1-7) — skip 이면 그 줄만 뺀다
  ]);
  const r = await call('POST', `${P}/loads/apply?names=skip`, file);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.ok(Array.isArray(r.json.notTaken), JSON.stringify(r.json));
  const lines = r.json.notTaken.map((x) => x.line);
  assert.deepEqual(lines, [7, 8, 9], JSON.stringify(r.json.notTaken)); // 엑셀 줄 번호 — 시수·교과·반 이름 순
  assert.equal(new Set(lines).size, 3, '줄마다 하나');
  assert.ok(lines.every((n) => Number.isInteger(n) && n > 0));
  assert.ok(r.json.notTaken.every((x) => typeof x.reason === 'string' && x.reason.length), '이유가 비지 않음');
  assert.equal(new Set(r.json.notTaken.map((x) => x.reason)).size, 3, '줄마다 이유가 다르다');
  assert.equal(r.json.applied, 2);
  assert.ok((await loads()) >= base, '나머지 줄은 들어갔다');

});
