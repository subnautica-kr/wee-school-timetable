import { can } from './permissions.js';
import { TIMETABLE_STATUS } from '../shared/codes.js';

// 시안(확정 전 시간표)은 고칠 수 있는 역할(관리자)에게만 보인다. 교직원·보기만은 확정본뿐 — 서버에서 거른다(T-1342).
export const seesDrafts = (req) => can(req.session.role, 'timetable.edit');
// SQL 에는 `AND ($n::boolean OR status = $m)` 를 쓰고 이 두 값을 그 자리에 펼쳐 넘긴다: [시안을 보나, 확정 상수].
export const draftParams = (req) => [seesDrafts(req), TIMETABLE_STATUS.CONFIRMED];
