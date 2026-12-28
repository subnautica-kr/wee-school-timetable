// 보결 「기록」 줄 만들기 — 한 곳(T-1823). 화면 길(GET /substitutes/record)과 다음 판의 엑셀 길이 둘 다 이 함수로 줄을 만든다.
// 사유 글(reason_enc)은 아예 고르지 않는다(구분 reason_kind 만). LIMIT 없음 — 줄이 조용히 잘리지 않는다.
// 교과는 저장하지 않고 읽을 때 그 날 적용 확정본에서 붙인다 · 확정본이 없으면 빈칸(줄은 안 빠뜨림).
import { appliedTimetable } from '../applied.js';
import { SUBSTITUTE_STATUS } from '../../shared/codes.js';
import { t } from '../../shared/text/index.js';
import { makeXlsx } from './xlsx.js';

export const MAX_DAYS = 366;
const weekdayOf = (d) => ((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

// 기간이 맞는지(시작 ≤ 끝 · 폭 366일 이하)
export const rangeOk = (from, to) => { const n = daysBetween(from, to); return n >= 0 && n < MAX_DAYS; };

// opts: { from, to, open, cancelled, hideEntered, who } — from·to 는 'YYYY-MM-DD'
export async function recordRows(pool, orgId, opts) {
  const { from, to, open = false, cancelled = false, hideEntered = false, who = null } = opts;
  const statuses = [SUBSTITUTE_STATUS.TAKEN];
  if (open) statuses.push(SUBSTITUTE_STATUS.OPEN);
  if (cancelled) statuses.push(SUBSTITUTE_STATUS.CANCELLED);
  const { rows } = await pool.query(
    `SELECT s.id, to_char(s.on_date,'YYYY-MM-DD') AS on_date, s.period, s.classroom_id, c.grade, c.class_no, s.reason_kind, s.status,
            s.absent_membership_id, am.name AS absent_name, s.taken_membership_id, COALESCE(tm.name, s.taken_outside_name) AS taken_name, s.entered_at
       FROM substitute s
       LEFT JOIN classroom c ON c.id = s.classroom_id
       JOIN membership am ON am.id = s.absent_membership_id
       LEFT JOIN membership tm ON tm.id = s.taken_membership_id
      WHERE s.org_id = $1 AND s.deleted_at IS NULL AND s.on_date >= $2::date AND s.on_date <= $3::date AND s.status = ANY($4::text[])
        AND ($5::boolean IS NOT TRUE OR s.entered_at IS NULL)
        AND ($6::text IS NULL OR am.name = $6 OR COALESCE(tm.name, s.taken_outside_name) = $6)
      ORDER BY s.on_date, s.period, s.id`,
    [orgId, from, to, statuses, hideEntered, who || null]);

  // 교과 — 날짜마다 적용 확정본을 고르고, 칸은 확정본마다 한 번만 읽는다
  const ttOfDate = new Map();
  for (const d of new Set(rows.map((x) => x.on_date))) ttOfDate.set(d, (await appliedTimetable(pool, orgId, d))?.id ?? null);
  const subjects = new Map();
  for (const tid of new Set([...ttOfDate.values()].filter((x) => x != null))) {
    const m = new Map();
    for (const c of (await pool.query(
      `SELECT c.classroom_id, c.weekday, c.period, sj.name FROM cell c LEFT JOIN subject sj ON sj.id = c.subject_id
        WHERE c.org_id = $1 AND c.timetable_id = $2 AND c.deleted_at IS NULL`, [orgId, tid])).rows) m.set(`${c.classroom_id}:${c.weekday}:${c.period}`, c.name);
    subjects.set(tid, m);
  }
  return rows.map((x) => {
    const tid = ttOfDate.get(x.on_date);
    const subject = tid != null && x.classroom_id ? subjects.get(tid)?.get(`${x.classroom_id}:${weekdayOf(x.on_date)}:${x.period}`) ?? null : null;
    return {
      id: Number(x.id), on_date: x.on_date, period: x.period, grade: x.grade ?? null, class_no: x.class_no ?? null, subject,
      absent_name: x.absent_name, taken_name: x.taken_name ?? null, status: x.status, reason_kind: x.reason_kind ?? null,
      entered: x.entered_at != null, entered_at: x.entered_at ? new Date(x.entered_at).toISOString() : null,
    };
  });
}

// 엑셀 — recordRows 가 만든 줄을 그대로 옮긴다(거르기는 그 안 · 여기선 줄을 더하거나 빼지 않는다). 사람이 볼 여덟 열만 · id 등 속 값 없음.
const SUB_REC_COLS = ['date', 'period', 'class', 'subject', 'absent', 'taken', 'status', 'entered'];
export async function recordXlsx(rows) {
  const K = (k) => t(`operations.sub_rec.xlsx_${k}`);
  const cell = (text) => ({ text: String(text ?? '') });
  const header = SUB_REC_COLS.map((c) => cell(K(c)));
  const body = rows.map((x) => [
    x.on_date, x.period, x.grade != null && x.class_no != null ? t('operations.sub_rec.xlsx_class_label', { 학년: x.grade, 반: x.class_no }) : '',
    x.subject, x.absent_name, x.taken_name, x.status, x.entered ? K('entered_yes') : '',
  ].map(cell));
  return makeXlsx([{ title: K('sheet'), header, rows: body }], {}, K('sheet'), 20);
}
