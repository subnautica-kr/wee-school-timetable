// T-1343 칸별 오류 — 공통 검증 실패 응답이 어느 칸이 왜 틀렸는지 담는다(근태·결강·특별실 예약·가입 양식). DB 필요(순수 시험은 DB 없이).
import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { HAS_DB, setup } from './sec-helpers.js';
import { makeFailInput } from '../server/fail.js';
import { t as tr } from '../shared/text/index.js';

const skip = !HAS_DB && 'DB 없음 — 건너뜀';

const fakeRes = () => { const r = { code: 0, body: null, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };

test('failInput(순수): 칸 라벨 · 이유 종류 · 한 칸 한 줄 · 머리 — 목록 한 문장', () => {
  const s = z.object({ a: z.string().trim().min(1), b: z.number().gt(0).max(5), c: z.string().regex(/^\d+$/), d: z.array(z.object({ p: z.number() })) });
  const p = s.safeParse({ b: 9, c: 'x', d: [{ p: 'x' }, { p: 'y' }] });
  const res = fakeRes();
  makeFailInput(tr)(res, p.error, { labels: { a: 'common.field.date', b: 'attendance.form.hours', c: 'signup.form.name', d: 'common.field.items' } });
  assert.equal(res.code, 400);
  assert.equal(res.body.code, 'common.err.bad_input');
  const by = Object.fromEntries(res.body.fields.map((f) => [f.field, f]));
  assert.equal(by.a.label, '날짜');
  assert.equal(by.a.message, '채워 주세요');
  assert.equal(by.b.message, '5 이하로 적어 주세요');
  assert.equal(by.c.message, tr('common.input.format'));
  assert.equal(res.body.fields.filter((f) => f.field === 'd.p').length, 1); // 배열 항목마다 같은 오류는 한 번
  assert.ok(res.body.error.startsWith('입력을 확인해 주세요 — 날짜: 채워 주세요'));
  assert.equal(res.body.head, tr('common.err.bad_input'));
});

test('결강·특별실 예약: 빈 본문이 칸별 문구로 온다(뭉뚱그린 문장 아님)', { skip }, async (t2) => {
  const f = await setup(t2);
  const o = `/api/orgs/${f.orgA}`;
  const a = await f.as('adminA');
  const bk = await a.call('POST', `${o}/bookings`, { period: 0 });
  assert.equal(bk.status, 400);
  const bf = Object.fromEntries(bk.json.fields.map((x) => [x.field, x]));
  assert.equal(bf.special_room_id.label, '특별실');
  assert.equal(bf.on_date.label, '날짜');
  assert.equal(bf.period.label, '교시');
  assert.equal(bf.period.message, '1 이상으로 적어 주세요');
  assert.ok(bk.json.error.includes('특별실:') && bk.json.error.includes('교시: 1 이상으로 적어 주세요'));
  const sb = await a.call('POST', `${o}/substitutes`, { on_date: '2026/11/16', items: [{ period: 99 }] });
  assert.equal(sb.status, 400);
  const sf = Object.fromEntries(sb.json.fields.map((x) => [x.field, x]));
  assert.equal(sf.on_date.label, '날짜');
  assert.equal(sf.on_date.message, tr('common.input.format'));
  assert.equal(sf['items.period'].label, '결강 교시');
});

test('가입: 틀린 칸을 한 번에 다 알려 준다(이름·생년월일·아이디·비밀번호 규칙)', { skip }, async (t2) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const pool = createPool();
  await migrate(pool);
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000, signupCodeLimit: 1000, signupDailyLimit: 1000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  t2.after(async () => { server.close(); await pool.end(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  let cookie = ''; let csrf = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie, 'x-csrf-token': csrf }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.getSetCookie?.() ?? [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    const json = await res.json().catch(() => null);
    if (json?.csrf) csrf = json.csrf;
    return { status: res.status, json };
  };
  await call('GET', '/api/auth/session');
  const r = await call('POST', '/api/signup', { name: '', birthDate: '1990-01-01', loginId: '', password: 'password' });
  assert.equal(r.status, 400);
  assert.deepEqual(r.json.fields.map((x) => x.field).sort(), ['birthDate', 'loginId', 'name', 'password']);
  const pw = r.json.fields.find((x) => x.field === 'password');
  assert.equal(pw.label, '비밀번호');
  assert.match(pw.message, /흔한 비밀번호/);
  assert.match(r.json.error, /이름: 채워 주세요/);
  // 비밀번호만 흔한 것이면 옛 꼴(한 문장) 그대로
  const only = await call('POST', '/api/signup', { name: '홍길동', birthDate: '19900101', loginId: `t1343-${Date.now()}`, password: 'password' });
  assert.equal(only.status, 400);
  assert.match(only.json.error, /흔한 비밀번호/);
});
