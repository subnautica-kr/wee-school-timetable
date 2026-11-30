// T-1345 칸별 오류를 명단(교사)·반·시수표 줄·특별실·학교 기본(교시)·빠른 시작에 넓힘. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { makeFailInput, inputFailer } from '../server/fail.js';
import { z } from 'zod';
import { t as tr } from '../shared/text/index.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const by = (j) => Object.fromEntries(j.fields.map((f) => [f.field, f]));

test('줄 안의 칸은 마지막 토막으로 라벨을 찾고 · 뜻 없는 본문(zerr 없음)은 옛 한 문장', () => {
  const res = { code: 0, body: null, status(c) { res.code = c; return res; }, json(b) { res.body = b; return res; } };
  const p = z.object({ rows: z.array(z.object({ name: z.string().min(1) })) }).safeParse({ rows: [{ name: '' }] });
  makeFailInput(tr)(res, p.error, { labels: { name: 'common.field.name' } });
  assert.equal(res.body.fields[0].field, 'rows.name');
  assert.equal(res.body.fields[0].label, '이름');
  inputFailer({})(res);
  assert.equal(res.code, 400);
  assert.equal(res.body.fields, undefined);
  assert.equal(res.body.error, tr('common.err.bad_input'));
});

test('명단 · 반 · 특별실 · 시수표 · 교시 · 빠른 시작: 틀린 칸이 칸별 문구로 온다', { skip }, async (t2) => {
  const f = await setup(t2);
  const o = `/api/orgs/${f.orgA}`;
  const a = await f.as('adminA');

  const ro = await a.call('POST', `${o}/roster`, { name: '', loginId: 'a b' });
  assert.equal(ro.status, 400);
  assert.equal(ro.json.code, 'roster.err.bad_input');
  assert.equal(by(ro.json).name.label, '이름');
  assert.equal(by(ro.json).name.message, '채워 주세요');
  assert.equal(by(ro.json).loginId.label, '아이디');
  assert.equal(by(ro.json).loginId.message, tr('common.input.login_chars'));
  assert.ok(ro.json.error.includes('이름: 채워 주세요'));

  const imp = await a.call('POST', `${o}/roster/import`, { rows: [{ name: 5 }] });
  assert.equal(imp.status, 400);
  assert.equal(by(imp.json)['rows.name'].label, '이름');

  const cl = await a.call('POST', `${o}/classrooms`, { grade: 0, class_no: 99999 });
  assert.equal(cl.status, 400);
  assert.equal(by(cl.json).grade.label, '학년');
  assert.equal(by(cl.json).grade.message, '1 이상으로 적어 주세요');
  assert.equal(by(cl.json).class_no.label, '반 번호');

  const room = await a.call('POST', `${o}/special-rooms`, { name: '', capacity: -1 });
  assert.equal(room.status, 400);
  assert.equal(by(room.json).name.message, '채워 주세요');
  assert.equal(by(room.json).capacity.label, '정원');

  const ld = await a.call('POST', `${o}/loads`, { weekly_hours: 9999, block: 0 });
  assert.equal(ld.status, 400);
  assert.equal(by(ld.json).weekly_hours.label, '주당 시수');
  assert.equal(by(ld.json).block.label, '연강');

  const pe = await a.call('PUT', `${o}/school/periods`, { grades: { 1: { periods: 0 } } });
  assert.equal(pe.status, 400);
  assert.equal(by(pe.json)['grades.1.periods'].label, '교시 수');

  const qs = await a.call('POST', `${o}/quick-start`, { classes: { 1: -3 } });
  assert.equal(qs.status, 400);
  assert.equal(by(qs.json)['classes.1'].label, '반 수');
});
