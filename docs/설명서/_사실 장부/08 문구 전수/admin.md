# 문구 전수 — admin (337줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `admin.err.bad_input` | 입력을 확인해 주세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:5 | server/adminAccounts.js:26 · server/app.js:70 · server/routes/admin.js:94 외 7 |
| `admin.err.not_found` | 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:6 | server/adminAccounts.js:27 · server/app.js:175 · server/guard.js:20 외 4 |
| `admin.err.lock_self` | 자기 자신의 계정은 잠글 수 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:7 | server/adminAccounts.js:131 |
| `admin.err.last_admin_warn` | 이 일을 하면 「{학교}」에 로그인할 수 있는 기관 관리자가 한 명도 없게 돼요. 그래도 진행할까요? 이후에는 새 관리자를 세워야 해요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:8 | server/routes/admin.js:221 |
| `admin.err.lock_last_sys` | 마지막 총괄관리자 계정은 잠글 수 없어요. 먼저 다른 총괄관리자를 세워 주세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:9 | server/adminAccounts.js:138 |
| `admin.err.org_dup` | 같은 이름의 기관이 이미 있어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:10 | server/routes/admin.js:97 · server/routes/admin.js:118 |
| `admin.err.top_org_fixed` | 상위 기관 자신은 중지하거나 종류를 바꿀 수 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:11 | server/routes/admin.js:115 |
| `admin.err.bad_input_id` | 입력을 확인해 주세요(아이디에는 공백·따옴표·슬래시를 쓸 수 없어요) | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:12 | server/routes/admin.js:156 |
| `admin.err.no_account` | 그 아이디의 계정이 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:13 | server/routes/admin.js:187 |
| `admin.err.first_admin_existing` | 이미 있는 계정이에요 — 「{아이디}」({이름} · 소속: {소속}). 이 계정을 「{학교}」 관리자로 세울까요? 비밀번호는 그대로예요. | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:14 | server/routes/admin.js:165 |
| `admin.err.no_org_yet` | 소속 없음 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:15 | server/routes/admin.js:164 |
| `admin.err.restore_name_taken` | 같은 이름의 학교가 이미 있어서 되살릴 수 없어요. 먼저 그쪽 이름을 바꾸세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:16 | server/routes/admin.js:294 |
| `admin.err.restore_login_taken` | 지운 뒤 같은 아이디로 새 계정이 생겨서 되살릴 수 없어요: {아이디} | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:17 | server/routes/admin.js:302 |
| `admin.err.suspend_first` | 먼저 중지하세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:18 | server/routes/admin.js:237 |
| `admin.err.active_org` | 사용 중인 기관은 지울 수 없어요. 먼저 중지하세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:19 | server/routes/admin.js:252 |
| `admin.err.delete_self` | 자기 자신은 지울 수 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:20 | server/routes/admin.js:344 |
| `admin.err.delete_last_sys` | 마지막 총괄관리자는 지울 수 없어요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:21 | server/routes/admin.js:346 |
| `admin.err.confirm_login` | 확인 글자가 달라요. 아이디 「{아이디}」(을/를) 그대로 입력해 주세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:22 | server/routes/admin.js:349 |
| `admin.err.clear_input` | 단계와 확인 글자(학기 이름)를 보내 주세요 | 총괄관리자 화면 › 계정 관리 영역 › 서버가 거절할 때 | shared/text/admin.js:23 | server/routes/trash.js:94 |
| `admin.accounts.title` | 계정 관리 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:27 | web/src/admin/AdminAccounts.jsx:50 |
| `admin.accounts.unlinked_title` | 소속 없는 계정 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:28 | web/src/admin/AdminAccounts.jsx:54 |
| `admin.accounts.unlinked_none` | 소속 없는 계정이 없어요. | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:29 | web/src/admin/AdminAccounts.jsx:55 |
| `admin.accounts.col_name` | 이름 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:30 | web/src/admin/AdminAccounts.jsx:59 |
| `admin.accounts.col_login` | 아이디 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:31 | web/src/admin/AdminAccounts.jsx:59 |
| `admin.accounts.col_signed` | 가입한 때 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:32 | web/src/admin/AdminAccounts.jsx:60 |
| `admin.accounts.col_cleanup` | 정리 예정일 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:33 | web/src/admin/AdminAccounts.jsx:60 |
| `admin.accounts.col_status` | 상태 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:34 | web/src/admin/AdminAccounts.jsx:61 |
| `admin.accounts.cleanup_none` | 정리 대상 아님 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:35 | web/src/admin/AdminAccounts.jsx:69 |
| `admin.accounts.status_locked` | 잠김 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:36 | web/src/admin/AdminAccounts.jsx:70 |
| `admin.accounts.status_use` | 정상 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:37 | web/src/admin/AdminAccounts.jsx:70 |
| `admin.accounts.lock` | 잠그기 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:38 | web/src/admin/AdminAccounts.jsx:71 |
| `admin.accounts.unlock` | 잠금 해제 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:39 | web/src/admin/AdminAccounts.jsx:71 |
| `admin.accounts.lock_ask` | {아이디} 계정을 잠글까요? 지금 로그인해 있어도 바로 끊겨요. | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:40 | web/src/admin/AdminAccounts.jsx:41 |
| `admin.accounts.no_admin_title` | 기관 관리자 없는 학교 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:41 | web/src/admin/AdminAccounts.jsx:79 |
| `admin.accounts.no_admin_none` | 모든 학교에 기관 관리자가 있어요. | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:42 | web/src/admin/AdminAccounts.jsx:80 |
| `admin.accounts.no_admin_users` | 소속 {수}명 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:43 | web/src/admin/AdminAccounts.jsx:85 |
| `admin.accounts.watch_title` | 가입 감시 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:44 | web/src/admin/AdminAccounts.jsx:91 |
| `admin.accounts.watch_suspicious` | 의심스러운 가입 수: 최근 하루 {수}건 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:45 | web/src/admin/AdminAccounts.jsx:94 |
| `admin.accounts.watch_detail` | 한 곳에서 {횟수}번 이상 시도한 곳 {곳}군데 · 가입 시도 전체 {전체}건 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:46 | web/src/admin/AdminAccounts.jsx:95 |
| `admin.accounts.captcha_label` | 가입 때 캡차(사람 확인) 요구 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:47 | web/src/admin/AdminAccounts.jsx:96 |
| `admin.accounts.captcha_note` | 켜면 가입 화면에 간단한 셈 문제가 나와요 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:48 | web/src/admin/AdminAccounts.jsx:96 |
| `admin.accounts.contact_title` | 총괄관리자 연락처 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:49 | web/src/admin/AdminAccounts.jsx:100 |
| `admin.accounts.contact_label` | 연락처 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:50 | web/src/admin/AdminAccounts.jsx:103 |
| `admin.accounts.contact_hint` | 승인을 기다리는 선생님 화면에 보여요. 비워 두면 안 보여요. | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:51 | web/src/admin/AdminAccounts.jsx:103 |
| `admin.accounts.contact_save` | 저장 | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:52 | web/src/admin/AdminAccounts.jsx:104 |
| `admin.accounts.contact_saved` | 연락처를 저장했어요. | 총괄관리자 화면 › 학교 관리 탭 › 계정 관리 영역(소속 없는 계정 · 학교 · 가입 감시 · 연락처) | shared/text/admin.js:53 | web/src/admin/AdminAccounts.jsx:45 |
| `admin.audit.detail` | 자세히 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:57 | web/src/admin/AuditLog.jsx:59 |
| `admin.audit.action_code` | 동작 코드 {동작} | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:58 | web/src/admin/AuditLog.jsx:9 |
| `admin.audit.row_no` |  · 번호 {번호} | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:59 | web/src/admin/AuditLog.jsx:10 |
| `admin.audit.before` | 전 {값} | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:60 | web/src/admin/AuditLog.jsx:11 |
| `admin.audit.after` | 후 {값} | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:61 | web/src/admin/AuditLog.jsx:12 |
| `admin.audit.org` | 기관 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:62 | web/src/admin/AuditLog.jsx:71 |
| `admin.audit.from` | 부터 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:63 | web/src/admin/AuditLog.jsx:74 |
| `admin.audit.to` | 까지 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:64 | web/src/admin/AuditLog.jsx:75 |
| `admin.audit.who_label` | 사람(이름) | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:65 | web/src/admin/AuditLog.jsx:76 |
| `admin.audit.action_label` | 동작(영문 앞글자) | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:66 | web/src/admin/AuditLog.jsx:77 |
| `admin.audit.action_ph` | 예: roster | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:67 | web/src/admin/AuditLog.jsx:77 |
| `admin.audit.action_hint` | 명단=roster · 시간표=timetable · {낱말:근태}=attendance · {낱말:보결}=substitute | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:68 | web/src/admin/AuditLog.jsx:77 |
| `admin.audit.find` | 찾기 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:69 | web/src/admin/AuditLog.jsx:78 |
| `admin.audit.col_time` | 시각 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:70 | web/src/admin/AuditLog.jsx:83 |
| `admin.audit.col_who` | 누가 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:71 | web/src/admin/AuditLog.jsx:83 |
| `admin.audit.col_what` | 무엇 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:72 | web/src/admin/AuditLog.jsx:83 |
| `admin.audit.col_target` | 대상 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:73 | web/src/admin/AuditLog.jsx:83 |
| `admin.audit.unknown_action` | 기록된 동작 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:74 | web/src/admin/AuditLog.jsx:89 |
| `admin.audit.none` | 기록이 없어요 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:75 | web/src/admin/AuditLog.jsx:93 |
| `admin.audit.more` | 더 보기 | 기록 탭 › 감사 로그 목록·찾기 칸 › 기록을 찾아 볼 때 | shared/text/admin.js:76 | web/src/admin/AuditLog.jsx:97 |
| `admin.errors.no_label` | 기록 번호 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:80 | web/src/admin/ErrorReports.jsx:99 |
| `admin.errors.no_ph` | 예: 123 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:81 | web/src/admin/ErrorReports.jsx:99 |
| `admin.errors.open` | 열기 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:82 | web/src/admin/ErrorReports.jsx:100 |
| `admin.errors.recent` | 최근 오류 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:83 | web/src/admin/ErrorReports.jsx:104 |
| `admin.errors.col_no` | 번호 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:84 | web/src/admin/ErrorReports.jsx:76 · web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.col_time` | 시각 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:85 | web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.col_org` | 학교 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:86 | web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.col_screen` | 화면 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:87 | web/src/admin/ErrorReports.jsx:106 · web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.col_message` | 내용 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:88 | web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.none` | 아직 받은 오류 기록이 없어요. 기록은 90일 지나면 저절로 지워져요 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:89 | web/src/admin/ErrorReports.jsx:127 |
| `admin.errors.more` | 더 보기 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:90 | web/src/admin/ErrorReports.jsx:131 |
| `admin.errors.back` | 목록으로 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:91 | web/src/admin/ErrorReports.jsx:75 |
| `admin.errors.f_org` | 학교 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:92 | web/src/admin/ErrorReports.jsx:81 |
| `admin.errors.f_screen` | 화면 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:93 | web/src/admin/ErrorReports.jsx:83 |
| `admin.errors.f_version` | 버전 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:94 | web/src/admin/ErrorReports.jsx:84 |
| `admin.errors.f_time` | 시각 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:95 | web/src/admin/ErrorReports.jsx:82 |
| `admin.errors.f_post` | 도움·요청 글 번호 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:96 | web/src/admin/ErrorReports.jsx:85 |
| `admin.errors.f_message` | 내용 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:97 | web/src/admin/ErrorReports.jsx:86 |
| `admin.errors.f_stack` | 오류가 난 자리 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:98 | web/src/admin/ErrorReports.jsx:87 |
| `admin.errors.f_recent` | 그 전에 한 일 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:99 | web/src/admin/ErrorReports.jsx:88 |
| `admin.errors.f_ua` | 기기·브라우저 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:100 | web/src/admin/ErrorReports.jsx:89 |
| `admin.errors.bad_no` | 기록 번호는 숫자로 적어 주세요 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:101 | web/src/admin/ErrorReports.jsx:55 |
| `admin.errors.none_one` | 그 번호의 오류 기록이 없어요 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:102 | web/src/admin/ErrorReports.jsx:59 |
| `admin.errors.retry` | 다시 불러오기 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:103 | web/src/admin/ErrorReports.jsx:96 |
| `admin.errors.opening` | 여는 중… | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:104 | (grep 0건) |
| `admin.errors.f_screen_all` | 모든 화면 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:105 | web/src/admin/ErrorReports.jsx:106 |
| `admin.errors.f_days` | 기간 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:106 | web/src/admin/ErrorReports.jsx:107 |
| `admin.errors.days_all` | 전체 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:107 | (grep 0건) |
| `admin.errors.days_1` | 하루 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:108 | (grep 0건) |
| `admin.errors.days_7` | 일주일 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:109 | (grep 0건) |
| `admin.errors.days_30` | 한 달 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:110 | (grep 0건) |
| `admin.errors.none_filtered` | 고른 화면·기간에 맞는 오류 기록이 없어요 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:111 | web/src/admin/ErrorReports.jsx:127 |
| `admin.errors.show_handled` | 처리한 것도 보기 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:112 | web/src/admin/ErrorReports.jsx:110 |
| `admin.errors.col_handled` | 처리 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:113 | web/src/admin/ErrorReports.jsx:113 |
| `admin.errors.mark_handled` | 처리함 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:114 | web/src/admin/ErrorReports.jsx:78 · web/src/admin/ErrorReports.jsx:123 |
| `admin.errors.unmark_handled` | 되돌리기 | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:115 | web/src/admin/ErrorReports.jsx:78 · web/src/admin/ErrorReports.jsx:123 |
| `admin.errors.handled_on` | 처리함 · {때} | 오류 기록 탭 › 번호로 열기·최근 목록·한 건 자세히 › 선생님이 알려 준 오류를 볼 때 | shared/text/admin.js:116 | web/src/admin/ErrorReports.jsx:79 |
| `admin.backup.failed` | 내려받지 못했어요 | 내 정보 탭 › 학교 자료 내려받기 단추 › 백업 파일을 받을 때 | shared/text/admin.js:120 | web/src/admin/BackupButton.jsx:17 |
| `admin.backup.button` | 학교 자료 내려받기(보관용 파일) | 내 정보 탭 › 학교 자료 내려받기 단추 › 백업 파일을 받을 때 | shared/text/admin.js:121 | web/src/admin/BackupButton.jsx:25 |
| `admin.backup.note` | 보관용 파일이에요. 화면에서 다시 넣는 기능은 없어요. 비밀번호는 담기지 않아요. | 내 정보 탭 › 학교 자료 내려받기 단추 › 백업 파일을 받을 때 | shared/text/admin.js:122 | web/src/admin/BackupButton.jsx:26 |
| `admin.password.mismatch` | 새 비밀번호 두 칸이 달라요 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:126 | web/src/admin/ChangePassword.jsx:18 |
| `admin.password.changed` | 바꿨어요. 다른 기기의 로그인은 끊겨요. | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:127 | web/src/admin/ChangePassword.jsx:23 |
| `admin.password.others_done` | 다른 기기의 로그인을 끊었어요 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:128 | web/src/admin/ChangePassword.jsx:36 |
| `admin.password.forced_lead` | 첫 로그인이에요. 새 비밀번호로 바꿔야 다른 화면이 열려요. (8자 이상, 흔한 비밀번호는 안 돼요) | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:129 | web/src/admin/ChangePassword.jsx:48 |
| `admin.password.temp_label` | 임시 비밀번호 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:130 | web/src/admin/ChangePassword.jsx:49 |
| `admin.password.current_label` | 현재 비밀번호 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:131 | web/src/admin/ChangePassword.jsx:49 |
| `admin.password.new_label` | 새 비밀번호 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:132 | web/src/admin/ChangePassword.jsx:50 |
| `admin.password.again_label` | 새 비밀번호 한 번 더 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:133 | web/src/admin/ChangePassword.jsx:51 |
| `admin.password.submit` | 비밀번호 바꾸기 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:134 | web/src/admin/ChangePassword.jsx:53 |
| `admin.password.others_lead` | 다른 기기(폰·다른 PC)에 로그인된 것을 끊어요. | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:135 | web/src/admin/ChangePassword.jsx:56 |
| `admin.password.others_button` | 다른 기기 로그인 끊기 | 내 정보 탭·첫 로그인 › 비밀번호 바꾸기 창 › 바꾸거나 다른 기기를 끊을 때 | shared/text/admin.js:136 | web/src/admin/ChangePassword.jsx:57 |
| `admin.trash.restored` | 「{이름}」(을/를) 되살렸어요. 열려 있는 다른 화면은 다시 열면 반영돼요. | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:140 | web/src/admin/TrashBox.jsx:8 |
| `admin.trash.title` | 지운 것 보관함 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:141 | web/src/admin/TrashBox.jsx:27 |
| `admin.trash.lead` | 반·선생님 소속·{낱말:교과}·{낱말:특별실}·시간표를 지우거나 학기를 비우면 여기에 한 묶음으로 남아요. 「되살리기」를 누르면 딸려 사라졌던 것까지 함께 돌아와요. 같은 이름이 이미 다시 생겼으면 되살릴 수 없고, 이유가 나와요. | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:142 | web/src/admin/TrashBox.jsx:28 |
| `admin.trash.none` | 지운 것이 없어요. | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:143 | web/src/admin/TrashBox.jsx:30 |
| `admin.trash.col_when` | 언제 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:144 | web/src/admin/TrashBox.jsx:34 |
| `admin.trash.col_what` | 무엇 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:145 | web/src/admin/TrashBox.jsx:34 |
| `admin.trash.col_effects` | 함께 사라진 것 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:146 | web/src/admin/TrashBox.jsx:34 |
| `admin.trash.restored_badge` | 되살림 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:147 | web/src/admin/TrashBox.jsx:41 |
| `admin.trash.partial_badge` | 일부 되살림 — 다시 누르면 마저 살아나요 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:148 | web/src/admin/TrashBox.jsx:41 |
| `admin.trash.restore` | 되살리기 | 기관 관리 › 지운 것 보관함 › 지운 묶음을 보고 되살릴 때 | shared/text/admin.js:149 | web/src/admin/TrashBox.jsx:41 |
| `admin.version.title` | 업데이트 내역 | 내 정보 탭 › 업데이트 내역 줄 › 새 버전을 알릴 때 | shared/text/admin.js:153 | web/src/admin/VersionHistory.jsx:47 |
| `admin.version.new_badge` | 새 기능이 있어요 | 내 정보 탭 › 업데이트 내역 줄 › 새 버전을 알릴 때 | shared/text/admin.js:154 | web/src/admin/VersionHistory.jsx:47 |
| `admin.csv.head` | 이름,아이디,임시 비밀번호 | 명단 · 기관 관리 › 임시 비밀번호 목록 내려받기 › CSV 첫 줄을 쓸 때 | shared/text/admin.js:158 | web/src/admin/csv.js:6 |
| `admin.orgs.title` | 기관 관리 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:162 | web/src/admin/AdminOrgs.jsx:122 |
| `admin.orgs.temp_first` | {기관} 첫 관리자 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:163 | (grep 0건) |
| `admin.orgs.temp_conc` | {기관} 겸임 소속 추가 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:164 | (grep 0건) |
| `admin.orgs.temp_reset` | {기관} 비밀번호 초기화 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:165 | (grep 0건) |
| `admin.orgs.delete_org_title` | 「{기관}」 기관 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:166 | (grep 0건) |
| `admin.orgs.delete_org_type` | 기관 이름 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:167 | web/src/admin/AdminOrgs.jsx:94 |
| `admin.orgs.delete_org_yes` | 기관 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:168 | web/src/admin/AdminOrgs.jsx:94 |
| `admin.orgs.delete_org_lead` | 이곳과 안의 자료(반·학기·시간표 등)를 지워요. 아래 「지운 학교」에서 되살릴 수 있지만, 닫힌 초대 코드·요청은 다시 열리지 않아요. 꼭 필요한 경우만 지우세요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:169 | web/src/admin/AdminOrgs.jsx:95 |
| `admin.orgs.first_existing_yes` | 관리자로 세우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:170 | web/src/admin/AdminOrgs.jsx:65 |
| `admin.orgs.deleted_title` | 지운 학교 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:171 | web/src/admin/AdminOrgs.jsx:162 |
| `admin.orgs.deleted_none` | 지운 학교가 없어요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:172 | web/src/admin/AdminOrgs.jsx:163 |
| `admin.orgs.col_deleted_at` | 지운 때 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:173 | web/src/admin/AdminOrgs.jsx:166 |
| `admin.orgs.col_deleted_accounts` | 같이 지운 계정 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:174 | web/src/admin/AdminOrgs.jsx:166 |
| `admin.orgs.restore_button` | 되살리기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:175 | web/src/admin/AdminOrgs.jsx:173 |
| `admin.orgs.restore_ask` | 「{학교}」(을/를) 되살릴까요? 같이 지운 자료와 계정이 돌아오고, 「중지」 상태로 돌아와요. 닫힌 초대 코드·요청은 다시 열리지 않아요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:176 | web/src/admin/AdminOrgs.jsx:100 |
| `admin.orgs.restore_yes` | 되살리기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:177 | web/src/admin/AdminOrgs.jsx:100 |
| `admin.orgs.restore_done` | 「{학교}」(을/를) 되살렸어요(계정 {계정}개). 쓰려면 「사용으로」를 누르세요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:178 | web/src/admin/AdminOrgs.jsx:103 |
| `admin.orgs.delete_user_title` | 계정 「{아이디}」 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:179 | web/src/admin/AdminOrgs.jsx:22 |
| `admin.orgs.delete_user_type` | 아이디 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:180 | web/src/admin/AdminOrgs.jsx:111 |
| `admin.orgs.delete_user_yes` | 계정 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:181 | web/src/admin/AdminOrgs.jsx:111 |
| `admin.orgs.delete_user_lead` | {이름}님의 계정을 지워요. 되살리기는 없어요. 관리자 자리만 비우려면 「관리자에서 빼기」를 쓰세요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:182 | web/src/admin/AdminOrgs.jsx:23 |
| `admin.orgs.name_label` | 기관 이름 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:183 | web/src/admin/AdminOrgs.jsx:127 |
| `admin.orgs.ilgoa_label` | 아이좋아 표기(선택) | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:184 | web/src/admin/AdminOrgs.jsx:128 |
| `admin.orgs.ilgoa_hint` | 나이스·아이좋아 문서에 적힌 학교 이름 그대로. 올린 파일과 이름을 맞출 때만 써요 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:185 | web/src/admin/AdminOrgs.jsx:128 |
| `admin.orgs.code_label` | 기관 코드(선택) | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:186 | web/src/admin/AdminOrgs.jsx:129 |
| `admin.orgs.kind_label` | 종류 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:187 | web/src/admin/AdminOrgs.jsx:130 |
| `admin.orgs.register` | 기관 등록 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:188 | web/src/admin/AdminOrgs.jsx:131 |
| `admin.orgs.col_org` | 기관 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:189 | web/src/admin/AdminOrgs.jsx:136 · web/src/admin/AdminOrgs.jsx:166 |
| `admin.orgs.col_admins` | 관리자 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:190 | web/src/admin/AdminOrgs.jsx:136 |
| `admin.orgs.col_users` | 계정 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:191 | web/src/admin/AdminOrgs.jsx:136 |
| `admin.orgs.col_last` | 마지막 활동 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:192 | web/src/admin/AdminOrgs.jsx:136 |
| `admin.orgs.col_status` | 상태 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:193 | web/src/admin/AdminOrgs.jsx:136 |
| `admin.orgs.stop` | 중지 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:194 | web/src/admin/AdminOrgs.jsx:148 |
| `admin.orgs.to_use` | 사용으로 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:195 | web/src/admin/AdminOrgs.jsx:148 |
| `admin.orgs.first_button` | 첫 관리자 만들기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:196 | web/src/admin/AdminOrgs.jsx:149 |
| `admin.orgs.conc_button` | 겸임 소속 추가 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:197 | web/src/admin/AdminOrgs.jsx:150 |
| `admin.orgs.manage_button` | 관리자 관리(비밀번호·빼기·지우기) | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:198 | web/src/admin/AdminOrgs.jsx:151 |
| `admin.orgs.delete_button` | 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:199 | web/src/admin/AdminOrgs.jsx:152 |
| `admin.orgs.first_modal` | {기관} — 첫 관리자 만들기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:200 | (grep 0건) |
| `admin.orgs.person_name` | 이름 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:201 | web/src/admin/AdminOrgs.jsx:186 |
| `admin.orgs.login_label` | 로그인 아이디 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:202 | web/src/admin/AdminOrgs.jsx:187 · web/src/admin/AdminOrgs.jsx:195 |
| `admin.orgs.first_hint` | 이미 있는 아이디면 누구 계정인지 보여 주고 되물어요. 붙이면 그 사람에게 소속만 더해요(겸임) | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:203 | web/src/admin/AdminOrgs.jsx:187 |
| `admin.orgs.create` | 만들기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:204 | web/src/admin/AdminOrgs.jsx:188 |
| `admin.orgs.conc_modal` | {기관} — 겸임 소속 추가 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:205 | (grep 0건) |
| `admin.orgs.conc_hint` | 이미 있는 계정에 이 기관 소속을 더해요. 비밀번호는 그대로예요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:206 | web/src/admin/AdminOrgs.jsx:195 |
| `admin.orgs.role_label` | 역할 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:207 | web/src/admin/AdminOrgs.jsx:196 |
| `admin.orgs.conc_submit` | 소속 더하기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:208 | web/src/admin/AdminOrgs.jsx:197 |
| `admin.orgs.manage_modal` | {기관} — 관리자 관리 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:209 | (grep 0건) |
| `admin.orgs.no_admin` | 관리자가 없어요. 「첫 관리자 만들기」를 쓰세요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:210 | web/src/admin/AdminOrgs.jsx:203 |
| `admin.orgs.reset` | 초기화 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:211 | web/src/admin/AdminOrgs.jsx:208 |
| `admin.orgs.demote` | 관리자에서 빼기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:212 | web/src/admin/AdminOrgs.jsx:209 |
| `admin.orgs.demote_ask` | {이름}님을 이 기관 관리자에서 뺄까요? 계정은 남고 관리자 자리만 없어져요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:213 | web/src/admin/AdminOrgs.jsx:209 |
| `admin.orgs.demote_yes` | 관리자에서 빼기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:214 | web/src/admin/AdminOrgs.jsx:209 |
| `admin.orgs.demote_hint` | 계정은 남고 이 기관 관리자 자리만 없어져요 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:215 | web/src/admin/AdminOrgs.jsx:209 |
| `admin.orgs.delete_account` | 계정 지우기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:216 | web/src/admin/AdminOrgs.jsx:210 |
| `admin.orgs.temp_pw` | 임시 비밀번호 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:217 | web/src/admin/AdminOrgs.jsx:219 |
| `admin.orgs.existing_note` | 이미 있는 계정에 소속을 더했어요. 비밀번호는 그대로예요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:218 | web/src/admin/AdminOrgs.jsx:219 |
| `admin.orgs.close_warn` | 이 창을 닫으면 다시 볼 수 없어요. 본인에게 전한 뒤 닫으세요. | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:219 | web/src/admin/AdminOrgs.jsx:220 |
| `admin.orgs.csv_name` | 아이디·임시 비밀번호.csv | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:220 | web/src/admin/AdminOrgs.jsx:221 |
| `admin.orgs.csv_button` | 이번 목록 내려받기(CSV · 엑셀로 열려요) | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:221 | web/src/admin/AdminOrgs.jsx:221 |
| `admin.orgs.close` | 닫기 | 총괄관리자 화면 › 기관 관리 탭 › 기관 등록·목록·관리자 창 | shared/text/admin.js:222 | web/src/admin/AdminOrgs.jsx:222 |
| `admin.screens.a2hs` | 홈 화면에 추가해 두면 앱처럼 바로 열려요. 브라우저 메뉴(공유 또는 ⋮)에서 「홈 화면에 추가」를 누르세요. | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:226 | web/src/admin/Screens.jsx:54 |
| `admin.screens.order_hint` | 처음이면 이 순서로: {순서}. 시안은 시간표 격자에서 손볼 수 있어요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:227 | web/src/admin/Screens.jsx:44 |
| `admin.screens.group_prep` | 준비 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:228 | (grep 0건) |
| `admin.screens.group_make` | 만들기 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:229 | (grep 0건) |
| `admin.screens.group_result` | 결과 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:230 | (grep 0건) |
| `admin.screens.group_daily` | 날마다 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:231 | (grep 0건) |
| `admin.screens.group_setup` | 설정 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:232 | (grep 0건) |
| `admin.screens.tab_roster` | 명단 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:233 | web/src/admin/Screens.jsx:92 |
| `admin.screens.hint_roster` | 선생님 명단을 올리고 고치는 곳이에요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:234 | web/src/admin/Screens.jsx:92 |
| `admin.screens.tab_school` | 학교 자료 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:235 | web/src/admin/Screens.jsx:94 |
| `admin.screens.hint_school_admin` | 반·{낱말:교과}·시수표 같은 학교 자료를 넣는 곳이에요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:236 | web/src/admin/Screens.jsx:94 |
| `admin.screens.hint_school` | 우리 학교 반·{낱말:교과} 자료를 확인하는 곳이에요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:237 | web/src/admin/Screens.jsx:94 |
| `admin.screens.tab_grid_admin` | 시간표 격자 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:238 | web/src/admin/Screens.jsx:95 |
| `admin.screens.tab_grid` | 시간표 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:239 | web/src/admin/Screens.jsx:95 |
| `admin.screens.hint_grid_admin` | 만든 시간표를 칸마다 확인하고 직접 고쳐요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:240 | web/src/admin/Screens.jsx:95 |
| `admin.screens.hint_grid` | 학교 전체 시간표를 둘러봐요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:241 | web/src/admin/Screens.jsx:95 |
| `admin.screens.tab_gen` | 자동 생성 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:242 | web/src/admin/Screens.jsx:96 |
| `admin.screens.hint_gen` | 시수표로 시간표를 만들어 줘요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:243 | web/src/admin/Screens.jsx:96 |
| `admin.screens.tab_softset` | 생성 설정 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:244 | web/src/admin/Screens.jsx:97 |
| `admin.screens.hint_softset` | 자동 생성이 얼마나 신경 쓸지 정해요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:245 | web/src/admin/Screens.jsx:97 |
| `admin.screens.tab_orgcfg` | 기관 설정 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:246 | web/src/admin/Screens.jsx:98 |
| `admin.screens.hint_orgcfg` | 요일·학기·{낱말:보결} 순서처럼 학교마다 다른 값을 바꿔요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:247 | web/src/admin/Screens.jsx:98 |
| `admin.screens.tab_out` | 출력 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:248 | web/src/admin/Screens.jsx:99 |
| `admin.screens.hint_out_admin` | 완성한 시간표를 인쇄하거나 파일로 내려받아요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:249 | web/src/admin/Screens.jsx:99 |
| `admin.screens.hint_out` | 시간표를 인쇄하거나 파일로 내려받아요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:250 | web/src/admin/Screens.jsx:99 |
| `admin.screens.tab_mine` | 내 시간표 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:251 | web/src/admin/Screens.jsx:100 |
| `admin.screens.hint_mine` | 내 수업만 따로 모아 봐요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:252 | web/src/admin/Screens.jsx:100 |
| `admin.screens.tab_att` | {낱말:근태} | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:253 | web/src/admin/Screens.jsx:101 |
| `admin.screens.hint_att_admin` | 강사·보조 선생님의 {낱말:근태}(을/를) 적고 달마다 모아요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:254 | web/src/admin/Screens.jsx:101 |
| `admin.screens.hint_att` | 내 {낱말:근태}(을/를) 적고 확인해요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:255 | web/src/admin/Screens.jsx:101 |
| `admin.screens.tab_sub` | {낱말:보결} | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:256 | web/src/admin/Screens.jsx:102 |
| `admin.screens.hint_sub_admin` | 결강한 수업을 대신 맡을 선생님을 정해요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:257 | web/src/admin/Screens.jsx:102 |
| `admin.screens.hint_sub` | 결강 수업의 {낱말:보결} 배정을 보거나 맡아요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:258 | web/src/admin/Screens.jsx:102 |
| `admin.screens.tab_rooms` | {낱말:특별실} 예약 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:259 | web/src/admin/Screens.jsx:103 |
| `admin.screens.hint_rooms` | 과학실·음악실 같은 {낱말:특별실}(을/를) 언제 누가 쓰는지 보고 예약해요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:260 | web/src/admin/Screens.jsx:103 |
| `admin.screens.tab_audit` | 기록 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:261 | web/src/admin/Screens.jsx:104 · web/src/admin/Screens.jsx:245 |
| `admin.screens.tab_errors` | 오류 기록 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:262 | web/src/admin/Screens.jsx:246 |
| `admin.screens.hint_audit` | 누가 언제 무엇을 바꿨는지 확인해요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:263 | web/src/admin/Screens.jsx:104 |
| `admin.screens.tab_feat` | 기능 고르기 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:264 | web/src/admin/Screens.jsx:105 |
| `admin.screens.hint_feat_admin` | 필요한 기능만 켜고 꺼요. 넣어 둔 자료는 남아요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:265 | web/src/admin/Screens.jsx:105 |
| `admin.screens.hint_feat` | 우리 학교 시간표 도구에 어떤 기능이 있는지 봐요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:266 | web/src/admin/Screens.jsx:105 |
| `admin.screens.tab_me` | 내 정보 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:267 | web/src/admin/Screens.jsx:106 · web/src/admin/Screens.jsx:247 |
| `admin.screens.hint_me` | 비밀번호를 바꿔요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:268 | web/src/admin/Screens.jsx:106 |
| `admin.screens.new_feature` | 새 기능이 있어요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:269 | web/src/admin/Screens.jsx:168 · web/src/admin/Screens.jsx:247 |
| `admin.screens.tab_orgs` | 기관 관리 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:270 | web/src/admin/Screens.jsx:244 |
| `admin.screens.user_title` | {이름}님 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:271 | web/src/admin/Screens.jsx:46 |
| `admin.screens.user_title_org` | {학교} · {이름}님 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:272 | web/src/admin/Screens.jsx:46 |
| `admin.screens.switch_org` | 기관 바꾸기 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:273 | web/src/admin/Screens.jsx:267 |
| `admin.screens.switch_fail` | 학교를 바꾸지 못했어요. 잠시 뒤 다시 해 보세요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:274 | web/src/admin/Screens.jsx:232 |
| `admin.screens.pending_fail` | 가입 승인·전출 요청 수를 읽지 못했어요. 새로 고침해 보세요 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:275 | (grep 0건) |
| `admin.screens.help` | 도움말 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:276 | web/src/admin/Screens.jsx:269 |
| `admin.screens.logout` | 로그아웃 | 기관 화면 › 맨 위 줄·탭 목록·탭 위 안내 한 줄 › 로그인한 뒤 어느 탭에서나 | shared/text/admin.js:277 | web/src/admin/Screens.jsx:270 |
| `admin.srv_guard.need_login` | 로그인이 필요해요 | 서버 공통 › 로그인·기관 길목 검사 › 요청을 거절할 때 | shared/text/admin.js:281 | server/guard.js:6 · server/guard.js:19 |
| `admin.srv_guard.change_pw_first` | 비밀번호를 먼저 바꿔 주세요 | 서버 공통 › 로그인·기관 길목 검사 › 요청을 거절할 때 | shared/text/admin.js:282 | server/guard.js:8 · server/guard.js:22 · server/guard.js:32 |
| `admin.srv_app.csrf_bad` | 요청을 확인할 수 없어요. 새로고침 해 주세요. | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:286 | server/app.js:110 |
| `admin.srv_app.archived_tt` | 지난 학기 시간표를 고치는 거예요. 계속할까요? | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:287 | server/app.js:136 |
| `admin.srv_app.archived` | 지난 학기 자료를 고치는 거예요. 계속할까요? | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:288 | server/app.js:153 · server/cascade.js:228 |
| `admin.srv_app.archived_restore_ask` | 지난 학기 자료를 되살리는 거예요. 계속할까요? | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:289 | server/cascade.js:262 |
| `admin.srv_app.archived_clear_ask` | 지난 학기를 비우는 거예요. 계속할까요? | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:290 | server/cascade.js:421 |
| `admin.srv_app.fail` | 처리하지 못했어요 | 서버 공통 › 요청 문지기·오류 처리 › 요청을 막거나 처리하지 못할 때 | shared/text/admin.js:291 | server/app.js:198 |
| `admin.srv_boot.no_session_secret` | SESSION_SECRET 이 없다 | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:295 | server/app.js:85 |
| `admin.srv_boot.no_db_url` | DATABASE_URL 이 없다 | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:296 | server/db.js:20 |
| `admin.srv_boot.listening` | 우리학교 시간표 서버 :{포트} | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:297 | server/index.js:10 |
| `admin.srv_boot.cookie_secure_http` | COOKIE_SECURE 가 켜져 있으니 http 로는 로그인이 안 돼요. http 로 시험하려면 COOKIE_SECURE=false TRUST_PROXY=0 으로 띄우세요(운영은 https). | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:298 | server/index.js:11 |
| `admin.srv_boot.migrate_ok` | 스키마 적용 완료 | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:299 | server/migrate.js:39 |
| `admin.srv_boot.migrate_fail` | 스키마 적용 실패: | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:300 | server/migrate.js:49 |
| `admin.srv_boot.audit_fail` | 감사 로그 실패 | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:301 | server/audit.js:10 |
| `admin.srv_boot.data_key_missing` | DATA_KEY 가 없어서 SESSION_SECRET 으로 메모 암호화 열쇠를 대신해요. SESSION_SECRET 을 바꾸면 저장된 메모({낱말:보결} 사유·{낱말:근태} 메모)가 안 읽혀요. DATA_KEY 를 따로 정해 두세요. | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:302 | server/seal.js:14 |
| `admin.srv_boot.data_key_default` | DATA_KEY 가 예시 값 그대로예요. 누구나 아는 값이라 메모가 안전하게 잠기지 않아요. 새 값으로 정하세요. | 서버 기동 › 터미널 로그 › 서버·스키마를 띄우거나 기록이 실패할 때 | shared/text/admin.js:303 | server/seal.js:15 |
| `admin.user_delete.effect_orgs` | 소속 학교 | 총괄관리자 화면 › 계정 지우기 창 › 지우기 전 미리보기와 지운 뒤 학교 소식 | shared/text/admin.js:307 | server/routes/admin.js:327 |
| `admin.user_delete.effect_homeroom` | 담임 반 | 총괄관리자 화면 › 계정 지우기 창 › 지우기 전 미리보기와 지운 뒤 학교 소식 | shared/text/admin.js:308 | server/routes/admin.js:328 |
| `admin.user_delete.effect_loads` | 수업(시수표 줄) | 총괄관리자 화면 › 계정 지우기 창 › 지우기 전 미리보기와 지운 뒤 학교 소식 | shared/text/admin.js:309 | server/routes/admin.js:329 |
| `admin.user_delete.notice` | {이름}님의 계정이 총괄관리자에 의해 지워졌어요. 담임 {담임}반·수업 {수업}건의 담당이 비었는지 확인해 주세요 | 총괄관리자 화면 › 계정 지우기 창 › 지우기 전 미리보기와 지운 뒤 학교 소식 | shared/text/admin.js:310 | server/routes/admin.js:357 |
| `admin.srv_account.login_taken` | 이미 쓰고 있는 아이디예요 | 명단·기관 관리 › 계정 만들기·소속 더하기 › 서버가 거절할 때 | shared/text/admin.js:314 | server/accounts.js:21 · server/accounts.js:32 |
| `admin.srv_account.already_member` | 이 학교에 이미 소속된 사람이에요 | 명단·기관 관리 › 계정 만들기·소속 더하기 › 서버가 거절할 때 | shared/text/admin.js:315 | server/accounts.js:24 |
| `admin.srv_password.too_short` | 비밀번호는 8자 이상이어야 해요 | 비밀번호 바꾸기 창·계정 만들기 › 새 비밀번호 칸 › 규칙에 안 맞을 때 | shared/text/admin.js:319 | server/passwords.js:13 · web/src/signup/Signup.jsx:16 |
| `admin.srv_password.too_long` | 비밀번호가 너무 길어요 | 비밀번호 바꾸기 창·계정 만들기 › 새 비밀번호 칸 › 규칙에 안 맞을 때 | shared/text/admin.js:320 | server/passwords.js:14 |
| `admin.srv_password.too_common` | 너무 흔한 비밀번호예요. 다른 것으로 정해 주세요 | 비밀번호 바꾸기 창·계정 만들기 › 새 비밀번호 칸 › 규칙에 안 맞을 때 | shared/text/admin.js:321 | server/passwords.js:15 |
| `admin.srv_password.same_as_id` | 아이디와 같은 비밀번호는 쓸 수 없어요 | 비밀번호 바꾸기 창·계정 만들기 › 새 비밀번호 칸 › 규칙에 안 맞을 때 | shared/text/admin.js:322 | server/passwords.js:16 · web/src/signup/Signup.jsx:17 |
| `admin.config_warn.limit` | {항목} {값} — 평소보다 커요(학교 기준 {한도}) — 맞는지 확인해 주세요 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 › 값이 기관 기준보다 크거나 목록 밖일 때 | shared/text/admin.js:326 | server/orgConfig.js:63 |
| `admin.config_warn.duty_unknown` | 담당 구분 「{구분}」 은 기관 설정 목록({목록})에 없어요 — 맞는지 확인해 주세요 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 › 값이 기관 기준보다 크거나 목록 밖일 때 | shared/text/admin.js:327 | server/orgConfig.js:75 |
| `admin.limit_label.periods` | 교시 수 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:331 | (grep 0건) |
| `admin.limit_label.grades` | 학년 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:332 | (grep 0건) |
| `admin.limit_label.class_no` | 반 번호 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:333 | (grep 0건) |
| `admin.limit_label.students` | 학생 수 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:334 | (grep 0건) |
| `admin.limit_label.capacity` | 정원 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:335 | (grep 0건) |
| `admin.limit_label.load_per_week` | 주당 시수 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:336 | (grep 0건) |
| `admin.limit_label.block` | 연강 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:337 | (grep 0건) |
| `admin.limit_label.cells` | 칸 수 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:338 | (grep 0건) |
| `admin.limit_label.roster_rows` | 명단 줄 수 | 학교 기본·명단·시수표 저장 › 노란 경고 줄 앞 항목 이름 › 평소보다 큰 값을 알릴 때 | shared/text/admin.js:339 | (grep 0건) |
| `admin.cascade_rel.load_row` | 시수 줄 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:343 | server/cascade.js:27 · server/cascade.js:47 · server/cascade.js:68 외 1 |
| `admin.cascade_rel.cell` | 시간표 칸 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:344 | server/cascade.js:28 · server/cascade.js:62 · server/cascade.js:67 외 1 |
| `admin.cascade_rel.pin` | 고정·금지·피하기 칸 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:345 | server/cascade.js:29 · server/cascade.js:39 · server/cascade.js:56 외 2 |
| `admin.cascade_rel.substitute` | {낱말:보결} | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:346 | server/cascade.js:30 · server/cascade.js:70 |
| `admin.cascade_rel.booking` | {낱말:특별실} 예약 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:347 | server/cascade.js:31 |
| `admin.cascade_rel.load_teacher` | 시수 줄의 선생님(줄은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:348 | server/cascade.js:34 |
| `admin.cascade_rel.load_teacher2` | 시수 줄의 둘째 선생님(줄은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:349 | server/cascade.js:35 |
| `admin.cascade_rel.cell_teacher` | 시간표 칸의 선생님(칸은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:350 | server/cascade.js:36 |
| `admin.cascade_rel.cell_teacher2` | 시간표 칸의 둘째 선생님(칸은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:351 | server/cascade.js:37 |
| `admin.cascade_rel.homeroom` | 담임 지정(반은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:352 | server/cascade.js:38 |
| `admin.cascade_rel.sub_absent` | 오늘부터의 {낱말:보결}(결강) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:353 | server/cascade.js:40 |
| `admin.cascade_rel.sub_taken` | 오늘부터 맡은 {낱말:보결}(다시 열림) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:354 | server/cascade.js:41 |
| `admin.cascade_rel.booking_future` | 오늘부터의 {낱말:특별실} 예약 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:355 | server/cascade.js:42 |
| `admin.cascade_rel.attendance_future` | 오늘부터의 {낱말:근태} | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:356 | server/cascade.js:43 |
| `admin.cascade_rel.allowed` | 허용 {낱말:교과} | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:357 | server/cascade.js:44 · server/cascade.js:50 |
| `admin.cascade_rel.cell_subject` | 시간표 칸의 {낱말:교과}(칸은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:358 | server/cascade.js:48 |
| `admin.cascade_rel.pin_fixed` | 고정 칸 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:359 | server/cascade.js:49 |
| `admin.cascade_rel.load_room` | 시수 줄의 {낱말:특별실}(줄은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:360 | server/cascade.js:54 |
| `admin.cascade_rel.cell_room` | 시간표 칸의 {낱말:특별실}(칸은 남김) | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:361 | server/cascade.js:55 |
| `admin.cascade_rel.room_booking_future` | 오늘부터의 예약 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:362 | server/cascade.js:57 |
| `admin.cascade_rel.room_lock` | {낱말:특별실} 잠금 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:363 | server/cascade.js:58 |
| `admin.cascade_rel.room_rule` | {낱말:특별실} 규칙 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:364 | server/cascade.js:51 · server/cascade.js:59 |
| `admin.cascade_rel.timetable` | 시간표 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:365 | server/cascade.js:66 · server/cascade.js:378 |
| `admin.cascade_rel.attendance` | {낱말:근태} | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:366 | server/cascade.js:71 |
| `admin.cascade_rel.class_booking` | 반에 걸린 {낱말:특별실} 예약 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:367 | server/cascade.js:72 · server/cascade.js:391 |
| `admin.cascade_rel.class_sub` | 반에 걸린 {낱말:보결} | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:368 | server/cascade.js:390 |
| `admin.cascade_rel.classroom` | 반 | 기관 관리 › 지우기 미리보기·지운 것 보관함 › 딸려 가는 것을 셀 때 | shared/text/admin.js:369 | server/cascade.js:73 · server/cascade.js:392 |
| `admin.cascade_err.archived_data` | 보관된 학기 자료라 지울 수 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:373 | server/cascade.js:176 |
| `admin.cascade_err.archived_class` | 보관한 학기의 반은 지울 수 없어요 — 학기 보관을 풀고 지워 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:374 | server/cascade.js:167 · server/cascade.js:227 |
| `admin.cascade_err.restore_orphan` | {수}줄은 가리키는 반·선생님·{낱말:교과}가 지워져 있어 못 되살렸어요. 그것을 먼저 되살린 뒤 이 묶음을 다시 되살리면 남은 줄이 마저 살아나요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:375 | server/cascade.js:355 |
| `admin.cascade_err.restore_parent_first` | {이름}(이/가) 가리키는 반·선생님·{낱말:교과}가 지워져 있어 되살릴 수 없어요. 그것을 먼저 되살린 뒤 다시 되살려 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:376 | server/cascade.js:315 |
| `admin.cascade_err.restore_load` | 같은 시수 줄({이름})이 이미 있어 되살릴 수 없어요. 새로 넣은 줄을 먼저 지워 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:377 | server/cascade.js:250 |
| `admin.cascade_err.restore_confirmed` | 확정된 시간표 {수}칸에 선생님이 도로 들어갔어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:378 | server/cascade.js:347 |
| `admin.cascade_err.restore_clash` | {수}칸은 같은 교시에 그 선생님이 다른 반도 맡고 있어 겹쳐요 — 시간표에서 확인해 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:379 | server/cascade.js:348 |
| `admin.cascade_err.confirmed_hit` | 확정된 시간표 {수}개에 걸려요 — 지우면 그 시간표도 바뀌어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:380 | server/cascade.js:178 |
| `admin.cascade_err.restore_class` | 같은 반({이름})이 이미 다시 만들어져 있어 되살릴 수 없어요. 새로 만든 {이름}을 먼저 지워 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:381 | server/cascade.js:245 |
| `admin.cascade_err.restore_subject` | 같은 이름의 {낱말:교과}({이름})가 이미 있어 되살릴 수 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:382 | server/cascade.js:246 |
| `admin.cascade_err.restore_room` | 같은 이름의 {낱말:특별실}({이름})이 이미 있어 되살릴 수 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:383 | server/cascade.js:247 |
| `admin.cascade_err.restore_timetable` | 같은 이름의 시간표({이름})가 이미 있어 되살릴 수 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:384 | server/cascade.js:248 |
| `admin.cascade_err.restore_term` | 같은 학기({이름})가 있거나 이미 진행 중인 다른 학기가 있어 되살릴 수 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:385 | server/cascade.js:251 |
| `admin.cascade_err.already_restored` | 이미 되살린 묶음이에요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:386 | server/cascade.js:259 |
| `admin.cascade_err.restore_dup` | 같은 것이 이미 있어 되살릴 수 없어요. 지금 있는 같은 이름의 것을 먼저 지우거나 이름을 바꾼 뒤 다시 되살려 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:387 | server/cascade.js:351 |
| `admin.cascade_err.archived_clear` | 지난 학기를 비워요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:388 | server/cascade.js:410 |
| `admin.cascade_err.confirmed_clear` | 확정된 시간표 {수}개가 함께 비워져요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:389 | server/cascade.js:412 |
| `admin.cascade_err.confirm_mismatch` | 확인 글자가 달라요. 「{이름}」(을/를) 그대로 입력해 주세요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:390 | server/cascade.js:422 · server/routes/admin.js:253 |
| `admin.cascade_err.nothing_clear` | 비울 것이 없어요 | 기관 관리 › 지우기·되살리기·학기 비우기 창 › 서버가 막거나 경고할 때 | shared/text/admin.js:391 | server/cascade.js:428 |
| `admin.clear_level.timetable` | 시간표만 | 학기 관리 › 학기 비우기 창·지운 것 보관함 › 비울 범위를 보일 때 | shared/text/admin.js:395 | (grep 0건) |
| `admin.clear_level.hours` | 시간표·시수표·고정 | 학기 관리 › 학기 비우기 창·지운 것 보관함 › 비울 범위를 보일 때 | shared/text/admin.js:396 | (grep 0건) |
| `admin.clear_level.classes` | 시간표·시수표·고정·반까지 | 학기 관리 › 학기 비우기 창·지운 것 보관함 › 비울 범위를 보일 때 | shared/text/admin.js:397 | (grep 0건) |
| `admin.clear_level.batch_label` | {이름} 비우기({범위}) | 학기 관리 › 학기 비우기 창·지운 것 보관함 › 비울 범위를 보일 때 | shared/text/admin.js:398 | server/cascade.js:425 |
| `admin.undo_term.no_term` | 되돌릴 학기가 없어요 — 이 단추는 「새 학기 시작」 직후에만 써요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:402 | server/cascade.js:439 |
| `admin.undo_term.not_new` | 되돌릴 학기가 없어요 — 지금 학기는 「새 학기 시작」으로 연 것이 아니에요. 이 단추는 「새 학기 시작」 직후에만 써요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:403 | server/cascade.js:441 |
| `admin.undo_term.prev_gone` | 지난 학기가 이미 보관 상태가 아니거나 없어져 되돌릴 수 없어요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:404 | server/cascade.js:443 |
| `admin.undo_term.has_confirmed` | 새 학기에 확정한 시간표가 있어 되돌릴 수 없어요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:405 | server/cascade.js:448 |
| `admin.undo_term.has_sub` | 새 학기에 {낱말:보결} 기록이 있어 되돌릴 수 없어요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:406 | server/cascade.js:449 |
| `admin.undo_term.has_att` | 새 학기에 {낱말:근태} 기록이 있어 되돌릴 수 없어요 | 학기 관리 › 방금 연 학기 되돌리기 단추 › 되돌릴 수 없을 때 | shared/text/admin.js:407 | server/cascade.js:450 |
