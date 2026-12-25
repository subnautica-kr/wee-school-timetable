# 문구 전수 — operations (111줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1607 에서 다시 뽑음). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `operations.form.date_label` | 날짜 | 특별실·보결 화면 › 날짜·교시 칸 › 예약·결강을 입력할 때 | shared/text/operations.js:5 | web/src/operations/Rooms.jsx:65 · web/src/operations/Substitute.jsx:141 |
| `operations.form.period_label` | 교시 | 특별실·보결 화면 › 날짜·교시 칸 › 예약·결강을 입력할 때 | shared/text/operations.js:6 | web/src/operations/Rooms.jsx:66 · web/src/operations/Rooms.jsx:123 |
| `operations.form.period_hint` | 학교 기준 {교시}교시 | 특별실·보결 화면 › 날짜·교시 칸 › 예약·결강을 입력할 때 | shared/text/operations.js:7 | web/src/operations/Rooms.jsx:61 |
| `operations.rooms_tabs.book` | 예약 | 특별실 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:11 | web/src/operations/Rooms.jsx:73 |
| `operations.rooms_tabs.free` | 빈 교실 | 특별실 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:12 | web/src/operations/Rooms.jsx:73 |
| `operations.rooms_tabs.lock` | {낱말:특별실} 잠금 | 특별실 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:13 | web/src/operations/Rooms.jsx:73 |
| `operations.rooms_ask.overlap` | 겹쳐요 — 이 시각 이 {낱말:특별실}(은/는) 이미 쓰여요.
{겹침}
그래도 예약할까요? | 특별실 화면 › 예약하기 단추 › 같은 시각에 이미 쓰이는 방일 때 | shared/text/operations.js:17 | web/src/operations/Rooms.jsx:45 |
| `operations.rooms_ask.yes` | 그래도 예약 | 특별실 화면 › 예약하기 단추 › 같은 시각에 이미 쓰이는 방일 때 | shared/text/operations.js:18 | web/src/operations/Rooms.jsx:45 |
| `operations.rooms_ask.no` | 그만두기 | 특별실 화면 › 예약하기 단추 › 같은 시각에 이미 쓰이는 방일 때 | shared/text/operations.js:19 | web/src/operations/Rooms.jsx:45 |
| `operations.rooms_book.empty_lead` | [[{낱말:특별실}]]은 「학교 자료」 화면의 {낱말:특별실} 칸에서 먼저 등록해요. 등록하면 여기서 고를 수 있어요. | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:23 | web/src/operations/Rooms.jsx:80 |
| `operations.rooms_book.empty_go` | 학교 자료에서 {낱말:특별실} 등록하러 가기 | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:24 | web/src/operations/Rooms.jsx:81 |
| `operations.rooms_book.empty_admin_only` | 등록은 기관 관리자가 해요. | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:25 | web/src/operations/Rooms.jsx:82 |
| `operations.rooms_book.room_label` | [[{낱말:특별실}]] | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:26 | web/src/operations/Rooms.jsx:85 |
| `operations.rooms_book.book_button` | 예약하기 | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:27 | web/src/operations/Rooms.jsx:87 |
| `operations.rooms_book.line` | {날짜} · {교시}교시 · {특별실} | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:28 | web/src/operations/Rooms.jsx:59 |
| `operations.rooms_book.cancel` | 취소 | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:29 | web/src/operations/Rooms.jsx:94 |
| `operations.rooms_book.cancel_ask` | {줄} 예약을 취소할까요? | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:30 | web/src/operations/Rooms.jsx:94 |
| `operations.rooms_book.none` | 오늘 이후 예약이 없어요. | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:31 | web/src/operations/Rooms.jsx:100 |
| `operations.rooms_free.find_button` | 빈 교실 찾기 | 특별실 화면 › 빈 교실 탭 › 빈 교실을 찾을 때 | shared/text/operations.js:35 | web/src/operations/Rooms.jsx:106 |
| `operations.rooms_free.free_badge` | 비어 있음 | 특별실 화면 › 빈 교실 탭 › 빈 교실을 찾을 때 | shared/text/operations.js:36 | web/src/operations/Rooms.jsx:112 |
| `operations.rooms_lock.room_label` | {낱말:특별실} | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:40 | web/src/operations/Rooms.jsx:120 |
| `operations.rooms_lock.locks_failed` | 잠근 칸 목록을 불러오지 못했어요. 화면을 새로 고쳐 주세요. | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:41 | web/src/operations/Rooms.jsx:75 |
| `operations.rooms_lock.weekday_label` | 요일 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:42 | web/src/operations/Rooms.jsx:122 |
| `operations.rooms_lock.memo_label` | 메모 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:43 | web/src/operations/Rooms.jsx:125 |
| `operations.rooms_lock.lock_button` | 칸 잠그기 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:44 | web/src/operations/Rooms.jsx:126 |
| `operations.rooms_lock.line` | {특별실} · {요일}요일 {교시}교시 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:45 | web/src/operations/Rooms.jsx:60 |
| `operations.rooms_lock.release` | 풀기 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:46 | web/src/operations/Rooms.jsx:130 |
| `operations.rooms_lock.release_ask` | {줄} 칸의 잠금을 걷을까요? 적어 둔 메모도 함께 사라져요. | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:47 | web/src/operations/Rooms.jsx:130 |
| `operations.rooms_lock.release_yes` | 잠금 걷기 | 특별실 화면 › 고정 잠금 탭 › 관리자가 칸을 잠글 때 | shared/text/operations.js:48 | web/src/operations/Rooms.jsx:130 |
| `operations.sub_tabs.list` | {낱말:보결} 목록 | 보결 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:52 | web/src/operations/Substitute.jsx:46 |
| `operations.sub_tabs.new` | 올리기 | 보결 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:53 | web/src/operations/Substitute.jsx:46 |
| `operations.sub_tabs.fair` | 형평성 | 보결 화면 › 위쪽 탭 줄 › 화면을 열 때 | shared/text/operations.js:54 | web/src/operations/Substitute.jsx:46 |
| `operations.sub_list.warn_prefix` | 주의: {내용} | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:58 | web/src/operations/Substitute.jsx:11 |
| `operations.sub_list.warn_word` | 주의 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:59 | web/src/operations/Substitute.jsx:48 |
| `operations.sub_list.none` | 오늘 이후 올라온 {낱말:보결}(이/가) 없어요. | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:60 | web/src/operations/Substitute.jsx:51 |
| `operations.sub_list.no_confirmed` | 아직 확정된 시간표가 없어서 {낱말:보결}을(를) 올릴 수 없어요 — 시안만 있다면 관리자가 「시간표 격자」 탭에서 시안을 확정해야 해요. | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:61 | web/src/operations/Substitute.jsx:51 |
| `operations.sub_list.date_period` | {날짜} · {교시}교시 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:62 | web/src/operations/Substitute.jsx:12 |
| `operations.sub_list.absent` | 결강 {이름} | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:63 | web/src/operations/Substitute.jsx:13 |
| `operations.sub_list.taken` | 맡은 분 {이름} | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:64 | web/src/operations/Substitute.jsx:14 |
| `operations.sub_list.outside_tag` |  (명단 밖) | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:65 | web/src/operations/Substitute.jsx:58 · web/src/operations/Substitute.jsx:171 |
| `operations.sub_list.take` | 내가 맡기 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:66 | web/src/operations/Substitute.jsx:60 |
| `operations.sub_list.candidates` | 후보 보기 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:67 | web/src/operations/Substitute.jsx:61 |
| `operations.sub_list.release` | 맡기 해제 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:68 | web/src/operations/Substitute.jsx:62 |
| `operations.sub_list.cancel` | 취소 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:69 | web/src/operations/Substitute.jsx:63 |
| `operations.sub_list.cancel_confirm_taken` | {이름} 님이 맡은 {낱말:보결}(이에요/예요). 취소하면 맡은 분에게 알림이 가요. 취소할까요? | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:70 | web/src/operations/Substitute.jsx:20 |
| `operations.sub_list.lesson` | {반} {과목} | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:71 | (grep 0건) |
| `operations.sub_done.took` | 맡았어요 | 보결 화면 › 보결 목록 탭 › 단추를 누른 뒤 알림을 띄울 때 | shared/text/operations.js:75 | web/src/operations/Substitute.jsx:60 |
| `operations.sub_done.released` | 해제했어요 | 보결 화면 › 보결 목록 탭 › 단추를 누른 뒤 알림을 띄울 때 | shared/text/operations.js:76 | web/src/operations/Substitute.jsx:62 |
| `operations.sub_done.canceled` | 취소했어요 | 보결 화면 › 보결 목록 탭 › 단추를 누른 뒤 알림을 띄울 때 | shared/text/operations.js:77 | web/src/operations/Substitute.jsx:63 |
| `operations.sub_done.assigned` | 지정했어요 | 보결 화면 › 보결 목록 탭 › 단추를 누른 뒤 알림을 띄울 때 | shared/text/operations.js:78 | web/src/operations/Substitute.jsx:69 |
| `operations.sub_done.posted` | {낱말:보결}(을/를) 올렸어요. | 보결 화면 › 보결 목록 탭 › 단추를 누른 뒤 알림을 띄울 때 | shared/text/operations.js:79 | web/src/operations/Substitute.jsx:135 |
| `operations.sub_cand.title` | [[{낱말:보결}]] 후보 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:83 | web/src/operations/Substitute.jsx:68 |
| `operations.sub_cand.no_room_title` | 담임 {명수}명에 반이 안 붙어 있어 수업 중인지 몰라요(후보 맨 아래에 있어요) | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:84 | web/src/operations/Substitute.jsx:15 |
| `operations.sub_cand.no_room_go` | 붙이러 가기 → 학교 자료의 반 표 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:85 | web/src/operations/Substitute.jsx:84 |
| `operations.sub_cand.no_timetable` | 그 날 적용되는 확정 시간표가 없어 등급을 못 냈어요. | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:86 | web/src/operations/Substitute.jsx:87 |
| `operations.sub_cand.order_hint` | 위에 있는 분부터 권해요. 배지는 그 선생님이 어떤 처지인지를 말해요. | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:87 | web/src/operations/Substitute.jsx:88 |
| `operations.sub_cand.take_count` | 이번 학기 {낱말:보결} {횟수}회 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:88 | web/src/operations/Substitute.jsx:16 |
| `operations.sub_cand.same_time` | 같은 시간 맡음 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:89 | web/src/operations/Substitute.jsx:91 |
| `operations.sub_cand.assign` | 지정 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:90 | web/src/operations/Substitute.jsx:92 · web/src/operations/Substitute.jsx:102 |
| `operations.sub_cand.why_title` | 제외 — 왜 안 되는지 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:91 | web/src/operations/Substitute.jsx:95 |
| `operations.sub_cand.assign_anyway` | 그래도 지정 | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:92 | web/src/operations/Substitute.jsx:97 |
| `operations.sub_cand.outside_label` | 명단 밖 이름(강사 등) | 보결 화면 › 후보 창 › 후보 보기를 눌렀을 때 | shared/text/operations.js:93 | web/src/operations/Substitute.jsx:101 |
| `operations.sub_new.absent_label` | 결강하는 분(관리자 대신 올리기) | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:97 | web/src/operations/Substitute.jsx:140 |
| `operations.sub_new.absent_ph` | 비우면 나 | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:98 | web/src/operations/Substitute.jsx:140 |
| `operations.sub_new.all_day` | 종일 결강(그 날 내 수업 전부) | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:99 | web/src/operations/Substitute.jsx:143 |
| `operations.sub_new.pick_title` | 결강하는 수업을 골라 주세요 | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:100 | web/src/operations/Substitute.jsx:146 |
| `operations.sub_new.pick_none` | 그 날 적용되는 시간표에 수업이 없어요 | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:101 | web/src/operations/Substitute.jsx:147 |
| `operations.sub_new.no_confirmed` | 그 날 적용되는 확정 시간표가 없어서 {낱말:보결}을(를) 올릴 수 없어요 — 시안만 있다면 관리자가 「시간표 격자」 탭에서 시안을 확정해야 해요. | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:102 | web/src/operations/Substitute.jsx:142 |
| `operations.sub_new.pick_posted` | 이미 올렸어요 | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:103 | web/src/operations/Substitute.jsx:149 |
| `operations.sub_new.pick_line` | {교시}교시 · {반} {과목} | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:104 | web/src/operations/Substitute.jsx:19 |
| `operations.sub_new.kind_label` | 구분(병가·출장 등) | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:105 | web/src/operations/Substitute.jsx:154 |
| `operations.sub_new.reason_label` | 사유 (암호화되어 본인·관리자만 봐요) | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:106 | web/src/operations/Substitute.jsx:155 |
| `operations.sub_new.submit` | {낱말:보결} 올리기 | 보결 화면 › 올리기 탭 › 결강을 올릴 때 | shared/text/operations.js:107 | web/src/operations/Substitute.jsx:157 |
| `operations.sub_fair.lead` | 이번 학기에 맡은 횟수 — 적게 간(안 간) 분이 위에 와요. | 보결 화면 › 형평성 탭 › 맡은 횟수를 볼 때 | shared/text/operations.js:111 | web/src/operations/Substitute.jsx:168 |
| `operations.sub_fair.count` | {횟수}회 | 보결 화면 › 형평성 탭 › 맡은 횟수를 볼 때 | shared/text/operations.js:112 | web/src/operations/Substitute.jsx:17 |
| `operations.sub_fair.last` |  · 마지막 {날짜} | 보결 화면 › 형평성 탭 › 맡은 횟수를 볼 때 | shared/text/operations.js:113 | web/src/operations/Substitute.jsx:18 |
| `operations.err.book_overlap` | 겹쳐요 — 그래도 예약할지 확인해 주세요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:117 | server/routes/booking.js:103 |
| `operations.err.book_locked` | 관리자가 잠근 칸이라 예약할 수 없어요. 기관 관리자에게 물어보세요. | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:118 | server/routes/booking.js:99 · web/src/operations/Rooms.jsx:43 |
| `operations.err.book_locked_note` | 관리자가 잠근 칸이라 예약할 수 없어요({메모}). 기관 관리자에게 물어보세요. | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:119 | server/routes/booking.js:99 · web/src/operations/Rooms.jsx:43 |
| `operations.err.sub_taken` | 이미 다른 분이 맡았거나 취소된 건이에요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:120 | server/routes/substitute.js:265 |
| `operations.err.sub_not_taken` | 맡은 건이 아니에요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:121 | server/routes/substitute.js:309 |
| `operations.err.sub_self_take` | 내가 결강한 수업은 내가 맡을 수 없어요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:122 | server/routes/substitute.js:247 |
| `operations.err.sub_bad_period` | {날짜} {교시}교시에는 결강할 수업이 없어요. 그 날 내 시간표에 있는 수업만 고를 수 있어요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:123 | server/routes/substitute.js:208 |
| `operations.err.sub_all_posted` | 고른 수업은 모두 이미 올라와 있어요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:124 | server/routes/substitute.js:228 |
| `operations.err.sub_no_timetable` | 그 날 적용되는 확정 시간표가 없어서 결강을 올릴 수 없어요. 시안만 있다면 관리자가 「시간표 격자」 탭에서 시안을 확정해야 해요. | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:125 | server/routes/substitute.js:212 |
| `operations.err.no_periods` | 이 선생님은 확정된 시간표에 그날 수업이 없어요. 시간표 격자에서 수업 칸에 선생님을 넣거나, 확정본을 확인하세요. | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:126 | server/routes/substitute.js:21 · server/routes/substitute.js:212 |
| `operations.book_notice.past` | 지난 날짜의 예약이에요 — 저장은 했어요. | 특별실 예약 › 예약 저장 뒤 알림 줄 › 지난 날짜나 학교 교시를 넘겨 예약했을 때(막지 않고 저장함) | shared/text/operations.js:130 | server/routes/booking.js:93 |
| `operations.book_notice.period` | 학교 기준({교시}교시)을 넘는 교시의 예약이에요 — 저장은 했어요. | 특별실 예약 › 예약 저장 뒤 알림 줄 › 지난 날짜나 학교 교시를 넘겨 예약했을 때(막지 않고 저장함) | shared/text/operations.js:131 | server/routes/booking.js:94 |
| `operations.book_found.lesson` | 그 시각에 {학년}-{반} 수업이 잡혀 있어요 | 특별실 예약 › 겹침 확인 › 겹친 이유 글 | shared/text/operations.js:135 | server/routes/booking.js:53 |
| `operations.book_found.lock` | 관리자가 잠근 칸이에요 | 특별실 예약 › 겹침 확인 › 겹친 이유 글 | shared/text/operations.js:136 | server/routes/booking.js:54 |
| `operations.book_found.lock_note` | 관리자가 잠근 칸이에요 ({메모}) | 특별실 예약 › 겹침 확인 › 겹친 이유 글 | shared/text/operations.js:137 | server/routes/booking.js:54 |
| `operations.book_found.other` | {이름} 님이 같은 시각에 예약했어요 | 특별실 예약 › 겹침 확인 › 겹친 이유 글 | shared/text/operations.js:138 | server/routes/booking.js:55 |
| `operations.book_found.capacity` | {반}개 반 > 정원 {정원}반 | 특별실 예약 › 겹침 확인 › 겹친 이유 글 | shared/text/operations.js:139 | server/routes/booking.js:58 |
| `operations.book_why.lesson` | {학년}-{반} 수업 | 특별실 예약 › 빈 방 찾기 › 못 쓰는 이유 글 | shared/text/operations.js:143 | server/routes/booking.js:175 |
| `operations.book_why.lock` | {낱말:특별실} 잠금 | 특별실 예약 › 빈 방 찾기 › 못 쓰는 이유 글 | shared/text/operations.js:144 | server/routes/booking.js:176 |
| `operations.book_why.lock_note` | {낱말:특별실} 잠금 ({메모}) | 특별실 예약 › 빈 방 찾기 › 못 쓰는 이유 글 | shared/text/operations.js:145 | server/routes/booking.js:176 |
| `operations.book_why.booked` | {이름} 예약 | 특별실 예약 › 빈 방 찾기 › 못 쓰는 이유 글 | shared/text/operations.js:146 | server/routes/booking.js:177 |
| `operations.mine_sub.title` | 내가 맡은 {낱말:보결} | 내 시간표 › 시간표 아래 › 내가 맡은 보결이 있을 때 | shared/text/operations.js:150 | web/src/grid/Mine.jsx:94 |
| `operations.mine_sub.badge` | {낱말:보결} | 내 시간표 › 시간표 아래 › 내가 맡은 보결이 있을 때 | shared/text/operations.js:151 | web/src/grid/Mine.jsx:82 |
| `operations.mine_sub.line` | {날짜} {교시}교시 · {반} {과목} (결강 {이름}) | 내 시간표 › 시간표 아래 › 내가 맡은 보결이 있을 때 | shared/text/operations.js:152 | web/src/grid/Mine.jsx:15 |
| `operations.sub_warn.taken` | 같은 시간에 이미 다른 {낱말:보결}(을/를) 맡았어요 | 보결·시간표 › 저장 뒤 알림 줄 › 경고가 붙을 때 | shared/text/operations.js:156 | server/routes/substitute.js:257 |
| `operations.sub_warn.no_timetable` | 그 날 적용되는 확정 시간표가 없어 등급을 못 냈어요 | 보결·시간표 › 저장 뒤 알림 줄 › 경고가 붙을 때 | shared/text/operations.js:157 | server/routes/substitute.js:258 |
| `operations.sub_warn.edit_confirmed` | 확정된 시간표를 고쳤어요 | 보결·시간표 › 저장 뒤 알림 줄 › 경고가 붙을 때 | shared/text/operations.js:158 | server/routes/timetables.js:121 |
| `operations.rooms_book.booked` | 예약했어요. | 특별실 화면 › 예약 탭 › 방을 고르고 예약할 때 | shared/text/operations.js:32 | web/src/operations/Rooms.jsx:60 |
| `operations.rooms_free.book` | 예약 | 특별실 화면 › 빈 교실 탭 › 빈 교실을 찾을 때 | shared/text/operations.js:38 | web/src/operations/Rooms.jsx:117 |
| `operations.sub_list.none_past` | 최근 30일에 올라온 {낱말:보결}(이/가) 없어요. | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:63 | web/src/operations/Substitute.jsx:59 |
| `operations.sub_list.range_upcoming` | 다가올 결강 | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:64 | web/src/operations/Substitute.jsx:58 |
| `operations.sub_list.range_past` | 지난 결강(30일) | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:65 | web/src/operations/Substitute.jsx:58 |
| `operations.sub_list.cancel_confirm_open` | 이 결강을 취소할까요? 취소하면 되돌릴 수 없어서 다시 올려야 해요. | 보결 화면 › 보결 목록 탭 › 올라온 보결을 볼 때 | shared/text/operations.js:75 | web/src/operations/Substitute.jsx:71 |
| `operations.sub_fair.load_fail` | 형평성 횟수를 못 불러왔어요: {내용} | 보결 화면 › 형평성 탭 › 맡은 횟수를 볼 때 | shared/text/operations.js:120 | web/src/operations/Substitute.jsx:20 |
| `operations.err.sub_cancelled` | 그새 취소된 {낱말:보결}(이에요/예요) — 맡을 필요가 없어요 | 특별실 예약·보결 › 저장 단추 › 서버가 거절할 때 | shared/text/operations.js:128 | server/routes/substitute.js:275 |
