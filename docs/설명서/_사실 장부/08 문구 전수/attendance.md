# 문구 전수 — attendance (39줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `attendance.bar.month` | 달 | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:5 | server/routes/attendance.js:19 · web/src/attendance/Attendance.jsx:82 |
| `attendance.bar.closed` | 마감됨 | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:6 | web/src/attendance/Attendance.jsx:83 |
| `attendance.bar.open` | 열림 | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:7 | web/src/attendance/Attendance.jsx:83 |
| `attendance.bar.unclose` | 마감 풀기 | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:8 | web/src/attendance/Attendance.jsx:85 |
| `attendance.bar.close_month` | 이 달 마감 | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:9 | web/src/attendance/Attendance.jsx:86 |
| `attendance.bar.warn_saved` | {목록} (저장됨) | 근태 화면 › 달 고르기 줄 › 화면을 열었을 때 | shared/text/attendance.js:10 | web/src/attendance/Attendance.jsx:90 |
| `attendance.form.date` | 날짜 | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:14 | server/fail.js:28 · server/routes/attendance.js:19 · web/src/attendance/Attendance.jsx:93 외 2 |
| `attendance.form.hours` | 시간 | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:15 | server/routes/attendance.js:19 · web/src/attendance/Attendance.jsx:94 · web/src/attendance/Attendance.jsx:103 외 1 |
| `attendance.form.subject` | 한 {낱말:교과} | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:16 | server/routes/attendance.js:19 · web/src/attendance/Attendance.jsx:95 · web/src/attendance/Attendance.jsx:125 |
| `attendance.form.memo` | 메모(암호화 저장) | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:17 | server/routes/attendance.js:19 · web/src/attendance/Attendance.jsx:96 · web/src/attendance/Attendance.jsx:126 |
| `attendance.form.save` | 저장 | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:18 | web/src/attendance/Attendance.jsx:98 |
| `attendance.form.who` | 누구 {낱말:근태} | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:19 | web/src/attendance/Attendance.jsx:97 |
| `attendance.form.who_me` | 나 | 근태 화면 › 근무 적는 줄 › 내 근무를 적을 때 | shared/text/attendance.js:20 | web/src/attendance/Attendance.jsx:97 |
| `attendance.table.th_person` | 사람 | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:24 | web/src/attendance/Attendance.jsx:103 |
| `attendance.table.th_subject` | {낱말:교과} | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:25 | web/src/attendance/Attendance.jsx:103 |
| `attendance.table.th_memo` | 메모 | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:26 | web/src/attendance/Attendance.jsx:103 |
| `attendance.table.edit` | 고치기 | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:27 | web/src/attendance/Attendance.jsx:109 |
| `attendance.table.delete` | 지우기 | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:28 | web/src/attendance/Attendance.jsx:109 |
| `attendance.table.delete_ask` | 이 줄을 지울까요? 적어 둔 시간·메모가 사라지고 되살릴 수 없어요. | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:29 | web/src/attendance/Attendance.jsx:109 |
| `attendance.table.empty` | 이 달에 적은 근무가 아직 없어요. | 근태 화면 › 적은 줄 표 › 이 달 줄을 볼 때 | shared/text/attendance.js:30 | web/src/attendance/Attendance.jsx:101 |
| `attendance.edit.title` | 근무 줄 고치기 | 근태 화면 › 줄의 고치기 창 › 관리자가 남의 줄을 고칠 때 | shared/text/attendance.js:34 | web/src/attendance/Attendance.jsx:120 |
| `attendance.edit.save` | 고쳐 저장 | 근태 화면 › 줄의 고치기 창 › 관리자가 남의 줄을 고칠 때 | shared/text/attendance.js:35 | web/src/attendance/Attendance.jsx:128 |
| `attendance.edit.cancel` | 닫기 | 근태 화면 › 줄의 고치기 창 › 관리자가 남의 줄을 고칠 때 | shared/text/attendance.js:36 | web/src/attendance/Attendance.jsx:129 |
| `attendance.edit.done` | 고쳤어요 | 근태 화면 › 줄의 고치기 창 › 관리자가 남의 줄을 고칠 때 | shared/text/attendance.js:37 | web/src/attendance/Attendance.jsx:128 |
| `attendance.sum.title` | 이 달 근무시간 | 근태 화면 › 이 달 집계 › 사람별 근무시간을 볼 때 | shared/text/attendance.js:41 | web/src/attendance/Attendance.jsx:116 |
| `attendance.sum.person` | {이름} — {시간}시간 ({일수}일) | 근태 화면 › 이 달 집계 › 사람별 근무시간을 볼 때 | shared/text/attendance.js:42 | web/src/attendance/Attendance.jsx:117 |
| `attendance.err.hours_range` | 0시간보다 크고 하루 {최대}시간 이하로 적어 주세요 | 근태 화면 › 저장 단추 › 서버가 거절할 때 | shared/text/attendance.js:46 | server/fail.js:28 · server/routes/attendance.js:17 |
| `attendance.err.same_day` | 이미 적은 날이에요 — 바꿀까요? | 근태 화면 › 저장 단추 › 서버가 거절할 때 | shared/text/attendance.js:47 | server/routes/attendance.js:138 · server/routes/attendance.js:180 |
| `attendance.dup.title` | 이미 적은 날이에요 | 근태 화면 › 같은 날 확인 창 › 이미 적은 날을 다시 저장할 때 | shared/text/attendance.js:51 | web/src/attendance/askPick.js:4 |
| `attendance.dup.body` | {날짜}에 이미 {시간}시간을 적었어요. 바꿀까요? 적어 둔 {낱말:교과}·메모도 새 값으로 바뀌어요. | 근태 화면 › 같은 날 확인 창 › 이미 적은 날을 다시 저장할 때 | shared/text/attendance.js:52 | web/src/attendance/askPick.js:4 |
| `attendance.dup.replace` | 바꾸기 | 근태 화면 › 같은 날 확인 창 › 이미 적은 날을 다시 저장할 때 | shared/text/attendance.js:53 | web/src/attendance/askPick.js:4 |
| `attendance.dup.cancel` | 그대로 두기 | 근태 화면 › 같은 날 확인 창 › 이미 적은 날을 다시 저장할 때 | shared/text/attendance.js:54 | web/src/attendance/askPick.js:4 |
| `attendance.done.saved` | 저장했어요 | 근태 화면 › 저장 단추 아래 › 저장이 끝났을 때 | shared/text/attendance.js:58 | web/src/attendance/Attendance.jsx:98 |
| `attendance.closed.title` | 마감된 달이에요 | 근태 화면 › 마감된 달 확인 창 › 마감한 달을 고칠 때 | shared/text/attendance.js:34 | web/src/attendance/askPick.js:7 |
| `attendance.closed.body` | 이미 마감한 달의 {낱말:근태}(을/를) 고쳐요. 그래도 저장할까요? | 근태 화면 › 마감된 달 확인 창 › 마감한 달을 고칠 때 | shared/text/attendance.js:52 | web/src/attendance/askPick.js:7 |
| `attendance.closed.save_anyway` | 그래도 저장 | 근태 화면 › 마감된 달 확인 창 › 마감한 달을 고칠 때 | shared/text/attendance.js:64 | web/src/attendance/askPick.js:7 · web/src/attendance/askPick.js:8 |
| `attendance.closed.cancel` | 취소 | 근태 화면 › 마감된 달 확인 창 › 마감한 달을 고칠 때 | shared/text/attendance.js:36 | web/src/attendance/askPick.js:7 · web/src/attendance/askPick.js:8 |
| `attendance.recheck.title` | 한 번 더 확인해 주세요 | 근태 화면 › 확인 창 › 마감 말고 다른 규칙에 걸려 한 번 더 물을 때 | shared/text/attendance.js:69 | web/src/attendance/askPick.js:8 |
| `attendance.recheck.body` | 아래 내용에 걸려서 저장 전에 한 번 물어요. 그래도 저장할까요? | 근태 화면 › 확인 창 › 마감 말고 다른 규칙에 걸려 한 번 더 물을 때 | shared/text/attendance.js:70 | web/src/attendance/askPick.js:8 |
