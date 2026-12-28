# 문구 전수 — settings (103줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `settings.danger_levels.timetable_name` | 시간표만 | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:5 | web/src/settings/DangerZone.jsx:9 |
| `settings.danger_levels.timetable_desc` | 이번 학기의 시간표(시안·확정)와 그 칸이 지워져요. 시수표·고정·금지·피하기·반·명단은 그대로예요. 시간표만 처음부터 다시 짜고 싶을 때 골라요. | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:6 | web/src/settings/DangerZone.jsx:9 |
| `settings.danger_levels.hours_name` | 시간표·시수표·고정 | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:7 | web/src/settings/DangerZone.jsx:10 |
| `settings.danger_levels.hours_desc` | 위에 더해 시수표(누가 어느 반에 무엇을 가르치는지)와 고정·금지·피하기 칸, {낱말:보결}·{낱말:근태} 기록이 지워져요. 반과 명단은 그대로예요. 시수 입력부터 다시 하고 싶을 때 골라요. | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:8 | web/src/settings/DangerZone.jsx:10 |
| `settings.danger_levels.classes_name` | 시간표·시수표·고정·반까지 | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:9 | web/src/settings/DangerZone.jsx:11 |
| `settings.danger_levels.classes_desc` | 위에 더해 이번 학기의 반(과 담임 지정)까지 지워져요. 명단·{낱말:교과}·{낱말:특별실}(은/는) 그대로예요. 학기를 거의 빈 채로 되돌릴 때 골라요. | 기관 설정 화면 › 위험 구역 라디오 › 비울 단계를 고를 때 | shared/text/settings.js:10 | web/src/settings/DangerZone.jsx:11 |
| `settings.danger_clear.button` | 이번 학기 비우기… | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:14 | web/src/settings/DangerZone.jsx:22 |
| `settings.danger_clear.term_name` | {연}년 {학기}학기 | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:15 | web/src/settings/DangerZone.jsx:13 |
| `settings.danger_clear.title` | {이름} 비우기 — {단계} | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:16 | web/src/settings/DangerZone.jsx:14 |
| `settings.danger_clear.type_label` | 학기 이름 | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:17 | web/src/settings/DangerZone.jsx:34 |
| `settings.danger_clear.yes` | 비우기 | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:18 | web/src/settings/DangerZone.jsx:34 |
| `settings.danger_clear.lead` | 「{이름}」에서 아래 단계까지 비워요. 학기 자체는 남아요. | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:19 | web/src/settings/DangerZone.jsx:15 |
| `settings.danger_clear.done` | {이름}(을/를) 비웠어요. | 기관 설정 화면 › 이번 학기 비우기 단추 › 확인 창을 열 때 | shared/text/settings.js:20 | web/src/settings/DangerZone.jsx:16 |
| `settings.danger_zone.title` | 위험 구역 | 기관 설정 화면 › 위험 구역 › 맨 아래 칸을 볼 때 | shared/text/settings.js:24 | web/src/settings/DangerZone.jsx:60 |
| `settings.danger_zone.lead` | 한꺼번에 많이 지우는 일이에요. 지운 것은 「내 정보 → 지운 것 보관함」에서 되살릴 수 있고, 변경 기록(감사 기록)과 지난 학기 보관본은 어느 쪽도 지워지지 않아요. | 기관 설정 화면 › 위험 구역 › 맨 아래 칸을 볼 때 | shared/text/settings.js:25 | web/src/settings/DangerZone.jsx:61 |
| `settings.danger_zone.clear_heading` | 이번 학기 비우기 | 기관 설정 화면 › 위험 구역 › 맨 아래 칸을 볼 때 | shared/text/settings.js:26 | web/src/settings/DangerZone.jsx:63 |
| `settings.danger_zone.term_fail` | 이번 학기를 읽지 못해 비우기를 막았어요. 새로 고침해 보세요 | 기관 설정 화면 › 위험 구역 › 맨 아래 칸을 볼 때 | shared/text/settings.js:27 | web/src/settings/DangerZone.jsx:33 · web/src/settings/DangerZone.jsx:39 · web/src/settings/DangerZone.jsx:69 |
| `settings.danger_undo.heading` | 방금 연 학기 되돌리기 | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:31 | web/src/settings/DangerZone.jsx:71 · web/src/settings/DangerZone.jsx:76 |
| `settings.danger_undo.lead` | 「새 학기 시작」을 누른 직후 잘못 열었을 때, 새 학기를 지우고 지난 학기를 다시 진행 중으로 돌려요. 새 학기에 시간표를 확정했거나 {낱말:보결}·{낱말:근태}(을/를) 적었다면 되돌릴 수 없어요. | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:32 | web/src/settings/DangerZone.jsx:72 |
| `settings.danger_undo.not_now` | 지금은 안 돼요: {사유} | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:33 | web/src/settings/DangerZone.jsx:17 |
| `settings.danger_undo.no_perm` | 이 학교의 관리 권한이 있는 계정만 되돌릴 수 있어요 | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:34 | web/src/settings/DangerZone.jsx:52 |
| `settings.danger_undo.button` | 방금 연 학기 되돌리기… | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:35 | web/src/settings/DangerZone.jsx:79 |
| `settings.danger_undo.yes` | 되돌리기 | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:36 | web/src/settings/DangerZone.jsx:76 |
| `settings.danger_undo.confirm_lead` | 새로 연 {현재}를 지우고, {이전}를 다시 진행 중으로 돌려요. | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:37 | web/src/settings/DangerZone.jsx:18 |
| `settings.danger_undo.done` | 방금 연 학기를 되돌렸어요. | 기관 설정 화면 › 위험 구역 › 방금 연 학기를 되돌릴 때 | shared/text/settings.js:38 | web/src/settings/DangerZone.jsx:78 |
| `settings.feature_pitch.concept` | 개념 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:42 | web/src/settings/FeatureBoard.jsx:22 |
| `settings.feature_pitch.terms` | 낱말: | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:43 | web/src/settings/FeatureBoard.jsx:23 |
| `settings.feature_pitch.for_schools` | 이런 학교에 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:44 | web/src/settings/FeatureBoard.jsx:24 |
| `settings.feature_pitch.pain` | 손으로 하면 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:45 | web/src/settings/FeatureBoard.jsx:25 |
| `settings.feature_pitch.relief` | 이렇게 풀려요 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:46 | web/src/settings/FeatureBoard.jsx:26 |
| `settings.feature_pitch.scene` | 장면 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:47 | web/src/settings/FeatureBoard.jsx:27 |
| `settings.feature_pitch.skip_if` | 안 써도 되는 학교 | 기능 고르기 › 기능 카드 › 자세히를 펼칠 때 | shared/text/settings.js:48 | web/src/settings/FeatureBoard.jsx:29 |
| `settings.feature_card.on` | 쓰는 중 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:52 | web/src/settings/FeatureBoard.jsx:42 |
| `settings.feature_card.off` | 꺼 둠 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:53 | web/src/settings/FeatureBoard.jsx:42 |
| `settings.feature_card.switch_label` | {기능} 켬/끔 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:54 | web/src/settings/FeatureBoard.jsx:12 |
| `settings.feature_card.fold` | 접기 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:55 | web/src/settings/FeatureBoard.jsx:47 · web/src/settings/FeatureBoard.jsx:132 |
| `settings.feature_card.unfold` | 자세히 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:56 | web/src/settings/FeatureBoard.jsx:47 · web/src/settings/FeatureBoard.jsx:132 |
| `settings.feature_card.try_title` | 써 보기 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:57 | web/src/settings/FeatureBoard.jsx:49 |
| `settings.feature_card.try_go` | 해 보러 가기 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:58 | web/src/settings/FeatureBoard.jsx:49 |
| `settings.feature_card.try_on` | 켜고 해 보기 | 기능 고르기 › 기능 카드 › 기능을 켜고 끌 때 | shared/text/settings.js:59 | web/src/settings/FeatureBoard.jsx:49 |
| `settings.feature_board.title` | 기능 고르기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:63 | web/src/settings/FeatureBoard.jsx:102 |
| `settings.feature_board.lead_admin` | 필요한 기능만 켜서 쓰세요. 끈 기능의 메뉴만 숨고, 넣어 둔 자료는 그대로 남아요. 모르는 기능은 「자세히」를 눌러 보세요. | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:64 | web/src/settings/FeatureBoard.jsx:103 |
| `settings.feature_board.lead_staff` | 우리 학교 시간표 도구에 이런 기능들이 있어요. 켜고 끄는 것은 기관 관리자가 해요. | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:65 | web/src/settings/FeatureBoard.jsx:103 |
| `settings.feature_board.intro_title` | 시간표 격자(늘 켜짐) | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:66 | web/src/settings/FeatureBoard.jsx:111 |
| `settings.feature_board.stage_zero` | 0단계로(다 끔) | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:67 | web/src/settings/FeatureBoard.jsx:116 |
| `settings.feature_board.stage_up_to_1` | 학교 꾸리기까지 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:68 | (grep 0건) |
| `settings.feature_board.stage_up_to_2` | 시수표 넣기까지 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:69 | (grep 0건) |
| `settings.feature_board.stage_up_to_3` | 시간표 짜기까지 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:70 | (grep 0건) |
| `settings.feature_board.stage_up_to_4` | 세밀하게 짜기까지 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:71 | (grep 0건) |
| `settings.feature_board.stage_up_to_5` | 날마다 쓰기까지 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:72 | (grep 0건) |
| `settings.feature_board.stage_up_to_6` | 전부 켜기 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:73 | (grep 0건) |
| `settings.feature_board.stage_head` | {단계}단계 | 기능 고르기 › 화면 위쪽 안내 · 단계 단추 › 화면을 열고 단계를 고를 때 | shared/text/settings.js:74 | web/src/settings/FeatureBoard.jsx:122 |
| `settings.feature_notice.load_fail` | 기능 설정을 못 불러왔어요. 켜고 끄는 단추는 잠가 두었어요. 「다시 불러오기」를 눌러 주세요. | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:78 | web/src/settings/FeatureBoard.jsx:106 |
| `settings.feature_notice.reload` | 다시 불러오기 | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:79 | web/src/settings/FeatureBoard.jsx:106 |
| `settings.feature_notice.no_change` | 바뀔 것이 없어요. | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:80 | web/src/settings/FeatureBoard.jsx:72 |
| `settings.feature_notice.save_fail` | 저장하지 못했어요: {이유} | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:81 | web/src/settings/FeatureBoard.jsx:13 |
| `settings.feature_notice.confirm_zero` | 모든 기능을 꺼요. 끈 기능에 넣어 둔 자료는 지워지지 않고, 다시 켜면 그대로 나와요. 계속할까요? | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:82 | web/src/settings/FeatureBoard.jsx:90 |
| `settings.feature_notice.confirm_up_to` | {단계}단계까지 켜고 나머지는 꺼요. 끈 기능에 넣어 둔 자료는 지워지지 않고, 다시 켜면 그대로 나와요. 계속할까요? | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:83 | web/src/settings/FeatureBoard.jsx:90 |
| `settings.feature_notice.done_zero` | 0단계로 했어요(시간표 격자·내 정보·도움말만). | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:84 | web/src/settings/FeatureBoard.jsx:91 |
| `settings.feature_notice.done_up_to` | {단계}단계까지 켰어요. | 기능 고르기 › 알림 줄 · 확인 창 › 저장하거나 단계를 바꿀 때 | shared/text/settings.js:85 | web/src/settings/FeatureBoard.jsx:91 |
| `settings.org_limits.title` | 숫자 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:89 | web/src/settings/OrgConfig.jsx:58 |
| `settings.org_limits.periods` | 하루 교시 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:90 | web/src/settings/OrgConfig.jsx:13 |
| `settings.org_limits.grades` | 학년 수 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:91 | web/src/settings/OrgConfig.jsx:13 |
| `settings.org_limits.class_no` | 반 번호 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:92 | web/src/settings/OrgConfig.jsx:13 |
| `settings.org_limits.students` | 반당 학생 수 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:93 | web/src/settings/OrgConfig.jsx:13 |
| `settings.org_limits.capacity` | {낱말:특별실} 수용 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:94 | web/src/settings/OrgConfig.jsx:13 |
| `settings.org_limits.load_per_week` | 주당 수업 시수 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:95 | web/src/settings/OrgConfig.jsx:14 |
| `settings.org_limits.block` | 연강 최대 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:96 | web/src/settings/OrgConfig.jsx:14 |
| `settings.org_limits.cells` | 시안 칸 수 상한 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:97 | web/src/settings/OrgConfig.jsx:14 |
| `settings.org_limits.roster_rows` | 명단 한 번에 올릴 줄 | 기관 설정 화면 › 숫자 상한 칸 › 학교별 상한을 고칠 때 | shared/text/settings.js:98 | web/src/settings/OrgConfig.jsx:14 |
| `settings.org_level.warn` | 경고 | 기관 설정 화면 › 보결 칸 › 강사·급식지도 수위를 고를 때 | shared/text/settings.js:102 | web/src/settings/OrgConfig.jsx:17 |
| `settings.org_level.exclude` | 제외 | 기관 설정 화면 › 보결 칸 › 강사·급식지도 수위를 고를 때 | shared/text/settings.js:103 | web/src/settings/OrgConfig.jsx:17 |
| `settings.org_page.load_fail` | 서버 설정을 못 불러왔어요. 보이는 값은 기본값일 뿐이라 저장은 잠가 두었어요. 「다시 읽기」를 눌러 주세요. | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:107 | web/src/settings/OrgConfig.jsx:31 |
| `settings.org_page.reload` | 다시 읽기 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:108 | web/src/settings/OrgConfig.jsx:96 |
| `settings.org_page.months_bad` | 1~12 사이 숫자만 넣을 수 있어요. 예: 3, 9(「3월」처럼 써도 돼요) | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:109 | web/src/settings/OrgConfig.jsx:56 |
| `settings.org_page.saved` | 저장했어요 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:110 | web/src/settings/OrgConfig.jsx:45 |
| `settings.org_page.title` | 기관 설정 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:111 | web/src/settings/OrgConfig.jsx:51 |
| `settings.org_page.lead` | 학교마다 다른 값이에요. 기본값은 지금 쓰는 값 그대로이고, 범위를 넘어도 막지 않고 알려만 드려요. | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:112 | web/src/settings/OrgConfig.jsx:52 |
| `settings.org_page.weekdays_label` | 요일 목록 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:113 | web/src/settings/OrgConfig.jsx:55 |
| `settings.org_page.weekdays_hint` | 앞에서부터 1번째 요일. 주말 수업이 있으면 추가하세요. | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:114 | web/src/settings/OrgConfig.jsx:55 |
| `settings.org_page.months_label` | 학기 시작 월 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:115 | web/src/settings/OrgConfig.jsx:56 |
| `settings.org_page.months_hint` | 숫자 월. 예: 3, 9 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:116 | web/src/settings/OrgConfig.jsx:56 |
| `settings.org_page.cap_label` | 월 {낱말:근태} 한도(비우면 없음) | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:117 | web/src/settings/OrgConfig.jsx:95 |
| `settings.org_page.save` | 저장 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:118 | web/src/settings/OrgConfig.jsx:97 |
| `settings.org_page.reset` | 기본값으로 채우기 | 기관 설정 화면 › 화면 위쪽 · 저장 줄 › 화면을 열고 저장할 때 | shared/text/settings.js:119 | web/src/settings/OrgConfig.jsx:97 |
| `settings.org_substitute.title` | {낱말:보결} | 기관 설정 화면 › 보결 칸 › 후보 순서·수위를 고칠 때 | shared/text/settings.js:123 | web/src/settings/OrgConfig.jsx:64 |
| `settings.org_substitute.order_label` | 후보 순서(등급) | 기관 설정 화면 › 보결 칸 › 후보 순서·수위를 고칠 때 | shared/text/settings.js:124 | web/src/settings/OrgConfig.jsx:65 |
| `settings.org_substitute.order_hint` | 앞에 둘수록 먼저 권해요. 글자는 A B C D 중에서 골라요. | 기관 설정 화면 › 보결 칸 › 후보 순서·수위를 고칠 때 | shared/text/settings.js:125 | web/src/settings/OrgConfig.jsx:65 |
| `settings.org_substitute.assistants` | 강사·보조 선생님 | 기관 설정 화면 › 보결 칸 › 후보 순서·수위를 고칠 때 | shared/text/settings.js:126 | web/src/settings/OrgConfig.jsx:68 |
| `settings.org_substitute.lunch_duty` | 급식지도 | 기관 설정 화면 › 보결 칸 › 후보 순서·수위를 고칠 때 | shared/text/settings.js:127 | web/src/settings/OrgConfig.jsx:69 |
| `settings.org_second.title` | 한 수업에 선생님 두 분(협력수업) | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:131 | web/src/settings/OrgConfig.jsx:71 |
| `settings.org_second.lead` | 시수표에서 한 수업에 둘째 선생님을 넣은 칸을 어떻게 다룰지 학교가 골라요. 바꿔도 이미 짠 시간표는 그대로이고, 다음부터 적용돼요. | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:132 | web/src/settings/OrgConfig.jsx:72 |
| `settings.org_second.substitute_label` | 둘째 선생님으로만 들어간 수업도 결강에 넣기 | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:133 | web/src/settings/OrgConfig.jsx:73 |
| `settings.org_second.substitute_hint` | 켜면: 선생님이 하루 결강을 올릴 때, 협력수업으로 들어간 수업도 함께 {낱말:보결} 대상이 돼요. 예) 3교시 영어에 보조로 들어가는 선생님이 빠지면 그 시간도 {낱말:보결}(을/를) 구해요. 끄면: 그 선생님이 첫째(주 담당)인 수업만 {낱말:보결} 대상이에요. | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:134 | web/src/settings/OrgConfig.jsx:74 |
| `settings.org_second.score_label` | 자동 생성 점수에 둘째 선생님 수업도 세기 | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:135 | web/src/settings/OrgConfig.jsx:75 |
| `settings.org_second.score_hint` | 켜면: 시간표 자동 생성이 둘째 선생님의 수업도 그 선생님 몫으로 세어, 연강이 너무 길거나 하루 수업이 몰리지 않게 골라요. 예) 협력수업이 하루 6시간 연달아 잡히는 안은 낮게 평가해요. 끄면: 첫째(주 담당) 수업만 세어요. 겹침 경고는 이 설정과 상관없이 늘 둘 다 봐요. | 기관 설정 화면 › 협력수업 칸 › 둘째 선생님 처리를 고를 때 | shared/text/settings.js:136 | web/src/settings/OrgConfig.jsx:76 |
| `settings.org_roles.duties_label` | 담임/전담 구분 목록 | 기관 설정 화면 › 담당 구분·역할 표시명 칸 › 이름을 바꿀 때 | shared/text/settings.js:140 | web/src/settings/OrgConfig.jsx:77 |
| `settings.org_roles.duties_hint` | 담임·전담·비교과처럼 우리 학교에서 쓰는 담당 구분이에요. 사람 목록에서 고를 때 이 말이 나와요. | 기관 설정 화면 › 담당 구분·역할 표시명 칸 › 이름을 바꿀 때 | shared/text/settings.js:141 | web/src/settings/OrgConfig.jsx:77 |
| `settings.org_roles.title` | 역할 표시명 | 기관 설정 화면 › 담당 구분·역할 표시명 칸 › 이름을 바꿀 때 | shared/text/settings.js:142 | web/src/settings/OrgConfig.jsx:78 |
| `settings.org_roles.hint` | 권한은 그대로이고 화면에 보이는 이름만 바뀌어요. 비우면 원래 이름. | 기관 설정 화면 › 담당 구분·역할 표시명 칸 › 이름을 바꿀 때 | shared/text/settings.js:143 | web/src/settings/OrgConfig.jsx:79 |
| `settings.org_words.title` | 우리 학교 낱말 | 기관 설정 화면 › 우리 학교 낱말 칸 › 학교마다 부르는 말이 다른 낱말을 고를 때(T-1359) | shared/text/settings.js:147 | web/src/settings/OrgConfig.jsx:83 |
| `settings.org_words.lead` | 학교마다 부르는 말이 다른 낱말이에요. 우리 학교에서 쓰는 말을 고르면 화면 글이 그 말로 바뀌어요. 맨 왼쪽이 기본이에요. | 기관 설정 화면 › 우리 학교 낱말 칸 › 학교마다 부르는 말이 다른 낱말을 고를 때(T-1359) | shared/text/settings.js:148 | web/src/settings/OrgConfig.jsx:84 |
| `settings.org_words.slot` | 「{기본}」 자리 | 기관 설정 화면 › 우리 학교 낱말 칸 › 학교마다 부르는 말이 다른 낱말을 고를 때(T-1359) | shared/text/settings.js:149 | web/src/settings/OrgConfig.jsx:87 · web/src/settings/OrgConfig.jsx:89 · web/src/settings/OrgConfig.jsx:90 |
