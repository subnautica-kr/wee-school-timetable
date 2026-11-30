import { can } from './permissions.js';

// 시안(확정 전 시간표)은 고칠 수 있는 역할(관리자)에게만 보인다. 교직원·보기만은 확정본뿐 — 서버에서 거른다(T-1342).
export const seesDrafts = (req) => can(req.session.role, 'timetable.edit');
// SQL 조각: 시안을 못 보는 역할이면 확정본만. col 은 timetable 의 status 열.
export const draftSql = (req, col = 'status') => (seesDrafts(req) ? '' : ` AND ${col} = '확정'`); // 문구-예외: 저장 값
