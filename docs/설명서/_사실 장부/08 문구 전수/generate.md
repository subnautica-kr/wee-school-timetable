# 문구 전수 — generate (150줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `generate.vacant.line` | 담당이 빈 수업 {개수}건이 있어요. 재직이 아닌 선생님이 맡은 수업이에요. | 시간표 만들기 › 만들기 전 점검 줄 › 재직이 아닌 선생님이 맡은 수업이 있을 때 | shared/text/generate.js:5 | web/src/grid/vacant.js:32 |
| `generate.vacant.go` | 빈 것 목록 보기 | 시간표 만들기 › 만들기 전 점검 줄 › 재직이 아닌 선생님이 맡은 수업이 있을 때 | shared/text/generate.js:6 | web/src/generate/AutoGen.jsx:185 |
| `generate.result.view_label` | 보기 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:10 | web/src/generate/AutoGen.jsx:359 |
| `generate.result.view_teacher` | 선생님별 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:11 | (grep 0건) |
| `generate.result.view_room` | {낱말:특별실}별 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:12 | (grep 0건) |
| `generate.result.view_class` | 반별 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:13 | (grep 0건) |
| `generate.result.pick_teacher` | 선생님 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:14 | (grep 0건) |
| `generate.result.pick_room` | {낱말:특별실} | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:15 | (grep 0건) |
| `generate.result.pick_class` | 반 | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:16 | (grep 0건) |
| `generate.result.empty_teacher` | 수업이 있는 선생님이 없어요. | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:17 | (grep 0건) |
| `generate.result.empty_room` | {낱말:특별실}(을/를) 쓰는 수업이 없어요. | 결과 보기 › 보기·대상 고르개 › 자동 생성이 끝난 뒤 | shared/text/generate.js:18 | (grep 0건) |
| `generate.note.second_block` | 둘째 선생님을 연강 묶음째로 붙였어요(함께 시수보다 많을 수 있어요) | 결과 보기 › 후보 알림 줄 › 생성이 끝난 뒤 | shared/text/generate.js:22 | web/src/generate/genNotes.js:7 |
| `generate.note.room_block_whole` | 연강이라 {낱말:특별실} 쓰는 시수보다 {더}시간 더 {낱말:특별실}(을/를) 붙였어요. | 결과 보기 › 후보 알림 줄 › 생성이 끝난 뒤 | shared/text/generate.js:23 | web/src/generate/genNotes.js:10 |
| `generate.note.room_group_empty` | {낱말:특별실} 묶음에 남은 {낱말:특별실}(이/가) 없어 {개수}개 수업을 {낱말:특별실} 없이 놓았어요. | 결과 보기 › 후보 알림 줄 › 생성이 끝난 뒤 | shared/text/generate.js:24 | web/src/generate/genNotes.js:12 |
| `generate.note.pin_fixed_skipped` | 고정 칸 {개수}개를 지키지 못했어요(그날 교시 밖이거나 그 칸에 놓을 수 없어요). | 결과 보기 › 후보 알림 줄 › 생성이 끝난 뒤 | shared/text/generate.js:25 | web/src/generate/genNotes.js:13 |
| `generate.note.soft_failed` | 권장 점수를 못 셌어요 — 이 후보는 맨 뒤로 보냈어요. | 결과 보기 › 후보 알림 줄 › 생성이 끝난 뒤 | shared/text/generate.js:26 | web/src/generate/genNotes.js:14 |
| `generate.hard_rule.class_once` | 한 반 한 시각 한 {낱말:교과} | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:30 | web/src/gen/core.js:15 |
| `generate.hard_rule.teacher_once` | 한 선생님 한 시각 한 반(시각 칸) | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:31 | web/src/gen/core.js:16 |
| `generate.hard_rule.room_once` | 한 {낱말:특별실} 한 시각 한 반(시각 칸) | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:32 | web/src/gen/core.js:17 |
| `generate.hard_rule.weekly_hours` | 주당 시수 채우기 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:33 | web/src/gen/core.js:18 |
| `generate.hard_rule.grade_periods` | 학년 교시 범위 안 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:34 | web/src/gen/core.js:19 |
| `generate.hard_rule.lunch_empty` | 급식 칸 비우기 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:35 | web/src/gen/core.js:20 |
| `generate.hard_rule.teacher_meal` | 전담 선생님 식사용 빈 칸 하루 하나 이상 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:36 | web/src/gen/core.js:21 |
| `generate.hard_rule.teacher_unavail` | 선생님 불가 시간(교시 기준) | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:37 | web/src/gen/core.js:22 |
| `generate.hard_rule.room_unavail` | {낱말:특별실} 불가 시간(시각 칸 기준) | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:38 | web/src/gen/core.js:23 |
| `generate.hard_rule.class_pin` | 반 고정·금지·피하기 칸에 다른 수업 안 넣기 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:39 | web/src/gen/core.js:24 |
| `generate.hard_rule.block_same_day` | 연강은 같은 날 붙여서 · 점심을 넘지 않게 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:40 | web/src/gen/core.js:25 |
| `generate.hard_rule.round_robin` | 진도 맞춤(라운드로빈) — 순위로 센다 | 시간표 만들기 › 필수 규칙 12 이름(gen/core.js HARD_RULES) › 생성기가 지키는 규칙 목록 | shared/text/generate.js:41 | web/src/gen/core.js:26 |
| `generate.partial.need_org_term` | 학교·학기가 필요해요 | 시간표 만들기 › 중간 결과 저장(gen/store.js) › 기관·학기 없이 키를 만들려 할 때 오류 | shared/text/generate.js:45 | web/src/gen/store.js:9 |
| `generate.gen_intro.hard_note` | 필수 규칙: 자동 생성이 지키는 조건 — 손으로는 넘을 수 있어요 | 시간표 만들기 › 도움말 「자동 생성」 구획 › 늘(생성 설정 단계가 꺼져 있으면 soft_tab 문장을 soft_off 로 바꿔 끼움) | shared/text/generate.js:49 | web/src/grid/Guide.jsx:114 |
| `generate.gen_intro.notice` | 필수 규칙(겹침 · 시수 · 급식 · 불가 시간)을 먼저 맞추고, 만든 후보 중 권장 규칙(공강 · 연속수업 등) 점수가 낮은 것을 위로 올려요. 세기는 「생성 설정」 탭에서 바꿔요. 마음에 안 드는 칸은 고치기 모드에서 옮기세요. | 시간표 만들기 › 도움말 「자동 생성」 구획 › 늘(생성 설정 단계가 꺼져 있으면 soft_tab 문장을 soft_off 로 바꿔 끼움) | shared/text/generate.js:50 | web/src/grid/Guide.jsx:109 |
| `generate.gen_intro.soft_tab` | 세기는 「생성 설정」 탭에서 바꿔요. | 시간표 만들기 › 도움말 「자동 생성」 구획 › 늘(생성 설정 단계가 꺼져 있으면 soft_tab 문장을 soft_off 로 바꿔 끼움) | shared/text/generate.js:51 | web/src/grid/Guide.jsx:113 |
| `generate.gen_intro.soft_off` | 4단계(생성 설정)를 켜면 세기를 바꿀 수 있어요. | 시간표 만들기 › 도움말 「자동 생성」 구획 › 늘(생성 설정 단계가 꺼져 있으면 soft_tab 문장을 soft_off 로 바꿔 끼움) | shared/text/generate.js:52 | web/src/grid/Guide.jsx:113 |
| `generate.gen_notes.fold` | 확인 {수}건 | 시간표 만들기 › 만들기 단추 아래 「확인 n건」 접힘 단추 › 알림이 둘 이상일 때(T-1480) | shared/text/generate.js:56 | web/src/generate/AutoGen.jsx:266 |
| `generate.gen_opt.k_label` | 후보 수 | 시간표 만들기 › 자동 생성 옵션 줄(후보 수·후보당 초·식사 빈 칸) › 늘 · 식사 빈 칸을 끈 때 | shared/text/generate.js:60 | web/src/generate/AutoGen.jsx:194 |
| `generate.gen_opt.sec_label` | 후보당 초 | 시간표 만들기 › 자동 생성 옵션 줄(후보 수·후보당 초·식사 빈 칸) › 늘 · 식사 빈 칸을 끈 때 | shared/text/generate.js:61 | web/src/generate/AutoGen.jsx:195 |
| `generate.gen_opt.meal_label` | 전담 식사 빈 칸 필수 | 시간표 만들기 › 자동 생성 옵션 줄(후보 수·후보당 초·식사 빈 칸) › 늘 · 식사 빈 칸을 끈 때 | shared/text/generate.js:62 | web/src/generate/AutoGen.jsx:196 |
| `generate.gen_opt.meal_desc` | 전담 선생님이 점심때 쉴 칸을 꼭 비워 둬요. 끄면 그 칸에도 수업이 들어갈 수 있어요. | 시간표 만들기 › 자동 생성 옵션 줄(후보 수·후보당 초·식사 빈 칸) › 늘 · 식사 빈 칸을 끈 때 | shared/text/generate.js:63 | web/src/generate/AutoGen.jsx:196 |
| `generate.gen_opt.meal_off` | 식사 빈 칸을 필수에서 뺐어요. 대신 권장 점수의 「선생님 점심시간 확보」가 세어 줘요. | 시간표 만들기 › 자동 생성 옵션 줄(후보 수·후보당 초·식사 빈 칸) › 늘 · 식사 빈 칸을 끈 때 | shared/text/generate.js:64 | web/src/generate/AutoGen.jsx:189 |
| `generate.gen_relax.rough` | 규칙 없이 대강 만들기 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:68 | web/src/generate/AutoGen.jsx:200 |
| `generate.gen_relax.rough_desc` | 고정·금지·피하기, 권장 규칙, {낱말:특별실} 규칙, 식사 간격을 빼고 한 번 만들어요. 겹침·시수 같은 필수는 그대로예요. 저장된 설정은 안 바뀌어요. | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:69 | web/src/generate/AutoGen.jsx:208 |
| `generate.gen_relax.open` | 이번 생성에 쓸 것 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:70 | web/src/generate/AutoGen.jsx:205 |
| `generate.gen_relax.hint` | 이번 한 번만 적용돼요. 다음에 열면 다시 전부 켜져 있어요. | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:71 | web/src/generate/AutoGen.jsx:210 |
| `generate.gen_relax.pins` | 고정·금지·피하기 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:72 | (grep 0건) |
| `generate.gen_relax.soft` | 권장 규칙 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:73 | (grep 0건) |
| `generate.gen_relax.rooms` | {낱말:특별실} 규칙 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:74 | (grep 0건) |
| `generate.gen_relax.meal` | 식사 간격 | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:75 | (grep 0건) |
| `generate.gen_relax.result_note` | 규칙을 끄고 만든 결과예요 (빠진 것: {목록}). 저장된 설정은 그대로예요. | 시간표 만들기 › 자동 생성 옵션 줄 아래 › 「규칙 없이 대강 만들기」 단추 · 접힌 「이번 생성에 쓸 것」 · 규칙을 끄고 만든 결과 줄 | shared/text/generate.js:76 | web/src/generate/AutoGen.jsx:236 |
| `generate.gen_warn.grade` | {학년}학년 | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:80 | web/src/generate/AutoGen.jsx:42 |
| `generate.gen_warn.no_lunch` | {학년}은 점심 자리가 비어 점심 규칙을 건너뛰어요. 「학교 자료 › 학교 기본」의 학년별 교시·점심에서 「점심은 몇 교시 뒤」를 넣으면 적용돼요. | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:81 | web/src/generate/AutoGen.jsx:42 |
| `generate.gen_warn.over_item` | {학년}-{반} 시수 {시수} > 한 주 교시 {교시} | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:82 | web/src/generate/AutoGen.jsx:43 |
| `generate.gen_warn.over_line` | {목록} — 다 못 놓을 수 있어요. 시수표나 「학교 자료 › 학교 기본」의 교시 수(요일마다 다르게)를 확인하세요. | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:83 | web/src/generate/AutoGen.jsx:43 |
| `generate.gen_warn.no_class` | 「학교 자료」 메뉴에서 반을 먼저 만드세요. | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:84 | web/src/generate/AutoGen.jsx:220 |
| `generate.gen_warn.no_lines` | 시수표에 줄이 없어서 만들 수 없어요. 「학교 자료」 메뉴에서 시수를 먼저 넣으세요. | 시간표 만들기 › 만들기 전 점검 줄 › 점심 자리가 없는 학년·시수가 교시보다 많은 반·반이 없을 때 | shared/text/generate.js:85 | web/src/generate/AutoGen.jsx:221 |
| `generate.gen_warn_fix.class` | {학년}-{반} 시수 고치기 | 시간표 만들기 › 만들기 전 점검 줄 › 시수가 교시보다 많은 반 옆 단추 · 시수표를 열 수 있는 사람에게만 | shared/text/generate.js:89 | web/src/generate/OverFix.jsx:13 |
| `generate.gen_run.start` | 자동 생성 (후보 {개수}개 · 최대 {초}초) | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:93 | web/src/generate/AutoGen.jsx:44 |
| `generate.gen_run.prev` | 앞 시안 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:94 | web/src/generate/AutoGen.jsx:201 |
| `generate.gen_run.next` | 다음 시안 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:95 | web/src/generate/AutoGen.jsx:202 |
| `generate.gen_run.paused_title` | 중단된 생성이 있어요 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:96 | web/src/generate/AutoGen.jsx:214 |
| `generate.gen_run.paused_line` | {시각} · 후보 {한것}/{전체}개까지 만들었어요. | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:97 | web/src/generate/AutoGen.jsx:45 |
| `generate.gen_run.resume` | 이어서 하기 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:98 | web/src/generate/AutoGen.jsx:217 |
| `generate.gen_run.discard` | 버리기 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:99 | web/src/generate/AutoGen.jsx:217 |
| `generate.gen_run.stop` | 멈추기 | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:100 | web/src/generate/AutoGen.jsx:222 |
| `generate.gen_run.worker_dead` | 만드는 도중에 멈췄어요. 지금까지 만든 것이 있으면 「이어서 하기」로 이어요. | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:101 | web/src/generate/AutoGen.jsx:130 |
| `generate.gen_run.worker_error` | 만드는 도중에 문제가 생겨 멈췄어요. 다시 눌러 보시고, 같으면 기관 관리자에게 알려 주세요. | 시간표 만들기 › 자동 생성 단추·중단된 생성 상자 › 늘 · 중단된 생성이 남아 있을 때 | shared/text/generate.js:102 | web/src/generate/AutoGen.jsx:138 |
| `generate.gen_cand.rank` | {순위}순위 / {전체} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:106 | web/src/generate/AutoGen.jsx:46 |
| `generate.gen_cand.hard` | 못 놓은 시수 {수} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:107 | web/src/generate/AutoGen.jsx:228 |
| `generate.gen_cand.rr` | 진도 맞춤 어긋남 {수} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:108 | web/src/generate/AutoGen.jsx:229 |
| `generate.gen_cand.gaps` | 반 가운데 빈 교시 {수} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:109 | web/src/generate/AutoGen.jsx:230 |
| `generate.gen_cand.soft` | 권장 점수 {수} (낮을수록 좋음) | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:110 | web/src/generate/AutoGen.jsx:231 |
| `generate.gen_cand.elapsed` | {초}초 · {시각} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:111 | web/src/generate/AutoGen.jsx:47 |
| `generate.gen_cand.unplaced` | 못 놓은 수업 {개수}개 — 저장한 뒤 고치기 모드에서 손으로 넣으세요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:112 | web/src/generate/AutoGen.jsx:237 |
| `generate.gen_cand.room_day` | 섞인 날 {섞인} · 방을 나눠 쓴 날 {나눔} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:113 | web/src/generate/genNotes.js:34 |
| `generate.gen_cand.room_day_floor` | 이 가운데 {날}일은 이 학교 시수로는 더 줄일 수 없는 날이에요 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:114 | web/src/generate/genNotes.js:45 |
| `generate.gen_cand.skipped` | 시수표에서 덜 채운 줄 {개수}개는 빼고 만들었어요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:115 | web/src/generate/AutoGen.jsx:241 |
| `generate.gen_cand.skipped_open` | 빠진 줄 보기 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:116 | web/src/generate/AutoGen.jsx:244 |
| `generate.gen_cand.skipped_close` | 빠진 줄 접기 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:117 | web/src/generate/AutoGen.jsx:244 |
| `generate.gen_cand.skipped_item` | {반} · {교과} — {까닭} | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:118 | web/src/generate/genNotes.js:54 |
| `generate.gen_cand.skipped_no_class` | 이 학기에 없는 반이에요 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:119 | (grep 0건) |
| `generate.gen_cand.skipped_no_subject` | {낱말:교과}(이/가) 비어 있어요 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:120 | (grep 0건) |
| `generate.gen_cand.skipped_no_hours` | 주당 시수가 0이에요 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:121 | (grep 0건) |
| `generate.gen_cand.skipped_unknown` | 알 수 없는 줄 | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:122 | web/src/generate/genNotes.js:53 |
| `generate.gen_cand.stale_changed` | 자료가 바뀌었어요 — 다시 만들기를 눌러 주세요. (시수표·명단·고정 칸·규칙이 이 결과를 만든 뒤에 달라졌어요) | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:123 | (grep 0건) |
| `generate.gen_cand.stale_unknown` | 이 결과를 만든 뒤 자료가 바뀌었을 수 있어요. 마음에 걸리면 다시 만들어 보세요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:124 | (grep 0건) |
| `generate.gen_cand.stale_paused_changed` | 자료가 바뀌어 이어서 할 수 없어요 — 다시 만들기를 눌러 주세요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:125 | (grep 0건) |
| `generate.gen_cand.stale_paused_unknown` | 이어서 하기 전에: 이 조각을 만든 뒤 자료가 바뀌었을 수 있어요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:126 | (grep 0건) |
| `generate.gen_cand.store_full` | 이 브라우저에 결과를 못 적었어요. 탭을 옮겨도 남지만 새로 고치면 사라져요 — 마음에 드는 결과는 지금 저장해 두세요. | 시간표 만들기 › 후보 결과 배지·알림 줄 › 자동 생성이 끝난 뒤 | shared/text/generate.js:127 | web/src/generate/AutoGen.jsx:143 |
| `generate.gen_save.name_label` | 시안 이름 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:131 | web/src/generate/AutoGen.jsx:249 |
| `generate.gen_save.name_ph` | 예: 2학기 자동 1 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:132 | (grep 0건) |
| `generate.gen_save.default_name` | 시안 {번호} ({날짜}) | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:133 | web/src/generate/draftName.js:11 · web/src/generate/draftName.js:14 |
| `generate.gen_save.relaxed_suffix` |  · 규칙 끔 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:134 | web/src/generate/draftName.js:6 |
| `generate.gen_save.save` | 이 시안 저장 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:135 | web/src/generate/AutoGen.jsx:250 |
| `generate.gen_save.saved` | 「{이름}」 시안으로 저장했어요 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:136 | web/src/generate/AutoGen.jsx:40 |
| `generate.gen_save.fix_class` | {학년}-{반} 이 반 고치기 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:137 | web/src/generate/AutoGen.jsx:176 |
| `generate.gen_save.saved_alerts` | 알림 {개수}건 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:138 | web/src/generate/AutoGen.jsx:40 |
| `generate.gen_save.dropped` | 같은 칸이 겹친 {개수}칸은 빼고 저장했어요 ({위치}) | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:139 | server/routes/generate.js:115 |
| `generate.gen_save.dropped_ref` | 이 학기 것이 아닌 반·없는 선생님·{낱말:교과}(이/가) 걸린 {개수}칸은 빼고 저장했어요 ({위치}) | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:140 | server/routes/generate.js:116 |
| `generate.gen_save.dropped_class` | {학년}-{반} | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:141 | server/routes/generate.js:107 |
| `generate.gen_save.dropped_at` | {반} {요일}요일 {교시}교시 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:142 | server/routes/generate.js:109 |
| `generate.gen_save.dropped_more` |  외 | 시간표 만들기 › 후보 결과 아래 시안 저장 줄 › 자동 생성이 끝난 뒤 · 저장 단추를 누른 뒤 알림 | shared/text/generate.js:143 | server/routes/generate.js:110 |
| `generate.drafts.pick_label` | 저장한 시간표 (고치기 모드) | 시간표 만들기 › 저장한 시간표 고르개 › 저장한 시간표가 있을 때 | shared/text/generate.js:147 | web/src/generate/AutoGen.jsx:306 |
| `generate.drafts.pick_ph` | 고르세요 | 시간표 만들기 › 저장한 시간표 고르개 › 저장한 시간표가 있을 때 | shared/text/generate.js:148 | web/src/generate/AutoGen.jsx:306 |
| `generate.drafts.item` | {이름} ({상태}{시작}) | 시간표 만들기 › 저장한 시간표 고르개 › 저장한 시간표가 있을 때 | shared/text/generate.js:149 | web/src/generate/AutoGen.jsx:55 |
| `generate.drafts.item_from` | {날짜}부터 | 시간표 만들기 › 저장한 시간표 고르개 › 저장한 시간표가 있을 때 | shared/text/generate.js:150 | web/src/generate/AutoGen.jsx:53 |
| `generate.drafts.item_until` |  ~ {날짜}까지 | 시간표 만들기 › 저장한 시간표 고르개 › 저장한 시간표가 있을 때 | shared/text/generate.js:151 | web/src/generate/AutoGen.jsx:52 |
| `generate.drafts_confirm.start_label` | 적용 시작일 | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:155 | web/src/generate/AutoGen.jsx:314 |
| `generate.drafts_confirm.end_label` | 끝나는 날(비우면 계속) | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:156 | web/src/generate/AutoGen.jsx:315 |
| `generate.drafts_confirm.confirm_ask` | 「{이름}」(을/를) {날짜}부터 확정해요. 확정하면 선생님 화면에 떠요. | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:157 | web/src/generate/AutoGen.jsx:56 |
| `generate.drafts_confirm.confirm_ask_until` | 「{이름}」(을/를) {날짜}부터 {끝날}까지 확정해요. 확정하면 선생님 화면에 떠요. | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:158 | web/src/generate/AutoGen.jsx:56 |
| `generate.drafts_confirm.confirm` | 확정 | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:159 | web/src/generate/AutoGen.jsx:317 · web/src/generate/AutoGen.jsx:321 |
| `generate.drafts_confirm.confirmed` | 확정했어요. | 시간표 만들기 › 저장한 시간표 확정 줄(적용 시작일·확정 단추) › 시안을 고른 뒤 확정할 때 | shared/text/generate.js:160 | web/src/generate/AutoGen.jsx:319 |
| `generate.drafts_move.ask` | 확정된 시간표예요. 그래도 옮길까요? | 시간표 만들기 › 수정 모드 칸 옮기기 › 칸을 옮길 때(확정된 시간표 확인창 · 옮긴 뒤 알림) | shared/text/generate.js:164 | web/src/generate/AutoGen.jsx:295 |
| `generate.drafts_move.yes` | 옮기기 | 시간표 만들기 › 수정 모드 칸 옮기기 › 칸을 옮길 때(확정된 시간표 확인창 · 옮긴 뒤 알림) | shared/text/generate.js:165 | web/src/generate/AutoGen.jsx:295 |
| `generate.drafts_move.done` | 옮겼어요. | 시간표 만들기 › 수정 모드 칸 옮기기 › 칸을 옮길 때(확정된 시간표 확인창 · 옮긴 뒤 알림) | shared/text/generate.js:166 | web/src/generate/AutoGen.jsx:297 |
| `generate.drafts_move.done_with` | 옮겼어요. {목록} | 시간표 만들기 › 수정 모드 칸 옮기기 › 칸을 옮길 때(확정된 시간표 확인창 · 옮긴 뒤 알림) | shared/text/generate.js:167 | web/src/generate/AutoGen.jsx:48 |
| `generate.drafts_edit.go_grid` | 시간표 격자에서 고치기 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:171 | web/src/generate/AutoGen.jsx:175 · web/src/generate/AutoGen.jsx:332 |
| `generate.drafts_edit.no_undo` | 여기서 옮긴 칸은 되돌릴 수 없어요. 되돌리기가 필요하면 시간표 격자에서 고쳐요. | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:172 | web/src/generate/AutoGen.jsx:333 |
| `generate.drafts_edit.unconfirm_ask` | 확정을 풀고 시안으로 돌릴까요? | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:173 | web/src/generate/AutoGen.jsx:324 |
| `generate.drafts_edit.unconfirm` | 확정 풀기 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:174 | web/src/generate/AutoGen.jsx:324 |
| `generate.drafts_edit.copy_label` | 복제 이름 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:175 | web/src/generate/AutoGen.jsx:326 |
| `generate.drafts_edit.copy_default` | {이름} 사본 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:176 | web/src/generate/AutoGen.jsx:326 · web/src/generate/AutoGen.jsx:327 |
| `generate.drafts_edit.copy` | 복제 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:177 | web/src/generate/AutoGen.jsx:327 |
| `generate.drafts_edit.delete_lead` | 이 시간표({상태})를 지워요. | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:178 | web/src/generate/AutoGen.jsx:57 |
| `generate.drafts_edit.delete_lead_confirmed` | 확정된 시간표라 선생님 화면에서도 사라져요. | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:179 | web/src/generate/AutoGen.jsx:57 |
| `generate.drafts_edit.delete` | 지우기 | 시간표 만들기 › 저장한 시간표 확정 풀기·복제·지우기 단추 › 시간표를 고른 뒤 | shared/text/generate.js:180 | web/src/generate/AutoGen.jsx:329 |
| `generate.mode.class_label` | 반 | 시간표 만들기 › 수정 모드 격자 머리(반 고르개·안내·교시 열) › 시간표를 고른 뒤 | shared/text/generate.js:184 | web/src/generate/AutoGen.jsx:426 |
| `generate.mode.class_option` | {학년}학년 {반}반 | 시간표 만들기 › 수정 모드 격자 머리(반 고르개·안내·교시 열) › 시간표를 고른 뒤 | shared/text/generate.js:185 | web/src/generate/AutoGen.jsx:58 |
| `generate.mode.hint_target` | 옮길 칸을 누르세요(초록이 안전해요) | 시간표 만들기 › 수정 모드 격자 머리(반 고르개·안내·교시 열) › 시간표를 고른 뒤 | shared/text/generate.js:186 | web/src/generate/AutoGen.jsx:427 |
| `generate.mode.hint_start` | 칸을 끌어 옮기거나, 눌러 고른 뒤 옮길 칸을 누르세요 | 시간표 만들기 › 수정 모드 격자 머리(반 고르개·안내·교시 열) › 시간표를 고른 뒤 | shared/text/generate.js:187 | web/src/generate/AutoGen.jsx:427 |
| `generate.mode.period` | 교시 | 시간표 만들기 › 수정 모드 격자 머리(반 고르개·안내·교시 열) › 시간표를 고른 뒤 | shared/text/generate.js:188 | web/src/generate/AutoGen.jsx:431 |
| `generate.mode_cell.teacher_overlap` | 선생님 겹침 | 시간표 만들기 › 수정 모드 격자 칸 › 겹침이 있거나 교시 수 밖이거나 빈 칸일 때 | shared/text/generate.js:192 | web/src/generate/AutoGen.jsx:455 |
| `generate.mode_cell.room_overlap` | {낱말:특별실} 겹침 | 시간표 만들기 › 수정 모드 격자 칸 › 겹침이 있거나 교시 수 밖이거나 빈 칸일 때 | shared/text/generate.js:193 | web/src/generate/AutoGen.jsx:455 |
| `generate.mode_cell.outside` | 교시 수 밖 | 시간표 만들기 › 수정 모드 격자 칸 › 겹침이 있거나 교시 수 밖이거나 빈 칸일 때 | shared/text/generate.js:194 | web/src/generate/AutoGen.jsx:456 |
| `generate.mode_cell.no_class` | 수업 없음 | 시간표 만들기 › 수정 모드 격자 칸 › 겹침이 있거나 교시 수 밖이거나 빈 칸일 때 | shared/text/generate.js:195 | web/src/generate/AutoGen.jsx:458 |
| `generate.warn.same_day_confirmed` | 같은 날 시작하는 확정본이 있어요: {이름} | 시간표 만들기 › 확정 › 같은 날 시작하는 확정본이 있을 때의 알림 | shared/text/generate.js:199 | server/routes/generate.js:306 |
| `generate.err.ends_before_start` | 끝나는 날은 시작일과 같거나 뒤여야 해요. | 시간표 만들기 › 확정 › 끝나는 날을 시작일보다 앞으로 적었을 때 | shared/text/generate.js:203 | server/routes/generate.js:295 |
| `generate.overlap.label_teacher` | 선생님 | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:207 | shared/overlap.js:100 |
| `generate.overlap.label_room` | {낱말:특별실} | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:208 | shared/overlap.js:101 |
| `generate.overlap.detail` | {종류} 겹침{둘째} ({요일}요일 {교시}교시{시각}){혼합} | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:209 | shared/overlap.js:89 |
| `generate.overlap.second_mark` | (둘째 선생님) | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:210 | shared/overlap.js:89 |
| `generate.overlap.mixed_note` | — 교시 시각이 없어 교시 번호로 비교함 | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:211 | shared/overlap.js:89 |
| `generate.overlap.room_cap` | {낱말:특별실} 정원 초과 — {수} > 정원 {정원} ({요일}요일 {교시}교시) | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:212 | shared/overlap.js:81 |
| `generate.overlap.cap_classes` | {수}개 반 | 시간표 칸 검사 › 겹침·정원 초과 줄 › 시간표를 짜거나 고칠 때(서버·화면 공용) | shared/text/generate.js:213 | shared/overlap.js:81 |
| `generate.confirm.violations` | 겹침·알림 {곳}곳 | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:217 | shared/ttConfirm.js:21 |
| `generate.confirm.empty` | 빈칸 {칸}칸 | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:218 | shared/ttConfirm.js:22 |
| `generate.confirm.outside` | 교시 수 밖에 있는 칸 {칸}칸 | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:194 | shared/ttConfirm.js:23 |
| `generate.confirm.text` | 「{이름}」(을/를) {날짜}부터 확정해요.{끝말} | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:220 | shared/ttConfirm.js:24 |
| `generate.confirm.text_until` | 「{이름}」(을/를) {날짜}부터 {끝날}까지 확정해요.{끝말} | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:221 | shared/ttConfirm.js:24 |
| `generate.confirm.left` | {목록}이 남아 있어요. 그래도 확정할까요? | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:222 | shared/ttConfirm.js:24 |
| `generate.confirm.clean` | 확정하면 선생님 화면에 떠요. | 시간표 확정 › 확정 전 재확인 창 › 확정 버튼을 누를 때(서버·화면 공용) | shared/text/generate.js:223 | shared/ttConfirm.js:24 |
