// T-1342 — 교직원 범위: 시안은 서버에서 안 내려준다 · 남의 금지 칸은 안 온다 · 세션 끊김은 알아볼 수 있는 응답 꼴
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setup } from './sec-helpers.js';
import { isSessionEnded } from '../web/src/api.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('교직원은 확정본만 받는다 — 시안은 목록·내려받기·출력 고르기·격자·엑셀 어디서도 안 나온다(관리자는 그대로)', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const P = `/api/orgs/${f.orgA}`;
  const adm = await f.as('adminA');
  const staff = await f.as('staffA');
  const view = await f.as('viewA');
  const cls = (await adm.call('GET', `${P}/classrooms`)).json[0];
  const cell = [{ classroom_id: cls.id, weekday: 1, period: 1 }];
  const draft = (await adm.call('POST', `${P}/timetables/generated`, { name: '시안만', cells: cell })).json;
  const done = (await adm.call('POST', `${P}/timetables/generated`, { name: '확정본', cells: cell })).json;
  assert.equal((await adm.call('POST', `${P}/timetables/${done.id}/confirm`, { starts_on: '2026-03-02' })).status, 200);

  for (const who of [staff, view]) {
    const list = (await who.call('GET', `${P}/timetables`)).json;
    assert.ok(list.some((x) => x.id === done.id));
    assert.ok(!list.some((x) => x.id === draft.id), '목록에 시안이 없다');
    const targets = (await who.call('GET', `${P}/export/targets`)).json;
    assert.ok(targets.some((x) => x.id === done.id));
    assert.ok(!targets.some((x) => x.id === draft.id), '출력 고르기에 시안이 없다');
    for (const path of [`/timetables/${draft.id}`, `/timetables/${draft.id}/mine`, `/timetables/${draft.id}/gen-info`, `/timetables/${draft.id}/export.xlsx`, `/timetables/${draft.id}/export.pdf`, `/timetables/${draft.id}/grid-excel`]) {
      assert.equal((await who.call('GET', P + path)).status, 404, `시안 ${path}`);
    }
    assert.equal((await who.call('GET', `${P}/timetables/${draft.id}/compare?a=${cls.id}&b=${cls.id}`)).status, 404);
    assert.equal((await who.call('GET', `${P}/timetables/${done.id}`)).status, 200);
    assert.equal((await who.call('GET', `${P}/timetables/${done.id}/export.xlsx`)).status, 200);
    const ov = (await who.call('GET', `${P}/terms/${(await who.call('GET', `${P}/term`)).json.id}/overview`)).json;
    assert.ok(!ov.timetables.some((x) => x.id === draft.id));
  }
  const all = (await adm.call('GET', `${P}/timetables`)).json;
  assert.ok(all.some((x) => x.id === draft.id) && all.some((x) => x.id === done.id), '관리자는 둘 다 본다');
  assert.equal((await adm.call('GET', `${P}/timetables/${draft.id}`)).status, 200);
  assert.ok((await adm.call('GET', `${P}/export/targets`)).json.some((x) => x.id === draft.id));
});

test('GET /pins — 교직원은 내 것만, 관리자는 전부 · /loads 는 그대로', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const P = `/api/orgs/${f.orgA}`;
  const adm = await f.as('adminA');
  const staff = await f.as('staffA');
  const mine = f.users.staffA.mid; const other = f.users.adminA.mid;
  const cls = (await adm.call('GET', `${P}/classrooms`)).json[0];
  const mk = (target_kind, target_id, period) => adm.call('POST', `${P}/pins`, { target_kind, target_id, weekday: 2, period, kind: '금지' });
  assert.equal((await mk('교사', mine, 1)).status, 201);
  assert.equal((await mk('교사', other, 2)).status, 201);
  assert.equal((await mk('반', cls.id, 3)).status, 201);
  const got = (await staff.call('GET', `${P}/pins`)).json;
  assert.equal(got.length, 1);
  assert.deepEqual([got[0].target_kind, got[0].target_id], ['교사', mine]);
  assert.equal((await staff.call('GET', `${P}/pins?target_kind=${encodeURIComponent('반')}`)).json.length, 0);
  assert.equal((await adm.call('GET', `${P}/pins`)).json.length, 3);
  assert.equal((await staff.call('GET', `${P}/loads`)).status, 200);
});

test('세션 끊김 응답 꼴 — 로그인 안 한 요청은 401, 세션 없이 보낸 저장은 403 세션 사유 · 화면 쪽 판별', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const P = `/api/orgs/${f.orgA}`;
  const none = f.client();
  const g = await none.call('GET', `${P}/timetables`);
  assert.equal(g.status, 401);
  assert.equal(g.json.session, 'ended');
  assert.ok(isSessionEnded(`${P}/timetables`, g.status, g.json));
  const w = await none.call('PUT', `${P}/timetables/1/cells`, { classroom_id: 1, weekday: 1, period: 1 });
  assert.equal(w.status, 403);
  assert.equal(w.json.session, 'csrf');
  assert.ok(isSessionEnded(`${P}/timetables/1/cells`, w.status, w.json));
  // 로그인 시도 자신의 실패는 세션 끊김이 아니다
  assert.equal(isSessionEnded('/auth/login', 401, { error: 'x' }), false);
  assert.equal(isSessionEnded(`${P}/x`, 404, { error: 'x' }), false);
  assert.equal(isSessionEnded(`${P}/x`, 403, { mustChange: true }), false);
});

test('화면 약속: 한 줄은 관리자에게만 · 위 탭 줄 넘김 표시 · 끊기면 입력을 세션스토리지에 보관', () => {
  const s = src('web/src/admin/Screens.jsx');
  assert.match(s, /ctx\?\.admin && v !== 'school'/);
  assert.doesNotMatch(s, /MenuIntro/);
  assert.match(s, /data-more=/);
  assert.match(src('web/src/grid/print.css'), /app-tabs-scroll\[data-more="right"\]/);
  assert.match(src('web/src/api.js'), /sessionStorage\.setItem\(PENDING_KEY/);
  assert.match(src('web/src/App.jsx'), /onSessionEnded\(/);
});
