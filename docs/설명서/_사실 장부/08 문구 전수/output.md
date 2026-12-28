# 문구 전수 — output (119줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `output.screen_tabs.down` | 내려받기 | 출력 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/output.js:5 | web/src/export/Output.jsx:21 |
| `output.screen_tabs.lunch` | 급식 벽시계 | 출력 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/output.js:6 | web/src/export/Output.jsx:22 |
| `output.screen_tabs.cmp` | 반 비교 | 출력 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/output.js:7 | web/src/export/Output.jsx:23 |
| `output.screen_tabs.homeroom` | 담임 {낱말:교과} 올리기 | 출력 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/output.js:8 | web/src/export/Output.jsx:24 |
| `output.screen_down.picker_label` | 시간표 (확정본이 먼저) | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:12 | web/src/export/Output.jsx:56 |
| `output.screen_down.target_line` | {이름} · {상태} | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:13 | web/src/export/Output.jsx:35 |
| `output.screen_down.target_from` |  · {날짜}부터 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:14 | web/src/export/Output.jsx:37 |
| `output.screen_down.target_until` |  ~ {날짜}까지 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:15 | web/src/export/Output.jsx:37 |
| `output.screen_down.fail` | 내려받지 못했어요 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:16 | web/src/export/Output.jsx:64 |
| `output.screen_down.empty` | 아직 시간표가 없어요. | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:17 | web/src/export/Output.jsx:81 |
| `output.screen_down.view_label` | 묶음 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:18 | web/src/export/Output.jsx:87 |
| `output.screen_down.view_class` | 반별 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:19 | web/src/export/Output.jsx:87 |
| `output.screen_down.view_teacher` | 선생님별 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:20 | web/src/export/Output.jsx:87 |
| `output.screen_down.btn_xlsx` | 엑셀 | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:21 | web/src/export/Output.jsx:90 |
| `output.screen_down.btn_hwpx` | 한글(HWPX) | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:22 | web/src/export/Output.jsx:90 |
| `output.screen_down.color_note` | 처음 색은 창체 파랑 · 전담 빨강 · 음영 낱말이 든 방 칸 회색이에요(HWPX 는 음영 대신 굵은 밑줄). 색은 아래에서 바꿀 수 있어요. | 출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때 | shared/text/output.js:23 | web/src/export/Output.jsx:92 |
| `output.screen_setting.heading` | 출력 설정 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:27 | web/src/export/Output.jsx:121 |
| `output.screen_setting.load_failed` | 출력 설정을 불러오지 못했어요. 화면을 새로 고쳐 주세요. | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:28 | web/src/export/Output.jsx:105 |
| `output.screen_setting.changche_words` | 창체로 볼 {낱말:교과} 이름(쉼표) | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:29 | web/src/export/Output.jsx:107 |
| `output.screen_setting.shade_words` | 음영 칠할 {낱말:특별실} 낱말(쉼표) | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:30 | web/src/export/Output.jsx:107 |
| `output.screen_setting.changche` | 창체 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:31 | web/src/export/Output.jsx:123 |
| `output.screen_setting.specialist` | 전담 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:32 | web/src/export/Output.jsx:124 |
| `output.screen_setting.shade` | 음영 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:33 | web/src/export/Output.jsx:125 |
| `output.screen_setting.lunch_minutes` | 급식 한 교대(분) | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:34 | web/src/export/Output.jsx:126 |
| `output.screen_setting.saved` | 저장했어요 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:35 | web/src/export/Output.jsx:115 |
| `output.screen_setting.save` | 설정 저장 | 출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때 | shared/text/output.js:36 | web/src/export/Output.jsx:130 |
| `output.screen_lunch.empty` | 학교 자료 메뉴에서 학년별 점심 시각을 넣으면 여기에 시계표가 나와요. | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:40 | web/src/export/Output.jsx:146 |
| `output.screen_lunch.bar` | {교대}교대 · {학년}학년 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:41 | web/src/export/Output.jsx:38 |
| `output.screen_lunch.th_shift` | 교대 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:42 | web/src/export/Output.jsx:169 |
| `output.screen_lunch.th_time` | 시각 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:43 | web/src/export/Output.jsx:169 |
| `output.screen_lunch.th_grade` | 학년 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:44 | web/src/export/Output.jsx:169 |
| `output.screen_lunch.grades_cell` | {학년}학년 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:45 | web/src/export/Output.jsx:40 |
| `output.screen_lunch.no_lunch` | 점심 시각이 없는 학년: {학년}학년 | 출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때 | shared/text/output.js:46 | web/src/export/Output.jsx:41 |
| `output.screen_compare.class_name` | {학년}학년 {반}반 | 출력 화면 › 반 비교 탭 › 두 반을 고를 때 | shared/text/output.js:50 | web/src/export/Output.jsx:42 |
| `output.screen_compare.left` | 왼쪽 반 | 출력 화면 › 반 비교 탭 › 두 반을 고를 때 | shared/text/output.js:51 | web/src/export/Output.jsx:204 |
| `output.screen_compare.right` | 오른쪽 반 | 출력 화면 › 반 비교 탭 › 두 반을 고를 때 | shared/text/output.js:52 | web/src/export/Output.jsx:204 |
| `output.screen_homeroom.applied` | {줄}줄을 시수표에 넣었어요 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:56 | web/src/export/Output.jsx:43 |
| `output.screen_homeroom.skipped` |  ({줄}줄 건너뜀) | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:57 | web/src/export/Output.jsx:44 |
| `output.screen_homeroom.no_homeroom` |  · 담임이 없는 반 {수}반은 선생님 칸을 비워 넣었어요(담임을 정하고 다시 넣으면 그 줄이 채워져요) | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:58 | web/src/export/Output.jsx:248 |
| `output.screen_homeroom.reading` | 파일을 읽는 중이에요… | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:59 | web/src/export/Output.jsx:263 |
| `output.screen_homeroom.lead` | 엑셀(.xlsx)이나 한글(.hwpx) 표를 올리면 학년·반·{낱말:교과}·시수를 읽어 미리 보여 줘요. 아직 아무것도 저장하지 않아요. | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:60 | web/src/export/Output.jsx:257 |
| `output.screen_homeroom.pick` | 파일 고르기 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:61 | web/src/export/Output.jsx:259 |
| `output.screen_homeroom.template` | 엑셀 양식 내려받기 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:62 | web/src/export/Output.jsx:260 |
| `output.screen_homeroom.read` | 읽음 {수} | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:63 | web/src/export/Output.jsx:45 |
| `output.screen_homeroom.unread` | 못 읽음 {수} | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:64 | web/src/export/Output.jsx:46 |
| `output.screen_homeroom.th_line` | 줄 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:65 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.th_grade` | 학년 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:66 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.th_class` | 반 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:67 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.th_subject` | {낱말:교과} | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:68 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.th_hours` | 시수 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:69 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.th_note` | 비고 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:70 | web/src/export/Output.jsx:270 |
| `output.screen_homeroom.apply` | 읽은 {수}줄을 시수표에 넣기 | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:71 | web/src/export/Output.jsx:47 |
| `output.screen_homeroom.red_note` | 빨강 줄은 넣지 않아요. 고쳐서 다시 올려 주세요. | 출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때 | shared/text/output.js:72 | web/src/export/Output.jsx:279 |
| `output.sheet.room_title` | {이름} {낱말:특별실} | 출력 파일 › 특별실별 시트 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:76 | shared/sheetCalc.js:119 |
| `output.sheet.teacher_title` | {이름} 선생님 | 출력 파일 › 특별실별 시트 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:77 | shared/sheetCalc.js:111 |
| `output.view.room` | {낱말:특별실}별 | 내려받기 › 묶음 고르개 › 파일 묶는 방식 고를 때 | shared/text/output.js:81 | web/src/export/Output.jsx:87 |
| `output.import_head.grade` | 학년 | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:85 | (grep 0건) |
| `output.import_head.cls` | 반 | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:86 | (grep 0건) |
| `output.import_head.subject` | {낱말:교과} | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:87 | (grep 0건) |
| `output.import_head.hours` | 주당 시수 | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:88 | (grep 0건) |
| `output.import_head.sheet` | 담임 {낱말:교과} | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:89 | server/export/import.js:93 |
| `output.import_head.ex_subject` | 체육 | 담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:90 | server/export/import.js:95 |
| `output.import_err.not_hwpx` | hwpx 가 아니에요 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:94 | server/export/import.js:38 |
| `output.import_err.nested_table` | 표 안의 표는 못 읽어요 — 엑셀로 올려 주세요 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:95 | server/export/import.js:44 |
| `output.import_err.read_fail_log` | 취합본 미리보기 파일 읽기 실패(서버 로그 전용) | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:96 | server/routes/export.js:118 |
| `output.import_err.not_table` | 엑셀(.xlsx)이나 한글(.hwpx) 파일이 아니에요 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:97 | server/export/import.js:54 |
| `output.import_err.no_class` | 반을 찾지 못함 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:98 | server/export/import.js:78 |
| `output.import_err.no_subject` | {낱말:교과}(을/를) 찾지 못함 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:99 | server/export/import.js:79 |
| `output.import_err.no_hours` | 시수를 읽지 못함(정수로 적어 주세요) | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:100 | server/export/import.js:80 |
| `output.import_err.hours_ceil` | 시수가 한도 {한도}를 넘음 | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:101 | server/export/import.js:81 |
| `output.import_err.dup` | 위 {줄}줄과 겹쳐요(같은 반·{낱말:교과}) | 담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때 | shared/text/output.js:102 | server/export/import.js:84 |
| `output.load_head.teacher` | 선생님(이름 또는 아이디) | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:106 | (grep 0건) |
| `output.load_head.subject` | {낱말:교과} | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:107 | (grep 0건) |
| `output.load_head.grade` | 학년 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:108 | (grep 0건) |
| `output.load_head.cls` | 반(비우면 그 학년 전체) | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:109 | (grep 0건) |
| `output.load_head.hours` | 주당 시수 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:110 | (grep 0건) |
| `output.load_head.block` | 연강(○ 또는 비움) | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:111 | (grep 0건) |
| `output.load_head.teacher2` | 둘째 선생님(선택) | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:112 | (grep 0건) |
| `output.load_head.hours2` | 함께 시수(비우면 전부) | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:113 | (grep 0건) |
| `output.load_head.sheet` | 시수표 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:114 | server/export/loadsImport.js:166 |
| `output.load_head.ex_teacher_a` | 예) 가나다 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:115 | (grep 0건) |
| `output.load_head.ex_subject_a` | 체육 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:116 | (grep 0건) |
| `output.load_head.ex_subject_b` | 음악 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:117 | (grep 0건) |
| `output.load_head.ex_teacher_c` | 예) 라마바 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:118 | (grep 0건) |
| `output.load_head.ex_subject_c` | 영어 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:119 | (grep 0건) |
| `output.load_head.ex_teacher2_c` | 예) 원어민 | 시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다) | shared/text/output.js:120 | (grep 0건) |
| `output.load_err.class_bad` | 반 칸을 읽지 못함(「{값}」) | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:124 | server/export/loadsImport.js:25 |
| `output.load_err.class_range` | 반 범위가 이상함(「{값}」) | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:125 | server/export/loadsImport.js:27 |
| `output.load_err.block_bad` | 연강 칸을 읽지 못함(「{값}」) | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:126 | server/export/loadsImport.js:41 |
| `output.load_err.gather_bad` | 낱개 모으기 칸을 읽지 못함(「{값}」) — ○ 또는 비움 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:127 | server/export/loadsImport.js:261 |
| `output.load_err.block_ceil` | 연강이 한도 {한도}을 넘음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:128 | server/export/loadsImport.js:43 |
| `output.load_err.teacher_empty` | 선생님 칸이 비어 있음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:129 | server/export/loadsImport.js:95 |
| `output.load_err.teacher_dup` | 이름이 같은 분이 여럿 — 아이디로 적어 주세요 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:130 | server/export/loadsImport.js:98 |
| `output.load_err.teacher_none` | 선생님을 찾지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:131 | server/export/loadsImport.js:98 |
| `output.load_err.second_dup` | 둘째 선생님 이름이 같은 분이 여럿 — 아이디로 적어 주세요 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:132 | server/export/loadsImport.js:107 |
| `output.load_err.second_none` | 둘째 선생님을 찾지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:133 | server/export/loadsImport.js:108 |
| `output.load_err.second_same` | 둘째 선생님이 첫째 선생님과 같음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:134 | server/export/loadPair.js:12 |
| `output.load_err.hours2_bad` | 함께 시수를 읽지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:135 | server/export/loadsImport.js:113 |
| `output.load_err.hours2_over` | 함께 시수가 주당 시수보다 큼 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:136 | server/export/loadPair.js:14 |
| `output.load_err.hours2_alone` | 둘째 선생님 없이 함께 시수만 적었음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:137 | server/export/loadPair.js:13 |
| `output.load_err.block_over` | 연강이 주당 시수보다 큼 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:138 | server/export/loadPair.js:11 |
| `output.load_err.subject_none` | {낱말:교과}(을/를) 찾지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:139 | server/export/loadsImport.js:118 |
| `output.load_err.subject_empty` | {낱말:교과} 칸이 비어 있음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:140 | server/export/loadsImport.js:118 |
| `output.load_err.hours_bad` | 시수를 읽지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:141 | server/export/loadsImport.js:119 |
| `output.load_err.hours_ceil` | 시수가 한도 {한도}를 넘음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:142 | server/export/loadsImport.js:120 |
| `output.load_err.grade_bad` | 학년을 읽지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:143 | server/export/loadsImport.js:134 |
| `output.load_err.class_no_grade` | 학년 없이 반만 적었음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:144 | server/export/loadsImport.js:136 |
| `output.load_err.grade_empty` | {학년}학년에 반이 없음 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:145 | server/export/loadsImport.js:142 · server/export/loadsImport.js:146 · server/export/loadsWide.js:247 |
| `output.load_err.class_lost` | {학년}학년 {반}반을 찾지 못함 | 시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때 | shared/text/output.js:146 | server/export/loadsImport.js:143 · server/export/loadsImport.js:146 |
| `output.load_target.school` | 학교 전체 | 시수표 올리기 › 미리 보기 「대상」 칸 › 줄마다 | shared/text/output.js:150 | server/export/loadsImport.js:132 |
| `output.load_target.grade_all` | {학년}학년 전체({수}반) | 시수표 올리기 › 미리 보기 「대상」 칸 › 줄마다 | shared/text/output.js:151 | server/export/loadsImport.js:149 |
| `output.load_target.grade_cls` | {학년}학년 {반}반 | 시수표 올리기 › 미리 보기 「대상」 칸 › 줄마다 | shared/text/output.js:152 | server/export/loadsImport.js:149 |
| `output.lunch_note.count` | 급식 교대가 {수}개예요(3교대가 아님) | 출력 파일 › 급식 교대 알림 › 교대가 이상할 때(거부 안 함) | shared/text/output.js:156 | server/export/lunch.js:20 |
| `output.lunch_note.overlap` | {앞}교대와 {뒤}교대 시각이 겹쳐요 | 출력 파일 › 급식 교대 알림 › 교대가 이상할 때(거부 안 함) | shared/text/output.js:157 | server/export/lunch.js:22 |
| `output.legend.changche` | 창체({이름}) | 출력 파일 › 범례 줄 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:161 | server/export/pdf.js:48 |
| `output.legend.specialist` | 전담 | 출력 파일 › 범례 줄 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:162 | server/export/pdf.js:49 |
| `output.legend.shade` | {낱말} {낱말:특별실} 칸 | 출력 파일 › 범례 줄 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:163 | server/export/pdf.js:50 |
| `output.file.draft` |  (시안) | 출력 파일 › 문서 제목·시트 이름 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:167 | server/export/data.js:30 |
| `output.file.sheet_fallback` | 시트 | 출력 파일 › 문서 제목·시트 이름 › 엑셀·PDF·한글 만들 때 | shared/text/output.js:168 | server/export/xlsx.js:14 |
