# 문구 전수 — school (647줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `school.class.shrink_button` | {학년}학년 맨 뒤 반 지우기 | 학교 자료 화면 › 반 줄 아래 단추 › 반 줄이기를 누를 때 | shared/text/school.js:5 | web/src/school/SchoolPage.jsx:341 |
| `school.class.shrink_none` | {학년}학년에는 지울 반이 없어요. | 학교 자료 화면 › 반 줄 아래 단추 › 반 줄이기를 누를 때 | shared/text/school.js:6 | web/src/school/SchoolPage.jsx:311 |
| `school.class.shrink_lead` | 이 학년의 맨 뒤 반(반 번호가 가장 큰 반)을 지워요. 이 반의 시수표 줄과 시간표 칸은 함께 사라지고, 보관함에서 되살릴 수 있어요. | 학교 자료 화면 › 반 줄 아래 단추 › 반 줄이기를 누를 때 | shared/text/school.js:7 | web/src/school/SchoolPage.jsx:313 |
| `school.special.warn_hours_over` | {낱말:특별실} 사용 시수({사용})가 주당 시수({주당})보다 많아요. 주당 시수까지만 {낱말:특별실}(을/를) 써요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:11 | server/routes/loads.js:143 |
| `school.special.warn_block_whole` | 연강({연강}시수)은 쪼개지 않고 통째로 {낱말:특별실}(을/를) 써요. {낱말:특별실} 사용 시수({사용})와 맞지 않는 칸은 {낱말:특별실}(을/를) 붙인 채 알려 드려요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:12 | server/routes/loads.js:145 |
| `school.special.warn_both` | {낱말:특별실}(과/와) 묶음을 함께 적어서 묶음은 비웠어요. 하나만 쓸 수 있어요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:13 | server/routes/loads.js:142 |
| `school.special.warn_group_empty` | 묶음에 들어 있는 {낱말:특별실}(이/가) 없어요. {낱말:특별실}(을/를) 하나 이상 골라 주세요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:14 | server/routes/school.js:486 |
| `school.special.warn_group_one` | 묶음에 {낱말:특별실}(이/가) 하나뿐이에요. {낱말:특별실} 하나만 적어도 같아요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:15 | server/routes/school.js:486 |
| `school.special.warn_group_missing` | 지워진 {낱말:특별실}(은/는) 묶음에서 뺐어요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:16 | server/routes/school.js:485 |
| `school.special.group_name_dup` | 같은 이름의 묶음이 이미 있어요. | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:17 | (grep 0건) |
| `school.special.free_used` | {사용}/{정원}반 사용 중 | 학교 자료 화면 › 특별실 묶음·시수표 줄 › 저장한 뒤 알림을 띄울 때 | shared/text/school.js:18 | web/src/operations/Rooms.jsx:62 |
| `school.room.title` | {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:22 | web/src/school/SpecialRooms.jsx:159 |
| `school.room.capacity_label` | {이름} 정원 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:23 | web/src/school/SpecialRooms.jsx:150 |
| `school.room.capacity_ph` | 정원 없음 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:24 | web/src/school/SpecialRooms.jsx:169 |
| `school.room.capacity_prefix` | 정원  | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:25 | web/src/school/SpecialRooms.jsx:170 |
| `school.room.capacity_show` | 정원 {정원} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:26 | web/src/school/SpecialRooms.jsx:151 |
| `school.room.capacity_big` | 정원은 반 수예요 — {수}반이 맞나요? | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:27 | server/routes/school.js:125 |
| `school.room.capacity_range` | 정원은 {하한}~{상한} 사이의 정수로 적어 주세요(비우면 정원 없음). | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:28 | web/src/school/SpecialRooms.jsx:169 |
| `school.room.capacity_hint` | 정원은 한 번에 들어갈 수 있는 반 수예요. 비우면 정원 없음(한 반)으로 봐요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:29 | web/src/school/SpecialRooms.jsx:182 |
| `school.room.delete_lead` | 이 {낱말:특별실}(을/를) 지워요. 시수표·시간표 칸에서는 {낱말:특별실}만 비고, 오늘부터의 예약은 함께 사라져요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:30 | web/src/school/SpecialRooms.jsx:172 |
| `school.room.delete_button` | 지우기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:31 | web/src/school/SpecialRooms.jsx:172 |
| `school.room.name_ph` | 이름 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:32 | web/src/school/SpecialRooms.jsx:177 |
| `school.room.add_button` | 추가 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:33 | web/src/school/SpecialRooms.jsx:179 |
| `school.room.group_title` | {낱말:특별실} 묶음 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:34 | web/src/school/SpecialRooms.jsx:184 |
| `school.room.group_lead` | 「과학실 아무 곳」처럼 같은 종류 {낱말:특별실}(을/를) 한 묶음으로 만들면, 시수표 줄에서 {낱말:특별실} 하나 대신 묶음을 고를 수 있어요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:35 | web/src/school/SpecialRooms.jsx:185 |
| `school.room.group_none` | 아직 묶음이 없어요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:36 | web/src/school/SpecialRooms.jsx:186 |
| `school.room.name_gone` | (지워진 항목) | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:37 | web/src/school/SpecialRooms.jsx:55 · web/src/school/SpecialRooms.jsx:56 · web/src/school/SpecialRooms.jsx:154 외 1 |
| `school.room.group_name_label` | 묶음 이름 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:38 | web/src/school/SpecialRooms.jsx:192 |
| `school.room.group_name_ph` | 묶음 이름 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:39 | web/src/school/SpecialRooms.jsx:203 |
| `school.room.group_rooms_label` | 묶음에 넣을 {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:40 | web/src/school/SpecialRooms.jsx:194 |
| `school.room.group_rooms_ph` | {낱말:특별실} 고르기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:41 | web/src/school/SpecialRooms.jsx:194 · web/src/school/SpecialRooms.jsx:204 |
| `school.room.group_add` | 묶음 만들기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:42 | web/src/school/SpecialRooms.jsx:205 |
| `school.room.group_delete` | 묶음 지우기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:43 | web/src/school/SpecialRooms.jsx:196 |
| `school.room.group_delete_ask` | 「{이름}」 묶음을 지울까요? 이 묶음을 쓰던 시수표 줄은 {낱말:특별실}(이/가) 비어요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:44 | web/src/school/SpecialRooms.jsx:152 |
| `school.room.group_delete_yes` | 지우기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:45 | web/src/school/SpecialRooms.jsx:196 |
| `school.room.load_room_label` | {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:46 | web/src/school/SchoolPage.jsx:549 |
| `school.room.load_room_ph` | {낱말:특별실}(선택) | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:47 | web/src/school/SchoolPage.jsx:549 · web/src/school/SchoolPage.jsx:566 |
| `school.room.load_group_head` | 묶음 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:48 | web/src/school/SchoolPage.jsx:462 |
| `school.room.load_room_head` | {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:49 | web/src/school/SchoolPage.jsx:463 |
| `school.room.load_hours_label` | {낱말:특별실} 쓰는 시수 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:50 | web/src/school/SchoolPage.jsx:550 |
| `school.room.load_hours_ph` | {낱말:특별실} 전부 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:51 | web/src/school/SchoolPage.jsx:550 · web/src/school/SchoolPage.jsx:567 |
| `school.room.load_hours_hint` | {낱말:특별실} 쓰는 시수 — 비우면 시수 전부 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:52 | web/src/school/SchoolPage.jsx:567 |
| `school.room.load_hours_suffix` | 시수 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:53 | web/src/school/SchoolPage.jsx:550 |
| `school.room.load_show_room` | {낱말:특별실} {이름} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:54 | web/src/school/SchoolPage.jsx:469 |
| `school.room.load_show_hours` |  · {낱말:특별실} {시수}시수 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:55 | web/src/school/SchoolPage.jsx:469 |
| `school.room.load_show_all` |  · {낱말:특별실} 전부 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:56 | web/src/school/SchoolPage.jsx:469 |
| `school.room.group_tag` | 묶음 {이름} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:57 | web/src/school/SchoolSetup.jsx:20 |
| `school.room.rule_title` | {낱말:특별실} 쓰는 규칙 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:58 | web/src/school/SpecialRooms.jsx:89 |
| `school.room.rule_lead` | 「과학실은 3~6학년 과학」처럼 적어 두면, 시수표 줄에 {낱말:특별실}(을/를) 고르지 않아도 맞는 줄에 붙어요. 줄에서 직접 고른 {낱말:특별실}(이/가) 먼저예요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:59 | web/src/school/SpecialRooms.jsx:90 |
| `school.room.rule_room` | {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:60 | web/src/school/SpecialRooms.jsx:109 |
| `school.room.rule_subject` | {낱말:교과} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:61 | web/src/school/SpecialRooms.jsx:110 |
| `school.room.rule_grade` | 학년 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:62 | web/src/school/SpecialRooms.jsx:111 |
| `school.room.rule_grade_ph` | 전 학년 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:63 | web/src/school/SpecialRooms.jsx:99 · web/src/school/SpecialRooms.jsx:104 · web/src/school/SpecialRooms.jsx:111 |
| `school.room.rule_classes` | 반 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:64 | web/src/school/SpecialRooms.jsx:112 |
| `school.room.rule_classes_ph` | 학년 전체 · 3~6 · 4,6 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:65 | web/src/school/SpecialRooms.jsx:100 · web/src/school/SpecialRooms.jsx:104 · web/src/school/SpecialRooms.jsx:112 |
| `school.room.rule_hours` | 쓰는 시수 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:66 | web/src/school/SpecialRooms.jsx:113 |
| `school.room.rule_hours_ph` | 전부 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:67 | web/src/school/SpecialRooms.jsx:101 · web/src/school/SpecialRooms.jsx:113 |
| `school.room.rule_add` | 규칙 더하기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:68 | web/src/school/SpecialRooms.jsx:114 |
| `school.room.rule_delete` | 지우기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:69 | web/src/school/SpecialRooms.jsx:102 |
| `school.room.rule_delete_ask` | {이름} 규칙을 지울까요? 이 규칙으로 정해 둔 학년·반·시수가 사라져요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:70 | web/src/school/SpecialRooms.jsx:102 |
| `school.room.rule_delete_yes` | 지우기 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:71 | web/src/school/SpecialRooms.jsx:102 |
| `school.room.rule_need_pick` | 골라 주세요 | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:72 | web/src/school/SpecialRooms.jsx:84 |
| `school.room.rule_bad` | {칸} 칸을 읽지 못했어요. 숫자나 3~6·4,6 꼴로 적어 주세요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:73 | web/src/school/SpecialRooms.jsx:49 |
| `school.room.rule_grade_one` | 이미 있는 규칙 줄엔 학년을 하나만 적어요. 여러 학년이면 아래 줄에서 3~6 꼴로 더하면 학년마다 한 줄씩 생겨요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:74 | web/src/school/SpecialRooms.jsx:48 |
| `school.room.rule_need` | {낱말:특별실}(과/와) {낱말:교과}(을/를) 고른 뒤 더해 주세요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:75 | web/src/school/SpecialRooms.jsx:65 |
| `school.room.rule_by_rule` | 규칙으로 붙은 {낱말:특별실} | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:76 | web/src/school/SchoolPage.jsx:548 · web/src/school/SchoolPage.jsx:552 |
| `school.room.room_none` | 아직 {낱말:특별실}(이/가) 없어요. | 학교 기본 › 특별실·특별실 묶음 · 시수표 › 특별실 고르기 · 학교 상태 › 점검 | shared/text/school.js:77 | web/src/school/SpecialRooms.jsx:162 |
| `school.pin.delete_ask` | 이 {종류} 줄을 지울까요?<br>{대상} · {요일} {교시}교시 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:81 | web/src/school/SchoolPage.jsx:600 |
| `school.pin.delete_yes` | 지우기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:82 | web/src/school/SchoolPage.jsx:612 |
| `school.pin.empty` | 아직 고정·금지·피하기 줄이 없어요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:83 | web/src/school/SchoolPage.jsx:607 |
| `school.pin.no_subject` |  · {낱말:교과} 없음(그 칸은 비워 둠) | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:84 | web/src/school/SchoolPage.jsx:611 |
| `school.pin.org_limit` | 학교 기준 {값}교시 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:85 | web/src/school/SchoolPage.jsx:621 |
| `school.pin.subject_ph` | {낱말:교과}(선택) | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:86 | web/src/school/PinGrid.jsx:91 · web/src/school/SchoolPage.jsx:623 |
| `school.pin.subject_hint` | 비워도 돼요 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:87 | web/src/school/PinGrid.jsx:91 · web/src/school/SchoolPage.jsx:623 |
| `school.pin.bulk_bad_cell` | 시간표에 없는 칸이라 넣지 않았어요 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:88 | server/routes/pins.js:141 |
| `school.pin.avoid_teacher_only` | 「피하기」는 선생님에게만 넣을 수 있어요. 반·{낱말:특별실}은 「금지」로 넣어 주세요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:89 | server/routes/pins.js:110 · server/routes/pins.js:132 |
| `school.pin.bulk_batch_label` | 고정·금지·피하기 여러 칸 ({개수}칸) | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:90 | server/routes/pins.js:150 |
| `school.pin.grid_open` | 격자로 고르기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:91 | web/src/school/SchoolPage.jsx:605 |
| `school.pin.grid_close` | 격자 닫기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:92 | web/src/school/SchoolPage.jsx:605 |
| `school.pin.grid_hint` | 칸을 눌러 모은 뒤 한 번에 보내요. 모은 칸을 다시 누르면 빠져요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:93 | web/src/school/PinGrid.jsx:83 |
| `school.pin.grid_pick_target` | 위에서 대상을 먼저 골라 주세요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:94 | web/src/school/PinGrid.jsx:93 |
| `school.pin.grid_release` | 풀기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:95 | web/src/school/PinGrid.jsx:79 |
| `school.pin.grid_avoid_hint` | 「피하기」는 되도록 피해 달라는 뜻이에요. 막지는 않아서, 어려우면 그 칸에도 들어가요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:96 | web/src/school/PinGrid.jsx:85 |
| `school.pin.grid_avoid_mark` | 피 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:97 | web/src/school/PinGrid.jsx:111 · web/src/school/PinGrid.jsx:116 |
| `school.pin.grid_avoid_corner_title` | 이 칸에는 「피하기」도 걸려 있어요 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:98 | web/src/school/PinGrid.jsx:114 |
| `school.pin.grid_send` | {개수}칸 보내기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:99 | web/src/school/PinGrid.jsx:128 |
| `school.pin.grid_clear` | 모은 칸 비우기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:100 | web/src/school/PinGrid.jsx:129 |
| `school.pin.grid_period_head` | 교시 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:101 | web/src/school/PinGrid.jsx:98 |
| `school.pin.grid_cell_label` | {요일} {교시}교시 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:102 | web/src/school/PinGrid.jsx:114 |
| `school.pin.grid_head_day` | {요일} 전부 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:103 | web/src/school/PinGrid.jsx:69 |
| `school.pin.grid_head_period` | {교시}교시 전부 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:104 | web/src/school/PinGrid.jsx:69 |
| `school.pin.grid_head_day_release` | {요일} 전부 풀기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:105 | web/src/school/PinGrid.jsx:69 |
| `school.pin.grid_head_period_release` | {교시}교시 전부 풀기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:106 | web/src/school/PinGrid.jsx:69 |
| `school.pin.grid_result` | 넣음 {넣음}칸 · 풀음 {풀음}칸 · 그대로 {그대로}칸 · 거부 {거부}칸 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:107 | web/src/school/PinGrid.jsx:135 |
| `school.pin.grid_rejected_line` | {요일} {교시}교시 — {사유} | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:108 | web/src/school/PinGrid.jsx:136 |
| `school.pin.grid_undo` | 되돌리기 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:109 | web/src/school/PinGrid.jsx:138 |
| `school.pin.grid_undone` | 방금 보낸 것을 되돌렸어요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:110 | web/src/school/PinGrid.jsx:73 |
| `school.pin.grid_load_failed` | 고정·금지·피하기 정보를 다 불러오지 못했어요. 격자가 실제와 다를 수 있으니 화면을 새로 열어 주세요. ({사유}) | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:111 | web/src/school/PinGrid.jsx:84 |
| `school.pin.grid_no_target_class` | 고를 반이 아직 없어요. 먼저 학교 기본에서 반을 넣어 주세요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:112 | web/src/school/PinGrid.jsx:93 |
| `school.pin.grid_no_target_teacher` | 고를 선생님이 아직 없어요. 먼저 학교 기본에서 명단을 넣어 주세요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:113 | web/src/school/PinGrid.jsx:93 |
| `school.pin.grid_no_target_room` | 고를 {낱말:특별실}이(가) 아직 없어요. 먼저 학교 기본에서 {낱말:특별실}(을/를) 넣어 주세요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:114 | web/src/school/PinGrid.jsx:93 |
| `school.pin.grid_rejected_more` | 외 {개수}개 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:115 | web/src/school/PinGrid.jsx:137 |
| `school.pin.add_button` | 추가 | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:116 | web/src/school/SchoolPage.jsx:624 |
| `school.pin.class_note` | 「고정」에 {낱말:교과}(을/를) 고르면 자동 생성이 그 반 그 칸에 그 {낱말:교과}(을/를) 놓아요. {낱말:교과}(을/를) 비우면 그 칸은 수업 없이 비워 둬요. 「금지」는 그 칸을 늘 비워요. | 교사·반 고정·금지·피하기 화면 › 지우기 단추 › 지우기 전 확인 창 | shared/text/school.js:117 | web/src/school/SchoolPage.jsx:627 |
| `school.excel.undo_kept_linked` | {수}명은 가입해 있어 남겼어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:121 | server/export/import.js:682 |
| `school.excel.undo_kept_used` | {수}줄은 그 뒤 시수·시간표에 쓰여서 남겼어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:122 | server/export/import.js:683 |
| `school.excel.undo_kept_dup` | {수}줄은 그사이 같은 줄이 새로 생겨서 되살리지 않았어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:123 | server/export/import.js:684 |
| `school.excel.undo_kept_orphan` | {수}줄은 딸린 반·선생님·{낱말:교과} 같은 것이 지워져 있어서 되살리지 않았어요. 그것부터 되살리세요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:124 | server/export/import.js:685 |
| `school.excel.undo_kept_gone` | {수}칸은 예전 값이 가리키던 것이 지워져 있어서 되돌리지 않았어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:125 | server/export/import.js:686 |
| `school.excel.key_head` | 관리 번호 — 지우거나 고치지 마세요(다시 올릴 때 같은 줄을 찾아요) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:126 | server/export/import.js:284 · server/export/schoolImport.js:363 |
| `school.excel.remove_head` | 지움(○ 를 적고 반영할 때 이 시트의 「지움」을 골라야 지워요) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:127 | server/export/import.js:285 · server/export/loadsWide.js:38 |
| `school.excel.key_name` | 관리 번호 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:128 | server/export/import.js:284 · server/export/import.js:379 · server/export/import.js:710 외 1 |
| `school.excel.key_note` | 다시 올릴 때 같은 줄을 찾는 번호예요. 지우거나 바꾸지 마세요. 새 줄이면 비워 두세요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:129 | server/export/import.js:386 |
| `school.excel.remove_name` | 지움 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:130 | server/export/import.js:285 · server/export/import.js:379 · server/export/loadsWide.js:38 |
| `school.excel.remove_note` | 이 줄을 지우려면 ○ 를 적어요. 파일에서 줄을 빼기만 하면 지워지지 않아요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:131 | server/export/import.js:385 |
| `school.excel.list_warn` | 목록에 없는 값이에요. 그대로 넣으려면 「예」를 눌러요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:132 | server/export/import.js:369 · server/export/loadsWideTemplate.js:131 |
| `school.excel.help_sheet` | 도움말 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:133 | server/export/import.js:350 · server/export/loadsWideTemplate.js:103 |
| `school.excel.list_sheet` | 목록 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:134 | server/export/import.js:360 · server/export/loadsWideTemplate.js:70 |
| `school.excel.error_sheet` | 오류 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:135 | server/export/import.js:703 |
| `school.excel.help_common` | 이 파일을 고쳐서 그대로 올리면 돼요. 새 줄은 맨 아래에 적고, 맨 끝 회색 「관리 번호」 칸은 비워 두세요. 머리 칸에 마우스를 올리면 적는 법이 보여요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:136 | server/export/import.js:353 · server/export/loadsWideTemplate.js:104 |
| `school.excel.help_setup` | 올리면 바로 저장돼요(못 읽은 줄은 빼고 넣어요). 못 읽은 칸은 빨갛게 칠한 파일로 돌려주고, 「방금 올린 것 되돌리기」로 되돌릴 수 있어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:137 | (grep 0건) |
| `school.excel.help_board` | 올리면 먼저 반영 미리 보기가 나오고, 「반영」을 누르면 들어가요. 못 읽은 칸은 빨갛게 칠한 파일로 돌려주고, 반영한 뒤에도 「방금 올린 것 되돌리기」로 되돌릴 수 있어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:138 | server/export/import.js:353 |
| `school.excel.help_preview` | 올리면 먼저 미리 보기가 나오고, 「반영하기」를 누르면 들어가요. 못 읽은 칸은 빨갛게 칠한 파일로 돌려주고, 반영한 뒤에도 「방금 올린 것 되돌리기」로 되돌릴 수 있어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:139 | server/export/import.js:353 |
| `school.excel.help_order` | 넣는 순서: 학년·반 → {낱말:특별실} → 명단 → 시수표 → 고정·금지·피하기 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:140 | server/export/import.js:353 |
| `school.excel.help_remove_apply` | 「지움」에 ○ 를 적은 줄은 반영할 때 지워요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:141 | server/export/import.js:352 |
| `school.excel.help_remove_setup` | 「지움」에 ○ 를 적은 줄은 올릴 때 지워요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:142 | (grep 0건) |
| `school.excel.help_remove_board` | 「지움」에 ○ 를 적은 줄은 미리 보기에서 지우기를 켤 때만 지워요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:143 | server/export/import.js:352 |
| `school.excel.error_col_sheet` | 시트 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:144 | server/export/import.js:709 |
| `school.excel.error_col_line` | 줄 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:145 | server/export/import.js:709 |
| `school.excel.error_col_head` | 칸 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:146 | server/export/import.js:709 |
| `school.excel.error_col_why` | 사유 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:147 | server/export/import.js:709 |
| `school.excel.error_intro` | 빨간 칸을 고쳐서 다시 올려 주세요. 나머지 줄은 먼저 반영할 수 있어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:148 | server/export/import.js:708 |
| `school.excel.error_note` | {사유}<br>고친 뒤 이 파일을 그대로 다시 올리면 돼요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:149 | server/export/import.js:701 |
| `school.excel.batch_label` | 엑셀 반영: {시트} | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:150 | server/export/import.js:487 · server/routes/loads.js:251 |
| `school.excel.yes_mark` | ○ | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:151 | server/export/import.js:204 · server/export/import.js:252 · server/export/import.js:254 외 4 |
| `school.excel.file_school` | 시수표·고정·금지·피하기.xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:152 | server/routes/roster.js:952 |
| `school.excel.file_whole` | 학교 자료 전체.xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:153 | server/routes/schoolSetup.js:240 · web/src/school/SchoolSetup.jsx:186 |
| `school.excel.file_marked` | 오류 표시.xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:154 | server/routes/loads.js:354 · server/routes/roster.js:992 · server/routes/schoolSetup.js:234 외 5 |
| `school.excel.file_wide` | 시수표 양식.xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:155 | server/routes/loads.js:323 · web/src/school/LoadUpload.jsx:73 · web/src/school/LoadUpload.jsx:82 외 1 |
| `school.excel.file_loads_template` | 시수표 양식(줄로 적기).xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:156 | server/routes/loads.js:320 · web/src/school/LoadUpload.jsx:81 |
| `school.excel.file_homeroom_template` | 담임 {낱말:교과} 양식.xlsx | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 모든 표에 같이 쓰는 머리줄·시트·도움말 | shared/text/school.js:157 | server/routes/export.js:108 · web/src/export/Output.jsx:260 |
| `school.excel_err.required` | 「{칸}」 칸이 비어 있어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:161 | server/export/import.js:461 · server/export/loadsWide.js:167 |
| `school.excel_err.too_long` | 「{칸}」 칸은 {최대}자까지 적어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:162 | server/export/import.js:462 · server/export/schoolImport.js:320 |
| `school.excel_err.key_unknown` | 관리 번호 {번호}에 맞는 줄이 없어요. 관리 번호는 내려받은 그대로 두거나, 새 줄이면 비워 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:163 | server/export/import.js:440 |
| `school.excel_err.key_dup` | 관리 번호 {번호}(이/가) 두 줄 넘게 있어요. 한 줄만 남겨 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:164 | server/export/import.js:441 |
| `school.excel_err.not_found` | 「{값}」(을/를) 목록에서 찾지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:165 | server/export/loadsImport.js:201 · server/export/loadsImport.js:215 · server/export/loadsImport.js:318 외 3 |
| `school.excel_err.lunch_after_over` | 점심 뒤 교시가 하루 교시 수보다 커요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:166 | server/export/schoolImport.js:72 |
| `school.excel_err.same_name` | 「{값}」 이름이 같은 분이 여럿이에요. 아이디로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:167 | server/export/loadsImport.js:205 · server/export/loadsWide.js:71 |
| `school.excel_err.number` | 「{칸}」 칸은 {최소}~{최대} 사이의 숫자로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:168 | server/export/loadsImport.js:181 · server/export/loadsWide.js:67 · server/export/schoolImport.js:12 외 1 |
| `school.excel_err.class_cell` | 반 칸은 3-1 꼴로 적어 주세요(비우면 학교 전체). | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:169 | server/export/loadsImport.js:211 · server/export/loadsWide.js:249 |
| `school.excel_err.duplicate` | 같은 줄이 이미 있어서 넣지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:170 | server/export/import.js:501 · server/routes/gridExcel.js:85 |
| `school.excel_err.row_ref` | 이 줄이 가리키는 것이 없어서 넣지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:171 | server/export/import.js:501 |
| `school.excel_err.row_check` | 이 줄에 빠졌거나 허용되지 않는 값이 있어서 넣지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:172 | server/export/import.js:501 |
| `school.excel_err.row_long` | 이 줄에 너무 긴 글자가 있어서 넣지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:173 | server/export/import.js:501 |
| `school.excel_err.row_bad` | 이 줄의 값을 저장하지 못했어요. 칸 값을 다시 살펴 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:174 | server/export/import.js:502 |
| `school.excel_err.not_xlsx` | 엑셀(.xlsx) 파일을 읽지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:175 | server/export/import.js:397 |
| `school.excel_err.empty_file` | 파일이 비어 있어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:176 | server/routes/gridExcel.js:63 · server/routes/gridExcel.js:73 · server/routes/roster.js:974 외 7 |
| `school.excel_err.no_sheet` | 이 파일에 「{시트}」 시트가 없어요. 내려받은 파일을 고쳐서 올려 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:177 | server/export/wholeFile.js:67 · server/routes/schoolSetup.js:64 |
| `school.excel_err.batch_missing` | 되돌릴 반영이 없어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:178 | server/export/import.js:577 · server/routes/gridExcel.js:98 |
| `school.excel_err.batch_done` | 이미 되돌린 반영이에요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:179 | server/export/import.js:578 |
| `school.excel_err.no_term` | 진행 중인 학기가 없어서 넣지 못했어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:180 | server/export/loadsImport.js:219 · server/export/loadsWide.js:108 · server/export/schoolImport.js:94 |
| `school.excel_err.weekday` | 요일은 월·화·수·목·금·토·일 중 한 글자로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:181 | server/export/loadsImport.js:350 |
| `school.excel_err.pin_target_kind` | 대상 종류는 선생님·반·{낱말:특별실} 중에서 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:182 | server/export/loadsImport.js:323 |
| `school.excel_err.pin_kind` | 고정·금지·피하기 칸은 「고정」·「금지」·「피하기」 중 하나로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:183 | server/export/loadsImport.js:369 |
| `school.excel_err.pin_avoid_target` | 「피하기」는 선생님 줄에만 적을 수 있어요. 반·{낱말:특별실}은 「금지」로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:184 | server/export/loadsImport.js:369 |
| `school.excel_err.pin_blank_both` | 요일과 교시를 둘 다 비우면 한 주 전체라 실수일 수 있어요. 둘 중 하나는 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:185 | server/export/loadsImport.js:348 |
| `school.excel_err.pin_day_off` | 「{요일}」요일은 이 학교가 수업하는 요일이 아니에요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:186 | server/export/loadsImport.js:351 |
| `school.excel_err.pin_period_off` | {교시}교시는 그 날 교시 수({마지막}교시)를 넘어요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:187 | server/export/loadsImport.js:363 |
| `school.excel_err.pin_period` | 교시는 3 · 1~3 · 5,6 · 1~3,5 꼴로 적어 주세요. 비우면 그 요일 종일이에요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:188 | server/export/loadsImport.js:356 |
| `school.excel_err.no_batch` | 되돌릴 반영 번호가 필요해요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:189 | server/routes/gridExcel.js:95 · server/routes/roster.js:1014 · server/routes/schoolSetup.js:352 |
| `school.excel_err.purpose` | 쓰임은 수업용 또는 예약용으로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:190 | server/export/schoolImport.js:322 |
| `school.excel_err.time` | 「{칸}」 칸은 12:10 꼴의 시각으로 적어 주세요. | 학교 자료 화면 › 엑셀 올리기 단추 › 반영 미리 보기에서 줄별 오류·서버 오류가 날 때 | shared/text/school.js:191 | server/export/schoolImport.js:74 |
| `school.excel_school.sheet` | 학교 기본 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:195 | server/export/schoolImport.js:54 |
| `school.excel_school.grade` | 학년 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:196 | (grep 0건) |
| `school.excel_school.classes` | 반 수(늘리기만 돼요) | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:197 | (grep 0건) |
| `school.excel_school.periods` | 하루 교시 수 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:198 | (grep 0건) |
| `school.excel_school.lunch_after` | 점심 전 교시(비우면 안 바꿔요) | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:199 | (grep 0건) |
| `school.excel_school.help` | 한 줄에 한 학년이에요. 반 수를 지금보다 줄이면 뒤쪽 반이 지운 것 보관함으로 가요(올리기 전에 한 번 물어요). | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:200 | server/export/schoolImport.js:55 |
| `school.excel_school.ask_drop` | 반 {반}개와 딸린 것 {반건}건이 지운 것 보관함으로 가요. 파일의 반 수가 지금보다 적어서예요. 그래도 반영할까요? | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:201 | server/export/schoolImport.js:172 |
| `school.excel_school.ask_drop_both` | {낱말:특별실} {방}개와 딸린 것 {건}건, 반 {반}개와 딸린 것 {반건}건이 지워져요. 그래도 반영할까요? | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:202 | server/export/schoolImport.js:171 |
| `school.excel_school.undo_split` | 줄인 반 {반}개는 지운 것 보관함에서 따로 되살려요. 되돌리기로는 돌아오지 않아요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:203 | server/export/schoolImport.js:138 |
| `school.excel_school.grade_note` | 학년을 숫자로 적어요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:204 | (grep 0건) |
| `school.excel_school.classes_head` | 반 수 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:205 | (grep 0건) |
| `school.excel_school.classes_note` | 그 학년의 반 수예요. 지금보다 줄이면 뒤쪽 반이 지운 것 보관함으로 가요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:206 | (grep 0건) |
| `school.excel_school.periods_note` | 하루 교시 수를 숫자로 적어요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:207 | (grep 0건) |
| `school.excel_school.lunch_after_head` | 점심 전 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:208 | (grep 0건) |
| `school.excel_school.lunch_after_note` | 점심 바로 앞 교시예요. 비우면 지금 값 그대로예요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:209 | (grep 0건) |
| `school.excel_school.day_1` | 월 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:210 | (grep 0건) |
| `school.excel_school.day_1_note` | 월요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:211 | (grep 0건) |
| `school.excel_school.day_2` | 화 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:212 | (grep 0건) |
| `school.excel_school.day_2_note` | 화요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:213 | (grep 0건) |
| `school.excel_school.day_3` | 수 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:214 | (grep 0건) |
| `school.excel_school.day_3_note` | 수요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:215 | (grep 0건) |
| `school.excel_school.day_4` | 목 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:216 | (grep 0건) |
| `school.excel_school.day_4_note` | 목요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:217 | (grep 0건) |
| `school.excel_school.day_5` | 금 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:218 | (grep 0건) |
| `school.excel_school.day_5_note` | 금요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:219 | (grep 0건) |
| `school.excel_school.day_6` | 토 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:220 | (grep 0건) |
| `school.excel_school.day_6_note` | 토요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:221 | (grep 0건) |
| `school.excel_school.day_7` | 일 교시 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:222 | (grep 0건) |
| `school.excel_school.day_7_note` | 일요일만 하루 교시 수와 다르면 숫자(5 또는 5교시)로 적어요. 비우면 하루 교시 수를 따라요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:223 | (grep 0건) |
| `school.excel_school.lunch` | 점심 시각 | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:224 | (grep 0건) |
| `school.excel_school.lunch_note` | 점심이 시작하는 시각이에요(12:10 꼴). 비우면 지금 값 그대로예요. | 학교 자료 넣기 › 「학교 기본」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:225 | (grep 0건) |
| `school.excel_rooms.sheet` | {낱말:특별실} | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:229 | server/export/schoolImport.js:313 |
| `school.excel_rooms.name` | {낱말:특별실} 이름 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:230 | server/export/schoolImport.js:320 |
| `school.excel_rooms.purpose` | 쓰임(수업용 · 예약용) | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:231 | (grep 0건) |
| `school.excel_rooms.capacity` | 정원(선택) | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:232 | (grep 0건) |
| `school.excel_rooms.anchor_moved` | 이 파일을 내려받은 뒤 이 방의 첫 규칙이 바뀌어서 건너뛰었어요. 최근 파일을 다시 내려받아 주세요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:233 | server/export/schoolImport.js:371 |
| `school.excel_rooms.help` | 한 줄에 방 하나예요. 한 방이 {낱말:교과} 여럿을 받으면 같은 방 이름으로 줄을 더 적어요(규칙 한 줄). 「지움」에 ○를 하면 그 줄의 규칙이 지워지고, 그 방의 줄이 모두 ○이면 방도 지워져요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:234 | server/export/schoolImport.js:314 |
| `school.excel_rooms.rule_subject` | 쓰는 {낱말:교과} | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:235 | (grep 0건) |
| `school.excel_rooms.rule_subject_note` | 이 방을 쓰는 {낱말:교과}예요. 비우면 규칙 없이 방만 있어요. 처음 보는 이름이면 한 번 물어봐요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:236 | (grep 0건) |
| `school.excel_rooms.rule_grade` | 학년 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:237 | (grep 0건) |
| `school.excel_rooms.rule_grade_note` | 규칙에 해당하는 학년이에요. 비우면 모든 학년이에요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:238 | (grep 0건) |
| `school.excel_rooms.rule_classes` | 반 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:239 | (grep 0건) |
| `school.excel_rooms.rule_classes_note` | 4,6 또는 3~6 꼴로 적어요. 비우면 그 학년의 모든 반이에요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:240 | (grep 0건) |
| `school.excel_rooms.rule_hours` | 쓰는 시수 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:241 | (grep 0건) |
| `school.excel_rooms.rule_hours_note` | 그 줄 시수 가운데 이 방에서 하는 시수예요. 비우면 전부예요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:242 | (grep 0건) |
| `school.excel_rooms.need_subject` | 「{칸}」 칸은 쓰는 {낱말:교과}를 먼저 적어야 해요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:243 | server/export/schoolImport.js:200 |
| `school.excel_rooms.ask_drop` | {낱말:특별실} {방}개와 딸린 것 {건}건이 지워져요. 파일에서 그 방의 줄이 모두 ○ 예요. 그래도 반영할까요? | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:244 | server/export/schoolImport.js:173 |
| `school.excel_rooms.undo_split` | 지운 {낱말:특별실} {방}개는 지운 것 보관함에서 따로 되살려요. 되돌리기로는 돌아오지 않아요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:245 | server/export/schoolImport.js:425 |
| `school.excel_rooms.name_note` | 꼭 채울 칸이에요. 40자까지 적어요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:246 | (grep 0건) |
| `school.excel_rooms.purpose_head` | 쓰임 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:247 | (grep 0건) |
| `school.excel_rooms.purpose_note` | 수업용이나 예약용을 골라요. 비우면 수업용이에요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:248 | (grep 0건) |
| `school.excel_rooms.capacity_head` | 정원 | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:249 | (grep 0건) |
| `school.excel_rooms.capacity_note` | 선택 · 한 번에 들어가는 반 수예요. | 학교 자료 넣기 › 「특별실」 단계 엑셀 › 시트 머리줄을 쓸 때 | shared/text/school.js:250 | (grep 0건) |
| `school.setup_step.school` | 학교 기본 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:254 | (grep 0건) |
| `school.setup_step.rooms` | {낱말:특별실} | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:255 | (grep 0건) |
| `school.setup_step.roster` | 명단 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:256 | (grep 0건) |
| `school.setup_step.loads` | 시수표 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:257 | (grep 0건) |
| `school.setup_step.pins` | 고정·금지·피하기 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:258 | (grep 0건) |
| `school.setup_step.check` | 넣은 것 확인 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:259 | server/routes/schoolSetup.js:151 |
| `school.setup_step.generate` | 자동 생성 | 학교 자료 넣기 › 단계 목록 · 넣은 것 확인 › 단계 이름을 보여 줄 때 | shared/text/school.js:260 | server/routes/schoolSetup.js:152 |
| `school.loads_filter.only` | {학년}-{반} 줄만 보고 있어요. | 학교 › 시수표 › 다른 화면(자동 생성)에서 한 반을 골라 왔을 때 표 위 줄 | shared/text/school.js:264 | web/src/school/LoadsFilter.jsx:13 |
| `school.loads_filter.all` | 모든 반 보기 | 학교 › 시수표 › 다른 화면(자동 생성)에서 한 반을 골라 왔을 때 표 위 줄 | shared/text/school.js:265 | web/src/school/LoadsFilter.jsx:14 |
| `school.setup_file.name` | {단계}.xlsx | 학교 자료 넣기 › 단계마다 내려받기 단추 › 파일 이름을 정할 때 | shared/text/school.js:269 | server/routes/schoolSetup.js:277 · web/src/school/TabExcel.jsx:32 |
| `school.setup_file.unnamed` | 이름 없는 항목 | 학교 자료 넣기 › 단계마다 내려받기 단추 › 파일 이름을 정할 때 | shared/text/school.js:270 | web/src/school/SchoolSetup.jsx:21 |
| `school.setup_err.unreadable` | 읽을 수 있는 줄이 없어요. 빨간 칸을 고쳐서 다시 올려 주세요. | 학교 자료 넣기 › 단계 올리기 단추 › 못 읽은 줄이 있어 저장 전에 물을 때 | shared/text/school.js:274 | server/routes/schoolSetup.js:327 |
| `school.setup_names.ask` | 목록에 없는 이름 {개수}개: {이름}. 오타가 아니면 목록에 넣고, 오타면 그 줄만 빼고 반영해요.{뒷말} | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:278 | server/export/wholeFile.js:156 · server/routes/loads.js:424 · server/routes/schoolSetup.js:59 |
| `school.setup_names.add` | 목록에 넣고 반영 | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:279 | web/src/school/LoadUpload.jsx:116 · web/src/school/SchoolSetup.jsx:32 |
| `school.setup_names.skip` | 그 줄만 빼고 반영 | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:280 | web/src/school/LoadUpload.jsx:117 · web/src/school/SchoolSetup.jsx:33 |
| `school.setup_names.teacher` | 선생님 {개수}명을 명단에 새로 넣었어요: {이름} | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:281 | (grep 0건) |
| `school.setup_names.subject` | {낱말:교과} {개수}개를 새로 넣었어요: {이름} | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:282 | (grep 0건) |
| `school.setup_names.classroom` | 반 {개수}개를 새로 넣었어요: {이름} | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:283 | (grep 0건) |
| `school.setup_names.unread` | 못 읽은 {개수}줄은 빼고 넣었어요. 빨간 칸 표시 파일에서 고칠 곳을 볼 수 있어요. | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:284 | (grep 0건) |
| `school.setup_names.maybe_same` | 혹시 같은 사람? 한 글자만 다른 이름이 있어요: {쌍} | 학교 자료 넣기 › 시수표·고정 금지 올리기 › 엑셀에 처음 나온 이름을 넣었다고 알리거나 한 번 물을 때 | shared/text/school.js:285 | server/export/loadsImport.js:498 · web/src/admin/RosterExcel.jsx:134 · web/src/school/LoadUpload.jsx:45 외 3 |
| `school.whole_up.title` | 한 파일로 한꺼번에 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:289 | web/src/school/SchoolSetup.jsx:230 |
| `school.whole_up.lead` | 다섯 시트가 든 파일 하나를 받아 채워서 올리면 돼요. 아무 시트나 채워도 되고, 비워 둔 시트는 건너뛰어요. | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:290 | web/src/school/SchoolSetup.jsx:231 |
| `school.whole_up.down` | 전체 양식 받기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:291 | web/src/school/SchoolSetup.jsx:233 |
| `school.whole_up.pick` | 전체 올리기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:292 | web/src/school/SchoolSetup.jsx:234 |
| `school.whole_up.down_fail` | 전체 양식을 내려받지 못했어요 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:293 | web/src/school/SchoolSetup.jsx:185 |
| `school.whole_up.sheet_line` | {시트} · 새로 {새로} · 고침 {고침} · 그대로 {같음} · 못 읽음 {못읽음} | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:294 | web/src/school/wholeResult.js:16 |
| `school.whole_up.sheet_remove` | 지움 {지움} | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:295 | web/src/school/wholeResult.js:17 |
| `school.whole_up.empty_skip` | 빈 시트는 건너뛰어요: {시트} | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:296 | web/src/school/wholeResult.js:26 |
| `school.whole_up.nothing` | 바뀌는 것이 없어요. | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:297 | web/src/school/SchoolSetup.jsx:247 · web/src/school/TabExcel.jsx:82 |
| `school.whole_up.unread` | 못 읽은 {개수}줄은 빼고 넣어요. | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:298 | web/src/school/SchoolSetup.jsx:223 · web/src/school/TabExcel.jsx:83 |
| `school.whole_up.apply` | 반영하기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:299 | web/src/school/SchoolSetup.jsx:225 |
| `school.whole_up.apply_drop` | 지우고 반영하기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:300 | web/src/school/SchoolSetup.jsx:225 · web/src/school/SchoolSetup.jsx:257 |
| `school.whole_up.cancel` | 그만두기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:301 | web/src/school/SchoolSetup.jsx:252 |
| `school.whole_up.applied` | 전체 파일을 반영했어요: 새로 {새로} · 고침 {고침} · 지움 {지움} | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:302 | web/src/school/SchoolSetup.jsx:207 |
| `school.whole_up.failed` | 넣지 못한 줄 {개수}개가 있어요. | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:303 | web/src/school/SchoolSetup.jsx:209 |
| `school.whole_up.marked` | 빨간 칸 파일 받기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:304 | web/src/school/SchoolSetup.jsx:260 |
| `school.whole_up.go_setup` | 이 파일은 학교 자료 넣기의 「전체 올리기」에서 올려 주세요. 처음 보는 이름이나 지울 방을 거기서 한 번 물어요. | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:305 | web/src/admin/RosterExcel.jsx:98 |
| `school.whole_up.go_link` | 학교 자료 넣기로 가기 | 학교 자료 넣기 › 전체 양식 받기·올리기 단추 › 다섯 시트 한 파일을 미리 보고 반영하거나 명단 엑셀에서 이리로 안내할 때 | shared/text/school.js:306 | web/src/admin/RosterExcel.jsx:98 |
| `school.wide_up.down_filled` | 시수표 받기(반 고르기) | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:310 | web/src/school/LoadUpload.jsx:73 · web/src/school/SchoolSetup.jsx:122 |
| `school.wide_up.down_blank` | 빈 반 고르기 양식 받기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:311 | web/src/school/LoadUpload.jsx:82 · web/src/school/SchoolSetup.jsx:128 |
| `school.wide_up.pick` | 시수표 올리기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:312 | web/src/school/LoadUpload.jsx:74 · web/src/school/SchoolSetup.jsx:123 |
| `school.wide_up.down_fail` | 시수표를 내려받지 못했어요 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:313 | web/src/school/SchoolSetup.jsx:63 |
| `school.wide_up.read` | 읽은 결과: 새로 {새로}칸 · 고침 {고침}칸 · 그대로 {같음}칸 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:314 | web/src/school/SchoolSetup.jsx:109 |
| `school.wide_up.unread` | 못 읽은 {개수}칸은 빼고 넣어요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:315 | web/src/school/SchoolSetup.jsx:110 |
| `school.wide_up.untouched` | 파일에 없는 줄 {줄}개({칸}칸)는 그대로 둬요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:316 | web/src/school/SchoolSetup.jsx:111 |
| `school.wide_up.ask_drop` | 시수 {개수}칸이 지워져요. 파일에서 비워 둔 칸이에요. 그래도 반영할까요? | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:317 | server/export/wholeFile.js:160 · server/routes/schoolSetup.js:213 · web/src/school/SchoolSetup.jsx:112 외 1 |
| `school.wide_up.ask_drop_more` | 시수 {개수}칸도 같이 지워져요. 파일에서 비워 둔 칸이에요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:318 | server/export/wholeFile.js:162 |
| `school.wide_up.apply` | 반영하기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:319 | web/src/school/SchoolSetup.jsx:117 |
| `school.wide_up.apply_drop` | 지우고 반영하기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:320 | web/src/school/SchoolSetup.jsx:117 · web/src/school/SchoolSetup.jsx:161 |
| `school.wide_up.applied` | 시수표를 반영했어요: 새로 {새로}칸 · 고침 {고침}칸 · 지움 {지움}칸 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:321 | web/src/school/SchoolSetup.jsx:93 |
| `school.wide_up.failed` | 넣지 못한 줄 {개수}개가 있어요. 같은 줄이 이미 있는지 확인해 주세요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:322 | web/src/school/SchoolSetup.jsx:95 |
| `school.wide_up.cancel` | 그만두기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:323 | web/src/school/SchoolSetup.jsx:153 |
| `school.wide_up.other_forms` | 다른 양식 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:324 | web/src/school/LoadUpload.jsx:75 · web/src/school/SchoolSetup.jsx:124 |
| `school.wide_up.lines_to_rows` | 가로줄 {가로줄}개 → 시수표 줄 {줄}개 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:325 | web/src/school/SchoolSetup.jsx:95 · web/src/school/SchoolSetup.jsx:108 |
| `school.wide_up.marked_down` | 틀린 칸을 빨갛게 칠한 파일 받기 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:326 | web/src/school/SchoolSetup.jsx:146 |
| `school.wide_up.marked_none` | 틀린 칸이 없어요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:327 | web/src/school/SchoolSetup.jsx:71 |
| `school.wide_up.marked_fail` | 빨간 칸 파일을 만들지 못했어요 | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:328 | web/src/school/SchoolSetup.jsx:73 |
| `school.wide_up.redirect` | 반 고르기 양식이에요. 반 고르기 올리기로 읽어요. | 학교 자료 넣기 › 시수표 단계 › 반 고르기 양식 받기·올리기(미리 보기 → 반영) | shared/text/school.js:329 | web/src/school/LoadUpload.jsx:86 |
| `school.setup_issue.over_class` | 주당 칸보다 시수가 많은 반 | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:333 | (grep 0건) |
| `school.setup_issue.over_teacher` | 들어갈 칸보다 맡은 시수가 많은 선생님 | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:334 | (grep 0건) |
| `school.setup_issue.incomplete` | 선생님이나 {낱말:교과}(이/가) 빈 시수표 줄 | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:335 | (grep 0건) |
| `school.setup_issue.over_room` | 받을 수 있는 수업보다 많은 {낱말:특별실} | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:336 | (grep 0건) |
| `school.setup_issue.no_homeroom` | 담임이 없는 반 | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:337 | (grep 0건) |
| `school.setup_issue.no_class` | 반이 없는 담임 | 학교 자료 넣기 › 넣은 것 확인 단계 › 점검 결과 항목을 보여 줄 때 | shared/text/school.js:338 | (grep 0건) |
| `school.setup_similar.notice` | 이름이 비슷한 방이 있어요({이름}). 아무 곳이나 써도 되면 묶음을 만드세요. | 학교 자료 넣기 › 넣은 것 확인 단계 › 이름이 비슷한 방 알림 | shared/text/school.js:342 | server/routes/schoolSetup.js:155 |
| `school.setup_similar.make` | 묶음 만들기 | 학교 자료 넣기 › 넣은 것 확인 단계 › 이름이 비슷한 방 알림 | shared/text/school.js:343 | web/src/school/SchoolSetup.jsx:317 |
| `school.setup_similar.apart` | 따로 써요 | 학교 자료 넣기 › 넣은 것 확인 단계 › 이름이 비슷한 방 알림 | shared/text/school.js:344 | web/src/school/SchoolSetup.jsx:318 |
| `school.excel_loads.sheet` | 시수표 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:348 | server/export/loadsImport.js:235 |
| `school.excel_loads.teacher` | 선생님(이름 또는 아이디) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:349 | (grep 0건) |
| `school.excel_loads.subject` | {낱말:교과} | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:350 | (grep 0건) |
| `school.excel_loads.classroom` | 반(3-1 꼴 · 비우면 학교 전체) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:351 | (grep 0건) |
| `school.excel_loads.hours` | 주당 시수 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:352 | (grep 0건) |
| `school.excel_loads.block` | 연강(비움 = 낱개 · 숫자 = 묶음 시수) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:353 | (grep 0건) |
| `school.excel_loads.gather` | 낱개 모으기(○ 또는 비움) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:354 | (grep 0건) |
| `school.excel_loads.gather_head` | 낱개 모으기 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:355 | (grep 0건) |
| `school.excel_loads.gather_note` | 연강으로 나누고 남는 낱개 시수를 한 요일에 모으려면 ○ 를 적어요. 비우면 그대로예요. 열이 없는 옛 파일은 지금 값을 안 건드려요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:356 | (grep 0건) |
| `school.excel_loads.sync` | 진도 맞춤(○ 또는 비움) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:357 | (grep 0건) |
| `school.excel_loads.sync_head` | 진도 맞춤 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:358 | (grep 0건) |
| `school.excel_loads.sync_note` | 같은 학년 여러 반의 진도가 비슷하게 나가도록 반마다 요일·교시를 돌려 놓으려면 ○ 를 적어요. 비우면 꺼요. 「일부」는 그대로 두면 안 바뀌어요. 열이 없는 옛 파일은 지금 값을 안 건드려요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:359 | (grep 0건) |
| `school.excel_loads.sync_bad` | 진도 맞춤 칸은 ○ · 비움 · 「일부」 중 하나로 적어 주세요(「{값}」). | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:360 | (grep 0건) |
| `school.excel_loads.second` | 둘째 선생님(선택) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:361 | (grep 0건) |
| `school.excel_loads.second_hours` | 함께 시수(비우면 전부) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:362 | (grep 0건) |
| `school.excel_loads.help` | 한 줄에 선생님 한 분·{낱말:교과} 하나예요. 반을 비우면 학교 전체 줄이에요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:363 | server/export/loadsImport.js:236 |
| `school.excel_loads.teacher_head` | 선생님 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:364 | (grep 0건) |
| `school.excel_loads.teacher_note` | 이름이나 아이디를 적어요. 이름이 같은 분이 여럿이면 아이디로 적어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:365 | (grep 0건) |
| `school.excel_loads.subject_note` | {낱말:교과} 이름을 적어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:366 | (grep 0건) |
| `school.excel_loads.classroom_head` | 반 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:367 | (grep 0건) |
| `school.excel_loads.classroom_note` | 3-1 꼴로 적어요. 비우면 학교 전체예요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:368 | (grep 0건) |
| `school.excel_loads.hours_note` | 한 주에 드는 시수를 숫자로 적어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:369 | (grep 0건) |
| `school.excel_loads.block_head` | 연강 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:370 | (grep 0건) |
| `school.excel_loads.block_note` | 비우면 낱개예요. 숫자를 적으면 그만큼 묶어 이어 놓아요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:371 | (grep 0건) |
| `school.excel_loads.second_head` | 둘째 선생님 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:372 | (grep 0건) |
| `school.excel_loads.second_note` | 선택 · 함께 들어가는 선생님이에요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:373 | (grep 0건) |
| `school.excel_loads.second_hours_head` | 함께 시수 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:374 | (grep 0건) |
| `school.excel_loads.second_hours_note` | 선택 · 비우면 주당 시수 전부를 함께 들어가요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「시수표」 시트 머리줄을 쓸 때 | shared/text/school.js:375 | (grep 0건) |
| `school.excel_wide.sheet` | 시수표 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:379 | (grep 0건) |
| `school.excel_wide.list_sheet` | 목록(시수표) | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:380 | server/export/wholeFile.js:34 |
| `school.excel_wide.teacher_head` | 선생님 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:381 | (grep 0건) |
| `school.excel_wide.subject_head` | {낱말:교과} | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:382 | (grep 0건) |
| `school.excel_wide.grade_head` | 학년 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:383 | (grep 0건) |
| `school.excel_wide.block_head` | 연강 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:384 | (grep 0건) |
| `school.excel_wide.second_head` | 둘째 선생님 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:385 | (grep 0건) |
| `school.excel_wide.second_hours_head` | 함께 시수 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:386 | (grep 0건) |
| `school.excel_wide.room_head` | {낱말:특별실} | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:387 | (grep 0건) |
| `school.excel_wide.room_hours_head` | {낱말:특별실} 쓰는 시수 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:388 | (grep 0건) |
| `school.excel_wide.all_head` | 전체 시수 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:389 | (grep 0건) |
| `school.excel_wide.hours_head` | 주당 시수 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:390 | (grep 0건) |
| `school.excel_wide.gather_head` | 낱개 모으기 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:391 | (grep 0건) |
| `school.excel_wide.sync_head` | 진도 맞춤 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:392 | (grep 0건) |
| `school.excel_wide.some_mark` | 일부 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:393 | server/export/loadsImport.js:269 |
| `school.excel_wide.class_head` | {반}반 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:394 | (grep 0건) |
| `school.excel_wide.help_what` | 이 파일은 선생님·{낱말:교과}·학년마다 한 가로줄이에요. 반 칸(1반·2반 …)에 ○ 를 적으면 그 반을 맡는 거예요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:395 | (grep 0건) |
| `school.excel_wide.help_hours` | 반 칸의 ○ 는 그 가로줄 「주당 시수」만큼 맡는다는 뜻이에요. 한 반만 시수가 다르면 ○ 대신 숫자를 적어요. 칸을 비우면 그 반은 안 맡아요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:396 | (grep 0건) |
| `school.excel_wide.help_gather` | 「낱개 모으기」는 ○ 를 적으면 그 가로줄의 모든 반을 켜고, 비우면 모두 꺼요. 반마다 달라서 「일부」라고 적힌 칸은 그대로 두면 안 바뀌어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:397 | (grep 0건) |
| `school.excel_wide.help_sync` | 「진도 맞춤」도 같아요 — ○ 면 그 가로줄의 모든 반을 켜고, 비우면 모두 꺼요. 「일부」는 그대로 두면 안 바뀌어요. 열이 없는 옛 파일은 지금 값을 안 건드려요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:398 | (grep 0건) |
| `school.excel_wide.help_all` | 「전체 시수」는 보기용이에요(주당 시수 × 반 수). 고쳐도 반영하지 않아요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:399 | (grep 0건) |
| `school.excel_wide.help_example` | 「예)」로 시작하는 보기 줄은 올릴 때 건너뛰어요. 지워도 돼요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:400 | (grep 0건) |
| `school.excel_wide.hours_note` | 그 가로줄에서 반마다 한 주에 드는 시수예요. 반 칸에 ○ 만 적으면 이 숫자로 들어가요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:401 | (grep 0건) |
| `school.excel_wide.gather_note` | 연강으로 나누고 남는 낱개 시수를 한 요일에 모으려면 ○ 를 적어요. 비우면 모두 꺼요. 「일부」는 반마다 달라서 그대로 두면 안 바뀌어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:402 | (grep 0건) |
| `school.excel_wide.sync_note` | 같은 학년 여러 반의 진도가 비슷하게 나가도록 반마다 요일·교시를 돌려 놓으려면 ○ 를 적어요. 비우면 모두 꺼요. 「일부」는 반마다 달라서 그대로 두면 안 바뀌어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:403 | (grep 0건) |
| `school.excel_wide.class_note` | 맡는 반에 ○ 를 적어요. 그 반만 시수가 다르면 숫자를 적어요. 비우면 안 맡아요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:404 | (grep 0건) |
| `school.excel_wide.all_note` | 보기용이에요(주당 시수 × 반 수). 고쳐도 반영하지 않아요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:405 | (grep 0건) |
| `school.excel_wide.teacher_note` | 이름이나 아이디를 적어요. 이름이 같은 분이 여럿이면 아이디로 적어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:406 | (grep 0건) |
| `school.excel_wide.subject_note` | {낱말:교과} 이름을 적어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:407 | (grep 0건) |
| `school.excel_wide.grade_note` | 학년을 숫자로 적어요. 비우면 학교 전체 줄이에요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:408 | (grep 0건) |
| `school.excel_wide.block_note` | 비우면 낱개예요. 숫자를 적으면 그만큼 묶어 이어 놓아요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:409 | (grep 0건) |
| `school.excel_wide.second_note` | 선택 · 함께 들어가는 선생님이에요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:410 | (grep 0건) |
| `school.excel_wide.second_hours_note` | 비우면 전부 함께 들어가요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:411 | (grep 0건) |
| `school.excel_wide.room_note` | 선택 · 쓰는 {낱말:특별실} 이름이에요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:412 | (grep 0건) |
| `school.excel_wide.room_hours_note` | 비우면 전부 그 {낱말:특별실}에서 해요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:413 | (grep 0건) |
| `school.excel_wide.no_head` | 선생님·{낱말:교과} 머리줄을 찾지 못했어요. 내려받은 파일을 고쳐서 올려 주세요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:414 | (grep 0건) |
| `school.excel_wide.cell_twice` | 같은 선생님·{낱말:교과}·반 칸이 {줄}줄에도 있어요. 두 칸 다 넣지 않았어요 — 한 칸만 남겨 주세요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:415 | (grep 0건) |
| `school.excel_wide.dup_rows` | 지금 자료에 이 선생님·{낱말:교과}·반 줄이 둘 이상이라 이 칸은 반 고르기 양식으로 고칠 수 없어요. 시수표 화면에서 고쳐 주세요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:416 | (grep 0건) |
| `school.excel_wide.need_grade` | 학년을 적어야 반 칸을 읽을 수 있어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:417 | (grep 0건) |
| `school.excel_wide.need_hours` | 주당 시수를 적어 주세요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:418 | (grep 0건) |
| `school.excel_wide.gather_bad` | 낱개 모으기 칸은 ○ · 비움 · 「일부」 중 하나로 적어 주세요(「{값}」). | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:419 | (grep 0건) |
| `school.excel_wide.sync_bad` | 진도 맞춤 칸은 ○ · 비움 · 「일부」 중 하나로 적어 주세요(「{값}」). | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:420 | (grep 0건) |
| `school.excel_wide.mark_need_hours` | 반 칸에 ○ 가 있으면 주당 시수를 적어야 해요. 이 가로줄은 넣지도 지우지도 않았어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:421 | (grep 0건) |
| `school.excel_wide.no_class` | 반을 고르지 않았어요. 맡는 반 칸에 ○ 를 적어 주세요 — 이 가로줄은 넣지 않았어요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:422 | (grep 0건) |
| `school.excel_wide.ref_sheet` | 못 담은 줄 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:423 | (grep 0건) |
| `school.excel_wide.ref_teacher_head` | 선생님 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:424 | (grep 0건) |
| `school.excel_wide.ref_subject_head` | {낱말:교과} | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:425 | (grep 0건) |
| `school.excel_wide.ref_class_head` | 반 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:426 | (grep 0건) |
| `school.excel_wide.ref_hours_head` | 주당 시수 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:427 | (grep 0건) |
| `school.excel_wide.ref_why_head` | 반 고르기 양식에 못 담은 까닭 | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:428 | (grep 0건) |
| `school.excel_wide.ref_why_name` | 선생님·{낱말:교과}·반 이름을 하나로 찾을 수 없거나 덜 채운 줄이에요. 올려도 그대로 둬요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:429 | (grep 0건) |
| `school.excel_wide.ref_why_dup` | 같은 선생님·{낱말:교과}·반 줄이 값이 다른 채 둘 이상이에요. 올려도 그대로 둬요. 시수표 화면에서 고쳐 주세요. | 학교 자료 화면 › 시수표 올리기 › 줄을 읽고 반영할 때 | shared/text/school.js:430 | (grep 0건) |
| `school.excel_pins.sheet` | 고정·금지·피하기 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:434 | server/export/loadsImport.js:335 |
| `school.excel_pins.sheet_old` | 고정·금지 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:435 | server/export/loadsImport.js:336 |
| `school.excel_pins.target_kind` | 대상 종류(선생님·반·{낱말:특별실}) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:436 | (grep 0건) |
| `school.excel_pins.target` | 대상(이름 · 반은 3-1 꼴) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:437 | (grep 0건) |
| `school.excel_pins.weekday` | 요일 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:438 | (grep 0건) |
| `school.excel_pins.period` | 교시 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:439 | (grep 0건) |
| `school.excel_pins.kind` | 고정·금지·피하기 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:440 | (grep 0건) |
| `school.excel_pins.kind_old` | 고정·금지 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:441 | server/export/loadsImport.js:368 |
| `school.excel_pins.subject` | {낱말:교과}(고정일 때) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:442 | (grep 0건) |
| `school.excel_pins.weekdays` | 월화수목금토일 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:443 | server/export/loadsImport.js:312 |
| `school.excel_pins.help` | 한 줄에 한 칸이 기본이에요. 교시에 1~3 · 5,6 · 1~3,5 로 적으면 한 줄이 여러 칸이 되고, 교시를 비우면 그 요일 종일, 요일을 비우면 그 교시 모든 요일이에요(둘 다 비우면 그 줄만 못 읽어요). 예) 수 · 1~3 · 금지. 선생님을 피하고 싶으면 예) 선생님 · 김선생 · 월 · 1~2 · 피하기. 「고정」은 그 칸에 {낱말:교과}(을/를) 놓고, 「금지」는 그 칸을 비워 둬요. 「피하기」는 선생님 줄에만 적고, 되도록 피하지만 막지는 않아요. 이미 있는 칸은 그대로 둬요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:444 | server/export/loadsImport.js:337 |
| `school.excel_pins.target_kind_head` | 대상 종류 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:445 | (grep 0건) |
| `school.excel_pins.target_kind_note` | 선생님·반·{낱말:특별실} 중 하나를 골라요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:446 | (grep 0건) |
| `school.excel_pins.target_head` | 대상 | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:447 | (grep 0건) |
| `school.excel_pins.target_note` | 이름을 적어요. 반은 3-1 꼴로 적어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:448 | (grep 0건) |
| `school.excel_pins.weekday_note` | 요일을 한 글자로 적어요. 비우면 그 교시의 모든 요일이에요(교시는 적어야 해요). | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:449 | (grep 0건) |
| `school.excel_pins.period_note` | 몇 교시인지 적어요. 예) 3 · 1~3 · 5,6 · 1~3,5. 비우면 그 요일 종일이에요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:450 | (grep 0건) |
| `school.excel_pins.kind_note` | 「고정」·「금지」·「피하기」 중 하나를 골라요. 「피하기」는 선생님 줄에만 적고, 되도록 피하지만 막지는 않아요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:451 | (grep 0건) |
| `school.excel_pins.subject_head` | {낱말:교과} | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:452 | (grep 0건) |
| `school.excel_pins.subject_note` | 「고정」일 때만 적어요. 비우면 그 칸을 비워 둬요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:453 | (grep 0건) |
| `school.excel_pins.expanded` | {줄}줄 → 칸 {칸}개 (이미 있어 그대로 둔 칸 {그대로}개) | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:454 | server/export/loadsImport.js:454 |
| `school.excel_pins.cut` | {줄}번째 줄은 그 학교 교시 수를 넘는 칸 {개수}개를 빼고 넣었어요. | 학교 자료 화면 › 엑셀 내려받기·올리기 단추 › 「고정·금지·피하기」 시트 머리줄을 쓸 때 | shared/text/school.js:455 | server/export/loadsImport.js:455 |
| `school.wizard.tab` | 학교 자료 넣기 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:460 | web/src/school/SchoolPage.jsx:691 |
| `school.wizard.loading` | 단계를 불러오는 중이에요. | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:461 | web/src/school/SchoolSetup.jsx:282 |
| `school.wizard.term` | {연도}학년도 {학기}학기 자료 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:462 | web/src/school/SchoolSetup.jsx:284 |
| `school.wizard.done` | 완료 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:463 | (grep 0건) |
| `school.wizard.todo` | 남음 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:464 | (grep 0건) |
| `school.wizard.optional` | 선택 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:465 | (grep 0건) |
| `school.wizard.empty` | 비어 있음 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:466 | (grep 0건) |
| `school.wizard.filled` | {개수}건 들어 있음 | 학교 자료 넣기 › 화면 머리 › 처음 열 때 | shared/text/school.js:467 | (grep 0건) |
| `school.wizard_step.school` | 학년마다 한 줄로 쓰는 학교 기본 값(반 수·주당 칸 수 따위)을 넣어요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:471 | (grep 0건) |
| `school.wizard_step.rooms` | 과학실·음악실 같은 {낱말:특별실}(을/를) 넣어요. 없으면 건너뛰어도 돼요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:472 | (grep 0건) |
| `school.wizard_step.roster` | 선생님 명단을 넣어요. 시수표를 올리면 선생님이 함께 생기니, 없으면 건너뛰어도 돼요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:473 | (grep 0건) |
| `school.wizard_step.loads` | 누가 어느 반에 무슨 {낱말:교과}(을/를) 주 몇 시간 가르치는지 넣어요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:474 | (grep 0건) |
| `school.wizard_step.pins` | 꼭 그 칸에 넣을 수업(고정)·절대 넣지 않을 칸(금지)·되도록 피할 칸(피하기)을 한 칸에 한 줄로 넣어요. 피하기는 선생님 줄에만 돼요. 예) 선생님 · 김선생 · 월 · 1~2 · 피하기. 없으면 건너뛰어도 돼요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:475 | (grep 0건) |
| `school.wizard_step.check` | 넣은 것에 모자라거나 넘치는 곳이 없는지 봐요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:476 | (grep 0건) |
| `school.wizard_step.generate` | 모든 자료가 들어가면 시간표 시안을 만들어요. | 학교 자료 넣기 › 단계 카드 › 단계마다 안내를 보여 줄 때 | shared/text/school.js:477 | (grep 0건) |
| `school.wizard_btn.download` | 양식 내려받기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:481 | (grep 0건) |
| `school.wizard_btn.upload` | 엑셀 올리기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:482 | (grep 0건) |
| `school.wizard_btn.undo` | 방금 올린 것 되돌리기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:483 | web/src/export/Output.jsx:265 · web/src/school/LoadUpload.jsx:91 · web/src/school/SchoolSetup.jsx:135 외 2 |
| `school.wizard_btn.save` | 저장 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:484 | (grep 0건) |
| `school.wizard_btn.cancel` | 그만두기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:485 | (grep 0건) |
| `school.wizard_btn.marked` | 빨간 칸 표시 파일 내려받기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:486 | (grep 0건) |
| `school.wizard_btn.old` | 이 단계를 직접 고치는 화면 열기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:487 | (grep 0건) |
| `school.wizard_btn.go_generate` | 자동 생성으로 가기 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:488 | web/src/school/SchoolSetup.jsx:338 |
| `school.wizard_btn.recheck` | 다시 확인 | 학교 자료 넣기 › 단계 카드 › 단추를 누를 때 | shared/text/school.js:489 | web/src/school/SchoolSetup.jsx:309 |
| `school.start.title` | 시수표 한 장으로 시작 | 학교 자료 넣기 › 맨 위 시작 카드 › 반이 아직 없을 때만(카드와 그 아래 구획 이름) | shared/text/school.js:493 | web/src/school/SchoolSetup.jsx:293 |
| `school.start.lead` | 받아서 채워 올리면 끝이에요. 나머지는 필요할 때만 아래에서 넣어요. | 학교 자료 넣기 › 맨 위 시작 카드 › 반이 아직 없을 때만(카드와 그 아래 구획 이름) | shared/text/school.js:494 | (grep 0건) |
| `school.start.more` | 더 넣을 것(선택) | 학교 자료 넣기 › 맨 위 시작 카드 › 반이 아직 없을 때만(카드와 그 아래 구획 이름) | shared/text/school.js:495 | (grep 0건) |
| `school.start.lead_inside` | 반이 아직 없으면 시수표 한 장만 받아 채워 올려도 시작할 수 있어요. 다른 시트는 필요할 때 전체 파일에 채워 올려요. | 학교 자료 넣기 › 맨 위 시작 카드 › 반이 아직 없을 때만(카드와 그 아래 구획 이름) | shared/text/school.js:496 | web/src/school/SchoolSetup.jsx:294 |
| `school.setup_check.title` | 점검 결과 | 학교 자료 넣기 › 점검 결과 패널 › 화면을 열면 늘 보일 때 | shared/text/school.js:500 | web/src/school/SchoolSetup.jsx:308 |
| `school.setup_fix.lead` | 눌러서 고치러 가기 | 학교 자료 넣기 › 점검 결과 패널 › 항목 이름을 눌러 고칠 화면으로 갈 때 | shared/text/school.js:504 | web/src/school/SchoolSetup.jsx:327 |
| `school.setup_fix.go_aria` | {이름} 고치러 가기 | 학교 자료 넣기 › 점검 결과 패널 › 항목 이름을 눌러 고칠 화면으로 갈 때 | shared/text/school.js:505 | web/src/school/SchoolSetup.jsx:331 |
| `school.room_focus.badge` | 점검에서 넘침 | 학교 기본 탭 › 특별실 절 › 점검 결과에서 넘어와 문제 된 방을 강조할 때 | shared/text/school.js:509 | web/src/school/SpecialRooms.jsx:144 |
| `school.oneline.help` | 도움말에서 보기 | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:513 | web/src/OneLine.jsx:13 |
| `school.oneline.school_no_class` | 시수표 파일 하나만 올리면 반·선생님·{낱말:교과}(이/가) 같이 들어가요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:514 | web/src/school/schoolStatus.js:44 |
| `school.oneline.school_has_class` | 고칠 것만 고치면 돼요. 다 됐으면 「자동 생성」에서 만들어요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:515 | web/src/school/schoolStatus.js:44 |
| `school.oneline.loads_plain` | 누가·어느 반에·무슨 {낱말:교과}(을/를)·주 몇 시간 가르치는지 적은 표예요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:516 | (grep 0건) |
| `school.oneline.loads_none` | 「시수표 받기」로 받아 채워 올려요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:517 | (grep 0건) |
| `school.oneline.loads_has` | 시수표 {줄}줄(선생님·{낱말:교과}·반마다 한 줄)이 들어 있어요. 고치거나 다시 올려요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:518 | (grep 0건) |
| `school.oneline.basic` | 학기·반·학년별 교시 수를 봐요. 시수표를 올리면 반은 저절로 만들어져요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:519 | (grep 0건) |
| `school.oneline.spec` | 선생님마다 전담·비교과 여부를 켜고 꺼요. 담임 선생님은 그대로 두면 돼요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:520 | (grep 0건) |
| `school.oneline.pins` | 꼭 넣을 칸·못 넣을 칸·피하고 싶은 칸이 있을 때만 칠해요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:521 | (grep 0건) |
| `school.oneline.rules` | 규칙마다 알림·경고·재확인·끔 중에서 골라요. 처음엔 그대로 둬도 돼요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:522 | (grep 0건) |
| `school.oneline.roster` | 시수표를 올리면 선생님이 저절로 들어와요. 담임 반·아이디 연결, 선생님마다 다른 설정을 여기서 손봐요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:523 | web/src/admin/Screens.jsx:68 |
| `school.oneline.softset` | 안 건드려도 시간표는 나와요. 학교 방침이 있을 때만 바꿔요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:524 | web/src/admin/Screens.jsx:68 |
| `school.oneline.gen_wait` | 시수표로 시간표를 만들어 줘요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:525 | (grep 0건) |
| `school.oneline.gen_none` | 시수표를 올리면 바로 만들 수 있어요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:526 | (grep 0건) |
| `school.oneline.gen_ready` | 준비 됐어요 — 「만들기」를 누르세요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:527 | (grep 0건) |
| `school.oneline.gen_has` | 시간표 {개수}개가 있어요. 골라서 고치거나 다시 만들어요. | 화면 맨 위 › 할 일 한 줄 › 학교 자료 화면(상태에 따라 바뀌는 한 줄) | shared/text/school.js:528 | (grep 0건) |
| `school.tab_excel.down` | 이 탭만 엑셀로 받기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:532 | web/src/school/TabExcel.jsx:69 |
| `school.tab_excel.pick` | 이 탭 엑셀 올리기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:533 | web/src/school/TabExcel.jsx:70 |
| `school.tab_excel.down_fail` | 엑셀을 내려받지 못했어요 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:534 | web/src/school/TabExcel.jsx:31 |
| `school.tab_excel.apply` | 반영하기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:535 | web/src/school/TabExcel.jsx:86 |
| `school.tab_excel.apply_drop` | 지우고 반영하기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:536 | web/src/school/TabExcel.jsx:86 · web/src/school/TabExcel.jsx:92 |
| `school.tab_excel.cancel` | 그만두기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:537 | web/src/school/TabExcel.jsx:87 |
| `school.tab_excel.applied` | 반영했어요: 새로 {새로} · 고침 {고침} · 지움 {지움} | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:538 | web/src/school/TabExcel.jsx:52 |
| `school.tab_excel.marked` | 빨간 칸 파일 받기 | 학교 탭 위 한 줄 › 이 탭만 엑셀 받기·올리기 단추 › 파일을 미리 보고 반영하거나 되돌릴 때 | shared/text/school.js:539 | (grep 0건) |
| `school.wizard_link.go` | 학교 자료 넣기 {번호}단계에서 한 번에 넣기 → | 학교 자료 넣기 › 옛 올리기 자리(명단·시수표·고정 금지·담임 과목) 곁 › 한 번에 넣는 단계로 안내할 때 | shared/text/school.js:543 | web/src/school/SetupLink.jsx:9 |
| `school.wizard_msg.saved` | {추가}줄 새로, {고침}줄 고침, {지움}줄 지움으로 저장했어요. | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:547 | (grep 0건) |
| `school.wizard_msg.same_only` | 바뀐 줄이 없어요. 이미 들어 있는 그대로예요. | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:548 | (grep 0건) |
| `school.wizard_msg.failed` | 저장하지 못한 {개수}줄이 있어요. | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:549 | (grep 0건) |
| `school.wizard_msg.undone` | 되돌렸어요. | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:550 | web/src/export/Output.jsx:253 · web/src/school/LoadUpload.jsx:10 · web/src/school/SchoolSetup.jsx:12 외 1 |
| `school.wizard_msg.error_line` | {줄}줄 「{칸}」: {사유} | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:551 | web/src/school/SchoolSetup.jsx:116 |
| `school.wizard_msg.more_errors` | 그 밖에 {개수}줄이 더 있어요. | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:552 | (grep 0건) |
| `school.wizard_msg.fail` | 처리하지 못했어요. {사유} | 학교 자료 넣기 › 단계 카드 › 올리기 결과를 알릴 때 | shared/text/school.js:553 | web/src/export/Output.jsx:253 · web/src/school/LoadUpload.jsx:68 · web/src/school/SchoolSetup.jsx:105 외 2 |
| `school.vacant.title` | 담당이 빈 담임·수업 {개수}건 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:557 | web/src/grid/vacant.js:26 |
| `school.vacant.hint` | 재직 상태가 바뀐 선생님이 맡던 담임과 수업이에요. 시수표와 시간표 칸은 그대로 남아 있어요. 다른 선생님을 고르면 채워져요. | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:558 | web/src/school/SchoolPage.jsx:421 |
| `school.vacant.homeroom` | {학년}-{반} 담임 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:559 | web/src/grid/vacant.js:28 |
| `school.vacant.load_line` | {학년}-{반} {과목} 주 {시수}시수 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:560 | web/src/grid/vacant.js:30 |
| `school.vacant.load_line_all` | 모든 반 {과목} 주 {시수}시수 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:561 | web/src/grid/vacant.js:31 |
| `school.vacant.who` | {이름} ({상태}) | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:562 | web/src/grid/vacant.js:27 |
| `school.vacant.pick` | 다른 선생님 고르기 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:563 | web/src/school/SchoolPage.jsx:426 · web/src/school/SchoolPage.jsx:432 |
| `school.vacant.mark` | 담당 비었음 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:564 | (grep 0건) |
| `school.vacant.teacher_empty` | 선생님 비어 있음 | 시수표 › 맨 위 「담당이 빈 담임·수업」 목록 › 재직이 아닌 선생님이 맡은 담임·수업이 있을 때 | shared/text/school.js:565 | web/src/school/SchoolPage.jsx:497 · web/src/school/SchoolPage.jsx:516 · web/src/school/SchoolPage.jsx:521 |
| `school.wizard_check.all_ok` | 모자라거나 넘치는 곳이 없어요. | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:569 | web/src/school/SchoolSetup.jsx:311 |
| `school.wizard_check.nothing` | 아직 확인할 자료가 없어요. | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:570 | (grep 0건) |
| `school.wizard_check.count` | {개수}건 | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:571 | web/src/school/SchoolSetup.jsx:286 |
| `school.wizard_check.more` | 외 {개수}건 | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:572 | web/src/school/SchoolSetup.jsx:287 |
| `school.wizard_check.not_ready` | 꼭 필요한 건 학교 기본(반)과 시수표 둘뿐이에요. 남은 것을 채우면 자동 생성으로 갈 수 있어요. | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:573 | web/src/school/SchoolSetup.jsx:337 |
| `school.wizard_check.ready` | 자료가 갖춰졌어요. | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:574 | (grep 0건) |
| `school.wizard_check.issues` | 확인할 곳이 {개수}건 있어요. 그래도 시간표는 만들 수 있어요. | 학교 자료 넣기 › 6번 넣은 것 확인 › 점검 결과를 보여 줄 때 | shared/text/school.js:575 | web/src/school/SchoolSetup.jsx:285 |
| `school.load_upload.download_fail` | 내려받지 못했어요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:580 | web/src/school/LoadUpload.jsx:18 |
| `school.load_upload.applied` | {줄수}줄을 시수표에 넣었어요(새로 {새로} · 고침 {고침}{건너뜀}) | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:581 | web/src/school/LoadUpload.jsx:59 |
| `school.load_upload.applied_skipped` |  · 건너뜀 {건너뜀} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:582 | web/src/school/LoadUpload.jsx:59 |
| `school.load_upload.skip_why_subject` | {낱말:교과}를 찾을 수 없어요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:583 | (grep 0건) |
| `school.load_upload.skip_why_teacher` | 선생님을 찾을 수 없어요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:584 | (grep 0건) |
| `school.load_upload.skip_why_second_same` | 둘째 선생님이 첫째 선생님과 같아요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:585 | (grep 0건) |
| `school.load_upload.skip_why_class` | 반을 찾을 수 없어요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:586 | (grep 0건) |
| `school.load_upload.over_max` | {읽음}줄 중 앞 {상한}줄만 넣었어요 — 이 줄부터 {개수}줄은 안 들어갔으니 나눠서 다시 올려 주세요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:587 | server/routes/loads.js:185 |
| `school.load_upload.homeroom_sheet` | 담임 {낱말:교과} 취합본 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:588 | server/routes/export.js:140 |
| `school.load_upload.not_taken` |  · 못 넣은 줄: {목록} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:589 | web/src/school/LoadUpload.jsx:58 |
| `school.load_upload.not_taken_item` | {줄}줄({이유}) | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:590 | web/src/school/LoadUpload.jsx:57 |
| `school.load_upload.not_taken_more` |  외 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:591 | web/src/school/LoadUpload.jsx:58 |
| `school.load_upload.applied_warn` |  · 주의: {내용} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:592 | web/src/school/LoadUpload.jsx:59 |
| `school.load_upload.pick_button` | 시수표 파일 고르기 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:593 | (grep 0건) |
| `school.load_upload.template_button` | 엑셀 양식 내려받기 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:594 | web/src/school/LoadUpload.jsx:81 |
| `school.load_upload.read_badge` | 읽음 {개수} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:595 | web/src/school/LoadUpload.jsx:97 |
| `school.load_upload.unread_badge` | 못 읽음 {개수} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:596 | web/src/school/LoadUpload.jsx:97 |
| `school.load_upload.col_line` | 줄 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:597 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_subject` | {낱말:교과} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:598 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_class` | 반 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:599 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_hours` | 시수 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:600 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_block` | 연강 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:601 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_note` | 비고 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:602 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.block_cell` | {연강}시수 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:603 | web/src/school/LoadUpload.jsx:105 |
| `school.load_upload.second_with` |  · 함께 {시수}시수 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:604 | web/src/school/LoadUpload.jsx:105 |
| `school.load_upload.apply_button` | 읽은 {개수}줄을 시수표에 넣기 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:605 | web/src/school/LoadUpload.jsx:122 |
| `school.load_upload.red_note` | 빨강 줄은 넣지 않아요. 고쳐서 다시 올려 주세요. | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:606 | web/src/school/LoadUpload.jsx:122 |
| `school.load_upload.intro_a` | 엑셀(.xlsx)이나 한글(.hwpx) 표를 올리면 선생님·{낱말:교과}·학년·반·시수·연강(·선택 열인 둘째 선생님·함께 시수)을 읽어 미리 보여 줘요. 아직 아무것도 저장하지 않아요. 반 칸은 비우면 그 학년 전체,  | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:607 | web/src/school/LoadUpload.jsx:79 |
| `school.load_upload.intro_b` |  나  | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:608 | web/src/school/LoadUpload.jsx:79 |
| `school.load_upload.intro_c` |  도 돼요. 같은 선생님·{낱말:교과}·반이 이미 있으면 시수·연강만 고쳐요. | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:609 | web/src/school/LoadUpload.jsx:79 |
| `school.load_upload.col_teacher` | 선생님 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:610 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.col_second` | 둘째 선생님 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:611 | web/src/school/LoadUpload.jsx:101 |
| `school.load_upload.new_names` | 새로 만들 이름 {개수}개: {이름} — 넣을 때 목록에 함께 만들어요 | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:612 | web/src/school/LoadUpload.jsx:98 · web/src/school/SchoolSetup.jsx:113 |
| `school.load_upload.fill_note` | 새로 만들 이름: {이름} | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:613 | web/src/school/LoadUpload.jsx:105 |
| `school.load_upload.blank_label` | 선생님 빈 줄로 받기 — 선생님만 못 찾은 {개수}줄을 선생님 칸을 비운 채 넣어요(나중에 시수표에서 선생님을 골라요) | 학교 자료 화면 › 시수표 › 엑셀·한글 표 올리기 › 양식 받기·미리 보기·반영 | shared/text/school.js:614 | web/src/school/LoadUpload.jsx:110 |
| `school.period_times.bad_format` | {교시}교시는 09:00 꼴로 적어 주세요 | 학교 기본 › 교시별 시각 칸 › 저장 전에 칸을 확인할 때 | shared/text/school.js:618 | web/src/school/periodTimes.js:12 |
| `school.period_times.end_before_start` | {교시}교시 끝이 시작보다 늦어야 해요 | 학교 기본 › 교시별 시각 칸 › 저장 전에 칸을 확인할 때 | shared/text/school.js:619 | web/src/school/periodTimes.js:13 |
| `school.period_times.overlap` | {교시}교시 시작이 앞 교시 끝보다 빠를 수 없어요 | 학교 기본 › 교시별 시각 칸 › 저장 전에 칸을 확인할 때 | shared/text/school.js:620 | web/src/school/periodTimes.js:15 |
| `school.page_common.delete` | 지우기 | 학교 자료 화면 › 여러 표의 지우기 단추 › 줄·반·교과를 지울 때 | shared/text/school.js:624 | web/src/school/SchoolPage.jsx:162 · web/src/school/SchoolPage.jsx:288 · web/src/school/SchoolPage.jsx:499 외 2 |
| `school.period_ui.lunch_ph` | 점심 12:10 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:628 | web/src/school/SchoolPage.jsx:69 |
| `school.period_ui.row_label` | {교시}교시 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:629 | web/src/school/SchoolPage.jsx:89 · web/src/school/SchoolPage.jsx:611 |
| `school.period_ui.start_aria` | {교시}교시 시작 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:630 | web/src/school/SchoolPage.jsx:90 |
| `school.period_ui.start_ph` | 시작 09:00 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:631 | web/src/school/SchoolPage.jsx:90 |
| `school.period_ui.end_aria` | {교시}교시 끝 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:632 | web/src/school/SchoolPage.jsx:91 |
| `school.period_ui.end_ph` | 끝 09:40 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:633 | web/src/school/SchoolPage.jsx:91 |
| `school.period_ui.unsaved` | (저장하지 않았어요) | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:634 | web/src/school/SchoolPage.jsx:69 · web/src/school/SchoolPage.jsx:95 |
| `school.period_ui.lunch_bad` | 점심 시각은 12:10 꼴로 적어 주세요. | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:635 | web/src/school/SchoolPage.jsx:69 |
| `school.period_ui.times_aria` | {학년} 교시 시각 넣기 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:636 | web/src/school/SchoolPage.jsx:104 |
| `school.period_ui.times_close` | 교시 시각 접기 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:637 | web/src/school/SchoolPage.jsx:104 |
| `school.period_ui.times_open` | 교시 시각 넣기 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:638 | web/src/school/SchoolPage.jsx:104 |
| `school.period_ui.has_mark` |  (넣음) | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:639 | web/src/school/SchoolPage.jsx:104 · web/src/school/SchoolPage.jsx:124 |
| `school.period_ui.byday_aria` | {학년} 요일마다 다르게 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:640 | web/src/school/SchoolPage.jsx:124 |
| `school.period_ui.byday_close` | 요일별 접기 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:641 | web/src/school/SchoolPage.jsx:124 |
| `school.period_ui.byday_open` | 요일마다 다르게 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:642 | web/src/school/SchoolPage.jsx:124 |
| `school.period_ui.byday_cell_aria` | {학년} {요일}요일 교시 수 | 학교 자료 화면 › 학교 기본 › 학년별 교시 수·점심·교시 시각·요일별 교시 수 | shared/text/school.js:643 | web/src/school/SchoolPage.jsx:128 |
| `school.subjects.title` | {낱말:교과} ({개수}) | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:647 | web/src/school/SchoolPage.jsx:154 |
| `school.subjects.short_ph` | 줄임말 | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:648 | web/src/school/SchoolPage.jsx:161 · web/src/school/SchoolPage.jsx:170 |
| `school.subjects.hide` | 숨김 | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:649 | web/src/school/SchoolPage.jsx:162 |
| `school.subjects.delete_lead` | 이 {낱말:교과}(을/를) 목록에서 지워요. 숨김과 달리 시수표·시간표에서도 빠져요. | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:650 | web/src/school/SchoolPage.jsx:162 |
| `school.subjects.new_ph` | 새 {낱말:교과} 이름 | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:651 | web/src/school/SchoolPage.jsx:169 |
| `school.subjects.add` | {낱말:교과} 추가 | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:652 | web/src/school/SchoolPage.jsx:171 |
| `school.subjects.preset_added` | 더했어요: {목록} | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:653 | web/src/school/SchoolPage.jsx:174 |
| `school.subjects.preset_none` | 더할 것이 없어요(프리셋 {낱말:교과}(이/가) 모두 있거나 숨겨져 있어요) | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:654 | web/src/school/SchoolPage.jsx:174 |
| `school.subjects.preset_button` | 프리셋 다시 불러오기(없는 것만 더함) | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:655 | web/src/school/SchoolPage.jsx:175 |
| `school.subjects.hidden_title` | 숨긴 {낱말:교과} | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:656 | web/src/school/SchoolPage.jsx:181 |
| `school.subjects.show_again` | 다시 보이기 | 학교 자료 화면 › 학교 기본 › 교과 목록 · 추가 · 숨김 · 프리셋 다시 불러오기 | shared/text/school.js:657 | web/src/school/SchoolPage.jsx:183 |
| `school.semester.start` | 새 학기 시작 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:661 | web/src/school/SchoolPage.jsx:214 · web/src/school/SchoolPage.jsx:232 |
| `school.semester.confirm_ask` | {내용}<br><br>계속할까요? | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:662 | web/src/school/SchoolPage.jsx:214 |
| `school.semester.import_prev` | 지난 학기 반·{낱말:교과} 가져오기 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:663 | web/src/school/SchoolPage.jsx:233 |
| `school.semester.import_ask` | 지난 학기의 반·{낱말:교과} 시수·고정·피하기를 이번 학기로 가져와요. 이번 학기에 이미 있는 것은 건드리지 않아요.<br><br>가져올까요? | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:664 | web/src/school/SchoolPage.jsx:222 |
| `school.semester.import_yes` | 가져오기 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:665 | web/src/school/SchoolPage.jsx:222 |
| `school.semester.import_done` | 지난 학기에서 반 {반}개 · 시수 줄 {시수}개 · 고정·금지·피하기 {고정}개를 가져왔어요. | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:666 | web/src/school/SchoolPage.jsx:223 |
| `school.semester.skipped_teachers` | 전출·퇴직 선생님 {명}명의 담임·시수·고정·금지·피하기는 넘기지 않았어요. | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:667 | web/src/school/SchoolPage.jsx:192 |
| `school.semester.import_none` | 가져올 것이 없었어요. 지난 학기 것이 이미 있거나 지난 학기에 없어요. | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:668 | web/src/school/SchoolPage.jsx:223 |
| `school.semester.import_blocked` | 지난 학기 반·{낱말:교과} 가져오기는 이번 학기에 반이 없을 때만 돼요(지금 {개수}개). 가져오려면 이번 학기를 먼저 비우세요. | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:669 | (grep 0건) |
| `school.semester.clear_button` | 이번 학기 비우고 다시 하기… | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:670 | (grep 0건) |
| `school.semester.view_ph` | 보관 학기 보기 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:671 | web/src/school/SchoolPage.jsx:234 |
| `school.semester.term_label` | {년}년 {학기}학기 ({상태}) | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:672 | web/src/school/SchoolPage.jsx:235 |
| `school.semester.ov_text` | 반 {반목록} · 시수 줄 {개수}개 · 시간표 {시간표} | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:673 | web/src/school/SchoolPage.jsx:239 |
| `school.semester.ov_none` | 없음 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:674 | web/src/school/SchoolPage.jsx:239 |
| `school.semester.ov_title` | {년}년 {학기}학기 — 고칠 수 없음 | 학교 자료 화면 › 학교 기본 › 새 학기 시작 · 지난 학기 가져오기 · 보관 학기 보기 | shared/text/school.js:675 | web/src/school/SchoolPage.jsx:238 |
| `school.class_table.group_home` | 담임 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:679 | web/src/school/SchoolPage.jsx:255 · web/src/school/SchoolPage.jsx:269 |
| `school.class_table.group_other` | 그 밖의 분 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:680 | web/src/school/SchoolPage.jsx:256 |
| `school.class_table.fill_yes` | 채우기 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:681 | web/src/school/SchoolPage.jsx:269 |
| `school.class_table.fill_no` | 그대로 두기 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:682 | web/src/school/SchoolPage.jsx:269 |
| `school.class_table.dup_alert` | {이름} 선생님이 {반목록} 두 반 이상의 담임이에요(막지는 않아요). | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:683 | web/src/school/SchoolPage.jsx:280 |
| `school.class_table.someone` | 한 분 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:684 | web/src/school/SchoolPage.jsx:280 |
| `school.class_table.none` | 아직 없음 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:685 | web/src/school/SchoolPage.jsx:282 |
| `school.class_table.home_aria` | {반} 담임 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:686 | web/src/school/SchoolPage.jsx:287 |
| `school.class_table.home_ph` | 담임 없음 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:687 | web/src/school/SchoolPage.jsx:287 |
| `school.class_table.delete_lead` | 이 반을 지워요. 이 반의 시수표 줄과 시간표 칸도 함께 사라져요. | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:688 | web/src/school/SchoolPage.jsx:288 |
| `school.class_table.class_name` | {반}반 | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:689 | web/src/school/SchoolPage.jsx:288 |
| `school.class_table.fill_partial` | 빈 줄 {전체}개 중 {완료}개만 채웠어요. {오류} | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:690 | web/src/school/SchoolPage.jsx:272 |
| `school.class_table.fill_ask` | {반}반 시수표에 선생님이 빈 줄이 {개수}개 있어요.<br>이 반의 선생님 빈 줄 {개수}개를 {이름} 선생님으로 채울까요? | 학교 자료 화면 › 학교 기본 › 반 표 › 반마다 담임 고르기 · 반 지우기 | shared/text/school.js:691 | web/src/school/SchoolPage.jsx:269 |
| `school.basics.saving` | 저장 중… | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:695 | web/src/school/SchoolPage.jsx:321 |
| `school.basics.saved` | 저장됨 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:696 | web/src/school/SchoolPage.jsx:321 · web/src/school/SchoolPage.jsx:344 |
| `school.basics.term_line` | 지금 {년}년 {학기}학기 · 학기 시작 달 {달}월(기관 설정) | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:697 | web/src/school/SchoolPage.jsx:332 |
| `school.basics.class_title` | 반 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:698 | web/src/school/SchoolPage.jsx:334 |
| `school.basics.grade_label` | 학년 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:699 | web/src/school/SchoolPage.jsx:338 |
| `school.basics.count_label` | 반 수 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:700 | web/src/school/SchoolPage.jsx:339 |
| `school.basics.class_no_hint` | 반 번호 {상한}까지 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:701 | web/src/school/SchoolPage.jsx:339 |
| `school.basics.count_range` | 반 수는 {하한}~{상한} 사이의 정수로 적어 주세요. | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:702 | web/src/school/SchoolPage.jsx:339 |
| `school.basics.make_button` | 반 만들기 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:703 | web/src/school/SchoolPage.jsx:340 |
| `school.basics.periods_title` | 학년별 교시 · 점심 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:704 | web/src/school/SchoolPage.jsx:344 |
| `school.basics.grade_n` | {학년}학년 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:705 | web/src/school/SchoolPage.jsx:348 · web/src/school/SchoolPage.jsx:352 · web/src/school/SchoolPage.jsx:353 외 1 |
| `school.basics.periods_aria` | {학년}학년 교시 수 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:706 | web/src/school/SchoolPage.jsx:349 |
| `school.basics.suffix_period` | 교시 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:707 | web/src/school/SchoolPage.jsx:349 · web/src/school/SchoolPage.jsx:621 |
| `school.basics.lunch_aria` | {학년}학년 점심 시각 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:708 | web/src/school/SchoolPage.jsx:350 |
| `school.basics.lunch_after_aria` | {학년}학년 점심은 몇 교시 뒤 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:709 | web/src/school/SchoolPage.jsx:351 |
| `school.basics.lunch_after_ph` | 점심 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:710 | web/src/school/SchoolPage.jsx:351 |
| `school.basics.suffix_after` | 교시 뒤 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:711 | web/src/school/SchoolPage.jsx:351 |
| `school.basics.times_title` | 교시 시작·끝 시각 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:712 | web/src/school/SchoolPage.jsx:357 |
| `school.basics.specialist_switch` | 전담·비교과 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:713 | web/src/school/SchoolPage.jsx:381 |
| `school.basics.missing_title` | {이름} {명수}명 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:714 | web/src/school/SchoolPage.jsx:397 |
| `school.basics.fold` | 접기 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:715 | web/src/school/SchoolPage.jsx:398 |
| `school.basics.unfold` | 이름 펼치기 | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:716 | web/src/school/SchoolPage.jsx:398 |
| `school.basics.org_limit` | 학교 기준 {값} | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:717 | web/src/school/SchoolPage.jsx:338 · web/src/school/SchoolPage.jsx:349 |
| `school.basics.lunch_note` | 전 학년 공통이에요. 적어 두면 학년마다 점심 자리가 달라도 선생님·{낱말:특별실} 겹침을 시각으로 세어요. 비우면 교시 번호로 세어요. 09:00 꼴로 적어요. | 학교 자료 화면 › 학교 기본 · 전담·비교과 · 알림 상자 › 학기 줄 · 반 만들기 · 학년별 교시 표 | shared/text/school.js:718 | web/src/school/SchoolPage.jsx:358 |
| `school.class_pick.group_all` | 학년 전체 | 학교 자료 화면 › 시수표 줄 추가 칸 › 반을 고를 때 | shared/text/school.js:722 | web/src/school/SchoolPage.jsx:478 |
| `school.class_pick.all_label` | {학년}학년 전체 | 학교 자료 화면 › 시수표 줄 추가 칸 › 반을 고를 때 | shared/text/school.js:723 | web/src/school/SchoolPage.jsx:478 |
| `school.loads.dup_line` | 이미 있는 줄이에요 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:727 | server/routes/loads.js:455 · server/routes/loads.js:491 |
| `school.loads.second_same` | 둘째 선생님이 첫째 선생님과 같아요 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:728 | server/routes/loads.js:442 · server/routes/loads.js:490 |
| `school.loads.delete_ask` | 이 줄을 지울까요?<br>{누구} · {교과} · {반} · {시수}시수 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:729 | web/src/school/SchoolPage.jsx:499 |
| `school.loads.subject_empty` | {낱말:교과} 비어 있음 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:730 | web/src/school/SchoolPage.jsx:499 |
| `school.loads.subject_empty_p` | ({낱말:교과} 비어 있음) | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:731 | web/src/school/SchoolPage.jsx:517 · web/src/school/SchoolPage.jsx:522 |
| `school.loads.all_classes` | 모든 반 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:732 | web/src/school/SchoolPage.jsx:499 |
| `school.loads.all_classes_long` | 모든 반(반 지정 없음) | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:733 | web/src/school/SchoolPage.jsx:525 |
| `school.loads.teacher` | 선생님 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:281 | web/src/school/SchoolPage.jsx:516 · web/src/school/SchoolPage.jsx:560 |
| `school.loads.subject` | {낱말:교과} | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:282 | web/src/school/SchoolPage.jsx:517 · web/src/school/SchoolPage.jsx:561 |
| `school.loads.second` | 둘째 선생님 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:361 | web/src/school/SchoolPage.jsx:529 |
| `school.loads.second_ph` | 둘째 선생님(선택) | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:737 | web/src/school/SchoolPage.jsx:529 · web/src/school/SchoolPage.jsx:564 |
| `school.loads.second_hours` | 함께 시수 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:362 | web/src/school/SchoolPage.jsx:530 · web/src/school/SchoolPage.jsx:565 |
| `school.loads.second_hint` | 비우면 전부 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:739 | web/src/school/SchoolPage.jsx:565 |
| `school.loads.all` | 전부 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:265 | web/src/school/SchoolPage.jsx:530 |
| `school.loads.hours` | 시수 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:352 | web/src/school/SchoolPage.jsx:530 · web/src/school/SchoolPage.jsx:537 · web/src/school/SchoolPage.jsx:563 |
| `school.loads.hours_n` | {시수}시수 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:742 | web/src/school/SchoolPage.jsx:542 |
| `school.loads.second_show` | 둘째 {이름} | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:743 | web/src/school/SchoolPage.jsx:532 |
| `school.loads.second_show_hours` |  · 함께 {시수}시수 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:744 | web/src/school/SchoolPage.jsx:532 |
| `school.loads.second_show_all` |  · 함께 전부 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:745 | web/src/school/SchoolPage.jsx:532 |
| `school.loads.block` | 연강 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:353 | web/src/school/SchoolPage.jsx:538 |
| `school.loads.block_2` | 2시수 연강 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:747 | web/src/school/SchoolPage.jsx:569 |
| `school.loads.block_show` |  · 2시수 연강 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:748 | web/src/school/SchoolPage.jsx:542 |
| `school.loads.gather` | 낱개 모으기 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:354 | web/src/school/SchoolPage.jsx:539 |
| `school.loads.gather_show` |  · 낱개 모으기 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:750 | web/src/school/SchoolPage.jsx:542 |
| `school.loads.sync` | 진도 맞춤 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:357 | web/src/school/SchoolPage.jsx:540 · web/src/school/SchoolPage.jsx:568 |
| `school.loads.sync_show` |  · 진도 맞춤 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:752 | web/src/school/SchoolPage.jsx:542 |
| `school.loads.classes_ph` | 모든 반(비우면) | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:753 | web/src/school/SchoolPage.jsx:562 |
| `school.loads.classes_hint` | 반 여러 개나 「○학년 전체」를 골라 한 번에 줄을 만들어요 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:754 | web/src/school/SchoolPage.jsx:562 |
| `school.loads.org_limit` | 학교 기준 주 {값} | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:717 | web/src/school/SchoolPage.jsx:563 |
| `school.loads.add_button` | 줄 추가 | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:756 | web/src/school/SchoolPage.jsx:570 |
| `school.loads.note` | 비어 있는 칸이 있어도 저장돼요. 노랑 줄은 아직 덜 채운 줄이에요. 선생님·{낱말:교과}·시수는 줄에서 바로 고칠 수 있어요. | 학교 자료 화면 › 시수표 › 줄 목록·줄 추가 칸 · 줄 지우기 확인 창 | shared/text/school.js:757 | web/src/school/SchoolPage.jsx:573 |
| `school.tabs.basic` | 학교 기본 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:761 | web/src/school/SchoolPage.jsx:692 |
| `school.tabs.spec` | 전담·비교과 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:762 | web/src/school/SchoolPage.jsx:693 |
| `school.tabs.loads` | 시수표 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:763 | web/src/school/SchoolPage.jsx:694 |
| `school.tabs.pins` | 고정·금지·피하기 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:764 | web/src/school/SchoolPage.jsx:695 |
| `school.tabs.rules` | 규칙 수위 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:765 | web/src/school/SchoolPage.jsx:696 |
| `school.tabs.no_feature` | 지금 쓸 수 있는 기능이 없어요. 관리자에게 기능을 켜 달라고 말해 주세요. | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:766 | web/src/school/SchoolPage.jsx:688 |
| `school.tabs.spec_empty` | 아직 전담·비교과 선생님이 없어요. | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:767 | web/src/school/SchoolPage.jsx:375 |
| `school.tabs.levels_note` | 알림: 노랑 · 저장됨 / 경고: 빨강 · 되돌리기 / 재확인: 한 번 묻고 저장 / 끔 | 학교 자료 화면 › 윗줄 탭 · 시수표 탭 머리 › 탭을 보여 줄 때 | shared/text/school.js:768 | web/src/school/SchoolPage.jsx:639 |
| `school.err.no_prev_term` | 가져올 지난 학기가 없어요 | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:772 | server/routes/school.js:257 |
| `school.err.quick_start_exists` | 이미 반이 있어요. 빠른 시작은 빈 학교에서만 쓸 수 있어요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:773 | server/routes/school.js:282 · server/routes/school.js:298 |
| `school.err.new_semester_confirm` | {현재연도}년 {현재학기}학기를 보관하고 {다음연도}년 {다음학기}학기를 시작해요. 반·시수표·고정·금지·피하기는 새 학기로 함께 복사하고 시간표 칸은 비어 시작해요. 명단은 그대로예요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:774 | server/routes/school.js:229 |
| `school.err.new_semester_moved` | 그사이 다른 관리자가 학기를 넘겼어요. 지금은 {현재연도}년 {현재학기}학기예요. 다시 확인해 주세요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:775 | server/routes/school.js:223 · server/routes/school.js:241 |
| `school.err.semester_over` | 이 학교는 한 학년도에 {학기수}학기까지예요. 그보다 큰 학기는 만들 수 없어요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:776 | server/routes/school.js:219 |
| `school.err.term_exists` | {연도}년 {학기}학기는 이미 있어요(보관된 학기 포함). 다른 연도·학기를 골라 주세요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:777 | server/routes/school.js:226 |
| `school.err.quick_start_periods_kept` | 학교에 저장된 교시 수를 먼저 썼어요: {목록}. 바꾸려면 교시 설정에서 고쳐 주세요. | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:778 | server/routes/school.js:309 |
| `school.err.quick_start_kept_item` | {학년}학년 {교시}교시 | 학교 설정 › 학기·학급 만들기 › 서버가 거절할 때 | shared/text/school.js:779 | server/routes/school.js:289 |
| `school.excel_recent.title` | 최근 반영 | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:783 | web/src/school/RecentExcel.jsx:31 |
| `school.excel_recent.line` | {시각} · {이름} · {건수}건 | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:784 | web/src/school/RecentExcel.jsx:34 |
| `school.excel_recent.by` |  · {사람} | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:785 | web/src/school/RecentExcel.jsx:34 |
| `school.excel_recent.undo` | 되돌리기 | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:786 | web/src/school/RecentExcel.jsx:37 |
| `school.excel_recent.undone` | 되돌림 | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:787 | web/src/school/RecentExcel.jsx:36 |
| `school.excel_recent.ask` | {시각}에 반영한 「{이름}」(을/를) 되돌릴까요? 그 뒤에 다른 곳에서 고친 칸은 그대로 둬요. | 명단 엑셀 창·시수표 올리기·시간표 엑셀로 고치기 창 › 최근 반영 작은 목록과 되돌리기 단추 › 엑셀을 반영한 뒤(다른 파일을 골라도 남는다 · T-1789) | shared/text/school.js:788 | web/src/school/RecentExcel.jsx:24 |
