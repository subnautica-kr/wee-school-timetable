// T-1635 가3 — 없는 날짜(2026-02-31)는 빨간 오류(500)가 아니라 400 「입력을 확인해 주세요」 계열로 닫힌다
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAS_DB, setup } from './sec-helpers.js';
import { isRealDate } from '../server/concurrent.js';

test('1a. isRealDate: 2월 31일·13월은 거르고 윤일은 받는다', () => {
  assert.equal(isRealDate('2026-02-31'), false);
  assert.equal(isRealDate('2026-13-01'), false);
  assert.equal(isRealDate('2025-02-29'), false);
  assert.equal(isRealDate('2028-02-29'), true);
});

test('1. 없는 날짜 → 400 (예약 · 보결 · 기록 · 근태 · 확정)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const a = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const BAD = '2026-02-31';
  const bad = [
    await a.call('POST', `${P}/bookings`, { special_room_id: Number(f.A.room), on_date: BAD, period: 3 }),
    await a.call('GET', `${P}/bookings?from=${BAD}`),
    await a.call('GET', `${P}/substitutes?from=${BAD}`),
    await a.call('GET', `${P}/audit?from=${BAD}`),
    await a.call('POST', `${P}/timetables/${f.A.tt}/confirm`, { starts_on: BAD }),
  ];
  for (const r of bad) assert.equal(r.status, 400, JSON.stringify(r.json));
});
