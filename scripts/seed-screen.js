// 로컬 화면 판용 씨앗 한 벌 — 같은 출발점에서 화면을 보게 한다.
//   [DATABASE_URL=postgres://...@localhost/...] node scripts/seed-screen.js [--문제]
// 1) 「한빛중학교」를 처음 꼴로 되돌린다(지우고 다시 심음): 학교 관리자 hanbit-admin · 교사 4 · 1학년 2반 · 시수 8줄
//    · 시안 1(빈 것) + 확정 시간표 「확정본」(학기 첫날부터 적용) · 보결·특별실·근태 스위치 켬(설명서 9장 사진이 기본 탭으로 안 찍히게, T-1519)
//    · 설명서 사진용 덧자료(T-1556): 특별실 2(과학실 수업용·컴퓨터실 예약용)와 예약·잠금 · 보결 2(구하는 중·맡음) · 근태 2줄
//      · 낱개 모으기 켠 시수 줄 1 · 겸임(서하람 → 푸른솔중) · 승인 대기 가입(한가람) · 임시 비밀번호(오세린) · 연결 요청(강다온)
//      · 재직 아닌 줄(휴직 윤바다 — 1학년 2반 담임으로 걸림(T-1569) · 퇴직 고은별) · 겹친 칸이 든 시안 「겹침 연습」 · 지운 것 보관함 1(교과 음악) · 도움 글 1 · 전출 요청(채소율 → 푸른솔중)
// 2) 「솔바람초」를 빈 학교로 둔다(이미 있으면 비움): 학교 관리자 solbaram-admin 하나뿐 · 반·선생님·시수표 0
// 3) 「푸른솔중」(겸임·전출 상대 학교, 관리자 pureunsol-admin · 초대 코드 PS7K2QWM 1개) · 총괄관리자 admin(「상위 기관」 소속 — 있으면 비밀번호만 견본 값으로 되돌림)
// 계정 비밀번호는 둘 다 Sample-4cha! (고정 — 로컬 전용). 이름은 전부 지어낸 것.
// 🔴 안전줄: DATABASE_URL 의 호스트가 localhost·127.0.0.1 이 아니면 아무것도 안 하고 exit 1(운영 주소 거부).
import argon2 from 'argon2';
import { createPool, databaseUrl } from '../server/db.js';
import { migrate } from '../server/migrate.js';
import { removeWithCascade } from '../server/cascade.js';

const PW = 'Sample-4cha!';
const PROBLEM = process.argv.includes('--문제'); // 문제 있는 견본을 더한다(T-1572)
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

export function isLocalUrl(url) {
  try {
    return LOCAL_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

const HANBIT = '한빛중학교';
const SOLBARAM = '솔바람초';
const PUREUNSOL = '푸른솔중';
const SYSADMIN_LOGIN = 'admin';
const HANBIT_PEOPLE = [
  ['hanbit-admin', '한빛관리자', '기관관리자', null],
  ['hanbit-t1', '문이슬', '교직원', '담임'],
  ['hanbit-t2', '나라온', '교직원', '담임'],
  ['hanbit-t3', '서하람', '교직원', '전담·비교과'],
  ['hanbit-t4', '채소율', '교직원', '전담·비교과'],
];
// 덧사람(T-1556) — 시수표·시간표엔 안 든다. [로그인 ID | null(계정 없음), 이름, 역할, 담당, 재직 상태, 첫 로그인 전(임시 비밀번호)]
const HANBIT_EXTRA = [
  ['hanbit-t5', '윤바다', '교직원', '전담·비교과', '휴직', false],
  [null, '고은별', '교직원', '전담·비교과', '숨김', false], // 퇴직 — 계정 연결이 풀린 줄
  ['hanbit-t6', '오세린', '교직원', '전담·비교과', '사용', true],
  [null, '한가람', '교직원', '전담·비교과', '사용', false], // 승인 대기 가입이 가리키는 줄
  [null, '강다온', '교직원', '전담·비교과', '사용', false], // 연결 요청을 보낸 줄
];
const LOOSE_LOGINS = ['hanbit-new', 'kang-daon']; // 소속 없이 가입만 한 계정(승인 대기·연결 요청 상대)
// [교과, 맡는 선생님 번호(hanbit-t?), 주당 시수] — 1학년 1·2반 같은 줄
const HANBIT_LOADS = [['국어', 1, 4], ['수학', 2, 5], ['영어', 3, 3], ['과학', 4, 3]];
const HANBIT_CONFIG = { features: { att: true, gen: true, sub: true, pins: true, soft: true, audit: false, loads: true, rooms: true, setup: true, small: false, import: true, levels: true, orgcfg: false, output: true } };
const HANBIT_PERIODS = { grades: { 1: { byDay: { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6 }, lunch: '12:30', periods: 6, lunchAfter: 4 } } };

// 기관 하나와 그 자료를 지운다. org 를 가리키는 모든 표를 DB 에서 찾아 FK 순서가 맞을 때까지 되풀이한다.
async function wipeOrg(c, orgId) {
  const refs = (await c.query(
    `SELECT conrelid::regclass::text AS tb, a.attname AS col
       FROM pg_constraint k JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
      WHERE k.contype = 'f' AND k.confrelid = 'org'::regclass`,
  )).rows;
  let todo = refs.filter((r) => r.tb !== 'org');
  for (let pass = 0; todo.length && pass < 12; pass++) {
    const left = [];
    for (const r of todo) {
      await c.query('SAVEPOINT w');
      try {
        await c.query(`DELETE FROM ${r.tb} WHERE ${r.col} = $1`, [orgId]);
        await c.query('RELEASE SAVEPOINT w');
      } catch (e) {
        await c.query('ROLLBACK TO SAVEPOINT w');
        left.push(r);
      }
    }
    todo = left;
  }
  if (todo.length) throw new Error(`지우지 못한 표: ${todo.map((r) => r.tb).join(', ')}`);
  await c.query(`DELETE FROM org WHERE id = $1`, [orgId]);
}

async function clearAccounts(c, logins) {
  await c.query(`DELETE FROM session WHERE (sess->>'userId') IN (SELECT id::text FROM app_user WHERE lower(login_id) = ANY($1))`, [logins]);
  await c.query(`DELETE FROM app_user WHERE lower(login_id) = ANY($1) AND NOT EXISTS (SELECT 1 FROM membership m WHERE m.user_id = app_user.id)`, [logins]);
  if ((await c.query(`SELECT 1 FROM app_user WHERE lower(login_id) = ANY($1)`, [logins])).rows[0]) throw new Error('이 ID 가 다른 기관에 소속돼 있어 되돌리지 않았다');
}

// 오늘부터 n번째 평일(월~금) — 'YYYY-MM-DD' 와 요일(1=월)
function weekdayAhead(n) {
  const d = new Date();
  for (let k = 0; k < n || d.getDay() === 0 || d.getDay() === 6; ) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) k++;
  }
  const p = (x) => String(x).padStart(2, '0');
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, wd: d.getDay() };
}

// 한빛 덧자료(T-1556) — 설명서 사진의 특별실·보결·근태·명단·보관함 화면이 비지 않게. 값을 넣는 꼴은 server/routes 의 INSERT 와 같다.
async function seedExtra(c, { one, user, hb, term, mem, uid, subj, classes, seq, tt }) {
  const admin = mem['hanbit-admin'];
  // 특별실 — 과학실(수업용, 확정본 과학 칸에 붙임) · 컴퓨터실(예약용, 정원 2) + 예약 2 · 잠금 1
  const sci = await one(`INSERT INTO special_room (org_id, name, purpose) VALUES ($1,'과학실','수업용') RETURNING id`, [hb]);
  const pc = await one(`INSERT INTO special_room (org_id, name, purpose, capacity) VALUES ($1,'컴퓨터실','예약용',2) RETURNING id`, [hb]);
  await c.query(`UPDATE cell SET special_room_id = $1 WHERE timetable_id = $2 AND subject_id = $3`, [sci, tt, subj['과학']]);
  const d1 = weekdayAhead(1);
  const d2 = weekdayAhead(2);
  await c.query(`INSERT INTO booking (org_id, special_room_id, on_date, period, membership_id, classroom_id) VALUES ($1,$2,$3,4,$4,$5), ($1,$2,$6,5,$7,$8)`, [hb, pc, d1.date, mem['hanbit-t3'], classes[0], d2.date, mem['hanbit-t4'], classes[1]]);
  await c.query(`INSERT INTO room_lock (org_id, special_room_id, weekday, period, note) VALUES ($1,$2,5,6,'기기 점검')`, [hb, pc]);
  // 보결 — 문이슬(hanbit-t1)이 d1 에 확정본에서 맡은 칸들: 첫 칸은 구하는 중, 둘째 칸은 나라온이 맡음
  const mine = [];
  for (const [ci, cls] of classes.entries()) {
    seq.forEach((_, i) => {
      const [, tt2] = seq[(i + ci * 5) % seq.length];
      if (tt2 === 1 && (i % 5) + 1 === d1.wd) mine.push([Math.floor(i / 5) + 1, cls]);
    });
  }
  const [open, taken] = mine;
  if (open) await c.query(`INSERT INTO substitute (org_id, term_id, absent_membership_id, on_date, period, classroom_id, reason_kind) VALUES ($1,$2,$3,$4,$5,$6,'출장')`, [hb, term, mem['hanbit-t1'], d1.date, open[0], open[1]]);
  if (taken) await c.query(`INSERT INTO substitute (org_id, term_id, absent_membership_id, on_date, period, classroom_id, reason_kind, status, taken_membership_id) VALUES ($1,$2,$3,$4,$5,$6,'출장','맡음',$7)`, [hb, term, mem['hanbit-t1'], d1.date, taken[0], taken[1], mem['hanbit-t2']]);
  // 근태 — 서하람·채소율의 이번 달 줄 + 맡을 수 있는 교과
  await c.query(`INSERT INTO attendance (org_id, term_id, membership_id, on_date, hours, allowed_subject) VALUES ($1,$2,$3,CURRENT_DATE,2,'영어'), ($1,$2,$4,CURRENT_DATE,1,'과학')`, [hb, term, mem['hanbit-t3'], mem['hanbit-t4']]);
  await c.query(`INSERT INTO attendance_allowed (org_id, membership_id, subject_id) VALUES ($1,$2,$3), ($1,$4,$5)`, [hb, mem['hanbit-t3'], subj['영어'], mem['hanbit-t4'], subj['과학']]);
  // 낱개 모으기 — 1학년 2반 영어 줄 하나만 켬(이 학교에 「교과별로 따로 모으기」 칸이 보이게)
  await c.query(`UPDATE teaching_load SET gather_singles = TRUE WHERE classroom_id = $1 AND subject_id = $2`, [classes[1], subj['영어']]);
  // 담당이 빈 담임(T-1569) — 1학년 2반 담임을 휴직 중인 윤바다로(시수표 맨 위 「담당이 빈 담임·수업」 목록이 뜨게).
  // 수업 줄이 아니라 담임으로 둔다 — 시수 줄은 자동 생성 재료·생성 전 점검 줄까지 바꾸지만 담임은 빈 교사 칸 채우기에만 쓰여 견본 시수가 다 차 있으면 영향 없음
  await c.query(`UPDATE classroom SET homeroom_membership_id = $1 WHERE id = $2`, [mem['윤바다'], classes[1]]);
  // 승인 대기 가입 — 한가람(hanbit-new)이 코드로 가입했는데 생년월일이 명단과 달라 기관 관리자 승인을 기다림
  const nu = await user('hanbit-new', '한가람');
  await c.query(`UPDATE app_user SET signed_up_at = now() WHERE id = $1`, [nu]);
  await c.query(`INSERT INTO unlinked_account (org_id, user_id, reason, membership_id, expires_at) VALUES ($1,$2,'pending_approval',$3, now() + interval '7 days')`, [hb, nu, mem['한가람']]);
  // 연결 요청 — 명단 줄 강다온을 아이디 kang-daon 계정에 잇자고 보냄(본인이 받아들이기 전)
  const ku = await user('kang-daon', '강다온');
  await c.query(`INSERT INTO link_request (org_id, membership_id, login_id, user_id, kind, role, created_by) VALUES ($1,$2,'kang-daon',$3,'link','교직원',$4)`, [hb, mem['강다온'], ku, uid['hanbit-admin']]);
  // 겹친 칸 — 확정본을 베낀 시안 「겹침 연습」에서 2반 월 1교시를 1반 월 1교시와 같은 선생님으로
  const ov = await one(`INSERT INTO timetable (org_id, term_id, name, created_by) VALUES ($1,$2,'겹침 연습',$3) RETURNING id`, [hb, term, admin]);
  await c.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id, special_room_id)
                 SELECT org_id, $2, classroom_id, weekday, period, subject_id, membership_id, special_room_id FROM cell WHERE timetable_id = $1`, [tt, ov]);
  await c.query(`UPDATE cell x SET subject_id = a.subject_id, membership_id = a.membership_id FROM cell a
                  WHERE x.timetable_id = $1 AND a.timetable_id = $1 AND a.classroom_id = $2 AND x.classroom_id = $3
                    AND x.weekday = 1 AND x.period = 1 AND a.weekday = 1 AND a.period = 1`, [ov, classes[0], classes[1]]);
  // 지운 것 보관함 — 교과 「음악」을 만들었다가 앱의 지우기 길(removeWithCascade)로 지움
  const music = await one(`INSERT INTO subject (org_id, name) VALUES ($1,'음악') RETURNING id`, [hb]);
  await removeWithCascade(c, hb, 'subject', music, uid['hanbit-admin']);
  // 도움 글 — 기관 관리자가 총괄관리자에게 묻는 글 하나
  await c.query(`INSERT INTO board_post (org_id, author_user_id, kind, visibility, title, body) VALUES ($1,$2,'question','org_and_sysadmin',$3,$4)`,
    [hb, uid['hanbit-admin'], '보결 후보 차례가 궁금해요', '보결 후보 창에서 위쪽에 오는 선생님은 어떤 차례로 정해지나요?']);
  return `특별실 2 · 예약 2 · 잠금 1 · 보결 ${[open, taken].filter(Boolean).length} · 근태 2 · 덧명단 ${HANBIT_EXTRA.length} · 승인 대기 1 · 연결 요청 1 · 겹침 시안 1 · 보관함 1 · 도움 글 1`;
}

// 문제 있는 견본(T-1572 · book-shots 상태=문제있음) — `--문제` 로 돌릴 때만. 견본·시간표있음 사진이 안 바뀌게 따로 둔다(T-1556 판단).
// 앱이 저장하는 꼴 그대로: 시수표 줄(teaching_load) · 고정·금지(pin, routes/pins.js INSERT) · 시안의 gen_info.unplaced(routes/generate.js 저장 꼴)
//   · 시수 넘침 — 1학년 2반에 체육 16시간(채소율)을 더해 주 30교시보다 많게(31) → #/gen 점검 줄 · 생성 후보마다 못 놓은 시수
//   · 고정·금지 2칸 — 1학년 1반 월 1교시 국어 고정 · 문이슬 금 6교시 금지 → #/feat 고정·금지 끌 때 「(2칸)」
//   · 시안 「고치는 중」(맨 나중 시안 = #/grid 가 먼저 여는 것) — 확정본을 베끼고 1반 국어 한 칸을 빼고 2반 월 1교시를 1반과 겹치게.
//     gen_info.unplaced 에 1반 국어 1 · 2반 체육 16 → 격자 곁 「못 놓은 수업」 2줄 · 겹친 칸 1곳
// 못 만드는 것: 「중단된 생성」 상자는 브라우저 저장소(AutoGen savePartial)에만 있어 DB 로 못 만든다.
async function seedProblem(c, { one, hb, term, mem, subj, classes, tt }) {
  const pe = await one(`INSERT INTO subject (org_id, name) VALUES ($1,'체육') RETURNING id`, [hb]);
  await c.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,16)`, [hb, term, mem['hanbit-t4'], pe, classes[1]]);
  await c.query(`INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind, subject_id) VALUES ($1,$2,'반',$3,1,1,'고정',$4), ($1,$2,'교사',$5,5,6,'금지',NULL)`, [hb, term, classes[0], subj['국어'], mem['hanbit-t1']]);
  const unplaced = [
    { classroom_id: classes[0], subject_id: subj['국어'], membership_id: mem['hanbit-t1'], hours: 1 },
    { classroom_id: classes[1], subject_id: pe, membership_id: mem['hanbit-t4'], hours: 16 },
  ];
  const fx = await one(`INSERT INTO timetable (org_id, term_id, name, created_by, gen_info) VALUES ($1,$2,'고치는 중',$3,$4) RETURNING id`, [hb, term, mem['hanbit-admin'], JSON.stringify({ rank: 1, hard: 0, rr: 0, unplaced })]);
  await c.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id, special_room_id)
                 SELECT org_id, $2, classroom_id, weekday, period, subject_id, membership_id, special_room_id FROM cell WHERE timetable_id = $1`, [tt, fx]);
  await c.query(`DELETE FROM cell WHERE id = (SELECT id FROM cell WHERE timetable_id = $1 AND classroom_id = $2 AND subject_id = $3 ORDER BY weekday DESC, period DESC LIMIT 1)`, [fx, classes[0], subj['국어']]);
  await c.query(`UPDATE cell x SET subject_id = a.subject_id, membership_id = a.membership_id FROM cell a
                  WHERE x.timetable_id = $1 AND a.timetable_id = $1 AND a.classroom_id = $2 AND x.classroom_id = $3
                    AND x.weekday = 1 AND x.period = 1 AND a.weekday = 1 AND a.period = 1`, [fx, classes[0], classes[1]]);
  return '문제 견본: 시수 넘침 1-2(체육 16 더함) · 고정·금지 2칸 · 시안 「고치는 중」(못 놓은 수업 2줄 · 겹침 1곳)';
}

// 총괄관리자 — 「상위 기관」 한 곳의 시스템관리자 줄. 계정이 이미 있으면 비밀번호를 견본 값으로 되돌리고 잠금을 푼다(로컬 전용).
async function seedSysadmin(c, hash) {
  let top = (await c.query(`SELECT id FROM org WHERE kind = '상위 기관' AND deleted_at IS NULL ORDER BY id LIMIT 1`)).rows[0]?.id;
  if (!top) top = (await c.query(`INSERT INTO org (name, kind) VALUES ('상위 기관','상위 기관') RETURNING id`)).rows[0].id;
  let u = (await c.query(`SELECT id FROM app_user WHERE lower(login_id) = $1`, [SYSADMIN_LOGIN])).rows[0]?.id;
  if (u) {
    await c.query(`UPDATE app_user SET password_hash = $2, must_change_password = FALSE, status = '사용', failed_count = 0, locked_until = NULL, deleted_at = NULL WHERE id = $1`, [u, hash]);
    await c.query(`DELETE FROM session WHERE (sess->>'userId') = $1`, [String(u)]);
  } else {
    u = (await c.query(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ('총괄관리자',$1,$2,FALSE) RETURNING id`, [SYSADMIN_LOGIN, hash])).rows[0].id;
  }
  const has = (await c.query(`SELECT 1 FROM membership WHERE user_id = $1 AND role = '시스템관리자' AND deleted_at IS NULL`, [u])).rows[0];
  if (!has) await c.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'시스템관리자')`, [top, u]);
}

async function main() {
  if (!isLocalUrl(databaseUrl())) {
    console.error('DATABASE_URL 의 호스트가 localhost·127.0.0.1 이 아니다 — 아무것도 하지 않았다(운영 주소 거부)');
    process.exit(1);
  }
  const pool = createPool();
  try {
    await migrate(pool);
    const hash = await argon2.hash(PW, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const now = new Date();
    const m = now.getMonth() + 1;
    const year = m < 3 ? now.getFullYear() - 1 : now.getFullYear();
    const semester = m >= 3 && m <= 8 ? 1 : 2;
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const one = async (sql, a) => (await c.query(sql, a)).rows[0].id;
      const user = (login, name) => one(`INSERT INTO app_user (name, login_id, password_hash, must_change_password) VALUES ($1,$2,$3,FALSE) RETURNING id`, [name, login, hash]);

      // 1) 한빛 되돌리기
      const hanbitLogins = [...HANBIT_PEOPLE.map((p) => p[0]), ...HANBIT_EXTRA.map((p) => p[0]).filter(Boolean), ...LOOSE_LOGINS, 'pureunsol-admin'];
      for (const o of (await c.query(`SELECT id FROM org WHERE name = ANY($1)`, [[HANBIT, PUREUNSOL]])).rows) await wipeOrg(c, o.id);
      await clearAccounts(c, hanbitLogins);
      const hb = await one(`INSERT INTO org (name, kind, period_config, config) VALUES ($1,'중',$2,$3) RETURNING id`, [HANBIT, JSON.stringify(HANBIT_PERIODS), JSON.stringify(HANBIT_CONFIG)]);
      const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1,$2,$3) RETURNING id`, [hb, year, semester]);
      const mem = {};
      const uid = {};
      for (const [login, name, role, duty] of HANBIT_PEOPLE) {
        const u = await user(login, name);
        uid[login] = u;
        mem[login] = await one(`INSERT INTO membership (org_id, user_id, role, duty) VALUES ($1,$2,$3,$4) RETURNING id`, [hb, u, role, duty]);
      }
      for (const [login, name, role, duty, status, temp] of HANBIT_EXTRA) {
        const u = login ? await user(login, name) : null;
        if (temp) await c.query(`UPDATE app_user SET must_change_password = TRUE WHERE id = $1`, [u]);
        mem[name] = await one(`INSERT INTO membership (org_id, user_id, role, duty, status, name) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`, [hb, u, role, duty, status, name]);
      }
      const subj = {};
      for (const [s] of HANBIT_LOADS) subj[s] = await one(`INSERT INTO subject (org_id, name) VALUES ($1,$2) RETURNING id`, [hb, s]);
      const classes = [];
      for (const no of [1, 2]) {
        const cls = await one(`INSERT INTO classroom (org_id, term_id, grade, class_no, student_count) VALUES ($1,$2,1,$3,24) RETURNING id`, [hb, term, no]);
        classes.push(cls);
        for (const [s, t, h] of HANBIT_LOADS) {
          await c.query(`INSERT INTO teaching_load (org_id, term_id, membership_id, subject_id, classroom_id, weekly_hours) VALUES ($1,$2,$3,$4,$5,$6)`, [hb, term, mem[`hanbit-t${t}`], subj[s], cls, h]);
        }
      }
      await c.query(`INSERT INTO timetable (org_id, term_id, name, created_by) VALUES ($1,$2,'시안 1',$3)`, [hb, term, mem['hanbit-admin']]);
      // 확정 시간표 하나 — 보결·특별실·출력 화면이 「확정 시간표 없음」으로 비지 않게. 반마다 15시간을 월~금 1~3교시에 놓는다.
      // 2반은 1반 차례를 5칸 밀어 같은 칸에 같은 선생님이 겹치지 않는다(가장 많은 교과 수학 5시간 = 민 칸 수).
      const startsOn = semester === 1 ? `${year}-03-01` : `${year}-09-01`;
      const tt = await one(`INSERT INTO timetable (org_id, term_id, name, status, starts_on, created_by, confirmed_at) VALUES ($1,$2,'확정본','확정',$3,$4,now()) RETURNING id`, [hb, term, startsOn, mem['hanbit-admin']]);
      const seq = [...HANBIT_LOADS].sort((a, b) => b[2] - a[2]).flatMap(([s, t, h]) => Array(h).fill([s, t]));
      for (const [ci, cls] of classes.entries()) {
        for (let i = 0; i < seq.length; i++) {
          const [s, t] = seq[(i + ci * 5) % seq.length];
          await c.query(`INSERT INTO cell (org_id, timetable_id, classroom_id, weekday, period, subject_id, membership_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [hb, tt, cls, (i % 5) + 1, Math.floor(i / 5) + 1, subj[s], mem[`hanbit-t${t}`]]);
        }
      }

      const extra = await seedExtra(c, { one, user, hb, term, mem, uid, subj, classes, seq, tt });
      const problem = PROBLEM ? await seedProblem(c, { one, hb, term, mem, subj, classes, tt }) : '';

      // 2) 솔바람 — 빈 학교(학교 관리자만)
      for (const o of (await c.query(`SELECT id FROM org WHERE name = $1`, [SOLBARAM])).rows) await wipeOrg(c, o.id);
      await clearAccounts(c, ['solbaram-admin']);
      const sb = await one(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [SOLBARAM]);
      const su = await user('solbaram-admin', '솔바람관리자');
      await c.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [sb, su]);

      // 3) 푸른솔중(겸임·전출 상대) · 총괄관리자
      const ps = await one(`INSERT INTO org (name, kind) VALUES ($1,'중') RETURNING id`, [PUREUNSOL]);
      const pa = await user('pureunsol-admin', '푸른솔관리자');
      await c.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [ps, pa]);
      await c.query(`INSERT INTO membership (org_id, user_id, role, duty, is_concurrent, concurrent_until, linked_at) VALUES ($1,$2,'교직원','전담·비교과',TRUE,(now() + interval '60 days')::date, now())`, [ps, uid['hanbit-t3']]);
      const toLine = await one(`INSERT INTO membership (org_id, user_id, role, duty, name) VALUES ($1,NULL,'교직원','전담·비교과','채소율') RETURNING id`, [ps]);
      await c.query(`INSERT INTO transfer_request (from_org, to_org, user_id, to_membership_id, created_by) VALUES ($1,$2,$3,$4,$5)`, [hb, ps, uid['hanbit-t4'], toLine, pa]);
      // 코드 링크 첫 갈래(설명서 1-3-4-a, T-1569) — 살아 있는 초대 코드가 있어야 그 화면이 뜬다. 한빛 명단엔 안 보이게 푸른솔 채소율 줄에 건다
      await c.query(`INSERT INTO invite_code (org_id, membership_id, kind, code, created_by) VALUES ($1,$2,'move_in','PS7K2QWM',$3)`, [ps, toLine, pa]);
      await seedSysadmin(c, hash);
      await c.query('COMMIT');
      console.log(`한빛중학교 되돌림(기관 id ${hb}): 교사 4 · 1학년 2반 · 시수 ${HANBIT_LOADS.length * 2}줄 · 확정본 ${2 * HANBIT_LOADS.reduce((n, l) => n + l[2], 0)}칸 / 솔바람초 비움(기관 id ${sb}): 관리자 1`);
      console.log(`덧자료: ${extra} / 푸른솔중(기관 id ${ps}): 관리자 1 · 겸임 1 · 전출 요청 1 / 총괄관리자 ${SYSADMIN_LOGIN}`);
      if (problem) console.log(problem);
      console.log(`ID: hanbit-admin · solbaram-admin · pureunsol-admin · ${SYSADMIN_LOGIN} / 비밀번호=${PW}`);
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {});
      throw e;
    } finally {
      c.release();
    }
  } finally {
    await pool.end();
  }
}

await main();
