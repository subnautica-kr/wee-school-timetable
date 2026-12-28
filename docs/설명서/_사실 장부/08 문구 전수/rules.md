# 문구 전수 — rules (195줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `rules.err.unknown_rule` | 모르는 규칙이 있어요 | 자동 생성 설정 › 권장 규칙 세기 표 › 저장이 거절될 때 | shared/text/rules.js:5 | server/routes/rules.js:24 |
| `rules.rule_name.lunch_break` | 선생님 점심시간 확보 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:9 | web/src/rules/ruleText.js:5 |
| `rules.rule_name.room_class_split` | 하루 한 장소 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:10 | web/src/rules/ruleText.js:6 |
| `rules.rule_name.one_subject_day` | 하루 한 학년·{낱말:교과} | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:11 | web/src/rules/ruleText.js:7 |
| `rules.rule_name.class_gap` | 반 가운데 빈 교시 없애기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:12 | web/src/rules/ruleText.js:8 |
| `rules.rule_name.consecutive` | 연속수업 제한 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:13 | web/src/rules/ruleText.js:9 |
| `rules.rule_name.compact_day` | 일과 압축(공강 없애기) | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:14 | web/src/rules/ruleText.js:10 |
| `rules.rule_name.pref_consec` | 연속수업 선호(토막 줄이기) | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:15 | web/src/rules/ruleText.js:11 |
| `rules.rule_name.round_sync` | 같은 학년 진도 돌려 놓기([[라운드로빈]]) | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:16 | web/src/rules/ruleText.js:12 |
| `rules.rule_name.class_daily_cap` | 반 하루 {낱말:교과} 수 제한 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:17 | web/src/rules/ruleText.js:13 |
| `rules.rule_name.cycle_spread` | 한 {낱말:교과} 하루 한 번씩 흩기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:18 | web/src/rules/ruleText.js:14 |
| `rules.rule_name.subj_adjacent` | 같은 {낱말:교과} 붙이기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:19 | web/src/rules/ruleText.js:15 |
| `rules.rule_name.grade_block` | 학년 묶기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:20 | web/src/rules/ruleText.js:16 |
| `rules.rule_name.avoidance` | 선생님 희망(피하고 싶은 칸) | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:21 | web/src/rules/ruleText.js:17 |
| `rules.rule_name.am_balance` | 오전·오후 균형 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:22 | web/src/rules/ruleText.js:18 |
| `rules.rule_name.same_day_same_period` | 요일마다 같은 교시 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:23 | web/src/rules/ruleText.js:19 |
| `rules.rule_name.teacher_day_compact` | 선생님 요일 배치 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:24 | web/src/rules/ruleText.js:20 |
| `rules.rule_name.block_pref` | 쪼갠 연강 붙여 두기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:25 | web/src/rules/ruleText.js:21 |
| `rules.rule_name.priority_early` | 보직 선생님 이른 시각 우선 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:26 | web/src/rules/ruleText.js:22 |
| `rules.rule_name.gather_singles` | 낱개 모으기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:27 | web/src/rules/ruleText.js:23 |
| `rules.rule_name.room_day_split` | {낱말:특별실} 날·교실 날 나누기 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 학교 사람 말 이름 | shared/text/rules.js:28 | web/src/rules/ruleText.js:24 |
| `rules.rule_desc.lunch_break` | 선생님이 점심때 쉴 수 있는 시간을 비워 둬요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:32 | web/src/rules/ruleText.js:5 |
| `rules.rule_desc.room_class_split` | 한 반이 하루에 {낱말:특별실}(을/를) 여러 군데 옮겨 다니지 않게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:33 | web/src/rules/ruleText.js:6 |
| `rules.rule_desc.one_subject_day` | 전담 선생님이 하루에 한 학년·한 {낱말:교과}만 가르치게 맞춰요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:34 | web/src/rules/ruleText.js:7 |
| `rules.rule_desc.class_gap` | 반 시간표에서 마지막 수업 앞에 빈 교시가 끼지 않게 앞으로 당겨 놓아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:35 | web/src/rules/ruleText.js:8 |
| `rules.rule_desc.consecutive` | 선생님이 쉬는 시간 없이 계속 수업하는 것을 줄여요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:36 | web/src/rules/ruleText.js:9 |
| `rules.rule_desc.compact_day` | 수업 사이에 빈 시간이 끼지 않게 붙여 놓아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:37 | web/src/rules/ruleText.js:10 |
| `rules.rule_desc.pref_consec` | 수업이 하루에 여기저기 흩어지지 않고 이어지게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:38 | web/src/rules/ruleText.js:11 |
| `rules.rule_desc.round_sync` | 한 선생님이 같은 학년 여러 반을 가르칠 때, 반마다 요일·교시를 돌려 가며 놓아 진도가 비슷하게 나가게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:39 | web/src/rules/ruleText.js:12 |
| `rules.rule_desc.class_daily_cap` | 한 반이 하루에 배우는 {낱말:교과}(이/가) 너무 많지 않게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:40 | web/src/rules/ruleText.js:13 |
| `rules.rule_desc.cycle_spread` | 같은 {낱말:교과}(이/가) 한 요일에 몰리지 않고 요일마다 고르게 퍼지게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:41 | web/src/rules/ruleText.js:14 |
| `rules.rule_desc.subj_adjacent` | 같은 {낱말:교과} 수업이 가까운 교시에 이어지게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:42 | web/src/rules/ruleText.js:15 |
| `rules.rule_desc.grade_block` | 같은 학년 반들이 같은 시간에 같은 {낱말:교과}(을/를) 하도록 맞춰요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:43 | web/src/rules/ruleText.js:16 |
| `rules.rule_desc.avoidance` | 선생님이 「이 칸은 피하고 싶다」고 한 칸에 되도록 수업을 넣지 않아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:44 | web/src/rules/ruleText.js:17 |
| `rules.rule_desc.am_balance` | 수업이 오전이나 오후 한쪽에 쏠리지 않게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:45 | web/src/rules/ruleText.js:18 |
| `rules.rule_desc.same_day_same_period` | 같은 {낱말:교과}(이/가) 요일이 달라도 같은 교시에 오게 해 외우기 쉽게 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:46 | web/src/rules/ruleText.js:19 |
| `rules.rule_desc.teacher_day_compact` | 선생님 수업을 고르게 펴거나(분산) 며칠에 몰아서(몰기) 놓아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:47 | web/src/rules/ruleText.js:20 |
| `rules.rule_desc.block_pref` | 연강을 두 번으로 쪼갰을 때 같은 날 가까이 두도록 해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:48 | web/src/rules/ruleText.js:21 |
| `rules.rule_desc.priority_early` | 보직 선생님 수업을 이른 시각 쪽에 먼저 배치해요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:49 | web/src/rules/ruleText.js:22 |
| `rules.rule_desc.gather_singles` | 낱개 모으기를 켠 시수표 줄에서, 한 선생님의 연강 낱개가 여러 요일에 흩어지지 않게 한 요일에 모아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:50 | web/src/rules/ruleText.js:23 |
| `rules.rule_desc.room_day_split` | 선생님이 {낱말:특별실} 수업과 교실 수업을 한 날에 섞지 않게, {낱말:특별실} 날과 교실 날을 나눠 놓아요. | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙 이름 아래 한 줄 풀이 | shared/text/rules.js:51 | web/src/rules/ruleText.js:24 |
| `rules.engine_label.lunch_break` | 선생님 점심시간 확보 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:55 | web/src/gen/soft.js:40 |
| `rules.engine_label.room_class_split` | 하루 한 장소 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:56 | web/src/gen/soft.js:41 |
| `rules.engine_label.one_subject_day` | 하루 한 학년·{낱말:교과} | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:57 | web/src/gen/soft.js:42 |
| `rules.engine_label.class_gap` | 반 빈 교시(앞 채우기) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:58 | web/src/gen/soft.js:43 |
| `rules.engine_label.consecutive` | 연속수업 제한 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:59 | web/src/gen/soft.js:44 |
| `rules.engine_label.compact_day` | 일과 압축(공강 없애기) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:60 | web/src/gen/soft.js:45 |
| `rules.engine_label.pref_consec` | 연속수업 선호(토막 줄이기) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:61 | web/src/gen/soft.js:46 |
| `rules.engine_label.round_sync` | {낱말:차시} 순환(라운드로빈) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:62 | web/src/gen/soft.js:47 |
| `rules.engine_label.class_daily_cap` | 1일 {낱말:교과} 수 상한 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:63 | web/src/gen/soft.js:48 |
| `rules.engine_label.cycle_spread` | {낱말:차시} 요일분산(하루 1회) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:64 | web/src/gen/soft.js:49 |
| `rules.engine_label.subj_adjacent` | 같은 {낱말:교과} 붙이기 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:65 | web/src/gen/soft.js:50 |
| `rules.engine_label.grade_block` | 학년 묶기 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:66 | web/src/gen/soft.js:51 |
| `rules.engine_label.avoidance` | 선생님 희망(피하고 싶은 칸) | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:67 | web/src/gen/soft.js:52 |
| `rules.engine_label.am_balance` | 오전·오후 균형 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:68 | web/src/gen/soft.js:53 |
| `rules.engine_label.same_day_same_period` | 요일별 동일 교시 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:69 | web/src/gen/soft.js:54 |
| `rules.engine_label.teacher_day_compact` | 선생님 요일 배치 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:70 | web/src/gen/soft.js:55 |
| `rules.engine_label.block_pref` | 쪼갠 연강 붙여두기 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:71 | web/src/gen/soft.js:56 |
| `rules.engine_label.priority_early` | 상위 선생님 이른 시각 우선 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:72 | web/src/gen/soft.js:57 |
| `rules.engine_label.gather_singles` | 낱개 모으기 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:73 | web/src/gen/soft.js:58 |
| `rules.engine_label.room_day_split` | {낱말:특별실} 날·교실 날 나누기 | 자동 생성 설정 › 권장 규칙 세기 표 › 학교 사람 말 이름이 없을 때 대신 쓰는 생성기 쪽 이름 | shared/text/rules.js:74 | web/src/gen/soft.js:59 |
| `rules.band.must` | 강하게 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 세기 고르개(저장 값은 gen/soft.js 의 BAND) | shared/text/rules.js:78 | web/src/rules/RuleRow.jsx:9 |
| `rules.band.important` | 보통 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 세기 고르개(저장 값은 gen/soft.js 의 BAND) | shared/text/rules.js:79 | web/src/rules/RuleRow.jsx:9 |
| `rules.band.prefer` | 약하게 | 자동 생성 설정 › 권장 규칙 세기 표 › 규칙마다 세기 고르개(저장 값은 gen/soft.js 의 BAND) | shared/text/rules.js:80 | web/src/rules/RuleRow.jsx:9 |
| `rules.weights.title` | [[권장 규칙]] 세기 | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:84 | web/src/rules/SoftSettings.jsx:53 |
| `rules.weights.lead` | 자동 생성은 필수를 먼저 맞추고, 그다음 아래 규칙을 세기대로 더 잘 지킨 시안을 위로 올려요. 규칙마다 세기만 고르면 돼요. | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:85 | (grep 0건) |
| `rules.weights.optional` |  (선택) | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:86 | (grep 0건) |
| `rules.weights.save` | 세기 저장 | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:87 | (grep 0건) |
| `rules.weights.reset` | 기본값으로 | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:88 | (grep 0건) |
| `rules.weights.saved` | 세기를 저장했어요. 다음 자동 생성부터 적용돼요. | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:89 | (grep 0건) |
| `rules.weights.reset_ask` | 규칙별 세기를 모두 기본값으로 되돌릴까요? 되돌린 뒤에는 이전 세기를 다시 볼 수 없어요. | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:90 | (grep 0건) |
| `rules.weights.reset_done` | 세기를 기본값으로 되돌렸어요. | 자동 생성 설정 › 권장 규칙 세기 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:91 | (grep 0건) |
| `rules.row.lunch_break` | 선생님 점심시간 확보 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:95 | web/src/rules/rows.js:23 |
| `rules.row.class_gap` | 반 가운데 빈 교시 없애기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:96 | web/src/rules/rows.js:24 |
| `rules.row.consec` | 연속 수업 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:97 | web/src/rules/rows.js:26 |
| `rules.row.same_subject` | 같은 {낱말:교과} | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:98 | web/src/rules/rows.js:33 |
| `rules.row.avoidance` | 선생님 희망(피하기) | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:99 | web/src/rules/rows.js:38 |
| `rules.row.teacher_day` | 선생님 요일 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:100 | web/src/rules/rows.js:40 |
| `rules.row.gather_singles` | 낱개 모으기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:101 | web/src/rules/rows.js:46 |
| `rules.row.round_sync` | 진도 돌려 놓기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:102 | web/src/rules/rows.js:47 |
| `rules.row.room_class_split` | 하루 한 장소 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:103 | web/src/rules/rows.js:48 |
| `rules.row.room_day_split` | {낱말:특별실} 날·교실 날 나누기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:104 | web/src/rules/rows.js:49 |
| `rules.row.compact_day` | 일과 압축 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:105 | web/src/rules/rows.js:50 |
| `rules.row.grade_block` | 학년 묶기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:106 | web/src/rules/rows.js:51 |
| `rules.row.am_balance` | 오전·오후 균형 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:107 | web/src/rules/rows.js:52 |
| `rules.row.same_day_same_period` | 요일마다 같은 교시 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:108 | web/src/rules/rows.js:53 |
| `rules.row.block_pref` | 쪼갠 연강 붙여 두기 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:109 | web/src/rules/rows.js:54 |
| `rules.row.priority_early` | 보직 선생님 이른 시각 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:110 | web/src/rules/rows.js:55 |
| `rules.row.class_daily_cap` | 반 하루 {낱말:교과} 수 제한 | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:111 | web/src/rules/rows.js:56 |
| `rules.row.one_subject_day` | 하루 한 학년·{낱말:교과} | 자동 생성 설정 › 줄 하나 › 줄 이름(고르개·켜기 줄 포함) | shared/text/rules.js:112 | web/src/rules/rows.js:57 |
| `rules.pick.consec_join` | 이어 붙이기 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:116 | (grep 0건) |
| `rules.pick.consec_reduce` | 줄이기 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:117 | (grep 0건) |
| `rules.pick.consec_none` | 상관없음 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:118 | (grep 0건) |
| `rules.pick.same_subject_spread` | 요일마다 흩기 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:119 | (grep 0건) |
| `rules.pick.same_subject_adjacent` | 하루 두 번이면 붙이기 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:120 | (grep 0건) |
| `rules.pick.same_subject_none` | 상관없음 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:121 | (grep 0건) |
| `rules.pick.teacher_day_even` | 고르게 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:122 | (grep 0건) |
| `rules.pick.teacher_day_pack` | 몰기 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:123 | (grep 0건) |
| `rules.pick.teacher_day_none` | 상관없음 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:124 | (grep 0건) |
| `rules.pick.teacher_day_ph` | 기본 고르게 | 자동 생성 설정 › 고르개 줄 › 고름 낱말(키 꼴 「줄이름_고름」 — 문구 키는 세 토막만 읽어서 rows.js 의 점 넷 키 대신 밑줄로 잇는다) | shared/text/rules.js:125 | (grep 0건) |
| `rules.rowui.on` | 켜기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:129 | web/src/rules/RuleRow.jsx:43 |
| `rules.rowui.band_label` | {줄} 세기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:130 | web/src/rules/RuleRow.jsx:38 · web/src/rules/RuleRow.jsx:45 |
| `rules.rowui.band_label_rule` | {규칙} 세기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:131 | web/src/rules/RuleRow.jsx:39 |
| `rules.rowui.pick_label` | {줄} 고르기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:132 | web/src/rules/RuleRow.jsx:35 |
| `rules.rowui.changed` | 바꿈 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:133 | web/src/rules/RuleRow.jsx:51 |
| `rules.rowui.changed_n` | 바꾼 줄 {수}개 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:134 | web/src/rules/SoftSettings.jsx:55 |
| `rules.rowui.more` | 더 보기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:135 | web/src/rules/SoftSettings.jsx:60 |
| `rules.rowui.more_n` | 더 보기 (바꾼 것 {수}개) | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:136 | web/src/rules/SoftSettings.jsx:60 |
| `rules.rowui.less` | 접기 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:137 | web/src/rules/SoftSettings.jsx:60 |
| `rules.rowui.reset` | 기본값으로 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:138 | web/src/rules/SoftSettings.jsx:64 |
| `rules.rowui.reset_ask` | 이 카드의 값을 모두 기본값으로 되돌릴까요? 세기·고르개·세부값·켜기가 모두 돌아가고, 소규모교 설정은 그대로예요. 되돌린 뒤에는 이전 값을 다시 볼 수 없어요. | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:139 | web/src/rules/SoftSettings.jsx:105 |
| `rules.rowui.lead` | 자동 생성은 필수를 먼저 맞추고, 그다음 아래 규칙을 더 잘 지킨 시안을 위로 올려요. 칸을 비워 두면 기본값을 써요. | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:140 | web/src/rules/SoftSettings.jsx:54 |
| `rules.rowui.save` | 설정 저장 | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:141 | web/src/rules/SoftSettings.jsx:64 |
| `rules.rowui.saved` | 설정을 저장했어요. 다음 자동 생성부터 적용돼요. | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:142 | web/src/rules/SoftSettings.jsx:103 |
| `rules.rowui.reset_done` | 이 카드의 값을 기본값으로 되돌렸어요. | 자동 생성 설정 › 줄 하나·카드 틀 › 켬 낱말 · 바뀜 표시 · 더 보기 · 기본값으로 | shared/text/rules.js:143 | web/src/rules/SoftSettings.jsx:104 |
| `rules.param.max_consec_label` | 연속수업 한도(교시) | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:147 | web/src/rules/extra.js:8 |
| `rules.param.max_consec_hint` | 선생님이 쉬지 않고 이어서 가르치는 교시 수가 이를 넘으면 감점 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:148 | web/src/rules/extra.js:8 |
| `rules.param.daily_subject_cap_label` | 반 하루 {낱말:교과} 수 상한 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:149 | web/src/rules/extra.js:9 |
| `rules.param.daily_subject_cap_hint` | 한 반이 하루에 듣는 서로 다른 {낱말:교과} 수가 이를 넘으면 감점 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:150 | web/src/rules/extra.js:9 |
| `rules.param.am_tolerance_label` | 오전·오후 쏠림 허용 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:151 | web/src/rules/extra.js:10 |
| `rules.param.am_tolerance_hint` | 오전과 오후 수업 수 차이가 이만큼까지는 감점하지 않음 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:152 | web/src/rules/extra.js:10 |
| `rules.param.max_per_day_label` | 선생님 하루 수업 상한 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:153 | web/src/rules/extra.js:11 |
| `rules.param.max_per_day_hint` | 「선생님 요일 배치」에서 하루에 이보다 많이 몰리면 감점 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 숫자 칸 이름과 풀이 | shared/text/rules.js:154 | web/src/rules/extra.js:11 |
| `rules.option.room_class_split_label` | 하루 한 장소 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:158 | web/src/rules/extra.js:14 |
| `rules.option.room_class_split_hint` | 한 반이 하루에 한 {낱말:특별실}에서만 수업하도록 맞춘다(기본 꺼짐) | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:159 | web/src/rules/extra.js:14 |
| `rules.option.one_subject_day_label` | 하루 한 학년·{낱말:교과} | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:160 | web/src/rules/extra.js:15 |
| `rules.option.one_subject_day_hint` | 선생님이 하루에 한 학년·한 {낱말:교과}만 가르치도록 맞춘다(기본 꺼짐) | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:161 | web/src/rules/extra.js:15 |
| `rules.option.room_day_split_label` | {낱말:특별실} 날·교실 날 나누기 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:162 | web/src/rules/extra.js:16 |
| `rules.option.room_day_split_hint` | 선생님마다 {낱말:특별실} 수업 날과 교실 수업 날을 나누고, 한 {낱말:특별실}(을/를) 요일마다 한 선생님만 쓰도록 맞춘다(기본 꺼짐) | 자동 생성 설정 › 권장 규칙 세부값 카드 › 기본 꺼짐인 선택 규칙 켜기 스위치 | shared/text/rules.js:163 | web/src/rules/extra.js:16 |
| `rules.detail.title` | 권장 규칙 세부값 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:167 | (grep 0건) |
| `rules.detail.lead` | 비워 두면 기본값을 써요. 저장하면 다음 자동 생성부터 적용돼요. | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:168 | (grep 0건) |
| `rules.detail.default_ph` | 기본 {값} | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:169 | web/src/rules/SoftSettings.jsx:16 |
| `rules.detail.day_mode_label` | 선생님 요일 배치 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:170 | (grep 0건) |
| `rules.detail.day_mode_desc` | 분산은 하루 수업을 고르게, 몰기는 며칠에 몰아서 배치 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:171 | (grep 0건) |
| `rules.detail.day_mode_ph` | 기본 분산 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:172 | (grep 0건) |
| `rules.detail.round_label` | 진도 돌려 놓기 {낱말:교과}(라운드로빈) | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:173 | web/src/rules/SoftSettings.jsx:29 |
| `rules.detail.round_desc` | 비우면 시수표에서 「진도 맞춤」을 켠 {낱말:교과}(을/를) 써요 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:174 | web/src/rules/SoftSettings.jsx:29 |
| `rules.detail.avoid_moved_pre` | 선생님이 피하고 싶은 칸은  | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:175 | web/src/rules/SoftSettings.jsx:62 |
| `rules.detail.avoid_moved_link` | 고정·금지·피하기 화면에서 『피하기』로 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:176 | web/src/rules/SoftSettings.jsx:62 |
| `rules.detail.tier_moved_pre` | 사람마다의 교사 티어는  | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:177 | web/src/rules/SoftSettings.jsx:63 |
| `rules.detail.tier_moved_link` | 명단에서 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:178 | web/src/rules/SoftSettings.jsx:63 |
| `rules.detail.per_teacher_pre` | 선생님마다 다르면  | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:179 | web/src/rules/SoftSettings.jsx:22 |
| `rules.detail.per_teacher_link` | 명단에서 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:180 | web/src/rules/SoftSettings.jsx:22 |
| `rules.detail.save` | 세부값 저장 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 늘 | shared/text/rules.js:181 | (grep 0건) |
| `rules.day_mode.spread` | 분산 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 교사 요일 배치 고르개(저장 값은 gen/soft.js 의 DAY_MODE) | shared/text/rules.js:185 | (grep 0건) |
| `rules.day_mode.pack` | 몰기 | 자동 생성 설정 › 권장 규칙 세부값 카드 › 교사 요일 배치 고르개(저장 값은 gen/soft.js 의 DAY_MODE) | shared/text/rules.js:186 | (grep 0건) |
| `rules.tier.none` | 미정 | 명단 › 선생님별 설정 › 교사 티어 고르개 | shared/text/rules.js:190 | web/src/admin/TeacherSettings.jsx:35 |
| `rules.tier.t1` | 1 보직 | 명단 › 선생님별 설정 › 교사 티어 고르개 | shared/text/rules.js:191 | (grep 0건) |
| `rules.tier.t2` | 2 일반 전담 | 명단 › 선생님별 설정 › 교사 티어 고르개 | shared/text/rules.js:192 | (grep 0건) |
| `rules.tier.t3` | 3 지원인력 | 명단 › 선생님별 설정 › 교사 티어 고르개 | shared/text/rules.js:193 | (grep 0건) |
| `rules.small.title` | 소규모교 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:197 | web/src/rules/SoftSettings.jsx:119 |
| `rules.small.enabled` | 소규모교 설정 사용 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:198 | web/src/rules/SoftSettings.jsx:121 |
| `rules.small.homeroom_subjects` | 담임이 메우는 {낱말:교과} | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:199 | web/src/rules/SoftSettings.jsx:122 |
| `rules.small.homeroom_fill` | 담임 {낱말:교과} 빈 칸을 담임으로 채움 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:200 | web/src/rules/SoftSettings.jsx:123 |
| `rules.small.homeroom_fill_desc` | 위 「담임이 메우는 {낱말:교과}」 줄에 선생님이 비어 있으면 그 반 담임을 넣어요. 끄면 빈 채로 둬요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:201 | web/src/rules/SoftSettings.jsx:123 |
| `rules.small.combined_mode` | 복식 묶기 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:202 | web/src/rules/SoftSettings.jsx:124 |
| `rules.small.combined_mode_desc` | 아래 묶음 반들의 같은 {낱말:교과}·같은 선생님 수업을 한 시간에 같이 놓아요(한 수업으로 세어요). 끄면 반마다 따로 놓아요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:203 | web/src/rules/SoftSettings.jsx:124 |
| `rules.small.groups_title` | 복식(합친) 반 묶음 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:204 | web/src/rules/SoftSettings.jsx:125 |
| `rules.small.name` | 이름 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:205 | web/src/rules/SoftSettings.jsx:128 |
| `rules.small.classes` | 묶을 반(2~6) | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:206 | web/src/rules/SoftSettings.jsx:129 |
| `rules.small.remove` | 빼기 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:207 | web/src/rules/SoftSettings.jsx:130 |
| `rules.small.new_name` | 묶음 {번호} | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:208 | web/src/rules/SoftSettings.jsx:17 |
| `rules.small.add` | 묶음 추가 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:209 | web/src/rules/SoftSettings.jsx:134 |
| `rules.small.save` | 소규모교 저장 | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:210 | web/src/rules/SoftSettings.jsx:135 |
| `rules.small.save_hint` | 반을 2개 이상 고른 묶음만 저장돼요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:211 | web/src/rules/SoftSettings.jsx:137 |
| `rules.small.saved` | 소규모교 설정을 저장했어요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:212 | web/src/rules/SoftSettings.jsx:106 |
| `rules.small.dropped_classes` | 「{묶음}」 묶음에서 없는 반 {수}개를 뺐어요(지운 반이거나 지금 학기에 없는 반이에요). | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:213 | web/src/rules/SoftSettings.jsx:86 |
| `rules.small.dropped_group` | 「{묶음}」 묶음은 남은 반이 2개보다 적어 통째로 뺐어요. 반을 다시 골라 묶어 주세요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:214 | web/src/rules/SoftSettings.jsx:86 |
| `rules.small.dropped_subjects` | 지워진 {낱말:교과} {수}개를 「담임이 메우는 {낱말:교과}」에서 뺐어요. | 자동 생성 설정 › 소규모교 카드 › 늘 · 저장 단추를 누른 뒤 알림 | shared/text/rules.js:215 | web/src/rules/SoftSettings.jsx:87 |
| `rules.check_rule.load_missing_teacher` | 시수표에 빠진 선생님 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:219 | server/rules.js:17 |
| `rules.check_rule.load_short` | 시수 부족 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:220 | server/rules.js:18 |
| `rules.check_rule.room_capacity` | {낱말:특별실} 정원 초과 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:221 | server/rules.js:19 |
| `rules.check_rule.attendance_subject` | {낱말:근태} 허용 {낱말:교과} 밖 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:222 | server/rules.js:20 |
| `rules.check_rule.teacher_overlap` | 선생님 겹침 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:223 | server/rules.js:21 |
| `rules.check_rule.room_overlap` | {낱말:특별실} 겹침 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:224 | server/rules.js:22 |
| `rules.check_rule.lunch_conflict` | 급식 시각 충돌 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:225 | server/rules.js:23 |
| `rules.check_rule.pin_conflict` | 고정·금지·피하기 충돌 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:226 | server/rules.js:24 |
| `rules.check_rule.attendance_month_cap` | {낱말:근태} 월 상한 초과 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:227 | server/rules.js:25 |
| `rules.check_rule.weekday_range` | 학교 요일 밖 칸 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:228 | server/rules.js:26 |
| `rules.check_rule.edit_confirmed` | 확정된 시간표 고치기 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:229 | server/rules.js:27 |
| `rules.check_rule.edit_closed_month` | 마감된 달 고치기 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:230 | server/rules.js:28 |
| `rules.check_rule.duty_unknown` | 명단 담당 구분이 기관 설정 목록 밖 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:231 | server/rules.js:29 |
| `rules.check_rule.hide_roster` | 명단에서 퇴직으로 바꾸기 | 시간표·명단·근태 화면 › 규칙 수위 표·저장 뒤 알림 줄 › 규칙 이름을 보일 때 | shared/text/rules.js:232 | server/rules.js:30 |
| `rules.violation.day_sat` | 토 | 시간표 화면 › 저장 뒤 알림 줄 › 위반 내용을 적을 때 | shared/text/rules.js:236 | shared/overlap.js:12 |
| `rules.violation.day_sun` | 일 | 시간표 화면 › 저장 뒤 알림 줄 › 위반 내용을 적을 때 | shared/text/rules.js:237 | shared/overlap.js:12 |
| `rules.violation.weekday_out` | {요일}요일 칸 {수}개가 학교 요일({요일수}일) 밖에 있어요 | 시간표 화면 › 저장 뒤 알림 줄 › 위반 내용을 적을 때 | shared/text/rules.js:238 | server/violations.js:32 |
| `rules.violation.other_org` | 선생님 겹침 — 다른 학교 수업과 ({요일}요일 {교시}교시) | 시간표 화면 › 저장 뒤 알림 줄 › 위반 내용을 적을 때 | shared/text/rules.js:239 | server/violations.js:50 |
| `rules.violation.other_org_second` | 선생님 겹침(둘째 선생님) — 다른 학교 수업과 ({요일}요일 {교시}교시) | 시간표 화면 › 저장 뒤 알림 줄 › 위반 내용을 적을 때 | shared/text/rules.js:240 | server/violations.js:50 |
| `rules.sub_reason.assistant` | 보조 인력은 담임·전담 구분이 없어 {낱말:보결} 후보에서 빠지는 분이에요 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:244 | server/candidates.js:12 |
| `rules.sub_reason.held` | 보조 인력 수업이라 교실에 매여 있음 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:245 | server/candidates.js:13 |
| `rules.sub_reason.lunch` | 급식지도 시간 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:246 | server/candidates.js:14 |
| `rules.sub_reason.absent` | 이 시간에 본인 {낱말:보결}(을/를) 올림(결강) | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:247 | server/candidates.js:15 |
| `rules.sub_reason.fixed` | 고정일정(회의·출장 등) 금지 칸 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:248 | server/candidates.js:16 |
| `rules.sub_reason.teaching` | 그 시간에 수업 중 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:249 | server/candidates.js:17 |
| `rules.sub_reason.no_homeroom` | 반이 안 붙어 수업 중인지 모름 | 보결 화면 › 보결 후보 목록 › 후보에서 빼거나 경고를 달 때 | shared/text/rules.js:250 | server/candidates.js:18 |
