# 문구 전수 — guide (235줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `guide.pitch_common.note` | 장면에 나오는 학교와 선생님은 설명을 위해 지어낸 거예요. | 기능 판 › 소개 카드 아래 › 장면 설명 곁에 | shared/text/guide.js:5 | shared/feature-pitch.js:8 |
| `guide.pitch_intro.line` | 칸 하나가 수업 한 시간인 표예요 | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:9 | (grep 0건) |
| `guide.pitch_intro.term1` | 시간표 격자 | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:10 | (grep 0건) |
| `guide.pitch_intro.term2` | 담임 | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:11 | (grep 0건) |
| `guide.pitch_intro.term3` | 전담 | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:12 | (grep 0건) |
| `guide.pitch_intro.concept` | 초등학교는 담임 선생님이 대부분의 수업을 하고, 영어·체육 같은 몇 {낱말:교과}만 전담 선생님이 여러 반을 돌며 가르쳐요. 시간표는 「어느 반이 무슨 요일 몇 교시에 누구와 무엇을 배우나」를 적은 표예요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:13 | (grep 0건) |
| `guide.pitch_intro.for_schools` | 모든 학교. 한글이나 엑셀 표로 시간표를 만들어 온 학교라면 그대로 옮겨 올 수 있어요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:14 | (grep 0건) |
| `guide.pitch_intro.pain` | 한글·엑셀 표는 같은 전담 선생님을 같은 시간에 두 반에 적어도 아무 말이 없어요. 학기가 시작된 뒤에야 「화요일 3교시에 영어 선생님이 두 반에 계시네요」가 나와요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:15 | (grep 0건) |
| `guide.pitch_intro.relief` | 칸을 눌러 {낱말:교과}(과/와) 선생님을 넣으면, 겹친 칸이 그 자리에서 빨갛게 바뀌어요. 잘못 넣었으면 되돌리기로 한 걸음씩 물려요. 선생님들은 「내 시간표」에서 자기 칸만 봐요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:16 | (grep 0건) |
| `guide.pitch_intro.scene` | 가상의 「한빛초」 3학년 시간표 격자. 화요일 3교시에 3-1 영어를 넣고, 같은 칸에 3-2 영어도 넣어 봐요. 영어 전담은 한 분이라 두 칸이 빨갛게 돼요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:17 | (grep 0건) |
| `guide.pitch_intro.skip_if` | 여기는 끌 것이 없어요. 아래 기능을 하나도 켜지 않아도 표를 채우고 보는 일은 돼요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:18 | (grep 0건) |
| `guide.pitch_intro.try_it` | 시간표 격자에서 빈 칸 하나를 눌러 {낱말:교과}(을/를) 넣고, 「되돌리기」를 눌러 봐요. | 기능 판 › intro 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:19 | (grep 0건) |
| `guide.pitch_school.line` | 반 · 교시 · 점심 · 시수표를 넣는 곳이에요 | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:23 | (grep 0건) |
| `guide.pitch_school.term1` | 시수표 | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:24 | (grep 0건) |
| `guide.pitch_school.term2` | 시안 | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:25 | (grep 0건) |
| `guide.pitch_school.concept` | 시간표 격자의 모양(반 수 · 교시 수 · 점심 시각)과 {낱말:교과}별 주당 시간을 이곳에 적어요. 여기가 차야 자동 생성이 시안을 만들 수 있어요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:26 | (grep 0건) |
| `guide.pitch_school.for_schools` | 새 학기를 처음 시작하는 학교, 반이나 교시 수가 바뀐 학교. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:27 | (grep 0건) |
| `guide.pitch_school.pain` | 반 이름 · 교시 수 · 점심 시각 · {낱말:교과}별 시간을 표마다 따로 적으면 한 군데만 고쳐도 다른 표와 어긋나요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:28 | (grep 0건) |
| `guide.pitch_school.relief` | 한 곳에 적어 두면 시간표 격자와 자동 생성이 같은 값을 읽어요. 빈 곳은 앱이 세어 알려 줘요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:29 | (grep 0건) |
| `guide.pitch_school.scene` | 가상의 「한빛초」 김가람 선생님은 3월 첫 주에 학교 자료에서 6학년 반 수와 5교시 점심 시각을 한 번에 넣었어요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:30 | (grep 0건) |
| `guide.pitch_school.skip_if` | 예시 학교로 구경만 하는 단계라면 건너뛰어도 돼요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:31 | (grep 0건) |
| `guide.pitch_school.try_it` | 학교 자료에서 반 수와 교시 수를 넣고, 시간표 격자에 줄이 생겼는지 봐요. | 기능 판 › 학교 자료 메뉴 소개 카드(명단 소개와 따로) › 카드를 펼칠 때 | shared/text/guide.js:32 | (grep 0건) |
| `guide.pitch_setup.line` | 우리 학교 반과 선생님으로 바꿔요 | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:36 | (grep 0건) |
| `guide.pitch_setup.term1` | 시안 | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:37 | (grep 0건) |
| `guide.pitch_setup.term2` | 확정 | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:38 | (grep 0건) |
| `guide.pitch_setup.concept` | 짜는 중인 표(시안)와 지금 쓰는 표(확정)를 갈라요. 확정하기 전에는 선생님들께 보이지 않아요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:39 | (grep 0건) |
| `guide.pitch_setup.for_schools` | 예시 학교를 둘러본 뒤 실제로 써 보려는 학교. 학년마다 교시 수나 점심 자리가 다른 학교(초등은 대개 그래요). | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:40 | (grep 0건) |
| `guide.pitch_setup.pain` | 반 이름, 선생님 이름, {낱말:교과} 줄임말, 학년별 교시 수를 표마다 손으로 적어야 하고, 전입·전출이 있으면 표를 전부 찾아 고쳐요. 지난 학기 표는 파일 이름으로만 구분돼요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:41 | (grep 0건) |
| `guide.pitch_setup.relief` | 명단은 엑셀로 한 번에 올리고, 반·교시·점심·{낱말:교과}(은/는) 한 곳에서 정하면 시간표 격자 모양이 거기에 맞춰져요. 다 짠 시안을 「○월 ○일부터 쓴다」로 확정하면 그날부터 각자의 「내 시간표」에 나와요. 지난 학기 표는 지우지 않고 보관돼요. 1번부터 5번까지 엑셀 양식을 내려받아 채워 올리면 바로 저장되고, 「방금 올린 것 되돌리기」로 되돌릴 수 있어요. 6번에서 넣은 것을 확인하고 7번에서 시간표를 만들어요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:42 | (grep 0건) |
| `guide.pitch_setup.scene` | 가상의 「한빛초」 교무 담당 김가람 선생님. 3월 첫 주에 6학년 2반이 새로 생겼어요. 학교 자료에서 반 하나를 더하니 6학년 시간표 격자에 줄이 하나 늘어나요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:43 | (grep 0건) |
| `guide.pitch_setup.skip_if` | 예시 학교로 구경만 하는 단계라면 꺼 둬도 돼요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:44 | (grep 0건) |
| `guide.pitch_setup.try_it` | 명단에서 선생님 한 분을 추가하고, 시안을 확정한 뒤 「내 시간표」에 나오는지 봐요. | 기능 판 › setup 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:45 | (grep 0건) |
| `guide.pitch_loads.line` | 다 넣었는지 앱이 대신 세어 줘요 | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:49 | (grep 0건) |
| `guide.pitch_loads.term1` | 시수 | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:50 | (grep 0건) |
| `guide.pitch_loads.term2` | 시수표 | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:51 | (grep 0건) |
| `guide.pitch_loads.concept` | {낱말:교과}마다 일주일에 해야 하는 시간이 정해져 있어요. 그 약속을 적어 둔 표가 시수표예요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:52 | (grep 0건) |
| `guide.pitch_loads.for_schools` | 반이 여럿이라 「3학년 영어 주 2시간」을 반마다 손으로 세어야 하는 학교. 전담 선생님 한 분이 여러 학년을 맡는 학교. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:53 | (grep 0건) |
| `guide.pitch_loads.pain` | 표를 다 채운 뒤 {낱말:교과}별 칸 수를 반마다 손가락으로 세어요. 한 칸을 옮기면 다시 세어야 하고, 모자란 한 시간은 대개 학기 중에 발견돼요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:54 | (grep 0건) |
| `guide.pitch_loads.relief` | 「누가·어느 반·무슨 {낱말:교과}·주 몇 시간」을 한 번 적어 두면, 시간표 격자에 덜 넣은 줄이 노랗게 보여요. 누가 여러 반을 도는 전담인지도 여기서 표시해 두어, 겹침 검사와 {낱말:보결} 후보가 맞게 나와요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:55 | (grep 0건) |
| `guide.pitch_loads.scene` | 가상의 「한빛초」 4-2반. 시간표 격자를 다 채운 줄 알았는데 시수표의 「4-2 과학 주 3시간」 줄이 노래요. 들어가 보니 과학이 2칸뿐이에요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:56 | (grep 0건) |
| `guide.pitch_loads.skip_if` | 6반 안팎이라 표 한 장을 눈으로 다 셀 수 있는 학교. 다만 자동 생성을 쓰려면 이 표가 재료라 켜야 해요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:57 | (grep 0건) |
| `guide.pitch_loads.try_it` | 학교 자료의 「시수표」 탭에서 노란 줄 하나를 찾아, 시간표 격자에서 그 {낱말:교과}(을/를) 마저 넣어 봐요. | 기능 판 › loads 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:58 | (grep 0건) |
| `guide.pitch_output.line` | 다시 타이핑하지 않고 파일로 받아요 | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:62 | (grep 0건) |
| `guide.pitch_output.term1` | 확정 | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:63 | (grep 0건) |
| `guide.pitch_output.concept` | 확정한 시간표를 PDF·엑셀·한글 파일로 내려받는 기능이에요. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:64 | (grep 0건) |
| `guide.pitch_output.for_schools` | 시간표를 한글 파일로 돌려 보거나 결재에 붙이는 학교. 교실 벽·교무실·급식실에 붙일 종이가 필요한 학교. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:65 | (grep 0건) |
| `guide.pitch_output.pain` | 화면에서 만든 표를 보고서 양식에 맞춰 한글에 다시 옮겨 쳐요. 한 칸이 바뀌면 반별 표·선생님별 표·전체 표를 각각 고쳐야 해요. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:66 | (grep 0건) |
| `guide.pitch_output.relief` | 같은 시간표에서 반별·선생님별 표를 PDF·엑셀·한글 파일로 받아요. 표가 바뀌면 다시 받으면 돼요. 학년별 점심 시각을 한 장으로 뽑는 급식 벽시계, 같은 학년 반끼리 나란히 보는 반 비교도 여기 있어요. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:67 | (grep 0건) |
| `guide.pitch_output.scene` | 가상의 「한빛초」. 교감 선생님이 「5학년 시간표를 한글 파일로 주세요」 하세요. 출력에서 5학년을 골라 한글 파일로 내려받아 그대로 보내요. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:68 | (grep 0건) |
| `guide.pitch_output.skip_if` | 화면과 폰으로만 보고, 종이나 파일로 낼 일이 없는 학교. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:69 | (grep 0건) |
| `guide.pitch_output.try_it` | 출력에서 반 하나를 골라 PDF로 내려받아 열어 봐요. | 기능 판 › output 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:70 | (grep 0건) |
| `guide.pitch_import.line` | 담임들이 낸 파일을 그대로 올려요 | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:74 | (grep 0건) |
| `guide.pitch_import.term1` | 담임 | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:75 | (grep 0건) |
| `guide.pitch_import.term2` | 시수표 | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:76 | (grep 0건) |
| `guide.pitch_import.concept` | 학기 초에 담임마다 「우리 반은 무슨 {낱말:교과}(을/를) 주 몇 시간」을 정해 내요. 그 내용을 시수표에 넣는 일을 대신해요. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:77 | (grep 0건) |
| `guide.pitch_import.for_schools` | 반이 많아, 담임들이 낸 {낱말:교과} 배정을 교무 담당이 한 줄씩 옮겨 적는 학교. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:78 | (grep 0건) |
| `guide.pitch_import.pain` | 반 수만큼의 파일을 열어 {낱말:교과}(과/와) 시간을 시수표에 한 줄씩 옮겨요. 숫자 하나를 잘못 옮기면 그 반 시수가 어긋나는데, 어느 줄인지 찾기 어려워요. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:79 | (grep 0건) |
| `guide.pitch_import.relief` | 엑셀 양식을 내려받아 담임들께 돌리고, 채운 파일을 올리면 반영될 줄을 먼저 보여 줘요. 틀린 줄은 표시되고, 맞는 줄만 시수표에 들어가요. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:80 | (grep 0건) |
| `guide.pitch_import.scene` | 가상의 「새솔초」(24반). 금요일까지 담임 스물네 분의 파일이 모였어요. 양식 하나에 모아 올리니, 반 이름을 잘못 적은 두 줄만 따로 표시돼요. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:81 | (grep 0건) |
| `guide.pitch_import.skip_if` | 반이 적어 시수표에 직접 적는 편이 빠른 학교. 담임 {낱말:교과} 배정을 따로 걷지 않는 학교. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:82 | (grep 0건) |
| `guide.pitch_import.try_it` | 출력의 「담임 {낱말:교과} 올리기」 탭에서 「엑셀 양식 내려받기」를 눌러 양식이 어떻게 생겼는지 봐요. | 기능 판 › import 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:83 | (grep 0건) |
| `guide.pitch_gen.line` | 후보 여러 개를 받아 골라 고쳐요 | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:87 | (grep 0건) |
| `guide.pitch_gen.term1` | 전담 | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:88 | (grep 0건) |
| `guide.pitch_gen.term2` | 시안 | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:89 | (grep 0건) |
| `guide.pitch_gen.concept` | 전담 선생님은 한 시간에 한 반만 갈 수 있고, {낱말:특별실}도 한 시간에 한 반만 써요. 반이 늘수록 이 조건을 모두 맞추는 자리 찾기가 어려워져요. 자동 생성은 그 자리 찾기를 대신해 후보를 내놓아요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:90 | (grep 0건) |
| `guide.pitch_gen.for_schools` | 전담 선생님이 여럿이고 반이 많은 학교. 학년마다 점심·하교 시각이 달라, 한 칸을 옮기면 다른 학년이 걸리는 학교. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:91 | (grep 0건) |
| `guide.pitch_gen.pain` | 전담 한 분의 칸을 옮기면 그 시간의 다른 반, 그 반의 담임 수업, {낱말:특별실}(이/가) 줄줄이 밀려요. 이 앱을 제안한 학교는 한글·엑셀로 편성하는 데 한 주가 넘게 걸린다고 했어요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:92 | (grep 0건) |
| `guide.pitch_gen.relief` | 시수표를 다 넣고 누르면, 겹침·시수·점심·불가 시간을 먼저 맞춘 후보를 여러 개 만들어요. 마음에 드는 것을 골라 시안으로 저장하고, 고치기 모드에서 칸을 끌어 옮기며 다듬어요. 옮길 수 있는 칸과 겹치는 칸이 색으로 보여요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:93 | (grep 0건) |
| `guide.pitch_gen.scene` | 가상의 「새솔초」. 2월 말, 전담 배정이 늦게 정해졌어요. 시수표를 넣고 자동 생성을 눌러 후보 셋을 받고, 그중 영어가 오전에 덜 몰린 것을 골라 두 칸만 손으로 옮겨요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:94 | (grep 0건) |
| `guide.pitch_gen.skip_if` | 6반 안팎에 전담이 한두 분인 학교. 손으로 채우는 편이 빠를 수 있어요. 지난해 표를 거의 그대로 쓰는 학교도 그래요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:95 | (grep 0건) |
| `guide.pitch_gen.try_it` | 자동 생성에서 후보 수를 3으로 두고 눌러, 나온 후보를 하나 골라 시안으로 저장해 봐요. | 기능 판 › gen 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:96 | (grep 0건) |
| `guide.pitch_pins.line` | 「이 칸은 꼭」「이 칸은 안 됨」을 알려 줘요 | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:100 | (grep 0건) |
| `guide.pitch_pins.term1` | 고정 | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:101 | (grep 0건) |
| `guide.pitch_pins.term2` | 금지 | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:102 | (grep 0건) |
| `guide.pitch_pins.concept` | 자동 생성이 반드시 지키는 두 가지 약속이에요. 고정은 「이 수업은 이 칸」, 금지는 「이 선생님은 이 칸에 넣지 않는다」예요. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:103 | (grep 0건) |
| `guide.pitch_pins.for_schools` | 강사가 정해진 요일에만 오는 학교. 선생님이 다른 학교와 겸임이라 못 오는 요일이 있는 학교. 창체·동아리처럼 전교가 같은 시간에 하는 수업이 있는 학교. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:104 | (grep 0건) |
| `guide.pitch_pins.pain` | 자동으로 짠 표가 「강사가 안 오는 월요일」에 그 수업을 넣으면, 받을 때마다 같은 칸을 손으로 옮겨야 해요. 옮기다 보면 다른 칸이 다시 겹쳐요. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:105 | (grep 0건) |
| `guide.pitch_pins.relief` | 사정을 한 번 적어 두면 자동 생성이 그 칸을 피하거나 지켜서 후보를 내요. 다시 돌려도 유지돼요. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:106 | (grep 0건) |
| `guide.pitch_pins.scene` | 가상의 「한빛초」 스포츠강사 박다온 선생님은 화·목에만 오세요. 월·수·금을 금지로 걸고 다시 돌리니 체육이 화·목에만 놓여요. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:107 | (grep 0건) |
| `guide.pitch_pins.skip_if` | 자동 생성을 쓰지 않는 학교(손으로 짜면 원하는 칸에 직접 넣으면 돼요). 못 오는 요일이나 꼭 지킬 칸이 없는 학교. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:108 | (grep 0건) |
| `guide.pitch_pins.try_it` | 학교 자료의 「고정·금지·피하기」 탭에서 체육 한 시간을 「수요일 4교시 고정」으로 걸고 자동 생성을 다시 돌려 봐요. | 기능 판 › pins 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:109 | (grep 0건) |
| `guide.pitch_soft.line` | 우리 학교가 더 중요하게 보는 것을 정해요 | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:113 | (grep 0건) |
| `guide.pitch_soft.term1` | 권장 규칙 | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:114 | (grep 0건) |
| `guide.pitch_soft.term2` | 세기 | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:115 | (grep 0건) |
| `guide.pitch_soft.term3` | 교사 티어 | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:116 | (grep 0건) |
| `guide.pitch_soft.concept` | 꼭은 아니지만 지키면 좋은 규칙(권장 규칙)이 있어요. 전부 다 지킬 수는 없어서, 어느 것을 먼저 지킬지를 학교가 정해요. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:117 | (grep 0건) |
| `guide.pitch_soft.for_schools` | 자동 생성 후보가 규칙은 다 맞는데 「우리 학교 방식」과 다르게 느껴지는 학교. 선생님들의 「이 시간은 피하고 싶다」가 서로 부딪치는 학교. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:118 | (grep 0건) |
| `guide.pitch_soft.pain` | 후보마다 같은 불만(전담 수업이 하루에 몰린다, 연달아 네 시간이다)이 나오고, 그때마다 손으로 옮겨요. 누구의 희망을 먼저 들어줄지도 그때그때 정하게 돼요. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:119 | (grep 0건) |
| `guide.pitch_soft.relief` | 「연속 수업은 몇 시간까지」 같은 세부값과 규칙별 세기를 정해 두면 자동 생성이 그 순서로 후보를 골라요. 피하고 싶은 칸이 부딪칠 때 누구 것을 먼저 볼지도 교사 티어로 미리 정해 둬요. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:120 | (grep 0건) |
| `guide.pitch_soft.scene` | 가상의 「새솔초」. 후보마다 영어 선생님이 4교시 연속이에요. 「연속 수업 한도」를 낮추고 다시 돌리니 중간에 빈 시간이 생긴 후보가 위로 올라와요. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:121 | (grep 0건) |
| `guide.pitch_soft.skip_if` | 자동 생성을 쓰지 않는 학교. 기본값으로 받은 후보에 큰 불만이 없는 학교. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:122 | (grep 0건) |
| `guide.pitch_soft.try_it` | 생성 설정에서 「연속 수업 한도」를 하나 낮추고 자동 생성을 다시 돌려 달라진 점을 봐요. | 기능 판 › soft 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:123 | (grep 0건) |
| `guide.pitch_small.line` | 작은 학교의 사정을 자동 생성에 알려 줘요 | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:127 | (grep 0건) |
| `guide.pitch_small.term1` | 복식 학급 | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:128 | (grep 0건) |
| `guide.pitch_small.term2` | 소규모교 | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:129 | (grep 0건) |
| `guide.pitch_small.concept` | 학생이 적어 두 학년이 한 교실에서 배우는 반(복식 학급)이 있거나, 전담이 모자라 담임이 영어·체육 같은 {낱말:교과}까지 맡는 학교가 있어요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:130 | (grep 0건) |
| `guide.pitch_small.for_schools` | 복식 학급이 있는 학교. 전담 선생님이 없거나 모자라 담임이 그 {낱말:교과}(을/를) 메우는 학교. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:131 | (grep 0건) |
| `guide.pitch_small.pain` | 보통 학교 기준으로 만든 자동 생성은 1학년과 2학년을 따로따로 놓아요. 실제로는 한 교실·한 선생님이라 같은 시간에 놓여야 하는데, 받은 후보를 전부 손으로 맞춰야 해요. 전담이 없는 {낱말:교과} 줄은 선생님 칸이 빈 채로 남아요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:132 | (grep 0건) |
| `guide.pitch_small.relief` | 묶을 반을 정해 두면 같은 {낱말:교과}·같은 선생님 수업을 한 시간에 같이 놓고 한 수업으로 세어요. 「담임이 메우는 {낱말:교과}」(을/를) 골라 두면 비어 있는 선생님 칸에 그 반 담임이 들어가요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:133 | (grep 0건) |
| `guide.pitch_small.scene` | 가상의 「솔뫼초」(1·2학년 복식, 전교 4개 반). 1·2학년을 한 묶음으로 정하고 돌리니, 두 학년의 국어가 같은 칸에 한 수업으로 놓여요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:134 | (grep 0건) |
| `guide.pitch_small.skip_if` | 학년마다 반이 따로 있고 전담 선생님이 {낱말:교과}(을/를) 다 맡는 학교. 작은 학교라도 자동 생성을 쓰지 않으면 켤 일이 없어요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:135 | (grep 0건) |
| `guide.pitch_small.try_it` | 생성 설정의 「소규모교」 카드에서 「소규모교 설정 사용」을 켜고 「담임이 메우는 {낱말:교과}」에 {낱말:교과} 하나를 골라 봐요. | 기능 판 › small 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:136 | (grep 0건) |
| `guide.pitch_levels.line` | 경고를 얼마나 세게 띄울지 골라요 | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:140 | (grep 0건) |
| `guide.pitch_levels.term1` | 규칙 수위 | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:141 | (grep 0건) |
| `guide.pitch_levels.concept` | 규칙을 어긴 칸을 앱이 어떻게 알릴지예요. 알림·경고·재확인·끔 가운데 고르고, 어느 쪽이든 저장을 막지는 않아요. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:142 | (grep 0건) |
| `guide.pitch_levels.for_schools` | 「우리 학교는 이건 괜찮다」가 있는 학교. 예를 들어 체육관을 두 반이 함께 쓰는 것이 흔한 학교, 연달아 세 시간 수업이 당연한 학교. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:143 | (grep 0건) |
| `guide.pitch_levels.pain` | 괜찮은 일에 빨간 경고가 계속 뜨면 정말 봐야 할 경고가 묻혀요. 반대로 꼭 지켜야 하는 규칙이 노란 알림으로만 뜨면 지나쳐요. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:144 | (grep 0건) |
| `guide.pitch_levels.relief` | 규칙마다 수위를 따로 정해요. 신경 쓰지 않는 규칙은 끄고, 꼭 볼 규칙은 저장 전에 한 번 묻게 올려요. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:145 | (grep 0건) |
| `guide.pitch_levels.scene` | 가상의 「솔뫼초」는 체육관을 늘 두 반이 같이 써요. 그 규칙을 「알림」으로 낮추니 시간표 격자의 빨간 칸이 줄고 선생님 겹침만 빨갛게 남아요. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:146 | (grep 0건) |
| `guide.pitch_levels.skip_if` | 기본 수위 그대로 써도 경고가 많지도 적지도 않은 학교. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:147 | (grep 0건) |
| `guide.pitch_levels.try_it` | 학교 자료의 「규칙 수위」 탭에서 규칙 하나를 「끔」으로 바꾸고 시간표 격자의 표시가 어떻게 달라지는지 봐요. | 기능 판 › levels 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:148 | (grep 0건) |
| `guide.pitch_sub.line` | 그 시간에 들어갈 수 있는 분을 바로 봐요 | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:152 | (grep 0건) |
| `guide.pitch_sub.term1` | 결강 | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:153 | (grep 0건) |
| `guide.pitch_sub.term2` | {낱말:보결} | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:154 | (grep 0건) |
| `guide.pitch_sub.term3` | 형평성 | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:155 | (grep 0건) |
| `guide.pitch_sub.concept` | 선생님이 출장·병가로 수업을 못 하면(결강) 다른 선생님이 대신 들어가요({낱말:보결}). 누가 몇 번 맡았는지가 형평성이에요. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:156 | (grep 0건) |
| `guide.pitch_sub.for_schools` | 출장·연수·병가가 잦아 {낱말:보결}(이/가) 자주 생기는 학교. 「왜 늘 같은 사람만 들어가느냐」는 말이 나오는 학교. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:157 | (grep 0건) |
| `guide.pitch_sub.pain` | 결강이 생기면 전체 시간표를 펴 놓고 그 시간에 수업이 없는 분을 눈으로 찾아요. 급식 지도 중인지, 다른 일정이 있는지는 따로 물어야 하고, 지난달에 누가 몇 번 했는지는 기억에 기대요. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:158 | (grep 0건) |
| `guide.pitch_sub.relief` | 결강을 올리면 그 시간에 비는 분이 후보로 나오고, 덜 맡은 분이 위에 와요. 선생님이 직접 맡겠다고 누를 수도 있고 관리자가 지정할 수도 있어요. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:159 | (grep 0건) |
| `guide.pitch_sub.scene` | 가상의 「한빛초」. 목요일 오후에 「금요일 3·4교시 출장」 공문이 와요. 이서윤 선생님이 폰으로 결강을 올리자, 교무 담당 화면에 그 두 시간에 비는 세 분이 이번 학기 {낱말:보결} 횟수와 함께 나와요. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:160 | (grep 0건) |
| `guide.pitch_sub.skip_if` | 반 수가 적어 누가 비는지 서로 다 아는 학교. {낱말:보결}(을/를) 교감 선생님이 직접 맡는 것으로 정해진 학교. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:161 | (grep 0건) |
| `guide.pitch_sub.try_it` | {낱말:보결}의 「올리기」에서 내일 한 시간을 결강으로 올리고, 목록에서 「후보 보기」를 눌러 봐요. | 기능 판 › sub 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:162 | (grep 0건) |
| `guide.pitch_rooms.line` | 과학실이 겹치면 그 자리에서 알려 줘요 | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:166 | (grep 0건) |
| `guide.pitch_rooms.term1` | {낱말:특별실} | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:167 | (grep 0건) |
| `guide.pitch_rooms.concept` | 과학실·체육관·음악실처럼 반 교실이 아닌 방이에요. 한 시간에 한 반만 쓸 수 있어요. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:168 | (grep 0건) |
| `guide.pitch_rooms.for_schools` | 과학실 하나를 여러 반이 나눠 쓰는 학교. 예약을 공유 시트나 교무실 종이에 적는 학교. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:169 | (grep 0건) |
| `guide.pitch_rooms.pain` | 공유 시트는 두 반이 같은 칸에 적어도 막지 않아요. 수업 시간에 준비물을 들고 갔다가 다른 반이 있는 것을 보고 돌아와요. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:170 | (grep 0건) |
| `guide.pitch_rooms.relief` | 예약이 겹치면 저장할 때 경고해요(막지는 않아요). 「{낱말:특별실} 예약」의 「빈 교실」에서 날짜와 교시를 넣으면 그 시간에 빈 {낱말:특별실}만 보여 줘요. 방과후처럼 매주 막힌 칸은 관리자가 미리 잠가 둬요. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:171 | (grep 0건) |
| `guide.pitch_rooms.scene` | 가상의 「한빛초」 4-1 담임이 수요일 2교시 과학실을 예약하려 해요. 이미 5-2가 있어 경고가 뜨고, 「빈 교실」에서 같은 날 3교시가 비어 있는 것을 보고 그리로 잡아요. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:172 | (grep 0건) |
| `guide.pitch_rooms.skip_if` | {낱말:특별실} 쓰는 시간이 시간표에 이미 다 박혀 있어 따로 예약할 일이 없는 학교. {낱말:특별실}마다 쓰는 반이 하나뿐인 작은 학교. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:173 | (grep 0건) |
| `guide.pitch_rooms.try_it` | 「{낱말:특별실} 예약」의 「빈 교실」에서 내일 날짜와 3교시를 넣고 「빈 교실 찾기」를 눌러 봐요. | 기능 판 › rooms 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:174 | (grep 0건) |
| `guide.pitch_att.line` | 월말에 손으로 더하던 시간을 대신 더해요 | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:178 | (grep 0건) |
| `guide.pitch_att.term1` | {낱말:근태} | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:179 | (grep 0건) |
| `guide.pitch_att.term2` | 마감 | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:180 | (grep 0건) |
| `guide.pitch_att.concept` | 강사·보조 선생님(시간 단위로 일하는 지원 인력)이 언제 몇 시간 일했는지의 기록이에요. 달마다 모아 닫아요(마감). | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:181 | (grep 0건) |
| `guide.pitch_att.for_schools` | 강사·보조 선생님의 {낱말:근태}(을/를) 종이 일지로 받고, 월말에 담당자가 손으로 합산하는 학교. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:182 | (grep 0건) |
| `guide.pitch_att.pain` | 한 달 치 일지를 모아 사람별로 시간을 더해요. 빠진 날, 겹쳐 적은 날을 본인에게 되물어야 하고, 급여 자료 마감에 쫓겨요. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:183 | (grep 0건) |
| `guide.pitch_att.relief` | 본인이 폰으로 그날 근무를 적으면 달마다 합이 나와요. 관리자가 그 달을 마감하면, 뒤에 고칠 때 한 번 더 물어요. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:184 | (grep 0건) |
| `guide.pitch_att.scene` | 가상의 「한빛초」 강사·보조 선생님 최하늘 선생님이 퇴근길에 폰으로 「오늘 9시~13시」를 적어요. 월말에 담당자는 집계 화면의 합을 확인하고 「이 달 마감」을 눌러요. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:185 | (grep 0건) |
| `guide.pitch_att.skip_if` | 강사·보조 선생님이 없는 학교. {낱말:근태}(을/를) 다른 시스템으로 이미 관리하는 학교. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:186 | (grep 0건) |
| `guide.pitch_att.try_it` | {낱말:근태}에서 오늘 근무 한 줄을 넣고 이번 달 합이 바뀌는지 봐요. | 기능 판 › att 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:187 | (grep 0건) |
| `guide.pitch_audit.line` | 누가 언제 바꿨는지 되짚어요 | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:191 | (grep 0건) |
| `guide.pitch_audit.term1` | 기록 | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:192 | (grep 0건) |
| `guide.pitch_audit.concept` | 누가 언제 무엇을 바꿨는지 남는 발자국이에요. 지울 수 없어요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:193 | (grep 0건) |
| `guide.pitch_audit.for_schools` | 시간표를 고칠 수 있는 사람이 둘 이상인 학교. 「어제까지 있던 수업이 왜 없어졌나」를 설명해야 할 일이 생기는 학교. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:194 | (grep 0건) |
| `guide.pitch_audit.pain` | 확정한 표가 달라져 있어도 누가 왜 바꿨는지 알 길이 없어요. 서로 묻다가 끝나고, 같은 일이 다시 생겨요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:195 | (grep 0건) |
| `guide.pitch_audit.relief` | 바뀐 일이 시간순으로 남아, 문제가 생겼을 때 그 무렵의 줄을 찾아봐요. 평소에는 열어 볼 일이 없어요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:196 | (grep 0건) |
| `guide.pitch_audit.scene` | 가상의 「새솔초」. 월요일 아침 3-1 시간표의 음악이 다른 칸에 가 있어요. 기록을 열어 보니 금요일 오후에 교무 담당이 {낱말:보결} 때문에 옮긴 것이었어요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:197 | (grep 0건) |
| `guide.pitch_audit.skip_if` | 관리자가 한 사람뿐인 학교는 메뉴를 꺼 둬도 돼요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:198 | (grep 0건) |
| `guide.pitch_audit.try_it` | 시간표 격자에서 칸 하나를 고친 뒤 기록을 열어 방금 한 일이 맨 위에 있는지 봐요. | 기능 판 › audit 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:199 | (grep 0건) |
| `guide.pitch_orgcfg.line` | 학교마다 다른 값을 화면에서 고쳐요 | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:203 | (grep 0건) |
| `guide.pitch_orgcfg.term1` | {낱말:보결} | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:204 | (grep 0건) |
| `guide.pitch_orgcfg.term2` | {낱말:근태} | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:205 | (grep 0건) |
| `guide.pitch_orgcfg.concept` | 수업 요일, 학기 시작 달, {낱말:보결} 후보를 세우는 순서, 역할을 부르는 이름처럼 학교마다 다른 값들이에요. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:206 | (grep 0건) |
| `guide.pitch_orgcfg.for_schools` | 기본값이 학교 사정과 다른 학교. 예를 들어 {낱말:보결}(을/를) 「전담 먼저」가 아니라 다른 순서로 돌리는 학교, 직책을 다른 이름으로 부르는 학교. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:207 | (grep 0건) |
| `guide.pitch_orgcfg.pain` | 이런 값이 프로그램 안에 박혀 있으면 학교가 프로그램에 맞춰야 하고, 바꾸려면 만든 사람에게 부탁해야 해요. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:208 | (grep 0건) |
| `guide.pitch_orgcfg.relief` | 관리자가 화면에서 값을 바꾸면 {낱말:보결} 후보 순서, 화면에 보이는 이름 등이 그 학교 방식으로 바뀌어요. 처음 한 번 맞춰 두면 그 뒤로는 거의 열지 않아요. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:209 | (grep 0건) |
| `guide.pitch_orgcfg.scene` | 가상의 「솔뫼초」는 {낱말:보결} 후보에서 담임보다 전담 선생님을 먼저 권하고 싶어요. 기관 설정의 후보 순서를 전담(C)·수업 없는 분(D)·담임(A·B) 차례로 바꾸니 다음 {낱말:보결}부터 후보 창에 그 순서로 나와요. (사람 한 명을 지목해 맨 앞에 두는 설정은 없어요.) | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:210 | (grep 0건) |
| `guide.pitch_orgcfg.skip_if` | 기본값 그대로 써도 어색하지 않은 학교. 대부분의 학교는 처음에는 열 필요가 없어요. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:211 | (grep 0건) |
| `guide.pitch_orgcfg.try_it` | 기관 설정에서 {낱말:보결} 「후보 순서」 줄을 찾아 지금 순서가 우리 학교와 맞는지만 읽어 봐요. | 기능 판 › orgcfg 소개 카드 › 카드를 펼칠 때 | shared/text/guide.js:212 | (grep 0건) |
| `guide.feature_setup.name` | 우리 학교 넣기 | 기능 판 › setup 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:216 | (grep 0건) |
| `guide.feature_setup.why` | 명단·반·{낱말:교과}(을/를) 넣고 손으로 짠 시간표를 확정해요 | 기능 판 › setup 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:217 | (grep 0건) |
| `guide.feature_loads.name` | 시수표 | 기능 판 › loads 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:221 | (grep 0건) |
| `guide.feature_loads.why` | {낱말:교과}별 주당 시간을 적어 두면 다 넣었는지 세어 줘요 | 기능 판 › loads 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:222 | (grep 0건) |
| `guide.feature_output.name` | 출력 | 기능 판 › output 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:226 | (grep 0건) |
| `guide.feature_output.why` | PDF·엑셀·한글 파일로 받아요 | 기능 판 › output 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:227 | (grep 0건) |
| `guide.feature_import.name` | 담임 {낱말:교과} 올리기 | 기능 판 › import 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:231 | (grep 0건) |
| `guide.feature_import.why` | 담임들이 낸 {낱말:교과} 배정 파일을 시수표에 옮겨 적지 않게 해요 | 기능 판 › import 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:232 | (grep 0건) |
| `guide.feature_gen.name` | 자동 생성 | 기능 판 › gen 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:236 | (grep 0건) |
| `guide.feature_gen.why` | 몇 분 만에 시간표 후보 여러 개를 받아 골라 고쳐요 | 기능 판 › gen 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:237 | (grep 0건) |
| `guide.feature_pins.name` | 고정·금지·피하기 | 기능 판 › pins 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:241 | (grep 0건) |
| `guide.feature_pins.why` | 「이 수업은 이 칸」「이 선생님은 이 칸 금지」를 자동 생성에 알려 줘요 | 기능 판 › pins 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:242 | (grep 0건) |
| `guide.feature_soft.name` | 생성 설정 | 기능 판 › soft 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:246 | (grep 0건) |
| `guide.feature_soft.why` | 권장 규칙의 우선순위·세부값·교사 티어를 학교 취향대로 정해요 | 기능 판 › soft 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:247 | (grep 0건) |
| `guide.feature_small.name` | 소규모교 | 기능 판 › small 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:251 | (grep 0건) |
| `guide.feature_small.why` | 담임이 {낱말:교과}(을/를) 맡거나 두 학년이 한 교실인 학교의 자동 생성 설정이에요(단계와 따로 켤 수 있음) | 기능 판 › small 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:252 | (grep 0건) |
| `guide.feature_levels.name` | 규칙 수위 | 기능 판 › levels 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:256 | (grep 0건) |
| `guide.feature_levels.why` | 규칙을 어겼을 때 알림·경고·재확인·끔 중 얼마나 세게 말할지 정해요 | 기능 판 › levels 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:257 | (grep 0건) |
| `guide.feature_sub.name` | {낱말:보결} | 기능 판 › sub 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:261 | (grep 0건) |
| `guide.feature_sub.why` | 결강 시간에 들어갈 수 있는 사람을 바로 보여 줘요 | 기능 판 › sub 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:262 | (grep 0건) |
| `guide.feature_rooms.name` | {낱말:특별실} | 기능 판 › rooms 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:266 | (grep 0건) |
| `guide.feature_rooms.why` | {낱말:특별실} 예약이 겹치면 경고하고 빈 {낱말:특별실}(을/를) 찾아 줘요 | 기능 판 › rooms 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:267 | (grep 0건) |
| `guide.feature_att.name` | {낱말:근태} | 기능 판 › att 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:271 | (grep 0건) |
| `guide.feature_att.why` | 보조인력 {낱말:근태}(을/를) 넣으면 달마다 합이 나와요 | 기능 판 › att 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:272 | (grep 0건) |
| `guide.feature_audit.name` | 기록 | 기능 판 › audit 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:276 | (grep 0건) |
| `guide.feature_audit.why` | 누가 언제 무엇을 바꿨는지 되짚어요 | 기능 판 › audit 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:277 | (grep 0건) |
| `guide.feature_orgcfg.name` | 기관 설정 | 기능 판 › orgcfg 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:281 | (grep 0건) |
| `guide.feature_orgcfg.why` | 상한·{낱말:보결} 순서·담당 구분·역할 표시명 같은 학교별 값을 화면에서 손봐요 | 기능 판 › orgcfg 스위치 줄 › 이름과 한 줄 설명을 보일 때 | shared/text/guide.js:282 | (grep 0건) |
| `guide.data_loads.unit` | 줄 | 기능 판 › loads 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:286 | shared/features.js:80 |
| `guide.data_loads.where` | 「학교 자료 → 시수표」 | 기능 판 › loads 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:287 | shared/features.js:80 |
| `guide.data_pins.unit` | 칸 | 기능 판 › pins 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:291 | shared/features.js:81 |
| `guide.data_pins.where` | 「학교 자료 → 고정·금지·피하기」 | 기능 판 › pins 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:292 | shared/features.js:81 |
| `guide.data_sub.unit` | 건 | 기능 판 › sub 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:296 | shared/features.js:82 |
| `guide.data_sub.where` | 「{낱말:보결}」 | 기능 판 › sub 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:297 | shared/features.js:82 |
| `guide.data_rooms.unit` | 개 | 기능 판 › rooms 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:301 | shared/features.js:83 |
| `guide.data_rooms.where` | 「학교 자료 → {낱말:특별실}」 | 기능 판 › rooms 끔 안내 › 남는 자료를 알릴 때 | shared/text/guide.js:302 | shared/features.js:83 |
| `guide.off.none` | 「{이름}」(을/를) 껐어요. 남은 자료는 없어요. | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:306 | shared/features.js:91 |
| `guide.off.some` | 「{이름}」(을/를) 껐어요. 끄면 메뉴만 숨고 넣어 둔 자료는 남아요{건수}. 지우려면 다시 켜고 {자리}에서 지우세요. 한꺼번에 비우는 길은 「기관 설정」 맨 아래 위험 구역이에요. | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:307 | shared/features.js:92 |
| `guide.off.over` | {상한}{단위} 이상 | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:308 | shared/features.js:90 |
| `guide.off.count` | {개수}{단위} | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:309 | shared/features.js:90 |
| `guide.off.default_where` | 그 메뉴 | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:310 | shared/features.js:92 |
| `guide.off.default_unit` | 건 | 기능 판 › 스위치를 끈 직후 알림 › 끄고 난 다음 | shared/text/guide.js:311 | shared/features.js:89 |
| `guide.order.s1` | 학교 자료 › 시수표 | 처음 안내 › 처음이면 이 순서로 줄 › 켜진 기능만 | shared/text/guide.js:315 | shared/feature-guide.js:38 |
| `guide.order.s2` | 자동 생성 | 처음 안내 › 처음이면 이 순서로 줄 › 켜진 기능만 | shared/text/guide.js:316 | shared/feature-guide.js:39 |
| `guide.order.s3` | (필요하면) 명단 → 고정·금지·피하기 | 처음 안내 › 처음이면 이 순서로 줄 › 켜진 기능만 | shared/text/guide.js:317 | shared/feature-guide.js:40 |
| `guide.order.s4` | 시안 저장 → 확정 | 처음 안내 › 처음이면 이 순서로 줄 › 켜진 기능만 | shared/text/guide.js:318 | shared/feature-guide.js:41 |
| `guide.order.s5` | 출력 | 처음 안내 › 처음이면 이 순서로 줄 › 켜진 기능만 | shared/text/guide.js:319 | shared/feature-guide.js:42 |
| `guide.help_gen.title` | 자동 생성 — 시수표를 넣었으면 시안을 만들어요 | 도움말 창 › 화면별 소개 › 자동 생성을 골랐을 때(화면 위에서 걷은 소개 글을 여기서 읽어요) | shared/text/guide.js:323 | web/src/grid/Guide.jsx:112 |
| `guide.welcome.s1` | 학교 자료 › 시수표 — 한 장 올리면 반·선생님·{낱말:교과}(이/가) 같이 들어가요 | 처음 안내 › 환영 창 목록 › 켜진 기능만 | shared/text/guide.js:327 | shared/feature-guide.js:48 |
| `guide.welcome.s2` | 자동 생성 — 시안을 만들어요 | 처음 안내 › 환영 창 목록 › 켜진 기능만 | shared/text/guide.js:328 | shared/feature-guide.js:49 |
| `guide.welcome.s3` | 필요하면 — 명단(선생님 계정)·고정·금지·피하기를 더 넣어요 | 처음 안내 › 환영 창 목록 › 켜진 기능만 | shared/text/guide.js:329 | shared/feature-guide.js:50 |
| `guide.welcome.s4` | 시간표 격자 — 시안을 손보고 확정해요 | 처음 안내 › 환영 창 목록 › 켜진 기능만 | shared/text/guide.js:330 | shared/feature-guide.js:51 |
| `guide.walk_1.title` | 1단계 · 칸에 {낱말:교과} 써서 인쇄하기 | 처음 안내 › 따라 하기 1단계 › 그 단계를 펼칠 때 | shared/text/guide.js:334 | (grep 0건) |
| `guide.walk_1.step1` | 시간표 격자에서 「빠른 시작」 카드에 반 수와 교시 수만 넣으면 빈 시간표가 생겨요. | 처음 안내 › 따라 하기 1단계 › 그 단계를 펼칠 때 | shared/text/guide.js:335 | (grep 0건) |
| `guide.walk_1.step2` | 칸 하나를 눌러 「{낱말:교과} 이름 직접 쓰기」로 {낱말:교과}(을/를) 적어요. 선생님은 비워 둬도 돼요. | 처음 안내 › 따라 하기 1단계 › 그 단계를 펼칠 때 | shared/text/guide.js:336 | (grep 0건) |
| `guide.walk_1.step3` | 「내 시간표」로 가 보고, 인쇄 단추로 종이에 뽑아 봐요. | 처음 안내 › 따라 하기 1단계 › 그 단계를 펼칠 때 | shared/text/guide.js:337 | (grep 0건) |
| `guide.walk_2.title` | 2단계 · 시수표 세어 보고 파일로 내려받기 | 처음 안내 › 따라 하기 2단계 › 그 단계를 펼칠 때 | shared/text/guide.js:341 | (grep 0건) |
| `guide.walk_2.step1` | 학교 자료의 「시수표」 탭에 {낱말:교과}별 주당 시간을 적어요. | 처음 안내 › 따라 하기 2단계 › 그 단계를 펼칠 때 | shared/text/guide.js:342 | (grep 0건) |
| `guide.walk_2.step2` | 시간표 격자로 돌아가 노란 줄(덜 넣은 줄)을 찾아 마저 채워요. | 처음 안내 › 따라 하기 2단계 › 그 단계를 펼칠 때 | shared/text/guide.js:343 | (grep 0건) |
| `guide.walk_2.step3` | 출력 메뉴에서 반 하나를 골라 PDF로 내려받아 열어 봐요. | 처음 안내 › 따라 하기 2단계 › 그 단계를 펼칠 때 | shared/text/guide.js:344 | (grep 0건) |
| `guide.walk_3.title` | 3단계 · 자동 생성과 고정 | 처음 안내 › 따라 하기 3단계 › 그 단계를 펼칠 때 | shared/text/guide.js:348 | (grep 0건) |
| `guide.walk_3.step1` | 자동 생성에서 후보 수를 3으로 두고 눌러 후보를 받아요. | 처음 안내 › 따라 하기 3단계 › 그 단계를 펼칠 때 | shared/text/guide.js:349 | (grep 0건) |
| `guide.walk_3.step2` | 마음에 드는 후보를 시안으로 저장해요. | 처음 안내 › 따라 하기 3단계 › 그 단계를 펼칠 때 | shared/text/guide.js:350 | (grep 0건) |
| `guide.walk_3.step3` | 학교 자료의 「고정·금지·피하기」 탭에서 체육 한 시간을 「수요일 4교시 고정」으로 걸고 다시 돌려 봐요. | 처음 안내 › 따라 하기 3단계 › 그 단계를 펼칠 때 | shared/text/guide.js:351 | (grep 0건) |
| `guide.walk_4.title` | 4단계 · 우리 학교 취향 맞추기 | 처음 안내 › 따라 하기 4단계 › 그 단계를 펼칠 때 | shared/text/guide.js:355 | (grep 0건) |
| `guide.walk_4.step1` | 생성 설정에서 「연속 수업 한도」를 하나 낮추고 다시 돌려 달라진 점을 봐요. | 처음 안내 › 따라 하기 4단계 › 그 단계를 펼칠 때 | shared/text/guide.js:356 | (grep 0건) |
| `guide.walk_4.step2` | 학교 자료의 「규칙 수위」 탭에서 규칙 하나를 「끔」으로 바꾸고 시간표 격자 표시를 봐요. | 처음 안내 › 따라 하기 4단계 › 그 단계를 펼칠 때 | shared/text/guide.js:357 | (grep 0건) |
| `guide.walk_5.title` | 5단계 · 날마다 쓰기({낱말:보결}·{낱말:특별실}·{낱말:근태}) | 처음 안내 › 따라 하기 5단계 › 그 단계를 펼칠 때 | shared/text/guide.js:361 | (grep 0건) |
| `guide.walk_5.step1` | {낱말:보결}의 「올리기」에서 내일 한 시간을 결강으로 올리고 「후보 보기」를 눌러 봐요. | 처음 안내 › 따라 하기 5단계 › 그 단계를 펼칠 때 | shared/text/guide.js:362 | (grep 0건) |
| `guide.walk_5.step2` | 「{낱말:특별실} 예약」의 「빈 교실」에서 내일 날짜와 3교시로 빈 {낱말:특별실}(을/를) 찾아 봐요. | 처음 안내 › 따라 하기 5단계 › 그 단계를 펼칠 때 | shared/text/guide.js:363 | (grep 0건) |
| `guide.walk_5.step3` | {낱말:근태}에서 오늘 근무 한 줄을 넣고 이번 달 합이 바뀌는지 봐요. 세 가지는 서로 무관하니 필요한 것만 하면 돼요. | 처음 안내 › 따라 하기 5단계 › 그 단계를 펼칠 때 | shared/text/guide.js:364 | (grep 0건) |
| `guide.walk_6.title` | 6단계 · 관리(기록·기관 설정) | 처음 안내 › 따라 하기 6단계 › 그 단계를 펼칠 때 | shared/text/guide.js:368 | (grep 0건) |
| `guide.walk_6.step1` | 시간표 격자에서 칸 하나를 고친 뒤 기록을 열어 방금 한 일이 맨 위에 있는지 봐요. | 처음 안내 › 따라 하기 6단계 › 그 단계를 펼칠 때 | shared/text/guide.js:369 | (grep 0건) |
| `guide.walk_6.step2` | 기관 설정에서 {낱말:보결} 「후보 순서」가 우리 학교와 맞는지 읽어 봐요. | 처음 안내 › 따라 하기 6단계 › 그 단계를 펼칠 때 | shared/text/guide.js:370 | (grep 0건) |
| `guide.sample.note` | 처음이라면 연습용 「예시초등학교」(6반)에서 해 보세요. 연습용 예시 학교가 필요하면 담당자에게 요청하세요. 실제 학교 자료는 건드리지 않아요. | 처음 안내 › 따라 하기 창 › 연습 학교를 알릴 때 | shared/text/guide.js:374 | shared/feature-guide.js:63 |
