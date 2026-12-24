import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { checkTestDb } from '../scripts/test-guard.js';

test('시험 안전줄: 운영처럼 보이는 주소는 거부', () => {
  assert.equal(checkTestDb({}), null, 'DATABASE_URL 없으면 통과');
  assert.equal(checkTestDb({ DATABASE_URL: 'postgres://u:p@h:5432/timetable_test' }), null);
  assert.equal(checkTestDb({ DATABASE_URL: 'postgres://u:p@h:5432/timetable' }) !== null, true);
  assert.equal(checkTestDb({ DATABASE_URL: 'postgres://u:p@h:5432/timetable', ALLOW_TEST_ON_THIS_DB: '1' }), null);
  assert.equal(checkTestDb({ DATABASE_URL: 'postgres://u:p@h:5432/timetable' }).includes('p@h'), false, '주소를 찍지 않는다');
});

test('시험 안전줄: 스크립트가 운영 주소면 exit 1', () => {
  const run = (url) => { try { execFileSync(process.execPath, ['scripts/test-guard.js'], { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' }); return 0; } catch (e) { return e.status; } };
  assert.equal(run('postgres://u:p@h:5432/timetable'), 1);
  assert.equal(run('postgres://u:p@h:5432/x_test'), 0);
});
