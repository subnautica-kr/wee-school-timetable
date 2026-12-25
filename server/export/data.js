// 시간표 → 출력용 표(시트). 세 출력(PDF·엑셀·HWPX)이 같은 시트를 읽는다.
// 시트: { title, header: [칸...], rows: [[칸...]] } · 칸: { text, kind: null|'changche'|'specialist', shade: bool }
import { loadConfig } from '../orgConfig.js';
import { t } from '../../shared/text/index.js';

export async function loadSheetData(pool, orgId, ttId) {
  const q = async (sql, p) => (await pool.query(sql, p)).rows;
  const tt = (await q(`SELECT id, term_id, name, status, starts_on FROM timetable WHERE id = $1 AND org_id = $2 AND deleted_at IS NULL`, [ttId, orgId]))[0];
  if (!tt) return null;
  const cells = await q(`SELECT classroom_id, weekday, period, subject_id, membership_id, second_membership_id, special_room_id FROM cell WHERE org_id = $1 AND timetable_id = $2 AND deleted_at IS NULL`, [orgId, tt.id]);
  // 칸이 가리키는 선생님·반은 지운 것도 읽는다(옛 시간표를 받을 때 이름이 비거나 반이 빠지지 않게)
  const mIds = [...new Set(cells.flatMap((c) => [c.membership_id, c.second_membership_id]).filter((x) => x != null))];
  const cIds = [...new Set(cells.map((c) => c.classroom_id).filter((x) => x != null))];
  return {
    tt,
    cells,
    classrooms: await q(`SELECT id, grade, class_no FROM classroom WHERE org_id = $1 AND term_id = $2 AND (deleted_at IS NULL OR id = ANY($3::bigint[])) ORDER BY grade, class_no`, [orgId, tt.term_id, cIds]),
    subjects: await q(`SELECT id, name, short_name FROM subject WHERE org_id = $1`, [orgId]),
    teachers: await q(`SELECT m.id, m.name, m.duty FROM membership m WHERE m.org_id = $1 AND (m.deleted_at IS NULL OR m.id = ANY($2::bigint[])) AND m.role <> '시스템관리자'`, [orgId, mIds]), // 문구-예외: 저장 값
    rooms: await q(`SELECT id, name FROM special_room WHERE org_id = $1`, [orgId]),
    weekdays: sheetWeekdays((await loadConfig(pool, orgId)).weekdays, cells),
    periodConfig: (await q(`SELECT period_config FROM org WHERE id = $1`, [orgId]))[0]?.period_config ?? {},
  };
}

const EXTRA_DAYS = ['토', '일']; // 문구-예외: 설정에 없는 요일 칸을 머리에 붙일 때 글자
// 요일 머리 = 지금 설정과 칸에 든 가장 큰 weekday 중 긴 쪽(설정이 바뀐 뒤에도 옛 칸이 안 사라진다)
export function sheetWeekdays(cfgDays, cells) {
  const days = [...cfgDays];
  const max = cells.reduce((m, c) => Math.max(m, c.weekday || 0), 0);
  while (days.length < max) days.push(EXTRA_DAYS[days.length - 5] ?? String(days.length + 1));
  return days;
}

export { buildSheets, classSheet, teacherSheet, roomSheet } from '../../shared/sheetCalc.js'; // 계산은 shared 한 곳 — 화면(자동 생성 결과)도 같은 함수

const TT_CONFIRMED = '확정'; // 문구-예외: 저장 값
export const sheetsTitle = (d) => `${d.tt.name}${d.tt.status === TT_CONFIRMED ? '' : t('output.file.draft')}`;
