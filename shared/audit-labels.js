import { SUB_GRADES } from './sub-grades.js';
// 기록 탭 이름표 — 서버가 남기는 동작 이름(audit action)을 학교 사람 말로. 화면과 시험이 한 곳을 본다.
// 글은 shared/text/audit.js 의 「action」「table」「field」「value」 묶음에 있다 — 여기는 읽어 모으기만 한다(T-1318c). 동작 키의 「.」·「-」 는 문구 키에서 「_」 로 쓴다.
import { t, liveText } from './text/index.js';

const ACTION_KEYS = ['admin.reset-password', 'admin.delete-user', 'admin.demote', 'org.delete', 'org.restore', 'attendance.close', 'attendance.delete', 'attendance.edit', 'attendance.reopen', 'attendance.save', 'booking.cancel', 'booking.create', 'org.backup', 'org.concurrent-add', 'org.create', 'org.first-admin', 'org.switch', 'org.update', 'password.change', 'room_lock.create', 'room_lock.delete', 'special_room_group.create', 'special_room_group.update', 'special_room_group.delete', 'special_room_rule.create', 'special_room_rule.update', 'special_room_rule.delete', 'roster.create-line', 'roster.status', 'roster.excel', 'roster.excel-undo', 'roster.bulk-link', 'roster.concurrent-until', 'link', 'unlink', 'signup.create', 'signup.pending', 'signup.fix', 'signup.move', 'admin.lock-user', 'admin.unlock-user', 'admin.captcha', 'admin.contact', 'roster.invite', 'roster.create-account', 'roster.unlinked-release', 'roster.approve', 'roster.approve-other', 'roster.approve-reject', 'me.leave', 'transfer.request', 'transfer.approve', 'transfer.auto-approve', 'transfer.reject', 'transfer.auto-setting', 'link-request.send', 'link-request.accept', 'link-request.decline', 'link-request.withdraw', 'school-setup.school', 'school-setup.rooms', 'school-setup.roster', 'school-setup.loads', 'school-setup.loads-wide', 'school-setup.pins', 'school-setup.whole', 'pins.bulk', 'school-setup.undo', 'roster.create', 'roster.concurrent-add', 'roster.import', 'roster.lock', 'roster.reset-password', 'roster.unlock', 'roster.update', 'school.quick_start', 'small-school.save', 'soft-weights.save', 'soft-weights.tier', 'rules.save', 'org.config', 'pins.add', 'pins.remove', 'attendance.allowed', 'substitute.assign', 'substitute.cancel', 'substitute.create', 'substitute.release', 'substitute.take', 'substitute.entered', 'substitute.entered_off', 'classroom.delete', 'teaching_load.delete', 'special_room.delete', 'subject.delete', 'trash.restore', 'term.import_previous', 'term.new_semester', 'term.clear', 'term.undo_new_semester', 'membership.delete', 'board.post', 'board.reply', 'board.stage', 'board.kind', 'board.tags', 'board.group', 'board.raise', 'board.attach', 'board.edit', 'board.take-down', 'board.reply-edit', 'board.reply-take-down', 'board.attach-take-down', 'timetable.confirm', 'timetable.unconfirm', 'timetable.rename', 'timetable.edit_confirmed', 'timetable.save', 'timetable.delete', 'timetable.excel', 'timetable.excel-undo', 'archived.force_edit', 'export.settings', 'admin.error-handled'];
export const ACTION_LABEL = liveText(() => Object.fromEntries(ACTION_KEYS.map((k) => [k, t(`audit.action.${k.replaceAll('.', '_').replaceAll('-', '_')}`)])));
const TABLE_KEYS = ['special_room_group', 'special_room_rule', 'app_user', 'attendance', 'booking', 'classroom', 'delete_batch', 'special_room', 'subject', 'membership', 'month_close', 'org', 'room_lock', 'substitute', 'term', 'timetable', 'app_setting', 'error_report', 'transfer_request', 'board_post', 'pin', 'teaching_load', 'link_request'];
export const TABLE_LABEL = liveText(() => Object.fromEntries(TABLE_KEYS.map((k) => [k, t(`audit.table.${k}`)])));
const FIELD_KEYS = ['on_date', 'date', 'starts_on', 'name', 'hours', 'ym', 'role', 'status', 'grade', 'taken', 'by', 'for', 'ids', 'batch', 'classes', 'periods', 'classrooms', 'loads', 'cells', 'made', 'failed', 'from', 'cell', 'reason', 'swap', 'weekday', 'period', 'classroom_id', 'start', 'end'];
const KEY_LABEL = Object.fromEntries(FIELD_KEYS.map((k) => [k, t(`audit.field.${k}`)]));
const labelKey = (k) => KEY_LABEL[k];
const show = (v, k) => (k === 'grade' && SUB_GRADES[v] ? SUB_GRADES[v].name : v == null ? '-' : Array.isArray(v) ? t('audit.value.count', { 개수: v.length }) : typeof v === 'object' ? null : typeof v === 'boolean' ? (v ? t('audit.value.yes') : t('audit.value.no')) : String(v));

// 대상 칸 요약 — 한국어 이름이 있는 키만 「이름 값」으로. 없는 키·중첩 값이 있으면 raw=true 로 원문을 펼침에 두게 알린다.
export function summarize(obj) {
  if (obj == null || typeof obj !== 'object') return { text: '', raw: false };
  const parts = [];
  let raw = false;
  for (const [k, v] of Object.entries(obj)) {
    const lk = labelKey(k);
    const sv = show(v, k);
    if (!lk || sv == null) { raw = true; continue; }
    parts.push(`${lk} ${sv}`);
  }
  return { text: parts.join(' · '), raw };
}

// 전/후 한 줄 — 같은 항목이 둘 다 있고 값이 다르면 「맡은 사람 - → 김선생」, 한쪽만 있으면 「이전 상태 접수」·그냥 「등급 …」.
export function summarizeChange(before, after) {
  const b = before && typeof before === 'object' ? before : {};
  const a = after && typeof after === 'object' ? after : {};
  const parts = [];
  let raw = false;
  for (const k of [...Object.keys(b), ...Object.keys(a).filter((x) => !(x in b))]) {
    const lk = labelKey(k);
    const sb = k in b ? show(b[k], k) : undefined;
    const sa = k in a ? show(a[k], k) : undefined;
    if (!lk || sb === null || sa === null) { raw = true; continue; }
    if (sb !== undefined && sa !== undefined) parts.push(sb === sa ? `${lk} ${sa}` : `${lk} ${sb} → ${sa}`);
    else if (sa !== undefined) parts.push(`${lk} ${sa}`);
    else parts.push(t('audit.value.before', { 이름: lk, 값: sb }));
  }
  return { text: parts.join(' · '), raw };
}
