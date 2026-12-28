# 문구 전수 — audit (190줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `audit.action.admin_reset_password` | 비밀번호 초기화(총괄관리자) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:5 | (grep 0건) |
| `audit.action.admin_delete_user` | 계정 지움(총괄관리자) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:6 | (grep 0건) |
| `audit.action.admin_demote` | 기관 관리자 뗌(총괄관리자) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:7 | (grep 0건) |
| `audit.action.org_delete` | 기관 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:8 | (grep 0건) |
| `audit.action.org_restore` | 기관 되살림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:9 | (grep 0건) |
| `audit.action.attendance_close` | {낱말:근태} 마감 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:10 | (grep 0건) |
| `audit.action.attendance_delete` | {낱말:근태} 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:11 | (grep 0건) |
| `audit.action.attendance_edit` | {낱말:근태} 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:12 | (grep 0건) |
| `audit.action.attendance_reopen` | {낱말:근태} 마감 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:13 | (grep 0건) |
| `audit.action.attendance_save` | {낱말:근태} 저장 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:14 | (grep 0건) |
| `audit.action.booking_cancel` | 예약 취소 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:15 | (grep 0건) |
| `audit.action.booking_create` | 예약 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:16 | (grep 0건) |
| `audit.action.org_backup` | 학교 자료 내려받기 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:17 | (grep 0건) |
| `audit.action.org_concurrent_add` | 겸임 추가 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:18 | (grep 0건) |
| `audit.action.org_create` | 기관 만듦 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:19 | (grep 0건) |
| `audit.action.org_first_admin` | 첫 관리자 만듦 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:20 | (grep 0건) |
| `audit.action.org_switch` | 기관 전환 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:21 | (grep 0건) |
| `audit.action.org_update` | 학교 정보 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:22 | (grep 0건) |
| `audit.action.password_change` | 비밀번호 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:23 | (grep 0건) |
| `audit.action.room_lock_create` | {낱말:특별실} 잠금 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:24 | (grep 0건) |
| `audit.action.room_lock_delete` | {낱말:특별실} 잠금 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:25 | (grep 0건) |
| `audit.action.special_room_group_create` | {낱말:특별실} 묶음 만듦 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:26 | (grep 0건) |
| `audit.action.special_room_group_update` | {낱말:특별실} 묶음 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:27 | (grep 0건) |
| `audit.action.special_room_group_delete` | {낱말:특별실} 묶음 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:28 | (grep 0건) |
| `audit.action.special_room_rule_create` | {낱말:특별실} 규칙 만듦 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:29 | (grep 0건) |
| `audit.action.special_room_rule_update` | {낱말:특별실} 규칙 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:30 | (grep 0건) |
| `audit.action.special_room_rule_delete` | {낱말:특별실} 규칙 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:31 | (grep 0건) |
| `audit.action.roster_create_line` | 명단 줄 추가(계정 없이) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:32 | (grep 0건) |
| `audit.action.roster_status` | 재직 상태 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:33 | (grep 0건) |
| `audit.action.roster_excel` | 명단 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:34 | (grep 0건) |
| `audit.action.roster_excel_undo` | 명단 엑셀 되돌림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:35 | (grep 0건) |
| `audit.action.roster_bulk_link` | 계정 일괄 연결 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:36 | (grep 0건) |
| `audit.action.roster_concurrent_until` | 겸임 기한 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:37 | (grep 0건) |
| `audit.action.link` | 계정 연결 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:38 | (grep 0건) |
| `audit.action.unlink` | 계정 연결 해제 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:39 | (grep 0건) |
| `audit.action.signup_create` | 가입 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:40 | (grep 0건) |
| `audit.action.signup_pending` | 코드 연결 승인 대기로 넘어감 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:41 | (grep 0건) |
| `audit.action.signup_fix` | 코드 연결 때 본인 정보 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:42 | (grep 0건) |
| `audit.action.signup_move` | 학교 옮김(앞 학교 줄 전출) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:43 | (grep 0건) |
| `audit.action.admin_lock_user` | 계정 잠금(총괄관리자) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:44 | (grep 0건) |
| `audit.action.admin_unlock_user` | 계정 잠금 풂(총괄관리자) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:45 | (grep 0건) |
| `audit.action.admin_captcha` | 가입 캡차 스위치 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:46 | (grep 0건) |
| `audit.action.admin_contact` | 총괄관리자 연락처 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:47 | (grep 0건) |
| `audit.action.admin_error_handled` | 오류 기록 처리함 표시 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:48 | (grep 0건) |
| `audit.action.roster_invite` | 초대 코드 발급 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:49 | (grep 0건) |
| `audit.action.roster_create_account` | 계정 만들어 연결 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:50 | (grep 0건) |
| `audit.action.roster_unlinked_release` | 연결 안 된 계정 내보냄 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:51 | (grep 0건) |
| `audit.action.roster_approve` | 가입 승인 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:52 | (grep 0건) |
| `audit.action.roster_approve_other` | 같은 사람 다른 계정으로 연결 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:53 | (grep 0건) |
| `audit.action.roster_approve_reject` | 가입 승인 거절 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:54 | (grep 0건) |
| `audit.action.me_leave` | 이 학교에서 나가기 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:55 | (grep 0건) |
| `audit.action.transfer_request` | 전출 요청 보냄 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:56 | (grep 0건) |
| `audit.action.transfer_approve` | 전출 승인(앞 학교 줄 전출) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:57 | (grep 0건) |
| `audit.action.transfer_auto_approve` | 전출 자동 승인(앞 학교 줄 전출) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:58 | (grep 0건) |
| `audit.action.transfer_reject` | 전출 요청 거절 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:59 | (grep 0건) |
| `audit.action.link_request_send` | 계정 연결 요청 보냄 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:60 | (grep 0건) |
| `audit.action.link_request_accept` | 계정 연결 요청 승낙 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:61 | (grep 0건) |
| `audit.action.link_request_decline` | 계정 연결 요청 거절 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:62 | (grep 0건) |
| `audit.action.link_request_withdraw` | 계정 연결 요청 거둠 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:63 | (grep 0건) |
| `audit.action.transfer_auto_setting` | 전출 요청 자동 승인 설정 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:64 | (grep 0건) |
| `audit.action.school_setup_school` | 학교 기본 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:65 | (grep 0건) |
| `audit.action.school_setup_rooms` | {낱말:특별실} 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:66 | (grep 0건) |
| `audit.action.school_setup_roster` | 명단 엑셀 반영(자료 넣기) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:67 | (grep 0건) |
| `audit.action.school_setup_loads` | 시수표 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:68 | (grep 0건) |
| `audit.action.school_setup_loads_wide` | 시수표(반 고르기) 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:69 | (grep 0건) |
| `audit.action.school_setup_pins` | 고정·금지·피하기 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:70 | (grep 0건) |
| `audit.action.school_setup_whole` | 학교 자료 한 파일 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:71 | (grep 0건) |
| `audit.action.pins_bulk` | 고정·금지·피하기 여러 칸 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:72 | (grep 0건) |
| `audit.action.school_setup_undo` | 자료 넣기 되돌림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:73 | (grep 0건) |
| `audit.action.export_settings` | 출력 설정 저장 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:74 | (grep 0건) |
| `audit.action.roster_create` | 명단 추가 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:75 | (grep 0건) |
| `audit.action.roster_concurrent_add` | 겸임 데려옴 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:76 | (grep 0건) |
| `audit.action.roster_import` | 명단 가져옴 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:77 | (grep 0건) |
| `audit.action.roster_lock` | 계정 잠금 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:78 | (grep 0건) |
| `audit.action.roster_reset_password` | 비밀번호 초기화 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:79 | (grep 0건) |
| `audit.action.roster_unlock` | 계정 잠금 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:80 | (grep 0건) |
| `audit.action.roster_update` | 명단 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:81 | (grep 0건) |
| `audit.action.school_quick_start` | 빠른 시작(반·교시 한 번에 만듦) | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:82 | (grep 0건) |
| `audit.action.small_school_save` | 작은 학교 설정 저장 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:83 | (grep 0건) |
| `audit.action.soft_weights_save` | 권장 규칙 설정 저장 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:84 | (grep 0건) |
| `audit.action.soft_weights_tier` | 사람 등급 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:85 | (grep 0건) |
| `audit.action.rules_save` | 규칙 수위 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:86 | (grep 0건) |
| `audit.action.org_config` | 기관 설정·기능 스위치 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:87 | (grep 0건) |
| `audit.action.pins_add` | 고정·금지·피하기 한 칸 넣음 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:88 | (grep 0건) |
| `audit.action.pins_remove` | 고정·금지·피하기 한 칸 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:89 | (grep 0건) |
| `audit.action.attendance_allowed` | {낱말:근태} 허용 {낱말:교과} 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:90 | (grep 0건) |
| `audit.action.substitute_assign` | {낱말:보결} 지정 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:91 | (grep 0건) |
| `audit.action.substitute_cancel` | {낱말:보결} 취소 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:92 | (grep 0건) |
| `audit.action.substitute_create` | {낱말:보결} 올림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:93 | (grep 0건) |
| `audit.action.substitute_release` | {낱말:보결} 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:94 | (grep 0건) |
| `audit.action.substitute_take` | {낱말:보결} 맡음 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:95 | (grep 0건) |
| `audit.action.substitute_entered` | {낱말:보결} 입력함 표시 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:96 | (grep 0건) |
| `audit.action.substitute_entered_off` | {낱말:보결} 입력함 표시 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:97 | (grep 0건) |
| `audit.action.classroom_delete` | 반 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:98 | (grep 0건) |
| `audit.action.teaching_load_delete` | 시수 줄 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:99 | (grep 0건) |
| `audit.action.special_room_delete` | {낱말:특별실} 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:100 | (grep 0건) |
| `audit.action.subject_delete` | {낱말:교과} 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:101 | (grep 0건) |
| `audit.action.trash_restore` | 지운 것 되살림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:102 | (grep 0건) |
| `audit.action.term_import_previous` | 지난 학기 가져옴 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:103 | (grep 0건) |
| `audit.action.term_new_semester` | 새 학기 시작 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:104 | (grep 0건) |
| `audit.action.term_clear` | 이번 학기 비움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:105 | (grep 0건) |
| `audit.action.term_undo_new_semester` | 새 학기 시작 되돌림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:106 | (grep 0건) |
| `audit.action.membership_delete` | 선생님 소속 뗌 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:107 | (grep 0건) |
| `audit.action.board_post` | 도움·요청 글 올림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:108 | (grep 0건) |
| `audit.action.board_reply` | 도움·요청 답글 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:109 | (grep 0건) |
| `audit.action.board_stage` | 도움·요청 처리 상태 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:110 | (grep 0건) |
| `audit.action.board_kind` | 도움·요청 글 종류 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:111 | (grep 0건) |
| `audit.action.board_tags` | 도움·요청 태그 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:112 | (grep 0건) |
| `audit.action.board_group` | 도움·요청 글 묶음 바꿈 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:113 | (grep 0건) |
| `audit.action.board_raise` | 도움·요청 글을 총괄관리자에게 올림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:114 | (grep 0건) |
| `audit.action.board_attach` | 도움·요청 첨부 올림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:115 | (grep 0건) |
| `audit.action.board_edit` | 도움·요청 글 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:116 | (grep 0건) |
| `audit.action.board_take_down` | 도움·요청 글 내림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:117 | (grep 0건) |
| `audit.action.board_reply_edit` | 도움·요청 답글 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:118 | (grep 0건) |
| `audit.action.board_reply_take_down` | 도움·요청 답글 내림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:119 | (grep 0건) |
| `audit.action.board_attach_take_down` | 도움·요청 첨부 내림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:120 | (grep 0건) |
| `audit.action.timetable_confirm` | 시간표 확정 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:121 | (grep 0건) |
| `audit.action.timetable_unconfirm` | 시간표 확정 풂 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:122 | (grep 0건) |
| `audit.action.timetable_rename` | 시간표 이름 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:123 | (grep 0건) |
| `audit.action.timetable_edit_confirmed` | 확정본 직접 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:124 | (grep 0건) |
| `audit.action.timetable_save` | 시안 저장 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:125 | (grep 0건) |
| `audit.action.timetable_delete` | 시간표 지움 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:126 | (grep 0건) |
| `audit.action.timetable_excel` | 시간표 엑셀 반영 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:127 | (grep 0건) |
| `audit.action.timetable_excel_undo` | 시간표 엑셀 되돌림 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:128 | (grep 0건) |
| `audit.action.archived_force_edit` | 지난 학기 확인 후 고침 | 기록 탭 › 동작 칸 › 서버가 남긴 동작 이름을 보일 때 | shared/text/audit.js:129 | (grep 0건) |
| `audit.table.special_room_group` | {낱말:특별실} 묶음 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:133 | (grep 0건) |
| `audit.table.teaching_load` | 시수 줄 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:134 | (grep 0건) |
| `audit.table.special_room_rule` | {낱말:특별실} 규칙 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:135 | (grep 0건) |
| `audit.table.app_user` | 계정 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:136 | (grep 0건) |
| `audit.table.attendance` | {낱말:근태} | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:137 | (grep 0건) |
| `audit.table.booking` | 예약 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:138 | (grep 0건) |
| `audit.table.classroom` | 반 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:139 | (grep 0건) |
| `audit.table.delete_batch` | 지운 묶음 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:140 | (grep 0건) |
| `audit.table.special_room` | {낱말:특별실} | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:141 | (grep 0건) |
| `audit.table.subject` | {낱말:교과} | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:142 | (grep 0건) |
| `audit.table.membership` | 명단 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:143 | (grep 0건) |
| `audit.table.month_close` | {낱말:근태} 마감 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:144 | (grep 0건) |
| `audit.table.org` | 기관 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:145 | (grep 0건) |
| `audit.table.room_lock` | {낱말:특별실} 잠금 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:146 | (grep 0건) |
| `audit.table.substitute` | {낱말:보결} | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:147 | (grep 0건) |
| `audit.table.term` | 학기 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:148 | (grep 0건) |
| `audit.table.timetable` | 시간표 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:149 | (grep 0건) |
| `audit.table.app_setting` | 앱 설정 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:150 | (grep 0건) |
| `audit.table.error_report` | 오류 기록 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:151 | (grep 0건) |
| `audit.table.transfer_request` | 전출 요청 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:152 | (grep 0건) |
| `audit.table.board_post` | 도움·요청 글 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:153 | (grep 0건) |
| `audit.table.pin` | 고정·금지·피하기 칸 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:154 | (grep 0건) |
| `audit.table.link_request` | 계정 연결 요청 | 기록 탭 › 대상 칸 › 어느 표를 고쳤는지 보일 때 | shared/text/audit.js:155 | (grep 0건) |
| `audit.field.on_date` | 날짜 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:159 | (grep 0건) |
| `audit.field.date` | 날짜 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:160 | (grep 0건) |
| `audit.field.starts_on` | 적용 시작일 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:161 | (grep 0건) |
| `audit.field.name` | 이름 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:162 | (grep 0건) |
| `audit.field.hours` | 시간 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:163 | (grep 0건) |
| `audit.field.ym` | 해당 월 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:164 | (grep 0건) |
| `audit.field.role` | 권한 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:165 | (grep 0건) |
| `audit.field.status` | 상태 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:166 | (grep 0건) |
| `audit.field.grade` | 등급 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:167 | (grep 0건) |
| `audit.field.taken` | 맡은 사람 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:168 | (grep 0건) |
| `audit.field.by` | 올린 사람 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:169 | (grep 0건) |
| `audit.field.for` | 결강 선생님 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:170 | (grep 0건) |
| `audit.field.ids` | 건수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:171 | (grep 0건) |
| `audit.field.batch` | 묶음 번호 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:172 | (grep 0건) |
| `audit.field.classes` | 반 수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:173 | (grep 0건) |
| `audit.field.periods` | 교시 수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:174 | (grep 0건) |
| `audit.field.classrooms` | 반 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:175 | (grep 0건) |
| `audit.field.loads` | 시수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:176 | (grep 0건) |
| `audit.field.cells` | 칸 수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:177 | (grep 0건) |
| `audit.field.made` | 만든 수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:178 | (grep 0건) |
| `audit.field.failed` | 실패 수 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:179 | (grep 0건) |
| `audit.field.from` | 이전 학기 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:180 | (grep 0건) |
| `audit.field.cell` | 칸 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:181 | (grep 0건) |
| `audit.field.reason` | 사유 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:182 | (grep 0건) |
| `audit.field.swap` | 두 칸 맞바꿈 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:183 | (grep 0건) |
| `audit.field.weekday` | 요일 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:184 | (grep 0건) |
| `audit.field.period` | 교시 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:185 | (grep 0건) |
| `audit.field.classroom_id` | 반 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:186 | (grep 0건) |
| `audit.field.start` | 시작 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:187 | (grep 0건) |
| `audit.field.end` | 끝 | 기록 탭 › 대상 칸 요약 › 항목 이름을 보일 때 | shared/text/audit.js:188 | (grep 0건) |
| `audit.value.count` | {개수}개 | 기록 탭 › 대상 칸 요약 › 값을 사람 말로 바꿀 때 | shared/text/audit.js:192 | shared/audit-labels.js:13 |
| `audit.value.yes` | 예 | 기록 탭 › 대상 칸 요약 › 값을 사람 말로 바꿀 때 | shared/text/audit.js:193 | shared/audit-labels.js:13 |
| `audit.value.no` | 아니오 | 기록 탭 › 대상 칸 요약 › 값을 사람 말로 바꿀 때 | shared/text/audit.js:194 | shared/audit-labels.js:13 |
| `audit.value.before` | 이전 {이름} {값} | 기록 탭 › 대상 칸 요약 › 값을 사람 말로 바꿀 때 | shared/text/audit.js:195 | shared/audit-labels.js:42 |
| `audit.grade.a_name` | 담임(반이 전담 수업 중) | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:199 | (grep 0건) |
| `audit.grade.a_hint` | 우리 반이 지금 전담 수업이라 몸이 비는 담임 | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:200 | (grep 0건) |
| `audit.grade.b_name` | 담임(하교한 뒤) | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:201 | (grep 0건) |
| `audit.grade.b_hint` | 우리 반이 이미 하교한 시간의 담임 | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:202 | (grep 0건) |
| `audit.grade.c_name` | 전담(그 시간 비는 분) | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:203 | (grep 0건) |
| `audit.grade.c_hint` | 다른 시간엔 수업이 있고 이 시간만 비는 전담·비교과 | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:204 | (grep 0건) |
| `audit.grade.d_name` | 수업 없는 분·그 밖 | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:205 | (grep 0건) |
| `audit.grade.d_hint` | 시간표에 수업이 하나도 없는 전담·비교과, 그리고 강사·보조 선생님(경고 표시) | 보결 › 후보 등급 이름표 › 후보를 보여 줄 때 | shared/text/audit.js:206 | (grep 0건) |
