// R149-가(T-1647) 확정본 「끝나는 날」 — 그날까지 적용 · 다음 날부터 앞 확정본(복귀용)이 저절로 다시 적용
process.env.TZ = 'Asia/Seoul';
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';
import { t as tx } from '../shared/text/index.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('끝나는 날: 전·당일은 행사 판 · 다음 날은 앞 판 · 잘못된 날짜·시작일보다 앞은 400', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const q = async (sql, args) => (await f.pool.query(sql, args)).rows[0]?.id;
  const me = f.users.adminA.mid;
  // 복귀용(평소) 판 = 월 1교시 · 행사 주간 판 = 월 2교시 — 둘 다 adminA 의 수업
  const base = f.A.tt;
  const event = await q(`INSERT INTO timetable (org_id, term_id, name) VALUES ($1, $2, '행사 주간') RETURNING id`, [f.orgA, f.A.term]);
  await q(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id) VALUES ($1,$2,$3,1,1,$4,$5) RETURNING id`, [f.orgA, base, f.A.class, f.A.subject, me]);
  await q(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id) VALUES ($1,$2,$3,1,2,$4,$5) RETURNING id`, [f.orgA, event, f.A.class, f.A.subject, me]);

  assert.equal((await c.call('POST', `${P}/timetables/${base}/confirm`, { starts_on: '2026-03-02' })).status, 200);

  // 틀린 끝나는 날
  const badDate = await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04', ends_on: '2026-02-30' });
  assert.equal(badDate.status, 400);
  const badShape = await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04', ends_on: '5월 8일' });
  assert.equal(badShape.status, 400);
  const before = await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04', ends_on: '2026-05-03' });
  assert.equal(before.status, 400);
  assert.equal(before.json.error, tx('generate.err.ends_before_start'));
  // 400 이면 확정되지 않는다
  assert.equal((await c.call('GET', `${P}/timetables`)).json.find((x) => x.id === event).status, '시안');

  const cf = await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04', ends_on: '2026-05-08' });
  assert.equal(cf.status, 200);
  assert.equal(cf.json.starts_on, '2026-05-04');
  assert.equal(cf.json.ends_on, '2026-05-08'); // 하루 안 어긋남
  const row = (await c.call('GET', `${P}/timetables`)).json.find((x) => x.id === event);
  assert.equal(row.ends_on, '2026-05-08');
  assert.equal((await c.call('GET', `${P}/export/targets`)).json.find((x) => x.id === event)?.ends_on, '2026-05-08');

  const applied = async (d) => (await c.call('GET', `${P}/timetables/applied?date=${d}`)).json.timetable;
  const minePeriods = async (d) => (await c.call('GET', `${P}/timetables/applied/mine?date=${d}`)).json.cells.filter((x) => x.weekday === 1).map((x) => x.period);
  assert.equal((await applied('2026-05-03')).id, base); // 시작 전
  assert.equal((await applied('2026-05-04')).id, event);
  assert.equal((await applied('2026-05-07')).id, event); // 끝나는 날 전
  const last = await applied('2026-05-08'); // 끝나는 날 당일까지 적용
  assert.equal(last.id, event);
  assert.equal(last.ends_on, '2026-05-08');
  assert.equal((await applied('2026-05-09')).id, base); // 다음 날 — 손으로 다시 확정하지 않아도 앞 판
  assert.equal((await applied('2026-05-11')).ends_on, null);
  // 내 시간표도 같은 고르기를 쓴다
  assert.deepEqual(await minePeriods('2026-05-08'), [2]);
  assert.deepEqual(await minePeriods('2026-05-11'), [1]);

  // 같은 날 하루짜리(시작일 = 끝나는 날)는 된다
  assert.equal((await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-06-01', ends_on: '2026-06-01' })).status, 200);
  assert.equal((await applied('2026-06-01')).id, event);
  assert.equal((await applied('2026-06-02')).id, base);

  // 끝나는 날 없이 다시 확정하면 지난 값이 지워진다(끝 없음)
  const again = await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04' });
  assert.equal(again.status, 200);
  assert.equal(again.json.ends_on, null);
  assert.equal((await applied('2026-07-01')).id, event);
  // null 도 「끝 없음」
  assert.equal((await c.call('POST', `${P}/timetables/${event}/confirm`, { starts_on: '2026-05-04', ends_on: null })).json.ends_on, null);
});
