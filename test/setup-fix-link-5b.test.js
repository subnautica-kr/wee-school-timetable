// T-1837 5차 3-다 — 점검 항목마다 「고치러 가기」: 순수 함수 fixHref 가 여섯 종류를 맞는 자리로 보내고, 점검 패널이 그 링크를 그리고,
// 학교 기본 탭(특별실 절)이 주소로 온 방 이름을 강조한다. 명단 쪽 초점(#/roster/member|class/<id> 을 받는 쪽)은 T-1838 몫.
import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../shared/text/index.js';
import { fixHref, fixRoute, roomFocusOf, FIX_KINDS } from '../web/src/school/fixHref.js';
import { parseRoute } from '../web/src/tabRoute.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';
import { renderHTML, innerOf, tagWith, textOf } from './render-helpers.js';

const SERVER_KEYS = ['over_class', 'over_teacher', 'incomplete', 'over_room', 'no_homeroom', 'no_class']; // server/routes/schoolSetup.js status 의 issues 키

test('점검 항목마다 고칠 자리 주소가 있다(여섯 종류 전부)', () => {
  assert.deepEqual([...FIX_KINDS].sort(), [...SERVER_KEYS].sort(), '서버 점검 항목 여섯과 같은 종류');
  // 서버가 실어 주는 항목 꼴 그대로
  assert.equal(fixHref('over_class', { id: 12, grade: 1, class_no: 2, hours: 40, cap: 30 }), '#/school/loads/12', '반 시수 넘침 → 시수표의 그 반');
  assert.equal(fixHref('incomplete', { id: 77, no_teacher: true }), '#/school/loads', '안 채운 줄(반을 모름) → 시수표 탭');
  assert.equal(fixHref('incomplete', { id: 77, classroom_id: 9 }), '#/school/loads/9', '반을 알면 그 반');
  assert.equal(fixHref('over_teacher', { id: 31, name: '가선생', hours: 40, cap: 30 }), '#/roster/member/31', '교사 시수 넘침 → 명단의 그 사람');
  assert.equal(fixHref('no_class', { id: 32, name: '나선생' }), '#/roster/member/32', '반 없는 담임 → 명단의 그 사람');
  assert.equal(fixHref('no_homeroom', { id: 14, grade: 2, class_no: 1 }), '#/roster/class/14', '담임 없는 반 → 명단의 그 반 담임 칸');
  assert.equal(fixHref('over_room', { id: 5, name: '과학실', hours: 40, cap: 30 }), '#/school/basic/room/5', '특별실 넘침 → 학교 기본 특별실 절의 그 방');
  assert.equal(fixHref('over_room', { id: 6, name: '실습실 묶음', group: true }), '#/school/basic/group/6', '묶음 넘침 → 그 묶음');
  assert.equal(fixHref('over_room', { id: 'r:3', name: '가실, 나실', group: true, rule: true }), '#/school/basic/rooms', '규칙 임시 묶음 → 특별실 절');
  assert.equal(fixHref('없는종류', { id: 1 }), null, '모르는 종류는 링크 없음');
  // 주소를 되읽으면 학교 화면·윗 탭이 읽는 칸 차례 그대로
  assert.deepEqual(parseRoute(fixHref('over_class', { id: 12 })), ['school', 'loads', '12']);
  for (const k of FIX_KINDS) assert.ok(fixRoute(k, { id: 1 })?.[0], `${k} 은 갈 곳이 있다`);
});

test('학교 기본 탭은 주소에서 강조할 방을 꺼낸다', () => {
  assert.deepEqual(roomFocusOf(parseRoute('#/school/basic/room/5')), { kind: 'room', id: 5 });
  assert.deepEqual(roomFocusOf(parseRoute('#/school/basic/group/6')), { kind: 'group', id: 6 });
  assert.deepEqual(roomFocusOf(parseRoute('#/school/basic/rooms')), { kind: 'rooms', id: null });
  assert.equal(roomFocusOf(parseRoute('#/school/basic')), null);
  assert.equal(roomFocusOf(parseRoute('#/school/loads/5')), null);
});

const status = (checks) => ({
  term: { id: 1, year: 2027, semester: 1 },
  steps: [{ no: 1, key: 'school', count: 2, extra: { classes: 3 }, done: true }, { no: 4, key: 'loads', count: 5, done: true }],
  checks, issueTotal: checks.reduce((a, c) => a + c.count, 0), ready: true, similar: [],
});

test('점검 패널이 항목마다 고치러 가기 링크를 그린다', async () => {
  const checks = [
    { key: 'over_class', count: 1, items: [{ id: 12, grade: 1, class_no: 2, hours: 40, cap: 30 }] },
    { key: 'over_teacher', count: 1, items: [{ id: 31, name: '가선생', hours: 40, cap: 30 }] },
    { key: 'incomplete', count: 1, items: [{ id: 77, no_teacher: true }] },
    { key: 'over_room', count: 2, items: [{ id: 5, name: '과학실', hours: 40, cap: 30 }, { id: 6, name: '실습실', group: true, hours: 50, cap: 30 }] },
    { key: 'no_homeroom', count: 1, notice: true, items: [{ id: 14, grade: 2, class_no: 1 }] },
    { key: 'no_class', count: 1, items: [{ id: 32, name: '나선생' }] },
  ];
  const html = await renderHTML('web/src/school/SchoolSetup.jsx', { exportName: 'SetupScreen', props: { P: '/orgs/3', st: status(checks), err: '', load() {}, goOld() {} } });
  const box = innerOf(html, 'data-testid', 'setup-check');
  assert.ok(textOf(box).includes(t('school.setup_fix.lead')), '「고치러 가기」 안내');
  const want = { over_class: '#/school/loads/12', over_teacher: '#/roster/member/31', incomplete: '#/school/loads', no_homeroom: '#/roster/class/14', no_class: '#/roster/member/32' };
  for (const [k, href] of Object.entries(want)) {
    const a = tagWith(innerOf(box, 'data-testid', `check-item-${k}`), 'data-testid', `fix-${k}`);
    assert.ok(a, `${k} 링크`);
    assert.ok(a.includes(`href="${href}"`), `${k} → ${href} (${a})`);
  }
  const room = innerOf(box, 'data-testid', 'check-item-over_room');
  assert.ok(room.includes('href="#/school/basic/room/5"') && room.includes('href="#/school/basic/group/6"'), '방·묶음 각각');
  assert.ok(html.includes(`aria-label="${t('school.setup_fix.go_aria', { 이름: '가선생(40/30)' })}"`), '읽어 주는 이름'); // 문구-예외: 문구 변수 이름
});

test('학교 기본 특별실 절이 주소로 온 방 이름을 강조한다', async () => {
  const rooms = [{ id: 5, name: '과학실', purpose: '실험', capacity: 1 }, { id: 8, name: '음악실', purpose: '실험', capacity: 1 }];
  const groups = [{ id: 6, name: '실습실', room_ids: [5, 8] }];
  const draw = (focus) => renderHTML('web/src/school/SpecialRooms.jsx', { props: { P: '/orgs/3', admin: true, focus }, seed: { 'SpecialRooms.jsx': [rooms, groups] } });
  const html = await draw({ kind: 'room', id: 5 });
  const hit = innerOf(html, 'data-testid', 'room-focus');
  assert.ok(hit && textOf(hit).includes('과학실') && !textOf(hit).includes('음악실'), '그 방 줄만 강조');
  assert.ok(textOf(hit).includes(t('school.room_focus.badge')), '강조 표');
  const g = await draw({ kind: 'group', id: 6 });
  assert.ok(textOf(innerOf(g, 'data-testid', 'room-group-6')).includes(t('school.room_focus.badge')), '묶음 강조');
  const none = await draw(null);
  assert.equal(tagWith(none, 'data-testid', 'room-focus'), null, '주소에 없으면 강조 없음');
  assert.ok(!textOf(none).includes(t('school.room_focus.badge')));
});

// T-1842 — 안 채운 반 항목이 서버에서 반 번호를 싣고, 그 번호로 그 반 주소가 나온다(서버 응답을 받는 꼴 · 지어낸 학교)
test('안 채운 반 항목이 반 번호를 싣는다 → 그 반 주소', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, call, P } = await setupSchoolEnv(tt, 'fx');
  const one = async (sql, a) => Number((await pool.query(sql, a)).rows[0].id);
  const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1, 2027, 1) RETURNING id`, [orgId]);
  const sub = await one(`INSERT INTO subject (org_id, name) VALUES ($1, '별보기') RETURNING id`, [orgId]);
  const cls = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no) VALUES ($1, $2, 1, 1) RETURNING id`, [orgId, term]);
  const line = await one(`INSERT INTO teaching_load (org_id, term_id, classroom_id, subject_id, membership_id, weekly_hours) VALUES ($1, $2, $3, $4, NULL, 2) RETURNING id`, [orgId, term, cls, sub]);
  const r = await call('GET', `${P}/school-setup/status`);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const item = r.json.checks.find((c) => c.key === 'incomplete').items[0];
  assert.equal(item.id, line, '옛 칸(시수 줄 번호)은 그대로');
  assert.equal(item.classroom_id, cls, '반 번호를 싣는다');
  assert.equal(fixHref('incomplete', item), `#/school/loads/${cls}`, '그 반 주소');
});
