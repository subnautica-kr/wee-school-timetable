# 문구 전수 — grid (226줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `grid.vacant.mark` | 담당 비었음 | 시간표 칸·시수표·자동 생성 › 재직이 아닌 선생님이 맡은 칸 › 이름 옆 | shared/text/grid.js:5 | web/src/generate/AutoGen.jsx:453 · web/src/grid/Grid.jsx:336 · web/src/grid/Grid.jsx:449 외 2 |
| `grid.vacant.name_mark` | {이름} ({표시}) | 시간표 칸·시수표·자동 생성 › 재직이 아닌 선생님이 맡은 칸 › 이름 옆 | shared/text/grid.js:6 | web/src/grid/vacant.js:23 |
| `grid.quick.school_hint` | 교시 수는 학교 기본에 저장된 값으로 채웠어요. 고쳐서 만들어도 돼요. | 시간표 화면 › 빠른 시작 상자 › 학교 기본 교시 수를 채웠을 때 | shared/text/grid.js:10 | web/src/grid/Grid.jsx:110 |
| `grid.quick_school.only` | 학교 기본에 반이 이미 있어요. 그 반과 교시 수로 빈 시안을 만들어요. | 시간표 화면 › 빠른 시작 카드 › 학교 기본에 반이 있을 때 | shared/text/grid.js:14 | web/src/grid/Grid.jsx:87 |
| `grid.quick_school.button` | 학교 기본의 값으로 빈 시안 만들기 | 시간표 화면 › 빠른 시작 카드 › 학교 기본에 반이 있을 때 | shared/text/grid.js:15 | web/src/grid/Grid.jsx:88 |
| `grid.excel.button` | 엑셀로 고치기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:20 | web/src/grid/GridExcel.jsx:69 |
| `grid.excel.title` | 엑셀로 시간표 고치기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:21 | web/src/grid/GridExcel.jsx:71 |
| `grid.excel.intro` | 엑셀로 내려받아 「반별」 시트의 칸 글자를 고친 뒤 올리면, 바뀐 칸만 시간표에 반영해요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:22 | web/src/grid/GridExcel.jsx:73 |
| `grid.excel.download` | 엑셀 내려받기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:23 | web/src/grid/GridExcel.jsx:77 |
| `grid.excel.upload` | 고친 엑셀 올리기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:24 | web/src/grid/GridExcel.jsx:78 |
| `grid.excel.preview_title` | 미리 보기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:25 | web/src/grid/GridExcel.jsx:84 |
| `grid.excel.preview_count` | 바뀌는 칸 {바뀜}개 · 그대로 {같음}개 · 못 읽은 칸 {못읽음}개 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:26 | web/src/grid/GridExcel.jsx:60 |
| `grid.excel.preview_none` | 바뀌는 칸이 없어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:27 | web/src/grid/GridExcel.jsx:86 |
| `grid.excel.error_head` | 못 읽은 칸(반영하지 않고 건너뛰어요) | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:28 | web/src/grid/GridExcel.jsx:98 |
| `grid.excel.error_line` | {줄}째 줄 · {반} {교시} {요일} · 「{글자}」 — {사유} | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:29 | web/src/grid/GridExcel.jsx:64 |
| `grid.excel.apply` | 반영하기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:30 | web/src/grid/GridExcel.jsx:105 |
| `grid.excel.confirm_ask` | 확정된 시간표예요. 그래도 바뀐 칸 {바뀜}개를 반영할까요? | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:31 | web/src/grid/GridExcel.jsx:42 |
| `grid.excel.applied` | {바뀜}개 칸을 반영했어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:32 | web/src/grid/GridExcel.jsx:47 |
| `grid.excel.applied_skipped` | 못 읽은 {칸}개 칸은 그대로 두었어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:33 | web/src/grid/GridExcel.jsx:48 |
| `grid.excel.applied_raced` | 그사이 다른 곳에서 고친 {칸}개 칸은 건너뛰었어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:34 | web/src/grid/GridExcel.jsx:49 |
| `grid.excel.read_head` | 짐작으로 읽은 글자(맞는지 보세요) | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:35 | web/src/grid/GridExcel.jsx:88 |
| `grid.excel.read_line` | {줄}째 줄 · {반} {교시} {요일} · 「{글자}」 → {이름}(으)로 읽음 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:36 | web/src/grid/GridExcel.jsx:61 |
| `grid.excel.warn_head` | 반영하면 생기는 겹침·확인할 것(막지는 않아요) | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:37 | web/src/grid/GridExcel.jsx:93 |
| `grid.excel.warn_away` | {이름} 선생님은 지금 재직 중이 아니에요({상태}). | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:38 | web/src/grid/GridExcel.jsx:62 |
| `grid.excel.warn_away_gone` | {이름} 선생님은 명단에서 지운 분이에요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:39 | web/src/grid/GridExcel.jsx:62 |
| `grid.excel.undo` | 방금 반영 되돌리기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:40 | web/src/grid/GridExcel.jsx:79 |
| `grid.excel.undone` | {칸}개 칸을 되돌렸어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:41 | web/src/grid/GridExcel.jsx:57 |
| `grid.excel.undo_skipped` | 그사이 다른 곳에서 고친 칸 {칸}개는 그대로 두었어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:42 | web/src/grid/GridExcel.jsx:57 |
| `grid.excel.close` | 닫기 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:43 | web/src/grid/GridExcel.jsx:106 |
| `grid.excel.file` | {이름} 시간표.xlsx | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:44 | server/routes/gridExcel.js:53 · web/src/grid/GridExcel.jsx:30 |
| `grid.excel.sheet_class` | 반별 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:45 | server/export/gridExcel.js:42 · server/export/gridExcel.js:135 |
| `grid.excel.sheet_teacher` | 선생님별 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:46 | server/export/gridExcel.js:52 |
| `grid.excel.sheet_room` | {낱말:특별실}별 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:47 | server/export/gridExcel.js:52 |
| `grid.excel.sheet_help` | 도움말 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:48 | server/export/gridExcel.js:62 |
| `grid.excel.head_class` | 반 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:49 | server/export/gridExcel.js:43 |
| `grid.excel.head_period` | 교시 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:50 | server/export/gridExcel.js:43 |
| `grid.excel.help_title` | 시간표 엑셀 쓰는 법 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:51 | (grep 0건) |
| `grid.excel.help_edit` | 고치는 곳은 「반별」 시트 하나예요. 「선생님별」·「{낱말:특별실}별」은 보기용이라 고쳐도 반영되지 않아요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:52 | (grep 0건) |
| `grid.excel.help_cell` | 칸에는 {낱말:교과}, 선생님 이름, {낱말:특별실}(을/를) 적어요. 줄바꿈이나 괄호·쉼표·가운뎃점으로 나눠 적어도 돼요. 예: 국어(홍길동), 과학 / 과학실 | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:53 | (grep 0건) |
| `grid.excel.help_loose` | 줄임말이나 앞부분만 적어도 하나로만 맞으면 알아봐요. 칸을 비우거나 「—」만 남기면 그 칸을 비워요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:54 | (grep 0건) |
| `grid.excel.help_skip` | 알아보지 못한 칸은 미리 보기에 목록으로 보여 주고, 반영할 때 건너뛰어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:55 | (grep 0건) |
| `grid.excel.help_flow` | 올린 뒤 미리 보기에서 바뀌는 칸 수를 보고 반영하세요. 반영 직후에는 「방금 반영 되돌리기」로 되돌릴 수 있어요. | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:56 | (grep 0건) |
| `grid.excel.batch_label` | 시간표 엑셀 반영 — {이름} | 시간표 화면 › 관리 단추 줄 › 엑셀로 고치기 상자(내려받기·올리기·미리 보기·반영·되돌리기)와 그 엑셀 파일 | shared/text/grid.js:57 | server/export/gridExcel.js:195 |
| `grid.excel_err.no_timetable` | 시간표를 찾지 못했어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:61 | server/routes/gridExcel.js:32 · web/src/grid/GridExcel.jsx:29 |
| `grid.excel_err.no_sheet` | 이 파일에 「{시트}」 시트가 없어요. 내려받은 파일을 고쳐서 올려 주세요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:62 | server/export/gridExcel.js:137 |
| `grid.excel_err.class` | 반 이름을 알아보지 못했어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:63 | server/export/gridExcel.js:163 |
| `grid.excel_err.period` | 교시를 알아보지 못했어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:64 | server/export/gridExcel.js:165 |
| `grid.excel_err.period_off` | {줄}행 {칸}열: 이 반은 {마지막}교시까지예요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:65 | server/export/gridExcel.js:173 · server/export/gridExcel.js:179 |
| `grid.excel_err.dup` | 같은 반·교시 줄이 위에 이미 있어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:66 | server/export/gridExcel.js:167 |
| `grid.excel_err.unknown` | 「{글자}」(을/를) {낱말:교과}·선생님·{낱말:특별실} 목록에서 찾지 못했어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:67 | server/export/gridExcel.js:111 · server/export/gridExcel.js:114 |
| `grid.excel_err.many` | 「{글자}」에 맞는 것이 여럿이에요. 더 길게 적어 주세요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:68 | server/export/gridExcel.js:111 · server/export/gridExcel.js:114 |
| `grid.excel_err.two_subjects` | {낱말:교과}(이/가) 둘 적혀 있어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:69 | server/export/gridExcel.js:120 |
| `grid.excel_err.three_teachers` | 선생님은 한 칸에 둘까지예요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:70 | server/export/gridExcel.js:121 |
| `grid.excel_err.two_rooms` | {낱말:특별실}(이/가) 둘 적혀 있어요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:71 | server/export/gridExcel.js:122 |
| `grid.excel_err.confirm` | 확정된 시간표예요. 확인 뒤 다시 보내 주세요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:72 | server/routes/gridExcel.js:74 · server/routes/gridExcel.js:81 |
| `grid.excel_err.conflict` | 그사이 같은 칸이 새로 생겨 되돌리지 못했어요. 시간표를 다시 열어 확인해 주세요. | 시간표 화면 › 엑셀로 고치기 › 미리 보기의 못 읽은 칸 사유 · 서버 오류 | shared/text/grid.js:73 | server/routes/gridExcel.js:104 |
| `grid.quick_start.title` | 빠른 시작 — 반 수와 교시 수만 정하세요 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:77 | web/src/grid/Grid.jsx:95 |
| `grid.quick_start.grade_count` | 학년 수 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:78 | web/src/grid/Grid.jsx:109 |
| `grid.quick_start.blocked_title` | 이번 학기에 이미 반이 있어서 막혔어요 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:79 | web/src/grid/Grid.jsx:98 |
| `grid.quick_start.blocked_body` | 빠른 시작은 반이 하나도 없는 빈 학기에서만 돼요. 처음부터 다시 만들고 싶다면 이번 학기를 비운 뒤 다시 하세요. 비우는 범위는 「반까지 전부」이고, 명단·{낱말:교과}·{낱말:특별실}(은/는) 그대로 남으며 지운 것은 「내 정보 → 지운 것 보관함」에서 되살릴 수 있어요. | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:80 | web/src/grid/Grid.jsx:99 |
| `grid.quick_start.clear_button` | 이번 학기 비우고 다시 하기… | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:81 | web/src/grid/Grid.jsx:100 |
| `grid.quick_start.read_fail` | 반 목록을 읽지 못했어요. 통신이 잠깐 흔들렸을 수 있어요. | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:82 | web/src/grid/Grid.jsx:79 |
| `grid.quick_start.read_retry` | 다시 읽기 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:83 | web/src/grid/Grid.jsx:80 |
| `grid.quick_start.th_grade` | 학년 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:84 | web/src/grid/Grid.jsx:103 |
| `grid.quick_start.th_classes` | 반 수(0이면 안 만듦) | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:85 | web/src/grid/Grid.jsx:103 |
| `grid.quick_start.th_periods` | 하루 교시 수 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:86 | web/src/grid/Grid.jsx:103 |
| `grid.quick_start.grade` | {학년}학년 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:87 | web/src/grid/Grid.jsx:105 |
| `grid.quick_start.classes_aria` | {학년}학년 반 수 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:88 | web/src/grid/Grid.jsx:106 |
| `grid.quick_start.periods_aria` | {학년}학년 교시 수 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:89 | web/src/grid/Grid.jsx:107 |
| `grid.quick_start.make` | 만들기 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:90 | web/src/grid/Grid.jsx:111 |
| `grid.quick_start.later` | 선생님·시수·자동 생성은 나중에 필요할 때 켜면 돼요 | 시간표 화면 › 빠른 시작 카드 › 반이 하나도 없을 때 | shared/text/grid.js:91 | web/src/grid/Grid.jsx:112 |
| `grid.list.label` | 시간표 | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:95 | web/src/grid/Grid.jsx:146 |
| `grid.list.item` | {이름} ({상태}) | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:96 | web/src/grid/Grid.jsx:146 |
| `grid.list.new_label` | 새 시안 이름 | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:97 | web/src/grid/Grid.jsx:149 |
| `grid.list.new_ph` | 예: 2학기 시안 1 | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:98 | web/src/grid/Grid.jsx:149 |
| `grid.list.create` | 시안 만들기 | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:99 | web/src/grid/Grid.jsx:150 |
| `grid.list.empty_title` | 아직 시간표가 없어요 | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:100 | web/src/grid/Grid.jsx:156 |
| `grid.list.empty_body` | 관리자가 시안을 만들면 여기에 보여요. | 시간표 화면 › 맨 위 줄·빈 화면 › 시간표를 고르거나 시안을 만들 때 | shared/text/grid.js:101 | web/src/grid/Grid.jsx:156 |
| `grid.empty.finger` | 학교 자료 메뉴에서 반을 먼저 만드세요 | 시간표 화면 › 반이 없을 때 안내 › 학교 기본에 반이 없을 때 | shared/text/grid.js:105 | web/src/grid/Grid.jsx:211 |
| `grid.empty.title` | 반이 없어요 | 시간표 화면 › 반이 없을 때 안내 › 학교 기본에 반이 없을 때 | shared/text/grid.js:106 | web/src/grid/Grid.jsx:211 |
| `grid.empty.body` | 「학교 자료」에서 학년별 반 수를 정하면 시간표 격자가 생겨요. | 시간표 화면 › 반이 없을 때 안내 › 학교 기본에 반이 없을 때 | shared/text/grid.js:107 | web/src/grid/Grid.jsx:211 |
| `grid.empty.finger_cell` | 아무 칸이나 눌러 {낱말:교과}(과/와) 선생님을 넣어 보세요 | 시간표 화면 › 반이 없을 때 안내 › 학교 기본에 반이 없을 때 | shared/text/grid.js:108 | web/src/grid/Grid.jsx:409 |
| `grid.confirm.edit_ask` | 확정된 시간표예요. 어떻게 고칠까요? | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:112 | web/src/grid/Grid.jsx:226 |
| `grid.confirm.edit_unlock` | 확정 풀고 고치기 | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:113 | web/src/grid/Grid.jsx:226 |
| `grid.confirm.edit_keep` | 확정본 그대로 고치기(기록에 남음) | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:114 | web/src/grid/Grid.jsx:226 |
| `grid.confirm.no` | 취소 | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:115 | web/src/grid/Grid.jsx:226 |
| `grid.confirm.saved` | 저장했어요. | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:116 | web/src/grid/Grid.jsx:235 |
| `grid.confirm.yes` | 확정 | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:117 | web/src/grid/Grid.jsx:295 · web/src/grid/Grid.jsx:402 |
| `grid.confirm.done` | 확정했어요. | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:118 | web/src/grid/Grid.jsx:297 |
| `grid.confirm.unconfirm_ask` | 확정을 풀고 시안으로 돌릴까요? | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:119 | web/src/grid/Grid.jsx:301 |
| `grid.confirm.unconfirm` | 확정 풀기 | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:120 | web/src/grid/Grid.jsx:301 · web/src/grid/Grid.jsx:401 |
| `grid.confirm.delete_lead` | 이 시간표({상태})를 지워요. | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:121 | web/src/grid/Grid.jsx:305 |
| `grid.confirm.delete_lead_confirmed` |  확정된 시간표라 선생님 화면에서도 사라져요. | 시간표 화면 › 확정·확정 풀기·지우기 단추 › 누른 뒤 묻거나 알릴 때 | shared/text/grid.js:122 | web/src/grid/Grid.jsx:305 |
| `grid.bar.class_label` | 반 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:126 | web/src/grid/Grid.jsx:388 |
| `grid.bar.class_item` | {학년}학년 {반}반 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:127 | web/src/grid/Grid.jsx:388 |
| `grid.bar.clash` | 겹침 {수}곳 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:128 | web/src/grid/Grid.jsx:392 |
| `grid.bar.clash_go` | 누르면 겹친 칸으로 가요. 다시 누르면 다음 겹침으로 가요 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:129 | web/src/grid/Grid.jsx:392 |
| `grid.bar.warn` | 알림 있음 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:130 | web/src/grid/Grid.jsx:393 |
| `grid.bar.undo` | 되돌리기 ({수}) | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:131 | web/src/grid/Grid.jsx:394 |
| `grid.bar.print` | 인쇄 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:132 | web/src/grid/Grid.jsx:395 |
| `grid.bar.confirmed` | 확정됨 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:133 | web/src/grid/Grid.jsx:401 |
| `grid.bar.since` |  · {날짜}부터 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:134 | web/src/grid/Grid.jsx:401 |
| `grid.bar.until` |  ~ {날짜}까지 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:135 | web/src/grid/Grid.jsx:401 |
| `grid.bar.start_label` | 적용 시작일 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:136 | web/src/grid/Grid.jsx:402 |
| `grid.bar.end_label` | 끝나는 날(비우면 계속) | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:137 | web/src/grid/Grid.jsx:402 |
| `grid.bar.delete` | 지우기 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:138 | web/src/grid/Grid.jsx:404 |
| `grid.bar.print_title` | {이름} — {학년}학년 {반}반 | 시간표 화면 › 반 고르기 줄·관리 단추 줄 › 시간표를 열었을 때 | shared/text/grid.js:139 | web/src/grid/Grid.jsx:408 |
| `grid.owner_view.label` | 보기 | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:143 | web/src/grid/Grid.jsx:386 |
| `grid.owner_view.view_class` | 반별 | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:144 | (grep 0건) |
| `grid.owner_view.view_teacher` | 선생님별 | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:145 | (grep 0건) |
| `grid.owner_view.view_room` | {낱말:특별실}별 | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:146 | (grep 0건) |
| `grid.owner_view.pick_teacher` | 선생님 | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:147 | (grep 0건) |
| `grid.owner_view.pick_room` | {낱말:특별실} | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:148 | (grep 0건) |
| `grid.owner_view.empty_teacher` | 수업이 있는 선생님이 없어요. | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:149 | (grep 0건) |
| `grid.owner_view.empty_room` | {낱말:특별실}(을/를) 쓰는 수업이 없어요. | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:150 | (grep 0건) |
| `grid.owner_view.read_only` | 이 보기는 보기만 해요. 칸을 고치거나 옮기려면 반별 보기로 바꿔 주세요. | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:151 | web/src/grid/Grid.jsx:422 |
| `grid.owner_view.print_title` | {이름} — {대상} | 시간표 화면 › 보기 고르개·선생님별·{낱말:특별실}별 표 › 격자 보기를 바꿀 때 | shared/text/grid.js:152 | web/src/grid/Grid.jsx:408 |
| `grid.owner_drag.hint` | 칸을 끌어 다른 자리에 놓거나, 눌러서 고칠 수 있어요. | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:156 | web/src/grid/Grid.jsx:422 |
| `grid.owner_drag.lesson` | {반} {교과}({선생님}) | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:157 | web/src/grid/Grid.jsx:337 |
| `grid.owner_drag.lesson_bare` | {반} {교과} | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:158 | web/src/grid/Grid.jsx:337 |
| `grid.owner_drag.move_ok` | 옮김 | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:159 | web/src/grid/Grid.jsx:343 |
| `grid.owner_drag.swap_hidden` | 맞바꿈: {수업} | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:160 | web/src/grid/Grid.jsx:342 |
| `grid.owner_drag.swap_other` | 서로 바꿈: {수업} | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:161 | web/src/grid/Grid.jsx:341 |
| `grid.owner_drag.noclass` | {반}(은/는) 이 교시에 수업이 없어요 | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:162 | web/src/grid/Grid.jsx:340 |
| `grid.owner_drag.ask_other` | 이 선생님의 두 수업을 서로 바꿔요. 두 반 시간표가 함께 바뀌어요.<br>· {가}<br>· {나} | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:163 | web/src/grid/Grid.jsx:345 |
| `grid.owner_drag.ask_hidden` | 놓을 자리에 이 표엔 안 보이는 수업이 있어요. 두 수업의 자리를 맞바꿔요.<br>· {수업} | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:164 | web/src/grid/Grid.jsx:346 |
| `grid.owner_drag.ask_displaced` | {수업}도 같이 자리를 옮겨요. | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:165 | web/src/grid/Grid.jsx:347 |
| `grid.owner_drag.ask_tail` | 이대로 옮길까요? | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:166 | web/src/grid/Grid.jsx:348 |
| `grid.owner_drag.ask_yes` | 옮기기 | 시간표 화면 › 선생님별 보기 › 칸을 끌어 놓거나 누를 때 | shared/text/grid.js:167 | web/src/grid/Grid.jsx:356 |
| `grid.day.prev` | 전날 | 시간표 화면 › 폰 요일 넘기기 줄 › 요일을 옮길 때 | shared/text/grid.js:171 | web/src/grid/Grid.jsx:416 |
| `grid.day.name` | {요일}요일 | 시간표 화면 › 폰 요일 넘기기 줄 › 요일을 옮길 때 | shared/text/grid.js:172 | web/src/grid/Grid.jsx:417 |
| `grid.day.next` | 다음날 | 시간표 화면 › 폰 요일 넘기기 줄 › 요일을 옮길 때 | shared/text/grid.js:173 | web/src/grid/Grid.jsx:418 |
| `grid.cell.period` | 교시 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:177 | web/src/grid/Grid.jsx:427 · web/src/grid/Mine.jsx:71 · web/src/grid/OwnerWeek.jsx:18 |
| `grid.cell.off_period` | 교시 수 밖 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:178 | web/src/grid/Grid.jsx:452 |
| `grid.cell.off_day` | 수업 없음 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:179 | web/src/grid/Grid.jsx:454 |
| `grid.cell.other_class` | 다른 반 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:180 | web/src/grid/Grid.jsx:310 · web/src/grid/Grid.jsx:333 |
| `grid.cell.classroom` | 교실 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:181 | server/export/gridExcel.js:107 · shared/sheetCalc.js:41 |
| `grid.cell.drag_overlap` | 옮기면 {겹침} | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:182 | web/src/grid/Grid.jsx:339 · web/src/grid/Grid.jsx:455 |
| `grid.cell.drag_ok` | 겹침 없음 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:183 | web/src/grid/Grid.jsx:455 |
| `grid.cell.drag_vacate` |  · 보낸 칸은 빈칸이 돼요 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:184 | web/src/grid/Grid.jsx:455 |
| `grid.cell.drag_swap` |  · 맞바꿈 | 시간표 화면 › 격자 칸·놓을 자리 미리보기 › 칸을 보거나 끌 때 | shared/text/grid.js:185 | web/src/grid/Grid.jsx:455 |
| `grid.room_week.label` | {낱말:특별실} 주간 보기 | 시간표 화면 › 특별실 주간 보기 › 방을 고를 때 | shared/text/grid.js:189 | (grep 0건) |
| `grid.room_week.ph` | {낱말:특별실}(을/를) 고르면 그 {낱말:특별실}(을/를) 쓰는 칸이 나와요 | 시간표 화면 › 특별실 주간 보기 › 방을 고를 때 | shared/text/grid.js:190 | (grep 0건) |
| `grid.room_week.clash` | 겹침 | 시간표 화면 › 특별실 주간 보기 › 방을 고를 때 | shared/text/grid.js:191 | (grep 0건) |
| `grid.modal.title` | {학년}-{반} {요일}요일 {교시}교시 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:195 | web/src/grid/Grid.jsx:464 |
| `grid.modal.subject` | {낱말:교과} | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:196 | web/src/grid/Grid.jsx:467 |
| `grid.modal.subject_new` | 또는 {낱말:교과} 이름 직접 쓰기 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:197 | web/src/grid/Grid.jsx:468 |
| `grid.modal.subject_new_ph` | 목록에 없으면 여기에 (예: 창체) | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:198 | web/src/grid/Grid.jsx:468 |
| `grid.modal.teacher` | 선생님(비워도 돼요) | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:199 | web/src/grid/Grid.jsx:469 |
| `grid.modal.teacher_new` | 또는 선생님 이름 직접 쓰기 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:200 | web/src/grid/Grid.jsx:470 |
| `grid.modal.teacher_new_ph` | 명단에 없으면 여기에 — 쓰면 명단에도 올라가요 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:201 | web/src/grid/Grid.jsx:470 |
| `grid.modal.teacher_similar` | 혹시 {이름}? | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:202 | web/src/grid/Grid.jsx:471 |
| `grid.modal.teacher_many` | {이름} 선생님이 {개수}명이에요. 위 선생님 목록에서 골라 주세요 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:203 | web/src/grid/Grid.jsx:281 |
| `grid.modal.teacher_inactive_ask` | {이름} 선생님은 지금 재직 상태가 아니에요(전출·숨김·휴직). 그래도 이 칸에 넣을까요? | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:204 | web/src/grid/Grid.jsx:282 |
| `grid.modal.teacher_inactive_yes` | 그래도 넣기 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:205 | web/src/grid/Grid.jsx:282 |
| `grid.modal.subject_kept` | (새 {낱말:교과} 「{이름}」은 이미 만들어졌어요) | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:206 | web/src/grid/Grid.jsx:289 |
| `grid.modal.second` | 둘째 선생님(선택 — 한 수업에 선생님 둘일 때) | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:207 | web/src/grid/Grid.jsx:472 |
| `grid.modal.none` | 없음 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:208 | web/src/grid/Grid.jsx:472 · web/src/grid/Grid.jsx:474 |
| `grid.modal.clash_note` | {알림} (막지 않아요) | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:209 | web/src/grid/Grid.jsx:473 |
| `grid.modal.room` | {낱말:특별실} | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:210 | web/src/grid/Grid.jsx:474 |
| `grid.modal.clear` | 칸 비우기 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:211 | web/src/grid/Grid.jsx:476 |
| `grid.modal.put` | 넣기 | 시간표 화면 › 칸 편집 창 › 칸을 눌렀을 때 | shared/text/grid.js:212 | web/src/grid/Grid.jsx:477 |
| `grid.second.teacher` | 선생님 | 시간표 화면 › 칸 편집 창 › 고른 교사가 같은 시각 다른 반에 있을 때 | shared/text/grid.js:216 | web/src/grid/secondTeacher.js:15 · web/src/grid/secondTeacher.js:33 |
| `grid.second.clash` | {이름} 선생님은 같은 시각 {반}에 이미 들어 있어요 | 시간표 화면 › 칸 편집 창 › 고른 교사가 같은 시각 다른 반에 있을 때 | shared/text/grid.js:217 | web/src/grid/secondTeacher.js:33 |
| `grid.mine.now` | {이름} (오늘 적용 중{시작}) | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:221 | web/src/grid/Mine.jsx:61 |
| `grid.mine.that_week` | {이름} (이 주에 적용{시작}) | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:222 | web/src/grid/Mine.jsx:61 |
| `grid.mine.since` |  · {날짜} 시작 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:223 | web/src/grid/Mine.jsx:13 |
| `grid.mine.until` |  ~ {날짜}까지 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:224 | web/src/grid/Mine.jsx:13 |
| `grid.mine.none` | 적용 중인 시간표 없음 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:225 | web/src/grid/Mine.jsx:61 |
| `grid.mine.print` | 인쇄 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:226 | web/src/grid/Mine.jsx:64 |
| `grid.mine.second` | 둘째 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:227 | web/src/grid/Mine.jsx:80 |
| `grid.mine.prev_week` | 이전 주 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:228 | web/src/grid/Mine.jsx:45 |
| `grid.mine.next_week` | 다음 주 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:229 | web/src/grid/Mine.jsx:47 |
| `grid.mine.this_week` | 이번 주 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:230 | web/src/grid/Mine.jsx:48 |
| `grid.mine.week_range` | {시작} ~ {끝} | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:231 | web/src/grid/Mine.jsx:46 |
| `grid.mine.reload` | 다시 불러오기 | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:232 | web/src/grid/Mine.jsx:42 |
| `grid.mine.list_fail` | 시간표 목록을 불러오지 못해 비어 있는 까닭을 알 수 없어요. 망을 확인하고 다시 불러와 주세요. | 내 시간표 화면 › 위쪽 줄·격자 › 교직원이 열었을 때 | shared/text/grid.js:233 | web/src/grid/Mine.jsx:67 |
| `grid.mine_reason.from` | ({월}월 {일}일부터) | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:237 | web/src/grid/mineReason.js:9 |
| `grid.mine_reason.draft` | 시안 | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:238 | web/src/grid/mineReason.js:10 |
| `grid.mine_reason.none_title` | 내 수업 없음 | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:239 | web/src/grid/mineReason.js:10 |
| `grid.mine_reason.none_body` | 확정된 시간표: {이름}{시작}. 이 시간표에 내 이름으로 들어간 수업이 없어요. 선생님을 넣지 않고 만든 시간표라면 관리자는 「시간표 격자」 메뉴에서 반별로 볼 수 있어요. | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:240 | web/src/grid/mineReason.js:10 |
| `grid.mine_reason.before_title` | 아직 적용 전이에요 | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:241 | web/src/grid/mineReason.js:15 |
| `grid.mine_reason.before_body` | 확정된 시간표가 있지만 적용 시작일이 아직 오지 않았어요. 시작일이 되면 내 수업이 여기에 보여요. | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:242 | web/src/grid/mineReason.js:15 |
| `grid.mine_reason.ended_title` | 적용 기간이 끝났어요 | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:243 | web/src/grid/mineReason.js:14 |
| `grid.mine_reason.ended_body` | 확정된 시간표의 끝나는 날이 모두 지나서 지금 쓰는 시간표가 없어요. 새 시간표가 확정되면 내 수업이 여기에 보여요. | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:244 | web/src/grid/mineReason.js:14 |
| `grid.mine_reason.draft_title` | 아직 확정본이 없어요(시안만 있음) | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:245 | web/src/grid/mineReason.js:16 |
| `grid.mine_reason.draft_body` | 관리자가 시안을 확정하면 내 수업이 여기에 보여요. | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:246 | web/src/grid/mineReason.js:16 |
| `grid.mine_reason.empty_title` | 아직 시간표가 없어요 | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:247 | web/src/grid/mineReason.js:17 |
| `grid.mine_reason.empty_body` | 관리자가 시간표를 만들면 내 수업이 여기에 보여요. | 내 시간표 화면 › 빈 화면 안내 › 내 칸이 하나도 없을 때 | shared/text/grid.js:248 | web/src/grid/mineReason.js:17 |
| `grid.walk.title` | 따라 하기 | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:252 | web/src/grid/Guide.jsx:67 |
| `grid.walk.lead` | 하나씩 켜 보며 익혀요. 시간표를 빨리 얻으려면 2단계(시수표) → 3단계(자동 생성) 순서예요. 건너뛰어도 되고, 끈 기능에 넣은 자료는 지워지지 않아요. | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:253 | web/src/grid/Guide.jsx:68 |
| `grid.walk.confirm_on` | {단계}단계 기능을 켜요. 다른 단계는 그대로 둬요. 계속할까요? | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:254 | web/src/grid/Guide.jsx:54 |
| `grid.walk.turned_on` | {단계}단계 기능을 켰어요. 새로 생긴 메뉴로 옮겼어요. | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:255 | web/src/grid/Guide.jsx:59 |
| `grid.walk.save_fail` | 저장하지 못했어요: {사유} | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:256 | web/src/grid/Guide.jsx:61 |
| `grid.walk.load_fail` | 기능 설정을 못 불러와서 「켜고 해 보기」 단추를 잠가 두었어요. 「다시 불러오기」를 눌러 주세요. | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:257 | web/src/grid/Guide.jsx:72 |
| `grid.walk.reload` | 다시 불러오기 | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:258 | web/src/grid/Guide.jsx:72 |
| `grid.walk.done_label` | 해 봤어요 | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:259 | web/src/grid/Guide.jsx:82 |
| `grid.walk.go_menu` | 이 메뉴로 가기 | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:260 | web/src/grid/Guide.jsx:85 |
| `grid.walk.turn_on` | 이 단계 켜고 해 보기 | 도움말 창 › 따라 하기 › 단계를 켜고 해 볼 때 | shared/text/grid.js:261 | web/src/grid/Guide.jsx:85 |
| `grid.glossary.title` | 낱말 풀이 | 도움말 창 › 낱말 풀이 › 낱말을 찾을 때 | shared/text/grid.js:265 | web/src/grid/Guide.jsx:98 |
| `grid.glossary.search_ph` | 낱말 찾기 (예: 시수) | 도움말 창 › 낱말 풀이 › 낱말을 찾을 때 | shared/text/grid.js:266 | web/src/grid/Guide.jsx:99 |
| `grid.glossary.none` | 찾는 낱말이 없어요. | 도움말 창 › 낱말 풀이 › 낱말을 찾을 때 | shared/text/grid.js:267 | web/src/grid/Guide.jsx:100 |
| `grid.help.title` | 도움말 | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:271 | web/src/grid/Guide.jsx:147 |
| `grid.help.screens` | 화면별 소개 — 화면을 고르면 그 화면이 무엇인지 보여 줘요. | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:272 | web/src/grid/Guide.jsx:128 |
| `grid.help.order` | 시수표 → 자동 생성 → (필요하면) 명단 → 고정·금지·피하기 순서를 권해요. 어느 것부터 눌러도 돼요. | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:273 | web/src/grid/Guide.jsx:151 |
| `grid.help.grid` | 시간표 칸을 누르면 {낱말:교과}·선생님·{낱말:특별실}(을/를) 넣고 뺄 수 있어요. 같은 선생님이 같은 시각에 두 반에 있거나 {낱말:특별실}(이/가) 겹치면 빨강으로 보이지만 저장은 돼요. 「되돌리기」로 한 칸씩 돌려요. | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:274 | web/src/grid/Guide.jsx:153 |
| `grid.help.staff` | 「내 시간표」에서 내 수업만 모아 봐요. 폰에서는 옆으로 밀어 보세요. 「인쇄」 단추로 종이에 뽑을 수 있어요. | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:275 | web/src/grid/Guide.jsx:156 |
| `grid.help.again` | 안내 다시 보기 | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:276 | web/src/grid/Guide.jsx:162 |
| `grid.help.reset_done` | 첫 방문 안내를 다시 보이게 했어요(메뉴 안내 {곳}곳 + 순서 안내). | 도움말 창 › 안내 글·단추 › 도움말을 열었을 때 | shared/text/grid.js:277 | web/src/grid/Guide.jsx:144 |
| `grid.unplaced.title` | 못 놓은 수업 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:281 | web/src/grid/UnplacedList.jsx:34 |
| `grid.unplaced.count` | {개수}건 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:282 | web/src/grid/UnplacedList.jsx:34 |
| `grid.unplaced.note` | 자동 생성 때 못 놓은 수업이에요. 지금 격자에 놓은 시수는 뺐어요. 줄을 누르면 그 반으로 가요. | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:283 | web/src/grid/UnplacedList.jsx:39 |
| `grid.unplaced.note_stale` | 자동 생성 때 못 놓은 수업이에요. 그 뒤에 손으로 놓은 것은 아직 못 빼서 낡았을 수 있어요. 줄을 누르면 그 반으로 가요. | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:284 | web/src/grid/UnplacedList.jsx:39 |
| `grid.unplaced.fold` | 접기 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:285 | web/src/grid/UnplacedList.jsx:35 |
| `grid.unplaced.unfold` | 펼치기 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:286 | web/src/grid/UnplacedList.jsx:35 |
| `grid.unplaced.col_class` | 반 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:287 | web/src/grid/UnplacedList.jsx:42 |
| `grid.unplaced.col_subject` | {낱말:교과} | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:288 | web/src/grid/UnplacedList.jsx:42 |
| `grid.unplaced.col_teacher` | 선생님 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:289 | web/src/grid/UnplacedList.jsx:42 |
| `grid.unplaced.col_hours` | 못 놓은 시수 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:290 | web/src/grid/UnplacedList.jsx:42 |
| `grid.unplaced.hours` | {시수}시간 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:291 | web/src/grid/UnplacedList.jsx:53 |
| `grid.unplaced.go` | 누르면 이 반 시간표로 가요 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:292 | web/src/grid/UnplacedList.jsx:49 · web/src/grid/UnplacedList.jsx:50 |
| `grid.unplaced.load_failed` | 못 놓은 수업 목록을 못 읽었어요. | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:293 | web/src/grid/UnplacedList.jsx:27 |
| `grid.unplaced.retry` | 다시 불러오기 | 시간표 화면 › 격자 위 못 놓은 수업 목록 › 자동 생성으로 만든 시안에 못 놓은 수업이 남았을 때 | shared/text/grid.js:294 | web/src/grid/UnplacedList.jsx:27 |
| `grid.welcome.title` | 환영해요 | 처음 로그인 환영 줄 › 안내 글 › 처음 로그인했을 때 | shared/text/grid.js:298 | web/src/grid/Guide.jsx:192 |
| `grid.welcome.lead` | 시수표 한 장만 올리면 시간표가 나와요. 학교 자료 › 시수표 → 자동 생성 → (필요하면) 명단 → 고정·금지·피하기 순서예요. | 처음 로그인 환영 줄 › 안내 글 › 처음 로그인했을 때 | shared/text/grid.js:299 | web/src/grid/Guide.jsx:192 |
| `grid.welcome.staff` | 「내 시간표」 메뉴에서 내 수업을 폰으로 볼 수 있어요. | 처음 로그인 환영 줄 › 안내 글 › 처음 로그인했을 때 | shared/text/grid.js:300 | web/src/grid/Guide.jsx:192 |
