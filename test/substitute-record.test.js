// T-1823 보결 「기록」 탭의 서버 몫 — 기간 거르기 · 기본 거름과 켜기 · 명단 밖 이름 · 사유 글 없음 · 입력함 표시와 저절로 풀림 · 권한 · 이주 두 번
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ExcelJS from 'exceljs';
import { setup } from './sec-helpers.js';
import { seal } from '../server/seal.js';
import { ACTION_LABEL } from '../shared/audit-labels.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const skip = !HAS_DB && 'DB 없음 — 건너뜀';
const SECRET = '비밀사유-허리수술';

// 2026-03-02(월) · 03-10(화) · 04-20(월)
async function fixture(t) {
  const f = await setup(t);
  const { pool, A } = f;
  const adminM = f.users.adminA.mid;
  const staffM = f.users.staffA.mid;
  const tt = (await pool.query(`INSERT INTO timetable (org_id, term_id, name, status, ends_on) VALUES ($1,$2,'확정판','확정','2026-03-31') RETURNING id`, [f.orgA, A.term])).rows[0].id;
  await pool.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id) VALUES ($1,$2,$3,1,2,$4,$5)`, [f.orgA, tt, A.class, A.subject, adminM]);
  const mk = async (date, period, extra = {}) => Number((await pool.query(
    `INSERT INTO substitute (org_id, term_id, absent_membership_id, on_date, period, classroom_id, reason_kind, reason_enc, status, taken_membership_id, taken_outside_name)
     VALUES ($1,$2,$3,$4,$5,$6,'병가',$7,$8,$9,$10) RETURNING id`,
    [f.orgA, A.term, adminM, date, period, A.class, seal(SECRET), extra.status ?? '맡음', extra.taken ?? null, extra.outside ?? null])).rows[0].id);
  const ids = {
    taken: await mk('2026-03-02', 2, { taken: staffM }),
    outside: await mk('2026-03-10', 3, { outside: '외부강사' }),
    open: await mk('2026-03-10', 4, { status: '열림' }),
    cancelled: await mk('2026-03-02', 5, { status: '취소', taken: staffM }),
    late: await mk('2026-04-20', 2, { taken: staffM }),
  };
  return { f, ids, P: `/api/orgs/${f.orgA}`, adminM, staffM };
}
const idsOf = (r) => r.json.rows.map((x) => x.id);

test('이주 032 는 두 번 돌려도 같다(칸 하나 · 더하기만)', { skip }, async (t) => {
  const { f } = await fixture(t);
  const sql = fs.readFileSync(new URL('../server/migrations/032_substitute_entered.sql', import.meta.url), 'utf8');
  const cols = async () => (await f.pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'substitute' ORDER BY column_name`)).rows;
  const before = await cols();
  await f.pool.query(sql);
  await f.pool.query(sql);
  const after = await cols();
  assert.deepEqual(after, before);
  assert.equal(after.filter((c) => c.column_name === 'entered_at').length, 1);
  assert.equal(after.find((c) => c.column_name === 'entered_at').data_type, 'timestamp with time zone');
  assert.match(sql, /ADD COLUMN IF NOT EXISTS/);
  assert.doesNotMatch(sql, /DROP|RENAME/i);
});

test('기간: 고른 기간 안만 · 기본은 맡은 것만 · 켜면 맡은 분 없는 것·취소 · 명단 밖 이름도 · 교과는 읽을 때', { skip }, async (t) => {
  const { f, ids, P } = await fixture(t);
  const c = await f.as('adminA');
  const g = (q) => c.call('GET', `${P}/substitutes/record?${q}`);

  const mar = await g('from=2026-03-01&to=2026-03-31');
  assert.equal(mar.status, 200, mar.text);
  assert.deepEqual(idsOf(mar), [ids.taken, ids.outside], '1·2 기간 안 · 맡은 것만 · 날짜·교시 순 · 기간 밖(4월) 없음');
  assert.equal(mar.json.count, 2);
  assert.deepEqual(idsOf(await g('from=2026-04-01&to=2026-04-30')), [ids.late]);

  const out = mar.json.rows.find((x) => x.id === ids.outside);
  assert.equal(out.taken_name, '외부강사', '3 명단 밖 이름');
  const tk = mar.json.rows.find((x) => x.id === ids.taken);
  assert.equal(tk.taken_name, 'staffA');
  assert.equal(tk.subject, 'A과목', '교과는 확정본에서 붙인다');
  assert.equal(out.subject, null, '칸이 없으면 빈칸이고 줄은 남는다');
  assert.equal((await g('from=2026-04-01&to=2026-04-30')).json.rows[0].subject, null, '확정본이 끝난 날은 교과가 비어도 줄은 있다');

  assert.deepEqual(idsOf(await g('from=2026-03-01&to=2026-03-31&open=1')), [ids.taken, ids.outside, ids.open], '2 맡은 분 없는 것 켜기');
  assert.deepEqual(idsOf(await g('from=2026-03-01&to=2026-03-31&cancelled=1')), [ids.taken, ids.cancelled, ids.outside], '2 취소 켜기');
  assert.deepEqual(idsOf(await g('from=2026-03-01&to=2026-03-31&who=staffA')), [ids.taken], '선생님 거르기(맡은 분)');
  assert.equal((await g('from=2026-03-01&to=2026-03-31&who=adminA')).json.count, 2, '선생님 거르기(결강한 분)');

  assert.equal((await g('from=2026-03-01')).status, 400, '끝 날짜 필수');
  assert.equal((await g('from=2026-03-31&to=2026-03-01')).status, 400);
  assert.equal((await g('from=2026-01-01&to=2027-01-02')).status, 400, '367일은 거부');
  assert.equal((await g('from=2026-01-01&to=2027-01-01')).status, 200, '366일은 통과');
});

test('줄이 500개를 넘어도 안 잘린다(LIMIT 없음)', { skip }, async (t) => {
  const { f, P } = await fixture(t);
  await f.pool.query(
    `INSERT INTO substitute (org_id, term_id, absent_membership_id, on_date, period, status, taken_membership_id)
     SELECT $1, $2, $3, '2026-06-01'::date + (g % 28), 1 + (g / 28)::int % 30, '맡음', $4 FROM generate_series(0, 599) g`,
    [f.orgA, f.A.term, f.users.adminA.mid, f.users.staffA.mid]);
  const c = await f.as('adminA');
  const r = await c.call('GET', `${P}/substitutes/record?from=2026-06-01&to=2026-06-30`);
  const n = (await f.pool.query(`SELECT count(*)::int AS n FROM substitute WHERE org_id = $1 AND on_date BETWEEN '2026-06-01' AND '2026-06-30' AND status = '맡음' AND deleted_at IS NULL`, [f.orgA])).rows[0].n;
  assert.ok(n > 500);
  assert.equal(r.json.count, n);
});

test('응답 어디에도 사유 글이 없다(구분만)', { skip }, async (t) => {
  const { f, P } = await fixture(t);
  const c = await f.as('adminA');
  const r = await c.call('GET', `${P}/substitutes/record?from=2026-03-01&to=2026-03-31&open=1&cancelled=1`);
  assert.ok(r.json.count >= 4);
  assert.ok(!r.text.includes(SECRET), '사유 평문 없음');
  assert.ok(!r.text.includes('reason_enc') && !/"reason"/.test(r.text), '사유 칸 자체가 없음');
  assert.ok(r.json.rows.every((x) => x.reason_kind === '병가'));
});

test('입력함: 켜면 숨기기에서 빠지고 다시 읽어도 남는다 · 두 번 눌러도 기록은 한 줄 · 풀면 돌아온다', { skip }, async (t) => {
  const { f, ids, P } = await fixture(t);
  const c = await f.as('adminA');
  const Q = `${P}/substitutes/record?from=2026-03-01&to=2026-03-31`;
  const n = async (a) => (await f.pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = $2 AND row_id = $3`, [f.orgA, a, ids.taken])).rows[0].n;

  const on = await c.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: true });
  assert.equal(on.status, 200, on.text);
  assert.equal(on.json.entered, true);
  assert.ok(on.json.entered_at);
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: true })).status, 200);
  assert.equal(await n('substitute.entered'), 1, '이미 켜진 것을 또 눌러도 기록은 한 줄');
  assert.deepEqual(idsOf(await c.call('GET', `${Q}&hide_entered=1`)), [ids.outside], '6 숨기기에서 빠짐');
  const all = await c.call('GET', Q);
  assert.equal(all.json.rows.find((x) => x.id === ids.taken).entered, true, '6 다시 읽어도 남아 있다');
  assert.deepEqual(idsOf(await c.call('GET', `${Q}&hide_entered=1`)), [ids.outside]);

  const off = await c.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: false });
  assert.equal(off.json.entered, false);
  assert.equal(await n('substitute.entered_off'), 1);
  assert.deepEqual(idsOf(await c.call('GET', `${Q}&hide_entered=1`)), [ids.taken, ids.outside]);

  assert.equal((await c.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: 'x' })).status, 400);
  assert.equal((await c.call('POST', `${P}/substitutes/999999999999/entered`, { on: true })).status, 404);
});

test('입력함: 맡은 분이 바뀌거나 풀리면 저절로 풀리고 · 같은 분이면 · 취소면 그대로', { skip }, async (t) => {
  const { f, ids, P } = await fixture(t);
  const c = await f.as('adminA');
  const st = async (id) => (await f.pool.query(`SELECT entered_at FROM substitute WHERE id = $1`, [id])).rows[0].entered_at;
  const mark = (id) => c.call('POST', `${P}/substitutes/${id}/entered`, { on: true });

  await mark(ids.taken);
  assert.ok(await st(ids.taken));
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.taken}/assign`, { membership_id: f.users.staffA.mid })).status, 200);
  assert.ok(await st(ids.taken), '같은 분으로 다시 지정하면 안 풀린다');
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.taken}/assign`, { membership_id: f.users.dual.mid })).status, 200);
  assert.equal(await st(ids.taken), null, '7 다른 분으로 바뀌면 풀림');

  await mark(ids.outside);
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.outside}/assign`, { outside_name: '다른강사' })).status, 200);
  assert.equal(await st(ids.outside), null, '명단 밖 이름이 바뀌어도 풀림');

  await mark(ids.late);
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.late}/release`)).status, 200);
  assert.equal(await st(ids.late), null, '7 풀리면 풀림');

  await mark(ids.cancelled);
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.cancelled}/cancel`)).status, 200);
  assert.ok(await st(ids.cancelled), '취소는 표시를 그대로 둔다');
});

test('권한: 교직원은 못 보고 못 누른다 · 남의 기관 길·줄은 404 · 기록 이름표', { skip }, async (t) => {
  const { f, ids, P } = await fixture(t);
  const staff = await f.as('staffA');
  assert.equal((await staff.call('GET', `${P}/substitutes/record?from=2026-03-01&to=2026-03-31`)).status, 404);
  assert.equal((await staff.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: true })).status, 404);
  const view = await f.as('viewA');
  assert.equal((await view.call('GET', `${P}/substitutes/record?from=2026-03-01&to=2026-03-31`)).status, 404);

  const b = await f.as('adminB');
  assert.equal((await b.call('GET', `${P}/substitutes/record?from=2026-03-01&to=2026-03-31`)).status, 404, '남의 기관 길');
  assert.equal((await b.call('POST', `/api/orgs/${f.orgB}/substitutes/${ids.taken}/entered`, { on: true })).status, 404, '남의 기관 줄');
  const mine = await b.call('GET', `/api/orgs/${f.orgB}/substitutes/record?from=2026-03-01&to=2026-03-31&open=1&cancelled=1`);
  assert.equal(mine.status, 200);
  assert.equal(mine.json.count, 0, '남의 기관 줄은 안 섞인다');
  assert.equal((await f.pool.query(`SELECT entered_at FROM substitute WHERE id = $1`, [ids.taken])).rows[0].entered_at, null);

  assert.ok(ACTION_LABEL['substitute.entered'] && ACTION_LABEL['substitute.entered_off']);
});

// 엑셀 길 — 쿼리를 그대로 붙여 받아 시트 줄을 읽는다(call 은 글자로만 줘서 fetch 로 직접)
async function xlsxOf(f, c, qs) {
  const res = await fetch(`${f.base}/api/orgs/${f.orgA}/substitutes/record.xlsx?${qs}`, { headers: { cookie: c.cookie } });
  if (res.status !== 200) return { status: res.status, rows: null };
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(await res.arrayBuffer()));
  const ws = wb.worksheets[0];
  const rows = [];
  ws.eachRow((row) => rows.push(row.values.slice(1).map((v) => String(v ?? ''))));
  return { status: 200, rows, type: res.headers.get('content-type'), text: JSON.stringify(rows) };
}

test('엑셀 줄 수가 화면 응답과 같다(숨기기·이름 거르기를 켠 채로도) · 열 머리 여덟 · 사유 글 없음', { skip }, async (t) => {
  const { f, ids, P } = await fixture(t);
  const c = await f.as('adminA');
  assert.equal((await c.call('POST', `${P}/substitutes/${ids.taken}/entered`, { on: true })).status, 200);
  const base = 'from=2026-03-01&to=2026-04-30';
  const cases = ['', '&open=1&cancelled=1', '&hide_entered=1', '&open=1&cancelled=1&hide_entered=1', `&who=${encodeURIComponent('외부강사')}`, '&open=1&hide_entered=1&who=' + encodeURIComponent('없는이름')];
  let sawFew = false;
  for (const extra of cases) {
    const j = await c.call('GET', `${P}/substitutes/record?${base}${extra}`);
    const x = await xlsxOf(f, c, base + extra);
    assert.equal(x.status, 200, extra);
    assert.match(x.type, /spreadsheetml/);
    assert.equal(x.rows.length - 1, j.json.count, `줄 수 ${extra}`);
    assert.equal(x.rows[0].length, 8, '열 머리 여덟');
    assert.ok(!x.text.includes(SECRET), '사유 평문 없음');
    if (extra.includes('hide_entered') || extra.includes('who')) sawFew = true;
  }
  assert.ok(sawFew);
  // 숨기기가 실제로 줄을 줄였는지(비교가 빈 것끼리가 아님을 못 박는다)
  const all = await xlsxOf(f, c, `${base}&open=1&cancelled=1`);
  const hid = await xlsxOf(f, c, `${base}&open=1&cancelled=1&hide_entered=1`);
  assert.equal(hid.rows.length, all.rows.length - 1);
  assert.equal((await xlsxOf(f, c, `${base}&who=${encodeURIComponent('외부강사')}`)).rows.length, 2);
  // 기간이 어긋나면 400
  assert.equal((await xlsxOf(f, c, 'from=2026-04-30&to=2026-03-01')).status, 400);
});

test('엑셀 길 권한: 교직원 404 · 남의 기관 길은 내 기관 줄이 안 섞인다', { skip }, async (t) => {
  const { f } = await fixture(t);
  const q = 'from=2026-03-01&to=2026-04-30&open=1&cancelled=1';
  const staff = await f.as('staffA');
  assert.equal((await staff.call('GET', `/api/orgs/${f.orgA}/substitutes/record.xlsx?${q}`)).status, 404);
  const b = await f.as('adminB');
  assert.equal((await b.call('GET', `/api/orgs/${f.orgA}/substitutes/record.xlsx?${q}`)).status, 404, '남의 기관 길');
});
