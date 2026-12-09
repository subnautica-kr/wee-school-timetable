// 「수업 있는 사람」 SQL 조각 — 진행 학기에 시수가 있거나 담임인 소속. 명단 목록(roster.js)과 전담 목록(school.js)이 같이 쓴다.
// 별칭 m = membership 이 바깥 질의에 있어야 한다. 진행 학기 값은 상수라 자리표 없이 박는다(정적 검사 허용: 코드 상수뿐).
import { TERM_STATUS } from '../shared/codes.js';
export const HAS_LOAD_SQL = `(EXISTS (SELECT 1 FROM teaching_load tl JOIN term te ON te.id = tl.term_id AND te.status = '${TERM_STATUS.ACTIVE}' AND te.deleted_at IS NULL
                          WHERE tl.membership_id = m.id AND tl.deleted_at IS NULL AND tl.weekly_hours > 0)
                 OR EXISTS (SELECT 1 FROM classroom c JOIN term te2 ON te2.id = c.term_id AND te2.status = '${TERM_STATUS.ACTIVE}' AND te2.deleted_at IS NULL WHERE c.homeroom_membership_id = m.id AND c.deleted_at IS NULL))`;
