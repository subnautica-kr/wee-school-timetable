// T-1364 서버가 만드는 글도 「우리 학교 낱말」을 따라간다 — 요청마다 그 학교가 고른 낱말(server/words.js).
// 낱말을 바꾼 학교와 기본 학교를 나란히 두고: 알림·경고(규칙 이름)·오류·단계 카드 제목·내려받기 머리·올리기 옛/새 머리를 본다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import argon2 from 'argon2';
import ExcelJS from 'exceljs';
import { t, inBaseWords, bothWords } from '../shared/text/index.js';

const HAS_DB = !!process.env.DATABASE_URL;
const WORDS = { 교과: '과목', 보결: '대강', 특별실: '특별교실', 근태: '근무 기록' };

test('낱말 범위: withOrgWords 안에서만 그 학교 낱말 · 밖은 기본 · 기본 낱말 잠깐 돌리기', async () => {
  const { withOrgWords } = await import('../server/words.js');
  const fake = { query: async (_, [id]) => ({ rows: [{ words: id === 2 ? WORDS : null }] }) };
  const vars = { 이름: '가', 날짜: '12-01', 교시: 3, 반: '1-1' };
  const base = t('notify.sub.taken', vars);
  assert.ok(base.includes('보결을'), base);
  const mine = await withOrgWords(fake, 2, async () => { await new Promise((r) => setTimeout(r, 5)); return t('notify.sub.taken', vars); });
  assert.ok(mine.includes('대강을') && !mine.includes('보결'), mine);
  assert.equal(await withOrgWords(fake, 1, () => t('notify.sub.taken', vars)), base, '낱말 안 고른 학교는 지금과 같은 글');
  assert.equal(t('notify.sub.taken', vars), base, '범위 밖은 기본');
  await withOrgWords(fake, 2, () => {
    assert.equal(inBaseWords(() => t('school.excel_rooms.sheet')), '특별실');
    assert.deepEqual(bothWords(() => t('school.excel_rooms.name')), ['특별교실 이름', '특별실 이름']);
  });
  const { RULES } = await import('../server/rules.js');
  const { RELATIONS } = await import('../server/cascade.js');
  const { REASONS } = await import('../server/candidates.js');
  await withOrgWords(fake, 2, () => {
    assert.equal(RULES.room_overlap.label, '특별교실 겹침', '규칙 이름(경고 수위 문구)');
    assert.ok(Object.values(RELATIONS).flat().some((r) => r.label === '대강'), '지우기 영향 안내');
    assert.ok(REASONS.absent.includes('대강을'), REASONS.absent);
  });
  assert.equal(RULES.room_overlap.label, '특별실 겹침');
  assert.ok(REASONS.absent.includes('보결을'));
});

test('경로: 낱말을 바꾼 학교의 서버 응답이 고른 낱말 · 기본 학교는 그대로', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (tt) => {
  const { createPool } = await import('../server/db.js');
  const { migrate } = await import('../server/migrate.js');
  const { createApp } = await import('../server/app.js');
  const { cleanupOrgs } = await import('./sec-helpers.js');
  const pool = createPool();
  await migrate(pool);
  const tag = `srw${Date.now()}`;
  const hash = await argon2.hash('pw-test-1234');
  const mkOrg = async (n) => (await pool.query(`INSERT INTO org (name, kind) VALUES ($1, '초') RETURNING id`, [`${tag}-${n}`])).rows[0].id;
  const orgA = await mkOrg('A'); // 기본 낱말
  const orgB = await mkOrg('B'); // 낱말 바꾼 학교
  await pool.query(`UPDATE org SET config = jsonb_build_object('words', $2::jsonb) WHERE id = $1`, [orgB, JSON.stringify(WORDS)]);
  const mk = async (org, login) => {
    const u = (await pool.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [login, `${tag}-${login}`, hash])).rows[0].id;
    await pool.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [org, u]);
  };
  await mk(orgA, 'a');
  await mk(orgB, 'b');
  const app = createApp(pool, { testMode: true, cookieSecure: false, loginLimit: 1000, apiLimit: 10000 });
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  tt.after(async () => { server.close(); await cleanupOrgs(pool, [orgA, orgB], tag); await pool.end(); });
  const client = async (org, login) => {
    let cookie = ''; let csrf = '';
    const call = async (method, path, body, raw = false) => {
      const headers = { cookie, 'x-csrf-token': csrf };
      if (!Buffer.isBuffer(body)) headers['content-type'] = 'application/json';
      const res = await fetch(base + path, { method, headers, body: Buffer.isBuffer(body) ? body : body ? JSON.stringify(body) : undefined });
      const sc = res.headers.getSetCookie?.() ?? [];
      if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
      if (raw) return { status: res.status, buf: Buffer.from(await res.arrayBuffer()) };
      let json = null; try { json = await res.json(); } catch { /* 본문 없음 */ }
      if (json?.csrf) csrf = json.csrf;
      return { status: res.status, json };
    };
    await call('GET', '/api/auth/session');
    assert.equal((await call('POST', '/api/auth/login', { orgId: org, loginId: `${tag}-${login}`, password: 'pw-test-1234' })).status, 200);
    return call;
  };
  const A = await client(orgA, 'a');
  const B = await client(orgB, 'b');
  const PA = `/api/orgs/${orgA}`;
  const PB = `/api/orgs/${orgB}`;

  // 경고: 규칙 수위 이름 — 두 학교를 한꺼번에 불러도 섞이지 않는다
  const [ra, rb] = await Promise.all([A('GET', `${PA}/rules`), B('GET', `${PB}/rules`)]);
  assert.equal(ra.json.rules.room_overlap.label, '특별실 겹침');
  assert.equal(rb.json.rules.room_overlap.label, '특별교실 겹침');
  assert.equal(rb.json.rules.attendance_subject.label, '근무 기록 허용 과목 밖');

  // 알림: 보결 사유(후보에서 빠지는 까닭)
  const [sa, sb] = await Promise.all([A('GET', `${PA}/substitutes`), B('GET', `${PB}/substitutes`)]);
  assert.equal(sa.status, 200);
  assert.ok(sa.json.reasons.absent.includes('보결을'), sa.json.reasons.absent);
  assert.ok(sb.json.reasons.absent.includes('대강을') && !sb.json.reasons.absent.includes('보결'), sb.json.reasons.absent);

  // 단계 카드 제목(화면 땜질 없이 서버가 고른 낱말로)
  const stA = await A('GET', `${PA}/school-setup/status`);
  const stB = await B('GET', `${PB}/school-setup/status`);
  const roomStep = (st) => st.json.steps.find((s) => s.key === 'rooms').label;
  assert.equal(roomStep(stA), '특별실');
  assert.equal(roomStep(stB), '특별교실');

  // 오류: 시트가 없는 파일 → 400 문구에 그 학교 시트 이름
  const emptyBook = async () => { const wb = new ExcelJS.Workbook(); wb.addWorksheet('x').addRow(['a']); return Buffer.from(await wb.xlsx.writeBuffer()); };
  const ea = await A('POST', `${PA}/school-setup/rooms/preview`, await emptyBook());
  const eb = await B('POST', `${PB}/school-setup/rooms/preview`, await emptyBook());
  assert.equal(ea.status, 400);
  assert.equal(eb.status, 400);
  assert.ok(ea.json.error.includes('특별실'), ea.json.error);
  assert.ok(eb.json.error.includes('특별교실'), eb.json.error);

  // 내려받기 머리: 시트 이름·열 머리가 고른 낱말
  const fa = await A('GET', `${PA}/school-setup/rooms/file`, undefined, true);
  const fb = await B('GET', `${PB}/school-setup/rooms/file`, undefined, true);
  assert.equal(fa.status, 200);
  const wbA = new ExcelJS.Workbook(); await wbA.xlsx.load(fa.buf);
  const wbB = new ExcelJS.Workbook(); await wbB.xlsx.load(fb.buf);
  assert.ok(wbA.getWorksheet('특별실') && !wbA.getWorksheet('특별교실'), wbA.worksheets.map((w) => w.name).join());
  assert.ok(wbB.getWorksheet('특별교실') && !wbB.getWorksheet('특별실'), wbB.worksheets.map((w) => w.name).join());
  assert.ok(wbB.getWorksheet('특별교실').getRow(1).values.includes('특별교실 이름'), JSON.stringify(wbB.getWorksheet('특별교실').getRow(1).values));
  assert.ok(wbA.getWorksheet('특별실').getRow(1).values.includes('특별실 이름'));
  // 시간표 양식 머리(담임 교과 올리기)도
  const ta = await A('GET', `${PA}/homeroom-subjects/template`, undefined, true);
  const tb = await B('GET', `${PB}/homeroom-subjects/template`, undefined, true);
  assert.equal(ta.status, 200);
  const headOf = async (buf) => { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return [wb.worksheets[0].name, ...wb.worksheets[0].getRow(1).values.slice(1)]; };
  assert.deepEqual(await headOf(ta.buf), ['담임 교과', '학년', '반', '교과', '주당 시수']);
  assert.deepEqual(await headOf(tb.buf), ['담임 과목', '학년', '반', '과목', '주당 시수']);

  // 올리기: 옛 기본 낱말 양식도, 고른 낱말 양식도 읽힌다 — 열 순서를 섞어 머리로 찾는지 본다
  const book = async (sheet, nameHead) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(sheet);
    ws.addRow([t('school.excel.key_head'), t('school.excel_rooms.capacity'), t('school.excel_rooms.purpose'), nameHead]);
    ws.addRow(['', '30', '', '과학실']);
    return Buffer.from(await wb.xlsx.writeBuffer());
  };
  for (const [sheet, head, why] of [['특별실', '특별실 이름', '옛 양식'], ['특별교실', '특별교실 이름', '새 양식']]) {
    const p = await B('POST', `${PB}/school-setup/rooms/preview`, await book(sheet, head));
    assert.equal(p.status, 200, `${why}: ${JSON.stringify(p.json)}`);
    assert.equal(p.json.add, 1, why);
    assert.deepEqual(p.json.errors, [], `${why}: 이름 열을 머리로 찾았다`);
  }
  const pa = await A('POST', `${PA}/school-setup/rooms/preview`, await book('특별실', '특별실 이름'));
  assert.equal(pa.status, 200);
  assert.deepEqual(pa.json.errors, [], '기본 학교는 지금 그대로');
});

test('다른 학교로 가는 알림은 받는 학교의 낱말로 만든다(겸임 소식 두 학교)', async () => {
  const { notifyConcurrent } = await import('../server/concurrent.js');
  const { currentWords } = await import('../shared/text/index.js');
  const seen = []; // INSERT 순간 범위에 실린 낱말 — [받는 학교, 낱말]
  const db = {
    query: async (sql, p) => {
      if (/FROM org WHERE id/.test(sql) && /config->'words'/.test(sql)) return { rows: [{ words: p[0] === 2 ? WORDS : null }] };
      if (/SELECT name FROM org/.test(sql)) return { rows: [{ name: `학교${p[0]}` }] };
      if (/INSERT INTO notification/.test(sql)) { seen.push([p[1], currentWords()['보결'] ?? '보결']); return { rows: [{ id: 1 }] }; }
      throw new Error(`예상 밖 질의: ${sql}`);
    },
  };
  // 겸임 학교 = 2(낱말 바꿈) · 본 소속 = 1(기본)
  await notifyConcurrent(db, { key: 'linked', orgId: 2, userId: 9, name: '가', until: '2026-12-31', homes: [1] });
  assert.deepEqual(seen, [[1, '보결'], [2, '대강']], '각 알림이 받는 학교의 낱말 범위에서 저장된다');
});
