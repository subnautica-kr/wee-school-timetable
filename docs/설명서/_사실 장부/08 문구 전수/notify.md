# 문구 전수 — notify (21줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `notify.bell.label` | 알림 | 상단 오른쪽 › 종 단추 › 늘 보일 때 | shared/text/notify.js:5 | web/src/admin/Bell.jsx:65 |
| `notify.panel.todo_title` | 할 일 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:9 | web/src/admin/Bell.jsx:71 |
| `notify.panel.news_title` | 소식 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:10 | web/src/admin/Bell.jsx:80 |
| `notify.panel.todo_empty` | 지금 처리할 일이 없어요 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:11 | web/src/admin/Bell.jsx:72 |
| `notify.panel.news_empty` | 새 소식이 없어요 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:12 | web/src/admin/Bell.jsx:88 |
| `notify.panel.read_all` | 모두 읽음으로 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:13 | web/src/admin/Bell.jsx:81 |
| `notify.panel.load_failed` | 알림을 불러오지 못했어요 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:14 | web/src/admin/Bell.jsx:70 |
| `notify.panel.more` | 지난 소식 더 보기 | 상단 오른쪽 › 종 눌러 열린 창 › 열었을 때 | shared/text/notify.js:15 | web/src/admin/Bell.jsx:99 |
| `notify.todo.signup` | 가입 승인 대기 {건수}건 | 상단 오른쪽 › 종 창의 할 일 묶음 › 처리를 기다리는 일이 있을 때 | shared/text/notify.js:19 | server/routes/notifications.js:51 |
| `notify.todo.transfer` | 전출 요청 {건수}건 | 상단 오른쪽 › 종 창의 할 일 묶음 › 처리를 기다리는 일이 있을 때 | shared/text/notify.js:20 | server/routes/notifications.js:52 |
| `notify.feature.new` | 새 기능이 있어요 | 상단 오른쪽 › 종 창의 소식 묶음 › 새 기능이 나온 뒤 아직 안 봤을 때 | shared/text/notify.js:24 | web/src/admin/Bell.jsx:85 |
| `notify.help.button` | 도움·요청 | 상단 오른쪽 › 종 옆 단추 › 늘 보일 때 | shared/text/notify.js:28 | web/src/admin/Bell.jsx:108 |
| `notify.sub.posted` | {이름} 님이 {날짜} 결강 {건수}건을 올렸어요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:32 | server/routes/substitute.js:281 |
| `notify.sub.taken` | {이름} 님이 {날짜} {교시}교시 {반} {낱말:보결}(을/를) 맡았어요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:33 | server/routes/substitute.js:333 · server/routes/substitute.js:335 |
| `notify.sub.cancelled` | {날짜} {교시}교시 {반} {낱말:보결}(이/가) 취소됐어요. 맡았던 분은 안 가도 돼요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:34 | server/routes/substitute.js:387 |
| `notify.sub.assigned` | {날짜} {교시}교시 {반} {낱말:보결}(을/를) 맡으셨어요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:35 | server/routes/substitute.js:329 |
| `notify.sub.released` | {날짜} {교시}교시 {반} {낱말:보결}(을/를) 맡았던 분이 맡기를 풀었어요. 다시 맡을 분을 찾는 중이에요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:36 | server/routes/substitute.js:370 |
| `notify.sub.moved` | {날짜} {교시}교시 {반} {낱말:보결}(이/가) 다른 선생님께 넘어갔어요. 안 가도 돼요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:37 | server/routes/substitute.js:331 |
| `notify.sub.unassigned` | {날짜} {교시}교시 {반} {낱말:보결} 맡기가 풀렸어요. 안 가도 돼요 | 상단 오른쪽 › 종 창의 소식 묶음 › 보결에 일이 생겼을 때 | shared/text/notify.js:38 | server/routes/substitute.js:372 |
| `notify.err.bad_input` | 입력을 확인해 주세요 | 종 창 › 읽음 표시 › 서버가 거절할 때 | shared/text/notify.js:42 | server/routes/notifications.js:29 · server/routes/notifications.js:64 |
| `notify.err.not_found` | 알림을 찾지 못했어요 | 종 창 › 읽음 표시 › 서버가 거절할 때 | shared/text/notify.js:43 | server/routes/notifications.js:73 |
