// 로컬 화면 판용 씨앗 한 벌 — 같은 출발점에서 화면을 보게 한다.
//   [DATABASE_URL=postgres://...@localhost/...] node scripts/seed-screen.js
// 1) 「한빛중학교」를 처음 꼴로 되돌린다(지우고 다시 심음): 학교 관리자 hanbit-admin · 교사 4 · 1학년 2반 · 시수 8줄 · 특별실 0
//    · 시안 1(빈 것) + 확정 시간표 「확정본」(학기 첫날부터 적용) · 보결·특별실·근태 스위치 켬(설명서 9장 사진이 기본 탭으로 안 찍히게, T-1519)
// 2) 「솔바람초」를 빈 학교로 둔다(이미 있으면 비움): 학교 관리자 solbaram-admin 하나뿐 · 반·선생님·시수표 0
// 계정 비밀번호는 둘 다 Sample-4cha! (고정 — 로컬 전용). 이름은 전부 지어낸 것.
// 🔴 안전줄: DATABASE_URL 의 호스트가 localhost·127.0.0.1 이 아니면 아무것도 안 하고 exit 1(운영 주소 거부).
import argon2 from 'argon2';
import { createPool, databaseUrl } from '../server/db.js';
import { migrate } from '../server/migrate.js';

const PW = 'Sample-4cha!';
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
const HANBIT_PEOPLE = [
  ['hanbit-admin', '한빛관리자', '기관관리자', null],
  ['hanbit-t1', '문이슬', '교직원', '담임'],
  ['hanbit-t2', '나라온', '교직원', '담임'],
  ['hanbit-t3', '서하람', '교직원', '전담·비교과'],
  ['hanbit-t4', '채소율', '교직원', '전담·비교과'],
];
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
      const hanbitLogins = HANBIT_PEOPLE.map((p) => p[0]);
      for (const o of (await c.query(`SELECT id FROM org WHERE name = $1`, [HANBIT])).rows) await wipeOrg(c, o.id);
      await clearAccounts(c, hanbitLogins);
      const hb = await one(`INSERT INTO org (name, kind, period_config, config) VALUES ($1,'중',$2,$3) RETURNING id`, [HANBIT, JSON.stringify(HANBIT_PERIODS), JSON.stringify(HANBIT_CONFIG)]);
      const term = await one(`INSERT INTO term (org_id, year, semester) VALUES ($1,$2,$3) RETURNING id`, [hb, year, semester]);
      const mem = {};
      for (const [login, name, role, duty] of HANBIT_PEOPLE) {
        const u = await user(login, name);
        mem[login] = await one(`INSERT INTO membership (org_id, user_id, role, duty) VALUES ($1,$2,$3,$4) RETURNING id`, [hb, u, role, duty]);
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

      // 2) 솔바람 — 빈 학교(학교 관리자만)
      for (const o of (await c.query(`SELECT id FROM org WHERE name = $1`, [SOLBARAM])).rows) await wipeOrg(c, o.id);
      await clearAccounts(c, ['solbaram-admin']);
      const sb = await one(`INSERT INTO org (name, kind) VALUES ($1,'초') RETURNING id`, [SOLBARAM]);
      const su = await user('solbaram-admin', '솔바람관리자');
      await c.query(`INSERT INTO membership (org_id, user_id, role) VALUES ($1,$2,'기관관리자')`, [sb, su]);
      await c.query('COMMIT');
      console.log(`한빛중학교 되돌림(기관 id ${hb}): 교사 4 · 1학년 2반 · 시수 ${HANBIT_LOADS.length * 2}줄 · 특별실 0 · 확정본 ${2 * HANBIT_LOADS.reduce((n, l) => n + l[2], 0)}칸 / 솔바람초 비움(기관 id ${sb}): 관리자 1`);
      console.log(`ID: hanbit-admin · solbaram-admin / 비밀번호=${PW}`);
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
