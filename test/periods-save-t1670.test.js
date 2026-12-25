// 학교 기본 정보 저장이 교시 설정을 덮어쓰지 않는다(T-1670)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makePeriodsSaver, gradePatch, timesPatch } from '../web/src/school/periodsSave.js';

const fake = (init) => {
  let db = init; const log = [];
  const api = async (m, p, body) => { await new Promise((r) => setTimeout(r, m === 'GET' ? 5 : 1)); log.push(m); if (m === 'PUT') db = body; return structuredClone(db); };
  return { api, get db() { return db; }, log };
};
const base = { times: [['08:50', '09:30']], grades: { 1: { periods: 4, lunch: '12:00' }, 2: { periods: 6, byDay: { 1: 5 } } } };

test('한 학년만 고쳐도 다른 학년·시각이 남는다 (낡은 화면 값이 아닌 서버 최신 위에 얹음)', async () => {
  const f = fake(structuredClone(base));
  await makePeriodsSaver(f.api, '/x')(gradePatch(3, { periods: 5 }));
  assert.deepEqual(f.db.grades[1], base.grades[1]);
  assert.deepEqual(f.db.grades[2], base.grades[2]);
  assert.equal(f.db.grades[3].periods, 5);
  assert.deepEqual(f.db.times, base.times);
});

test('두 저장이 잇달아 와도 앞 저장이 뒤 저장에 덮이지 않는다', async () => {
  const f = fake(structuredClone(base));
  const save = makePeriodsSaver(f.api, '/x');
  await Promise.all([save(gradePatch(1, { periods: 5 })), save(gradePatch(1, { lunch: '12:30' })), save(timesPatch([['09:00', '09:40']]))]);
  assert.equal(f.db.grades[1].periods, 5);
  assert.equal(f.db.grades[1].lunch, '12:30');
  assert.deepEqual(f.db.times, [['09:00', '09:40']]);
  assert.deepEqual(f.db.grades[2], base.grades[2]);
});

test('최신 값을 못 받으면 저장하지 않는다', async () => {
  const puts = [];
  const api = async (m) => { if (m === 'GET') throw new Error('끊김'); puts.push(m); };
  await assert.rejects(makePeriodsSaver(api, '/x')(gradePatch(1, { periods: 5 })), /끊김/);
  assert.equal(puts.length, 0);
});

test('화면: 설정을 못 받으면 오류를 보이고 칸을 잠근다', () => {
  const s = fs.readFileSync(new URL('../web/src/school/SchoolPage.jsx', import.meta.url), 'utf8');
  assert.match(s, /\[cfg, reloadCfg, cfgErr\] = useLoad/);
  assert.match(s, /<Err e=\{cfgErr\} \/>/);
  assert.match(s, /const locked = !admin \|\| !cfg/);
  assert.match(s, /makePeriodsSaver\(api/);
});

test('T-1811 빈 칸(undefined)은 null 로 나가 JSON 에서 키가 빠지지 않는다', async () => {
  const f = fake(structuredClone(base));
  await makePeriodsSaver(f.api, '/x')(gradePatch(1, { lunchAfter: undefined, byDay: undefined, periods: 5 }));
  assert.equal(f.db.grades[1].lunchAfter, null);
  assert.equal(f.db.grades[1].byDay, null);
  assert.equal(f.db.grades[1].periods, 5);
  assert.equal(JSON.stringify(f.db.grades[1]).includes('"lunchAfter":null'), true);
});
