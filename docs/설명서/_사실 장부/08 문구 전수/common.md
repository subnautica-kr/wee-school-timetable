# 문구 전수 — common (103줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `common.login.title` | 우리학교 시간표 | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:5 | web/src/App.jsx:43 |
| `common.login.choose` | 소속을 고르세요 | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:6 | web/src/App.jsx:48 |
| `common.login.id` | 아이디 | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:7 | web/src/App.jsx:54 |
| `common.login.password` | 비밀번호 | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:8 | web/src/App.jsx:55 |
| `common.login.remember` | 로그인 유지(30일) | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:9 | web/src/App.jsx:56 |
| `common.login.submit` | 로그인 | 로그인 화면 › 입력 칸·단추 › 처음 열었을 때 | shared/text/common.js:10 | web/src/App.jsx:59 |
| `common.confirm.title` | 확인 | 확인 창 › 제목·기본 단추 › 되묻는 창이 뜰 때 | shared/text/common.js:14 | web/src/Confirm.jsx:13 |
| `common.confirm.yes` | 계속 | 확인 창 › 제목·기본 단추 › 되묻는 창이 뜰 때 | shared/text/common.js:15 | web/src/Confirm.jsx:10 |
| `common.confirm.no` | 취소 | 확인 창 › 제목·기본 단추 › 되묻는 창이 뜰 때 | shared/text/common.js:16 | web/src/Confirm.jsx:10 |
| `common.alert.close` | 닫기 | 알림 줄 › 닫기 단추 › 화면 읽기 프로그램이 읽는 이름 | shared/text/common.js:20 | web/src/theme.js:7 |
| `common.delete.keep` | 변경 기록(감사 기록)과 지난 학기 보관본은 지워지지 않아요. | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:24 | web/src/DeleteDialog.jsx:12 |
| `common.delete.counting` | 딸린 것을 세는 중… | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:25 | web/src/DeleteDialog.jsx:41 |
| `common.delete.effects_title` | 이걸 지우면 함께 사라지는 것 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:26 | web/src/DeleteDialog.jsx:44 |
| `common.delete.effects_none` | 함께 사라지는 딸린 것은 없어요. | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:27 | web/src/DeleteDialog.jsx:47 |
| `common.delete.keeps_label` | 그대로 남는 것: | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:28 | web/src/DeleteDialog.jsx:49 |
| `common.delete.restorable` | 보관함에서 되살릴 수 있어요. (기관 관리자 → 내 정보 → 지운 것 보관함) | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:29 | web/src/DeleteDialog.jsx:50 |
| `common.delete.type_label` | 확인 글자 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:30 | web/src/DeleteDialog.jsx:52 |
| `common.delete.type_hint` | 아래 칸에 「{글자}」(을/를) 그대로 입력하면 「{단추}」 단추가 켜져요 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:31 | web/src/DeleteDialog.jsx:52 |
| `common.delete.cancel` | 취소 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:32 | web/src/DeleteDialog.jsx:57 |
| `common.delete.yes` | 지우기 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:33 | web/src/DeleteDialog.jsx:52 · web/src/DeleteDialog.jsx:58 |
| `common.delete.title` | 「{이름}」 지우기 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:34 | web/src/DeleteDialog.jsx:72 |
| `common.delete.effect` | {이름} {수}개 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:35 | web/src/deleteDialog.js:15 · web/src/deleteDialog.js:16 |
| `common.delete.concurrent` | 다른 학교에도 속한 계정 {수}개는 이 학교 소속만 떼고 계정은 남아요 | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:36 | web/src/deleteDialog.js:17 |
| `common.delete.org_block` | 「{이름}」(은/는) 사용 중이라 지울 수 없어요. 먼저 「중지」를 누른 뒤 다시 「지우기」를 눌러 주세요. | 지우기 창 › 안내 글·단추 › 무언가를 지우려 할 때 | shared/text/common.js:37 | web/src/deleteDialog.js:31 |
| `common.kind.accounts` | 이 학교에서만 쓰던 계정 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:41 | web/src/deleteDialog.js:9 |
| `common.kind.classrooms` | 반 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:42 | web/src/deleteDialog.js:10 · web/src/deleteDialog.js:23 |
| `common.kind.terms` | 학기 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:43 | web/src/deleteDialog.js:10 |
| `common.kind.timetables` | 시간표 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:44 | web/src/deleteDialog.js:10 · web/src/deleteDialog.js:23 |
| `common.kind.subjects` | {낱말:교과} | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:45 | web/src/deleteDialog.js:10 · web/src/deleteDialog.js:23 |
| `common.kind.special_rooms` | {낱말:특별실} | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:46 | web/src/deleteDialog.js:10 · web/src/deleteDialog.js:23 |
| `common.kind.teaching_load` | 시수 줄 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:47 | web/src/deleteDialog.js:23 |
| `common.kind.membership` | 선생님(이 학교에서 뺌) | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:48 | web/src/deleteDialog.js:23 |
| `common.kind.term_new` | 새 학기(되돌리기로 지움) | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:49 | web/src/deleteDialog.js:24 |
| `common.kind.term_clear` | 학기 비우기 | 지우기 창·보관함 › 종류 글자 › 지울 것의 종류를 보여 줄 때 | shared/text/common.js:50 | web/src/deleteDialog.js:24 |
| `common.api.fail` | 처리하지 못했어요 | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:54 | web/src/api.js:53 · web/src/api.js:61 |
| `common.api.offline` | 인터넷 연결을 확인해 주세요. 연결되면 다시 눌러 주세요. | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:55 | web/src/api.js:36 |
| `common.api.too_many` | 요청이 너무 잦아요. 잠시 뒤에 다시 해 주세요. | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:56 | server/app.js:118 · server/routes/auth.js:66 · server/routes/auth.js:235 외 1 |
| `common.api.session_ended` | 로그인이 풀렸어요. 다시 로그인해 주세요. | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:57 | web/src/App.jsx:57 |
| `common.api.pending_title` | 로그인이 풀리기 전에 저장하지 못한 입력이 있어요. 다시 저장할까요? | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:58 | web/src/App.jsx:85 |
| `common.api.pending_retry` | 다시 저장 | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:59 | web/src/App.jsx:87 |
| `common.api.pending_drop` | 버리기 | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:60 | web/src/App.jsx:88 |
| `common.api.pending_done` | 다시 저장했어요. | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:61 | web/src/App.jsx:80 |
| `common.api.pending_fail` | 다시 저장하지 못했어요. 화면에서 직접 다시 입력해 주세요. | 모든 화면 › 서버 오류 알림 › 서버가 이유를 안 줬을 때 | shared/text/common.js:62 | web/src/App.jsx:80 |
| `common.err.not_found` | 없어요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:66 | server/routes/attendance.js:16 · server/routes/auth.js:161 · server/routes/auth.js:212 외 15 |
| `common.err.bad_input` | 입력을 확인해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:67 | server/fail.js:32 · server/fail.js:58 · server/routes/attendance.js:17 외 23 |
| `common.err.duplicate` | 이미 같은 것이 있어요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:68 | server/routes/booking.js:122 · server/routes/booking.js:161 · server/routes/generate.js:176 외 5 |
| `common.err.bad_file` | 파일을 확인해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:69 | server/routes/export.js:113 · server/routes/loads.js:341 · server/routes/loads.js:350 |
| `common.err.bad_filter` | 조건을 확인해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:70 | server/routes/audit-log.js:40 |
| `common.err.file_unreadable` | 파일을 읽지 못했어요. 한글에서 hwpx·엑셀로 다른 이름 저장 해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:71 | server/routes/export.js:119 · server/routes/loads.js:343 · server/routes/loads.js:351 |
| `common.err.login_failed` | 아이디 또는 비밀번호가 맞지 않아요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:72 | server/routes/auth.js:17 |
| `common.err.login_locked` | 여러 번 틀려 잠시 잠겼어요. {시각} 뒤에 다시 해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:73 | server/loginLock.js:27 |
| `common.err.pw_current_wrong` | 현재 비밀번호가 맞지 않아요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:74 | server/routes/auth.js:243 |
| `common.err.pw_same` | 현재와 다른 비밀번호로 정해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:75 | server/routes/auth.js:245 |
| `common.err.pick_gone` | 지금은 그 학교로 들어갈 수 없어요. 다른 학교를 고르거나 다시 로그인해 주세요 | 모든 화면 › 서버가 거절할 때 › 공통 오류(어느 영역에도 안 매인 것) | shared/text/common.js:76 | server/routes/auth.js:180 |
| `common.input.joined` | {머리} — {목록} | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:80 | server/fail.js:50 |
| `common.input.line` | {칸}: {이유} | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:81 | server/fail.js:49 |
| `common.input.required` | 채워 주세요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:82 | server/fail.js:15 · server/fail.js:17 · web/src/signup/Signup.jsx:13 외 1 |
| `common.input.str_small` | {값}자 이상 적어 주세요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:83 | server/fail.js:17 |
| `common.input.str_big` | {값}자까지만 적을 수 있어요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:84 | server/fail.js:20 |
| `common.input.num_small` | {값} 이상으로 적어 주세요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:85 | server/fail.js:18 |
| `common.input.num_big` | {값} 이하로 적어 주세요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:86 | server/fail.js:21 |
| `common.input.format` | 형식이 맞지 않아요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:87 | server/fail.js:22 |
| `common.input.invalid` | 값이 맞지 않아요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:88 | server/fail.js:15 · server/fail.js:18 · server/fail.js:21 외 1 |
| `common.input.login_chars` | 공백·따옴표·슬래시는 쓸 수 없어요 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:89 | server/routes/roster.js:134 |
| `common.input.unknown_field` | 입력 | 모든 화면 › 서버가 입력을 거절할 때 › 어느 칸이 왜 틀렸는지 적은 문장 | shared/text/common.js:90 | server/fail.js:42 |
| `common.field.date` | 날짜 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:94 | server/routes/booking.js:19 · server/routes/roster.js:41 · server/routes/substitute.js:26 |
| `common.field.period` | 교시 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:95 | server/routes/booking.js:19 · server/routes/substitute.js:26 |
| `common.field.special_room` | {낱말:특별실} | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:96 | server/routes/booking.js:19 · server/routes/loads.js:30 · server/routes/school.js:35 외 1 |
| `common.field.classroom` | 반 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:97 | server/routes/booking.js:19 · server/routes/loads.js:29 · server/routes/roster.js:41 외 1 |
| `common.field.reason` | 사유 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:98 | server/routes/substitute.js:26 |
| `common.field.reason_kind` | 사유 종류 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:99 | server/routes/substitute.js:26 |
| `common.field.items` | 결강 교시 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:100 | server/routes/substitute.js:26 |
| `common.field.absent` | 결강하는 선생님 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:101 | server/routes/substitute.js:26 |
| `common.field.who` | 맡을 선생님 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:102 | server/routes/attendance.js:19 · server/routes/substitute.js:26 |
| `common.field.weekday` | 요일 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:103 | server/routes/booking.js:19 |
| `common.field.note` | 메모 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:104 | server/routes/booking.js:19 |
| `common.field.name` | 이름 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:105 | server/routes/roster.js:41 · server/routes/school.js:35 |
| `common.field.role` | 권한 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:106 | server/routes/roster.js:41 |
| `common.field.duty` | 담당 구분 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:107 | server/routes/roster.js:41 |
| `common.field.grade` | 학년 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:108 | server/routes/school.js:33 |
| `common.field.class_no` | 반 번호 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:109 | server/routes/school.js:33 |
| `common.field.student_count` | 학생 수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:110 | server/routes/school.js:33 |
| `common.field.capacity` | 정원 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:111 | server/routes/school.js:35 |
| `common.field.purpose` | 쓰임 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:112 | server/routes/school.js:35 |
| `common.field.teacher` | 선생님 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:113 | server/routes/loads.js:29 · server/routes/roster.js:41 · server/routes/school.js:35 |
| `common.field.teacher2` | 둘째 선생님 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:114 | server/routes/loads.js:29 |
| `common.field.subject` | {낱말:교과} | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:115 | server/routes/loads.js:29 · server/routes/school.js:541 |
| `common.field.weekly_hours` | 주당 시수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:116 | server/routes/loads.js:30 |
| `common.field.second_hours` | 함께 들어가는 시수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:117 | server/routes/loads.js:29 |
| `common.field.gather_singles` | 낱개 모으기 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:118 | server/routes/loads.js:30 |
| `common.field.room_hours` | {낱말:특별실} 쓰는 시수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:119 | server/routes/loads.js:30 · server/routes/school.js:541 |
| `common.field.room_group` | {낱말:특별실} 묶음 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:120 | server/routes/loads.js:30 |
| `common.field.block` | 연강 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:121 | server/routes/loads.js:30 |
| `common.field.status` | 재직 상태 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:122 | server/routes/roster.js:41 |
| `common.field.periods` | 교시 수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:123 | server/routes/school.js:34 |
| `common.field.lunch` | 점심 시각 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:124 | server/routes/school.js:34 |
| `common.field.lunch_after` | 점심 앞 교시 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:125 | server/routes/school.js:34 |
| `common.field.times` | 교시 시각 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:126 | server/routes/school.js:34 |
| `common.field.period_start` | 시작 시각 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:127 | server/routes/school.js:34 |
| `common.field.period_end` | 끝 시각 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:128 | server/routes/school.js:34 |
| `common.field.classes` | 반 수 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:129 | server/routes/school.js:33 · server/routes/school.js:35 |
| `common.field.class_list` | 반 | 모든 화면 › 서버가 입력을 거절할 때 › 칸 이름(화면에 따로 라벨이 없는 칸) | shared/text/common.js:130 | server/routes/school.js:541 |
| `common.audit.deleted_account` | 지운 계정 | 변경 기록 화면 › 계정 이름 자리 › 지운 계정일 때 | shared/text/common.js:134 | server/routes/audit-log.js:35 |
