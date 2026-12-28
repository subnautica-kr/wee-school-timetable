# 문구 전수 — roster (503줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `roster.col.name` | 이름 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:5 | web/src/admin/Roster.jsx:277 |
| `roster.col.birth` | 생년월일 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:6 | web/src/admin/Roster.jsx:277 |
| `roster.col.login_id` | 아이디 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:7 | web/src/admin/AccountLink.jsx:211 |
| `roster.col.classes` | 반 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:8 | web/src/admin/Roster.jsx:270 · web/src/admin/Roster.jsx:277 |
| `roster.col.role` | 권한 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:9 | web/src/admin/Roster.jsx:277 |
| `roster.col.status` | 재직 상태 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:10 | web/src/admin/Roster.jsx:277 |
| `roster.col.last` | 마지막 로그인 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:11 | web/src/admin/Roster.jsx:270 · web/src/admin/Roster.jsx:277 |
| `roster.col.no_account` | — | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:12 | web/src/admin/Roster.jsx:208 · web/src/admin/Roster.jsx:284 |
| `roster.col.gather` | {낱말:교과}별로 따로 모으기 | 명단 탭 › 표 머리 · 카드 › 늘 | shared/text/roster.js:13 | web/src/admin/Roster.jsx:277 |
| `roster.gather_ui.switch` | {낱말:교과}별로 따로 모으기 | 명단 탭 › 선생님 줄 › 「교과별로 따로 모으기」 스위치(낱개 모으기를 켠 학교에만 · T-1400w) | shared/text/roster.js:17 | web/src/admin/Roster.jsx:210 · web/src/admin/Roster.jsx:271 |
| `roster.gather_ui.hint` | 켜면 이 선생님의 낱개를 {낱말:교과}마다 따로 한 요일에 모아요. 끄면 {낱말:교과}와 상관없이 한 요일에 모아요. | 명단 탭 › 선생님 줄 › 「교과별로 따로 모으기」 스위치(낱개 모으기를 켠 학교에만 · T-1400w) | shared/text/roster.js:18 | web/src/admin/Roster.jsx:210 |
| `roster.add.name` | 이름 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:22 | web/src/admin/Roster.jsx:332 |
| `roster.add.birth` | 생년월일(선택 · 2001-03-05 꼴) | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:23 | web/src/admin/Roster.jsx:333 |
| `roster.add.login_id` | 아이디(비우면 계정 없는 줄) | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:24 | web/src/admin/Roster.jsx:334 |
| `roster.add.role` | 권한 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:25 | web/src/admin/Roster.jsx:335 |
| `roster.add.duty` | 담당 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:26 | web/src/admin/Roster.jsx:336 |
| `roster.add.submit` | 명단에 넣기 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:27 | web/src/admin/Roster.jsx:337 |
| `roster.add.open` | 한 명 넣기 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:28 | web/src/admin/Roster.jsx:238 |
| `roster.add.title` | 한 명 넣기 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:29 | web/src/admin/Roster.jsx:328 |
| `roster.add.dup` | 이미 쓰는 아이디예요. 다른 아이디를 적어 주세요 | 명단 탭 › 명단에 넣기 칸 › 줄을 새로 넣을 때(Enter 로도 넣어요) | shared/text/roster.js:30 | (grep 0건) |
| `roster.head.title` | 명단 ({수}명) | 명단 탭 › 맨 위 제목 · 담임 빠짐 안내 › 늘 | shared/text/roster.js:34 | web/src/admin/Roster.jsx:226 |
| `roster.head.gap` | 담임이 빠진 곳이 있어요 | 명단 탭 › 맨 위 제목 · 담임 빠짐 안내 › 늘 | shared/text/roster.js:35 | web/src/admin/Roster.jsx:245 |
| `roster.head.no_class` | 맡은 반이 없는 담임 선생님: {이름} | 명단 탭 › 맨 위 제목 · 담임 빠짐 안내 › 늘 | shared/text/roster.js:36 | web/src/admin/Roster.jsx:246 |
| `roster.head.no_teacher` | 담임이 안 붙은 반: {반} | 명단 탭 › 맨 위 제목 · 담임 빠짐 안내 › 늘 | shared/text/roster.js:37 | web/src/admin/Roster.jsx:247 |
| `roster.bulk.picked` | {수}줄 골랐어요 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:41 | web/src/admin/Roster.jsx:252 |
| `roster.bulk.status` | 바꿀 재직 상태 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:42 | web/src/admin/Roster.jsx:253 |
| `roster.bulk.apply` | 한 번에 바꾸기 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:43 | web/src/admin/Roster.jsx:148 · web/src/admin/Roster.jsx:254 |
| `roster.bulk.clear` | 고른 것 비우기 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:44 | web/src/admin/Roster.jsx:255 |
| `roster.bulk.apply_ask` | {수}줄의 재직 상태를 「{상태}」(으)로 바꿀까요? | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:45 | web/src/admin/Roster.jsx:148 |
| `roster.bulk.pick_all` | 모두 고르기 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:46 | web/src/admin/Roster.jsx:277 |
| `roster.bulk.done` | {수}줄의 재직 상태를 바꿨어요 | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:47 | web/src/admin/Roster.jsx:233 |
| `roster.bulk.failed` | 못 바꾼 줄 {수} | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:48 | web/src/admin/Roster.jsx:233 |
| `roster.bulk.vacated` | 맡은 담임 {담임}건·수업 {수업}건의 담당이 비었어요. 시수표·시간표 칸은 그대로 남아요. | 명단 탭 › 여러 줄 고르기 막대 › 줄을 하나 이상 골랐을 때 | shared/text/roster.js:49 | web/src/admin/Roster.jsx:228 |
| `roster.row.reset` | 비밀번호 초기화 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:53 | web/src/admin/rowMenu.js:6 |
| `roster.row.reset_ask` | 「{이름}」님의 비밀번호를 초기화할까요? 임시 비밀번호가 새로 만들어지고, 지금 쓰던 비밀번호는 못 써요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:54 | web/src/admin/Roster.jsx:32 |
| `roster.row.reset_yes` | 초기화 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:55 | web/src/admin/Roster.jsx:178 |
| `roster.row.delete` | 지우기 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:56 | web/src/admin/rowMenu.js:7 |
| `roster.row.status_pick` | 재직 상태 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:57 | web/src/admin/Roster.jsx:202 |
| `roster.row.change_ask_retired` | 「{이름}」님을 퇴직으로 바꿀까요? 계정 연결이 끊겨요. 나중에 재직으로 되돌려도 연결은 다시 이어야 해요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:58 | (grep 0건) |
| `roster.row.change_ask_retired_self` | 「{이름}」님은 지금 로그인한 본인이에요. 퇴직으로 바꾸면 계정 연결이 끊어지고 로그인이 풀려요. 나중에 재직으로 되돌려도 연결은 다시 이어야 해요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:59 | (grep 0건) |
| `roster.row.change_ask_transferred` | 「{이름}」님을 전출로 바꿀까요? 로그인이 풀려요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:60 | (grep 0건) |
| `roster.row.change_ask_transferred_self` | 「{이름}」님은 지금 로그인한 본인이에요. 전출로 바꾸면 로그인이 풀려요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:61 | (grep 0건) |
| `roster.row.change_ask_demote` | 「{이름}」님의 권한을 내릴까요? 로그인이 풀려요. 다시 로그인하면 바뀐 권한으로 들어가요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:62 | (grep 0건) |
| `roster.row.change_ask_demote_self` | 「{이름}」님은 지금 로그인한 본인이에요. 권한을 내리면 로그인이 풀리고, 스스로는 되돌릴 수 없어요. | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:63 | (grep 0건) |
| `roster.row.change_ask_yes` | 바꾸기 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:64 | web/src/admin/Roster.jsx:199 |
| `roster.row.more` | 더 보기 | 명단 탭 › 줄 오른쪽 단추 › 늘 | shared/text/roster.js:65 | web/src/admin/Roster.jsx:185 |
| `roster.del.title` | 「{이름}」 지우기 | 명단 탭 › 줄 지우기 확인창 › 지우기를 눌렀을 때 | shared/text/roster.js:69 | web/src/admin/Roster.jsx:172 |
| `roster.del.yes` | 지우기 | 명단 탭 › 줄 지우기 확인창 › 지우기를 눌렀을 때 | shared/text/roster.js:70 | web/src/admin/Roster.jsx:172 |
| `roster.del.lead` | 명단에서 이 줄을 지워요. 시수표·시간표에 적힌 자리는 비워지고 담임 지정도 풀려요. 연결된 계정이 있으면 연결이 해제돼요. 보관함에서 되살릴 수 있어요. | 명단 탭 › 줄 지우기 확인창 › 지우기를 눌렀을 때 | shared/text/roster.js:71 | web/src/admin/Roster.jsx:173 |
| `roster.del.has_duty` | 퇴직으로 바꾸면 시간표가 그대로 남아요. | 명단 탭 › 줄 지우기 확인창 › 지우기를 눌렀을 때 | shared/text/roster.js:72 | web/src/admin/Roster.jsx:173 |
| `roster.temp.title` | 임시 비밀번호(한 번만 보여요) | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:76 | web/src/admin/Roster.jsx:318 |
| `roster.temp.login` | 아이디 {아이디} | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:77 | web/src/admin/Roster.jsx:320 |
| `roster.temp.pw` | 임시 비밀번호 {비밀번호} | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:78 | web/src/admin/Roster.jsx:321 |
| `roster.temp.warn` | 닫으면 다시 볼 수 없어요. 선생님께 전한 뒤 닫으세요. 처음 로그인할 때 비밀번호를 바꿔요. | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:79 | web/src/admin/Roster.jsx:322 |
| `roster.temp.download` | 이번 목록 내려받기(CSV · 엑셀로 열려요) | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:80 | web/src/admin/Roster.jsx:323 |
| `roster.temp.file` | 아이디·임시 비밀번호.csv | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:81 | web/src/admin/Roster.jsx:323 |
| `roster.temp.close` | 닫기 | 명단 탭 › 임시 비밀번호 창 › 계정을 만들거나 초기화한 직후 | shared/text/roster.js:82 | web/src/admin/Roster.jsx:324 |
| `roster.account.col` | 계정 | 명단 탭 › 표 머리의 계정 열 › 계정을 하나 이상 연결한 학교 | shared/text/roster.js:86 | web/src/admin/Roster.jsx:270 · web/src/admin/Roster.jsx:277 |
| `roster.link.menu` | 계정 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:90 | web/src/admin/rowMenu.js:4 |
| `roster.link.done_reload_failed` | 연결은 됐어요. 다만 명단을 다시 읽지 못했어요. 화면을 새로 고쳐 주세요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:91 | web/src/admin/AccountLink.jsx:35 · web/src/admin/AccountLink.jsx:254 |
| `roster.link.title` | {이름} 선생님 계정 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:92 | web/src/T.jsx:7 · web/src/admin/AccountLink.jsx:97 |
| `roster.link.lead` | {이름} 선생님의 계정을 연결하면 선생님이 직접 로그인해서 언제든 자기 시간표를 볼 수 있어요. 연결하지 않아도 시간표를 짜는 데는 상관없어요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:93 | web/src/admin/AccountLink.jsx:101 |
| `roster.link.tab_invite` | 초대 코드 발급 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:94 | web/src/admin/AccountLink.jsx:103 |
| `roster.link.tab_id` | 아이디로 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:95 | web/src/admin/AccountLink.jsx:104 |
| `roster.link.tab_make` | 계정 만들어 주기 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:96 | web/src/admin/AccountLink.jsx:105 |
| `roster.link.invite_hint` | 코드를 만들어 선생님께 전해 주세요. 선생님이 가입하거나 로그인할 때 넣으면 이 줄에 바로 연결돼요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:97 | web/src/admin/AccountLink.jsx:109 |
| `roster.link.invite_submit` | 초대 코드 발급 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:98 | web/src/admin/AccountLink.jsx:120 |
| `roster.link.invite_again` | 재발급 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:99 | web/src/admin/AccountLink.jsx:121 · web/src/admin/AccountLink.jsx:125 |
| `roster.link.invite_again_warn` | 앞 코드는 못 쓰게 돼요 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:100 | web/src/admin/AccountLink.jsx:124 |
| `roster.link.invite_done` | {이름} 선생님 초대 코드 {코드} · 선생님이 이 코드로 가입하거나 로그인하면 바로 연결돼요. {날짜}까지 쓸 수 있어요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:101 | web/src/admin/AccountLink.jsx:112 |
| `roster.link.copy` | 복사 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:102 | web/src/admin/AccountLink.jsx:114 |
| `roster.link.copied` | 복사했어요 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:103 | web/src/admin/AccountLink.jsx:114 |
| `roster.link.copy_blocked` | 이 브라우저에서는 복사가 막혔어요. 코드 {코드} 를 직접 옮겨 적어 주세요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:104 | web/src/admin/AccountLink.jsx:116 |
| `roster.link.close` | 닫기 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:105 | web/src/admin/AccountLink.jsx:151 |
| `roster.link.id_hint` | 선생님이 가입할 때 정한 아이디를 그대로 입력하세요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:106 | web/src/admin/AccountLink.jsx:133 |
| `roster.link.id_label` | 아이디 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:107 | web/src/admin/AccountLink.jsx:134 · web/src/admin/AccountLink.jsx:145 |
| `roster.link.id_submit` | 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:108 | web/src/admin/AccountLink.jsx:137 |
| `roster.link.make_hint` | 선생님이 쓸 아이디를 정하면 임시 비밀번호가 만들어져요. 처음 로그인할 때 비밀번호를 바꿔요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:109 | web/src/admin/AccountLink.jsx:144 |
| `roster.link.make_submit` | 계정 만들기 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:110 | web/src/admin/AccountLink.jsx:146 |
| `roster.link.done` | {이름} 선생님 계정(아이디 {아이디})이 명단에 연결됐어요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:111 | (grep 0건) |
| `roster.link.concurrent` | 겸임으로 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:112 | web/src/admin/AccountLink.jsx:135 |
| `roster.link.concurrent_hint` | 본 소속 학교는 그대로 두고, 이 학교 명단에도 함께 연결해요. 상대 학교의 승인은 필요 없어요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:113 | web/src/admin/AccountLink.jsx:135 |
| `roster.link.until_label` | 겸임 기한 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:114 | web/src/admin/AccountLink.jsx:136 |
| `roster.link.until_hint` | 비워 두면 그 학년도 2월 말일까지예요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:115 | web/src/admin/AccountLink.jsx:136 |
| `roster.link.done_concurrent` | {이름} 선생님 계정이 겸임으로 연결됐어요. 겸임 기한은 {기한}까지예요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:116 | web/src/admin/AccountLink.jsx:73 |
| `roster.link.done_requested` | 연결 요청을 보냈어요. 본인이 받아들이면 연결돼요. | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:117 | web/src/admin/AccountLink.jsx:72 |
| `roster.link.warn_title` | 연결하기 전에 확인해 주세요 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:118 | web/src/admin/AccountLink.jsx:38 |
| `roster.link.force` | 그래도 연결 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:119 | web/src/admin/AccountLink.jsx:46 |
| `roster.link.cancel` | 그만두기 | 명단 탭 › 줄 단추 「계정 연결」 창 › 계정 연결을 눌렀을 때 | shared/text/roster.js:120 | web/src/admin/AccountLink.jsx:45 |
| `roster.link_wait.head` | 연결 요청 보냄 {수} | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:124 | web/src/admin/AccountLink.jsx:168 |
| `roster.link_wait.lead` | 계정 주인이 받아들이면 줄에 연결돼요. 받아들이기 전에는 이름이 보이지 않아요. | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:125 | web/src/admin/AccountLink.jsx:169 |
| `roster.link_wait.sent` | 요청 보냄 | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:126 | web/src/admin/AccountLink.jsx:175 |
| `roster.link_wait.stale` | 오래됨 | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:127 | web/src/admin/AccountLink.jsx:177 |
| `roster.link_wait.withdraw` | 거두기 | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:128 | web/src/admin/AccountLink.jsx:179 |
| `roster.link_wait.withdrawn` | 연결 요청을 거뒀어요. | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:129 | web/src/admin/AccountLink.jsx:164 |
| `roster.link_wait.concurrent` | 겸임 | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:130 | web/src/admin/AccountLink.jsx:176 |
| `roster.link_wait.line` | {이름} 줄 | 명단 탭 › 연결 요청 상자와 줄 옆 표시 › 보낸 연결 요청에 본인이 아직 답하지 않았을 때 | shared/text/roster.js:131 | web/src/admin/AccountLink.jsx:174 |
| `roster.concurrent_ui.badge` | 겸임 · ~{기한} | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:135 | web/src/admin/Roster.jsx:206 |
| `roster.concurrent_ui.badge_open` | 겸임 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:136 | web/src/admin/Roster.jsx:206 |
| `roster.concurrent_ui.edit` | 기한 바꾸기 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:137 | web/src/admin/rowMenu.js:5 |
| `roster.concurrent_ui.title` | {이름} 선생님 겸임 기한 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:138 | web/src/admin/AccountLink.jsx:260 |
| `roster.concurrent_ui.lead` | 겸임 기한이 지나면 이 학교와의 연결이 저절로 풀려요. 더 이어 가려면 기한을 늘려 주세요. | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:139 | web/src/admin/AccountLink.jsx:262 |
| `roster.concurrent_ui.label` | 새 겸임 기한 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:140 | web/src/admin/AccountLink.jsx:264 |
| `roster.concurrent_ui.save` | 기한 저장 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:141 | web/src/admin/AccountLink.jsx:267 |
| `roster.concurrent_ui.cancel` | 그만두기 | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:142 | web/src/admin/AccountLink.jsx:266 |
| `roster.concurrent_ui.done` | {이름} 선생님의 겸임 기한을 {기한}까지로 바꿨어요. | 명단 탭 › 계정 칸 › 겸임 줄의 겸임 표시와 「기한 바꾸기」 창 | shared/text/roster.js:143 | web/src/admin/AccountLink.jsx:255 |
| `roster.unlink.menu` | 연결 해제 | 명단 탭 › 줄 단추 「연결 해제」 확인창 › 연결 해제를 눌렀을 때 | shared/text/roster.js:147 | web/src/admin/rowMenu.js:4 |
| `roster.unlink.title` | {이름} 선생님 연결 해제 | 명단 탭 › 줄 단추 「연결 해제」 확인창 › 연결 해제를 눌렀을 때 | shared/text/roster.js:148 | web/src/admin/Roster.jsx:305 |
| `roster.unlink.lead` | 연결을 해제하면 {이름} 선생님은 이 학교 시간표를 못 봐요. 명단 줄과 시간표는 그대로 남고, 계정은 「연결 안 된 계정」에 남아 다시 연결할 수 있어요. | 명단 탭 › 줄 단추 「연결 해제」 확인창 › 연결 해제를 눌렀을 때 | shared/text/roster.js:149 | web/src/admin/Roster.jsx:309 |
| `roster.unlink.yes` | 연결 해제 | 명단 탭 › 줄 단추 「연결 해제」 확인창 › 연결 해제를 눌렀을 때 | shared/text/roster.js:150 | web/src/admin/Roster.jsx:312 |
| `roster.unlink.no` | 그만두기 | 명단 탭 › 줄 단추 「연결 해제」 확인창 › 연결 해제를 눌렀을 때 | shared/text/roster.js:151 | web/src/admin/Roster.jsx:311 |
| `roster.pool.head` | 연결 안 된 계정 {수} | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:155 | web/src/admin/AccountLink.jsx:205 |
| `roster.pool.lead` | 우리 학교 계정이지만 명단의 누구와도 연결되지 않았어요. 명단에 연결하거나 학교에서 내보내세요. 30일 동안 그대로면 자동으로 내보내요. | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:156 | web/src/admin/AccountLink.jsx:208 |
| `roster.pool.from` | {이름} 줄에서 해제됨 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:157 | web/src/admin/AccountLink.jsx:213 |
| `roster.pool.expire` | {날짜}에 자동으로 내보내요(앞으로 {일}일) | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:158 | web/src/admin/AccountLink.jsx:10 |
| `roster.pool.expire_none` | 내보낼 날짜가 없어요 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:159 | web/src/admin/AccountLink.jsx:10 |
| `roster.pool.pick_line` | 연결할 명단 줄 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:160 | web/src/admin/AccountLink.jsx:216 |
| `roster.pool.link` | 명단에 연결 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:161 | web/src/admin/AccountLink.jsx:218 |
| `roster.pool.release` | 학교에서 내보내기 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:162 | web/src/admin/AccountLink.jsx:219 |
| `roster.pool.release_title` | {이름} 학교에서 내보내기 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:163 | web/src/admin/AccountLink.jsx:227 |
| `roster.pool.release_lead` | {이름}(아이디 {아이디}) 계정을 우리 학교에서 내보내요. 계정은 지워지지 않고, 아이디로 다시 연결할 수 있어요. | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:164 | web/src/admin/AccountLink.jsx:230 |
| `roster.pool.release_yes` | 내보내기 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:165 | web/src/admin/AccountLink.jsx:233 |
| `roster.pool.release_no` | 그만두기 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:166 | web/src/admin/AccountLink.jsx:232 |
| `roster.pool.no_line` | 연결할 수 있는 빈 명단 줄이 없어요 | 명단 탭 › 표 아래 접힌 줄 「연결 안 된 계정」 › 연결 해제된 계정이 있을 때 | shared/text/roster.js:167 | web/src/admin/AccountLink.jsx:216 |
| `roster.moved.unlinked` | {이름} 선생님 줄을 지웠어요. 연결돼 있던 계정은 「연결 안 된 계정」으로 갔어요. 되살리면 줄만 돌아오고 연결은 거기서 다시 해요. | 명단 탭 › 줄 지우기를 마친 뒤 알림 › 계정이 연결돼 있던 줄을 지웠을 때 | shared/text/roster.js:171 | web/src/admin/Roster.jsx:230 |
| `roster.contact.nudge` | 연락처(내선 번호나 메신저 이름)를 적어 두면 승인을 기다리는 선생님 화면에 보여요. 비워 둬도 돼요. | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:175 | web/src/admin/ContactNudge.jsx:32 |
| `roster.contact.label` | 연락처 | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:176 | web/src/admin/ContactNudge.jsx:33 · web/src/settings/OrgConfig.jsx:93 |
| `roster.contact.save` | 저장 | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:177 | web/src/admin/ContactNudge.jsx:37 |
| `roster.contact.later` | 나중에 | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:178 | web/src/admin/ContactNudge.jsx:38 |
| `roster.contact.saved` | 연락처를 저장했어요. | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:179 | web/src/admin/ContactNudge.jsx:25 |
| `roster.contact.saved_close` | 닫기 | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:180 | web/src/admin/ContactNudge.jsx:25 |
| `roster.contact.odd` | 숫자나 @ 가 없어요. 연락처가 맞나요? 맞으면 한 번 더 눌러 저장하세요. | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:181 | web/src/admin/ContactNudge.jsx:34 |
| `roster.contact.save_anyway` | 그대로 저장 | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:182 | web/src/admin/ContactNudge.jsx:37 |
| `roster.contact.setting_hint` | 승인을 기다리는 선생님 화면에 보이는 글이에요. 비워 두면 안 보여요. | 명단 탭 › 알림 한 줄 › 이 학교에서 처음 초대 코드를 냈을 때(한 번만) | shared/text/roster.js:183 | web/src/settings/OrgConfig.jsx:93 |
| `roster.excel.sheet` | 명단 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:187 | server/export/import.js:168 |
| `roster.excel.name` | 이름 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:188 | (grep 0건) |
| `roster.excel.duty` | 담당 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:189 | (grep 0건) |
| `roster.excel.birth` | 생년월일(선택 · 2001-03-05 꼴) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:190 | (grep 0건) |
| `roster.excel.login` | 아이디(선택 · 있는 계정이면 연결) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:191 | (grep 0건) |
| `roster.excel.file` | 명단.xlsx | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:192 | web/src/admin/RosterExcel.jsx:38 |
| `roster.excel.help` | 이름만 꼭 채우면 돼요. 아이디를 적으면 그 계정과 이어 주고, 담임 반을 적으면 그 반 담임으로 세워 줘요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:193 | server/export/import.js:169 |
| `roster.excel.name_note` | 꼭 채울 칸이에요. 40자까지 적어요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:194 | (grep 0건) |
| `roster.excel.duty_note` | 목록에서 고르거나 직접 적어요. 비워도 돼요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:195 | (grep 0건) |
| `roster.excel.homeroom` | 담임 반(선택 · 3-1 꼴 · 쉼표로 여러 반) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:196 | (grep 0건) |
| `roster.excel.homeroom_head` | 담임 반 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:197 | (grep 0건) |
| `roster.excel.homeroom_note` | 선택 · 3-1 꼴로 적고, 여러 반이면 쉼표로 나눠요(5-1, 6-1). 비우면 담임을 안 바꿔요. 이미 담임이 있는 반을 적으면 이 줄로 바뀌어요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:198 | (grep 0건) |
| `roster.excel.birth_head` | 생년월일 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:199 | (grep 0건) |
| `roster.excel.birth_note` | 선택 · 2001-03-05 꼴로 적어요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:200 | (grep 0건) |
| `roster.excel.login_head` | 아이디 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:201 | (grep 0건) |
| `roster.excel.login_note` | 선택 · 이미 있는 계정의 아이디를 적으면 이 줄과 이어요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:202 | (grep 0건) |
| `roster.excel.gather` | {낱말:교과}별로 따로 모으기(선택 · ○ 면 켬) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:203 | (grep 0건) |
| `roster.excel.gather_head` | {낱말:교과}별로 따로 모으기 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:204 | (grep 0건) |
| `roster.excel.gather_note` | 선택 · ○ 를 적으면 이 선생님은 낱개를 {낱말:교과}마다 따로 한 요일에 모아요. 비우면 {낱말:교과}와 상관없이 선생님 한 사람 단위로 모아요. 낱개 모으기를 켠 학교에만 이 열이 나와요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:205 | (grep 0건) |
| `roster.excel.help_gen` | 선생님마다 다르게 하고 싶으면 열을 더해 적어요(열 이름 그대로) — 「연속수업 한도」 · 「하루 수업 상한」 · 「요일 배치」(분산 또는 몰기) · 「하루 한 학년·{낱말:교과}」(○ 켬 · × 끔) · 「교사 티어」. 비우면 학교 기본을 따라요. 열이 없는 파일은 이 값들을 안 건드려요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:206 | server/export/import.js:169 |
| `roster.excel.gen_consec` | 연속수업 한도(선택 · 1 이상 정수) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:207 | (grep 0건) |
| `roster.excel.gen_per_day` | 하루 수업 상한(선택 · 1 이상 정수) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:208 | (grep 0건) |
| `roster.excel.gen_day_mode` | 요일 배치(선택 · 분산 또는 몰기) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:209 | (grep 0건) |
| `roster.excel.gen_one_subject` | 하루 한 학년·{낱말:교과}(선택 · ○ 켬 · × 끔) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:210 | (grep 0건) |
| `roster.excel.gen_consec_head` | 연속수업 한도 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:211 | (grep 0건) |
| `roster.excel.gen_consec_note` | 선택 · 이 선생님이 이어서 할 수 있는 수업 수(1 이상 정수). 비우면 학교 기본을 따라요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:212 | (grep 0건) |
| `roster.excel.gen_per_day_head` | 하루 수업 상한 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:213 | (grep 0건) |
| `roster.excel.gen_per_day_note` | 선택 · 이 선생님의 하루 수업 수 상한(1 이상 정수). 비우면 학교 기본을 따라요. 요일 배치가 「몰기」일 때만 쓰여요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:214 | (grep 0건) |
| `roster.excel.gen_day_mode_head` | 요일 배치 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:215 | (grep 0건) |
| `roster.excel.gen_day_mode_note` | 선택 · 분산 또는 몰기. 비우면 학교 기본을 따라요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:216 | (grep 0건) |
| `roster.excel.gen_one_subject_head` | 하루 한 학년·{낱말:교과} | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:217 | (grep 0건) |
| `roster.excel.gen_one_subject_note` | 선택 · ○ 를 적으면 이 선생님만 켜고, × 를 적으면 이 선생님만 꺼요. 비우면 학교 기본을 따라요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:218 | (grep 0건) |
| `roster.excel.tier` | 교사 티어(선택 · 1·2·3) | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:219 | (grep 0건) |
| `roster.excel.tier_head` | 교사 티어 | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:220 | (grep 0건) |
| `roster.excel.tier_note` | 선택 · 1·2·3 중 하나. 비우면 미정이에요. 값이 하나라도 있는 학교의 파일에만 이 열이 나와요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:221 | (grep 0건) |
| `roster.excel.undo_note` | 되돌리기는 줄의 값(이름·담당·생년월일)과 담임 반만 되돌려요. 그사이 된 계정 연결은 그대로예요. | 명단 탭 › 엑셀 내려받기·올리기 › 「명단」 시트 머리줄·파일 이름·되돌리기 안내 | shared/text/roster.js:222 | server/routes/roster.js:991 · web/src/admin/RosterExcel.jsx:70 |
| `roster.excel_ui.button` | 엑셀로 고치기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:226 | (grep 0건) |
| `roster.excel_ui.button_new` | 엑셀로 넣기·고치기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:227 | web/src/admin/RosterExcel.jsx:93 |
| `roster.excel_ui.title` | 엑셀로 명단 고치기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:228 | web/src/admin/RosterExcel.jsx:94 |
| `roster.excel_ui.intro` | 지금 명단을 엑셀로 내려받아 고친 뒤 그대로 올리면 같은 줄을 찾아 바꿔요. 올리면 먼저 반영 미리 보기가 나오고, 「반영」을 눌러야 들어가요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:229 | web/src/admin/RosterExcel.jsx:96 |
| `roster.excel_ui.download` | 지금 명단 엑셀로 내려받기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:230 | web/src/admin/RosterExcel.jsx:101 |
| `roster.excel_ui.upload` | 고친 엑셀 올리기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:231 | web/src/admin/RosterExcel.jsx:102 |
| `roster.excel_ui.preview_title` | 반영 미리 보기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:232 | web/src/admin/RosterExcel.jsx:133 |
| `roster.excel_ui.sheet_count` | {시트} · 새로 넣음 {더함} · 고침 {바뀜} · 지움 {뺌} · 그대로 {같음} · 못 읽은 줄 {못읽음} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:233 | web/src/admin/RosterExcel.jsx:82 |
| `roster.excel_ui.none` | 바뀌는 줄이 없어요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:234 | web/src/admin/RosterExcel.jsx:136 |
| `roster.excel_ui.error_head` | 못 읽은 줄은 반영하지 않아요. 고쳐서 다시 올려 주세요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:235 | web/src/admin/RosterExcel.jsx:145 |
| `roster.excel_ui.error_line` | {시트} {줄}줄 — {사유} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:236 | web/src/admin/RosterExcel.jsx:89 |
| `roster.excel_ui.marked` | 빨간 칸 표시 파일 내려받기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:237 | web/src/admin/RosterExcel.jsx:149 |
| `roster.excel_ui.link_head` | 아이디 칸 결과 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:238 | web/src/admin/RosterExcel.jsx:139 |
| `roster.excel_ui.link_line` | {줄}줄 {아이디} — {사유} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:239 | web/src/admin/RosterExcel.jsx:88 |
| `roster.excel_ui.remove_ask` | 「지움」 칸에 ○ 를 적은 {수}줄도 지우기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:240 | web/src/admin/RosterExcel.jsx:86 |
| `roster.excel_ui.apply` | 반영 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:241 | web/src/admin/RosterExcel.jsx:154 |
| `roster.excel_ui.close` | 닫기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:242 | web/src/admin/RosterExcel.jsx:127 · web/src/admin/RosterExcel.jsx:155 |
| `roster.excel_ui.applied` | 반영했어요 · 새로 넣음 {더함} · 고침 {바뀜} · 지움 {뺌} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:243 | web/src/admin/RosterExcel.jsx:59 |
| `roster.excel_ui.failed` | 넣지 못한 줄 {수} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:244 | web/src/admin/RosterExcel.jsx:61 |
| `roster.excel_ui.linked_done` | 계정 연결 {수} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:245 | web/src/admin/RosterExcel.jsx:67 |
| `roster.excel_ui.requested_done` | {수}명은 연결 요청을 보냈어요. 계정 주인이 승낙하면 연결돼요 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:246 | web/src/admin/RosterExcel.jsx:68 |
| `roster.excel_ui.homeroom_changed` | 담임 바뀜 {수}반 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:247 | web/src/admin/RosterExcel.jsx:69 |
| `roster.excel_ui.undo` | 방금 올린 것 되돌리기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:248 | web/src/admin/RosterExcel.jsx:103 |
| `roster.excel_ui.undone` | 되돌렸어요 · {수}곳 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:249 | web/src/admin/RosterExcel.jsx:78 |
| `roster.excel_ui.undo_skipped` | 그사이 바뀌어 그대로 둔 곳 {수} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:250 | web/src/admin/RosterExcel.jsx:78 |
| `roster.excel_ui.other_upload` | 다른 꼴 엑셀 올리기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:251 | (grep 0건) |
| `roster.excel_ui.other_template` | 다른 꼴 엑셀 양식 내려받기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:252 | (grep 0건) |
| `roster.excel_ui.other_hint` | 처음 명단을 만들 때처럼 열 순서가 다른 엑셀은 이쪽으로 올려요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:253 | (grep 0건) |
| `roster.excel_ui.map_title` | 열을 맞춰 주세요 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:254 | web/src/admin/RosterExcel.jsx:108 |
| `roster.excel_ui.map_intro` | 「{시트}」 시트의 첫 줄을 알아보지 못했어요. 칸마다 엑셀의 어느 열인지 골라 주세요. 이름 열은 꼭 골라야 해요. 안 쓰는 칸은 「없음」으로 두세요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:255 | web/src/admin/RosterExcel.jsx:109 |
| `roster.excel_ui.map_sample` | 엑셀 앞부분(위 다섯 줄) | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:256 | web/src/admin/RosterExcel.jsx:110 |
| `roster.excel_ui.map_col` | {번호}열 · {머리} | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:257 | web/src/admin/RosterExcel.jsx:121 |
| `roster.excel_ui.map_col_empty` | {번호}열 · (빈 칸) | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:258 | web/src/admin/RosterExcel.jsx:121 |
| `roster.excel_ui.map_none` | 없음 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:259 | web/src/admin/RosterExcel.jsx:121 |
| `roster.excel_ui.map_required` | {칸} (꼭 필요해요) | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:260 | web/src/admin/RosterExcel.jsx:119 |
| `roster.excel_ui.map_go` | 이대로 다시 읽기 | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:261 | web/src/admin/RosterExcel.jsx:126 |
| `roster.excel_ui.map_need_name` | 이름 열을 골라야 다시 읽을 수 있어요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:262 | web/src/admin/RosterExcel.jsx:124 |
| `roster.excel_ui.map_dup` | 한 열은 한 칸에만 맞출 수 있어요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:263 | web/src/admin/RosterExcel.jsx:123 |
| `roster.excel_ui.invite_hint` | 계정이 없으면 「계정 연결」에서 초대 코드를 발급해 주세요. | 명단 탭 › 엑셀 단추·창 › 내려받기 → 올리기 → 반영 미리 보기 → 반영 → 방금 올린 것 되돌리기(T-1306b) | shared/text/roster.js:264 | web/src/admin/RosterExcel.jsx:88 |
| `roster.excel_err.birth` | 생년월일은 2001-03-05 꼴로 적어 주세요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:268 | server/export/import.js:120 |
| `roster.excel_err.duty` | 담당 칸을 알 수 없어요. 목록에서 골라 주세요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:269 | server/export/import.js:185 |
| `roster.excel_err.bad_map` | 열 맞춤을 읽지 못했어요. 이름 열을 꼭 고르고, 한 열에 하나씩만 맞춰 주세요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:270 | server/export/import.js:317 · server/export/import.js:319 · server/export/import.js:321 외 1 |
| `roster.excel_err.homeroom_form` | 담임 반은 3-1 꼴로 적어 주세요. 여러 반이면 쉼표로 나눠요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:271 | server/export/import.js:193 |
| `roster.excel_err.homeroom_none` | 우리 학교에 없는 반이 있어요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:272 | server/export/import.js:182 · server/export/import.js:195 |
| `roster.excel_err.gather` | {낱말:교과}별로 따로 모으기 칸은 ○ 로 적거나 비워 주세요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:273 | server/export/import.js:146 |
| `roster.excel_err.gen_num` | {칸}은 1 이상 {최대} 이하의 정수로 적거나 비워 주세요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:274 | server/export/import.js:155 |
| `roster.excel_err.gen_day_mode` | 요일 배치는 분산 또는 몰기로 적거나 비워 주세요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:275 | server/export/import.js:158 |
| `roster.excel_err.gen_one_subject` | 하루 한 학년·{낱말:교과} 칸은 ○ · × 로 적거나 비워 주세요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:276 | server/export/import.js:159 |
| `roster.excel_err.tier` | 교사 티어는 1·2·3 중 하나로 적거나 비워 주세요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:277 | server/export/import.js:161 |
| `roster.excel_err.homeroom_dup` | {반}반 담임을 이 파일에서 두 사람이 적었어요. 이 칸만 빼고 나머지는 들어가요. | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 줄별 오류 | shared/text/roster.js:278 | server/export/import.js:226 |
| `roster.teacher_set.open` | 선생님별 설정 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:282 | web/src/admin/Roster.jsx:217 |
| `roster.teacher_set.close` | 접기 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:283 | web/src/admin/Roster.jsx:217 |
| `roster.teacher_set.title` | {이름} 선생님별 설정 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:284 | web/src/admin/TeacherSettings.jsx:31 |
| `roster.teacher_set.lead` | 비워 두면 학교 기본값을 따라요. | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:285 | web/src/admin/TeacherSettings.jsx:33 |
| `roster.teacher_set.tier` | 교사 티어 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:286 | web/src/admin/TeacherSettings.jsx:35 |
| `roster.teacher_set.max_consec` | 연속수업 한도(교시) | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:287 | web/src/admin/TeacherSettings.jsx:37 |
| `roster.teacher_set.max_per_day` | 하루 수업 상한(교시) | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:288 | web/src/admin/TeacherSettings.jsx:39 |
| `roster.teacher_set.day_mode` | 요일 배치 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:289 | web/src/admin/TeacherSettings.jsx:38 |
| `roster.teacher_set.mode_spread` | 분산 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:290 | web/src/admin/TeacherSettings.jsx:23 |
| `roster.teacher_set.mode_pack` | 몰기 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:291 | web/src/admin/TeacherSettings.jsx:23 |
| `roster.teacher_set.mode_none` | 학교 기본 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:292 | web/src/admin/TeacherSettings.jsx:26 · web/src/admin/TeacherSettings.jsx:38 |
| `roster.teacher_set.one_subject` | 하루 한 학년·{낱말:교과}만 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:293 | web/src/admin/TeacherSettings.jsx:40 |
| `roster.teacher_set.one_none` | 학교 기본 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:294 | web/src/admin/TeacherSettings.jsx:40 |
| `roster.teacher_set.one_on` | 그렇게 해요 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:295 | web/src/admin/TeacherSettings.jsx:24 |
| `roster.teacher_set.one_off` | 아니에요 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:296 | web/src/admin/TeacherSettings.jsx:24 |
| `roster.teacher_set.per_day_note` | 하루 수업 상한은 요일 배치가 「몰기」일 때만 적용돼요. | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:297 | web/src/admin/TeacherSettings.jsx:42 |
| `roster.teacher_set.show_all` | 수업 없는 사람도 보기 | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:298 | web/src/admin/Roster.jsx:259 · web/src/school/PinGrid.jsx:88 · web/src/school/SchoolPage.jsx:618 |
| `roster.teacher_set.hidden` | 수업이 없는 {수}명은 숨겨 두었어요. | 명단 탭 › 선생님 줄을 펼친 자리 › 「선생님별 설정」 묶음(T-1464) | shared/text/roster.js:299 | web/src/admin/Roster.jsx:260 · web/src/school/PinGrid.jsx:89 · web/src/school/SchoolPage.jsx:619 |
| `roster.gen_field.max_consec` | 연속수업 한도 | 명단 › 선생님별 설정 › 서버가 범위 밖 값을 거절할 때 그 칸 이름 | shared/text/roster.js:303 | server/export/import.js:201 · server/routes/roster.js:41 |
| `roster.gen_field.max_per_day` | 하루 수업 상한 | 명단 › 선생님별 설정 › 서버가 범위 밖 값을 거절할 때 그 칸 이름 | shared/text/roster.js:304 | server/export/import.js:202 · server/routes/roster.js:41 |
| `roster.gen_field.day_mode` | 요일 배치 | 명단 › 선생님별 설정 › 서버가 범위 밖 값을 거절할 때 그 칸 이름 | shared/text/roster.js:305 | server/routes/roster.js:41 |
| `roster.gen_field.one_subject_day` | 하루 한 학년·{낱말:교과} | 명단 › 선생님별 설정 › 서버가 범위 밖 값을 거절할 때 그 칸 이름 | shared/text/roster.js:306 | server/routes/roster.js:41 |
| `roster.err.line_not_found` | 명단 줄을 찾지 못했어요. 화면을 새로 고쳐 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:310 | server/invite.js:23 · server/link.js:52 · server/link.js:106 외 5 |
| `roster.err.already_linked` | 이미 이 계정에 연결된 명단 줄이에요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:311 | server/fail.js:5 · server/link.js:54 · server/routes/roster.js:343 외 1 |
| `roster.err.line_taken` | 이 명단 줄에는 다른 계정이 이미 연결되어 있어요. 먼저 연결을 해제해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:312 | server/link.js:55 · server/routes/roster.js:343 · server/routes/roster.js:399 외 1 |
| `roster.err.account_not_found` | 계정을 찾지 못했어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:313 | server/link.js:58 |
| `roster.err.account_in_org` | 이 계정은 이 학교 명단의 다른 줄에 이미 연결되어 있어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:314 | server/link.js:62 · server/linkRequest.js:82 · server/routes/roster.js:165 외 2 |
| `roster.err.concurrent_until_bad` | 겸임 기한은 오늘 이후의 날짜(예 2027-02-28)로 적어 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:315 | server/concurrent.js:39 · server/routes/roster.js:454 |
| `roster.err.not_concurrent` | 겸임으로 연결된 줄이 아니에요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:316 | server/routes/roster.js:453 |
| `roster.err.not_linked` | 이 명단 줄에는 연결된 계정이 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:317 | server/link.js:107 · server/routes/roster.js:515 |
| `roster.err.self_status` | 내 줄의 재직 상태는 퇴직·전출로 바꿀 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:318 | server/routes/roster.js:191 |
| `roster.err.bad_input` | 입력을 확인해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:319 | server/routes/roster.js:42 · server/routes/roster.js:134 · server/routes/roster.js:476 외 8 |
| `roster.err.login_taken` | 이미 쓰는 아이디예요. 다른 아이디를 적어 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:320 | server/accounts.js:75 |
| `roster.err.need_confirm` | 연결하기 전에 확인할 것이 있어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:321 | server/routes/roster.js:358 · server/routes/roster.js:647 · web/src/admin/AccountLink.jsx:41 |
| `roster.err.self_unlink` | 내 줄의 연결은 해제할 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:322 | server/routes/roster.js:516 |
| `roster.err.last_admin_warn` | 이 일을 하면 우리 학교에 로그인할 수 있는 기관 관리자가 한 명도 없게 돼요. 그래도 진행할까요? 이후에는 총괄관리자가 새 관리자를 세워 줘야 해요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:323 | server/routes/me.js:32 · server/routes/roster.js:101 · server/routes/roster.js:192 외 3 |
| `roster.err.unlinked_not_found` | 연결 안 된 계정 목록에 없는 계정이에요. 화면을 새로 고쳐 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:324 | server/accounts.js:88 |
| `roster.err.invite_linked` | 계정이 이미 연결된 줄이라 초대 코드를 낼 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:325 | server/invite.js:24 |
| `roster.err.invite_inactive` | 재직·휴직이 아닌 줄(퇴직·전출 등)이라 초대 코드를 낼 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:326 | server/invite.js:26 · server/routes/roster.js:1239 |
| `roster.err.pending_not_found` | 승인을 기다리는 계정이 아니에요. 화면을 새로 고쳐 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:327 | server/routes/roster.js:639 · server/routes/roster.js:644 · server/routes/roster.js:785 외 1 |
| `roster.err.row_error` | 이 건을 처리하다 문제가 생겨 건너뛰었어요. 잠시 뒤 한 건씩 다시 해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:328 | server/routes/roster.js:761 |
| `roster.err.line_taken_pick` | 명단의 {이름} 선생님은 그사이 다른 계정에 연결됐어요. 연결할 명단 줄을 다시 골라 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:329 | server/routes/roster.js:642 · server/routes/roster.js:788 |
| `roster.err.other_not_found` | 같은 사람으로 보이는 계정 목록에 없는 계정이에요. 화면을 새로 고쳐 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:330 | server/routes/roster.js:792 |
| `roster.err.leave_no_org` | 나갈 학교가 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:331 | server/routes/me.js:23 · server/routes/me.js:30 |
| `roster.err.leave_org_changed` | 그사이 다른 창에서 학교를 바꿨어요. 화면을 새로 고친 뒤 나갈 학교를 다시 확인해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:332 | server/routes/me.js:25 |
| `roster.err.transfer_not_found` | 기다리는 전출 요청이 아니에요. 화면을 새로 고쳐 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:333 | server/routes/transfer.js:79 · server/routes/transfer.js:85 · server/routes/transfer.js:238 |
| `roster.err.transfer_expired` | 7일이 지나 끝난 전출 요청이에요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:334 | server/routes/transfer.js:80 · server/routes/transfer.js:239 |
| `roster.err.transfer_line_gone` | 요청한 학교의 명단 줄이 그사이 지워졌거나 다른 계정에 연결됐어요. 승인할 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:335 | server/routes/transfer.js:83 |
| `roster.err.shared_account` | 다른 학교에도 소속된 계정이에요. 비밀번호·잠금·아이디·이름은 총괄관리자에게 부탁해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:336 | server/routes/roster.js:233 · server/routes/roster.js:858 |
| `roster.err.login_in_use` | 이미 쓰고 있는 아이디예요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:337 | server/routes/roster.js:237 · server/routes/roster.js:254 |
| `roster.err.self_leave` | 내 소속은 뗄 수 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:338 | server/routes/roster.js:306 |
| `roster.err.self_password` | 내 비밀번호는 「내 정보」에서 바꿔 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:339 | server/routes/roster.js:857 |
| `roster.err.legacy_empty_file` | 파일이 비어 있어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:340 | server/routes/roster.js:1043 |
| `roster.err.legacy_unreadable` | 엑셀(.xlsx) 파일을 읽지 못했어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:341 | server/routes/roster.js:1048 |
| `roster.err.legacy_no_sheet` | 시트가 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:342 | server/routes/roster.js:1051 |
| `roster.err.legacy_no_rows` | 머리 줄 아래에 사람 줄이 없어요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:343 | server/routes/roster.js:1064 |
| `roster.err.transfer_last_admin` | 이분이 나가면 우리 학교에 로그인할 수 있는 기관 관리자가 없어요 — 그래도 보낼까요? 이후에는 총괄관리자가 새 관리자를 세워 줘야 해요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:344 | server/routes/transfer.js:71 · server/routes/transfer.js:86 |
| `roster.err.fresh_transfer_password` | 전출로 막 옮겨 온 계정이에요. 선생님이 우리 학교에서 한 번 로그인한 뒤에 비밀번호를 초기화할 수 있어요. 급하면 총괄관리자에게 부탁해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:345 | server/routes/roster.js:859 |
| `roster.err.link_request_limit` | 한 시간에 보낼 수 있는 연결 요청을 다 썼어요. 잠시 뒤에 다시 해 주세요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:346 | server/linkRequest.js:42 |
| `roster.err.link_request_not_found` | 연결 요청을 찾지 못했어요. 이미 답했거나 학교가 거둔 요청이에요 | 명단 › 계정 연결·연결 해제 › 서버가 거절할 때(T-1320b 공용 함수 link.js) | shared/text/roster.js:347 | server/linkRequest.js:72 · server/linkRequest.js:80 · server/linkRequest.js:111 외 2 |
| `roster.transfer.request` | {학교}에서 {이름} 선생님({생년월일} · 아이디 {아이디})의 전출을 요청했어요. 승인하면 계정만 {학교}(으로/로) 옮겨 가고, 우리 명단 줄과 시간표는 그대로 남아요. 명단에선 「전출」로 바뀌고 맡은 담임·수업 {건수}건은 담당이 비어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:351 | server/routes/transfer.js:183 |
| `roster.transfer.request_none` | {학교}에서 {이름} 선생님({생년월일} · 아이디 {아이디})의 전출을 요청했어요. 승인하면 계정만 {학교}(으로/로) 옮겨 가고, 우리 명단 줄과 시간표는 그대로 남아요. 명단에선 「전출」로 바뀌어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:352 | server/routes/transfer.js:183 |
| `roster.transfer.auto_setting` | 다른 학교가 우리 학교 선생님의 전출을 요청하면 묻지 않고 그 자리에서 받아들여요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:353 | web/src/admin/Transfers.jsx:168 |
| `roster.transfer.head` | 받은 전출 요청 {수} | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:354 | web/src/admin/Transfers.jsx:69 |
| `roster.transfer.approve` | 전출 승인 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:355 | web/src/admin/Transfers.jsx:83 |
| `roster.transfer.reject` | 거절 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:356 | web/src/admin/Transfers.jsx:82 |
| `roster.transfer.request_gone` | {학교}에서 {이름} 선생님(아이디 {아이디})의 전출을 요청했어요. 우리 명단에 이 계정의 재직·휴직 줄이 없어 승인할 수 없어요. 거절해 주세요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:357 | server/routes/transfer.js:183 |
| `roster.transfer.reject_title` | {이름} 선생님 전출 요청 거절 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:358 | web/src/admin/Transfers.jsx:89 |
| `roster.transfer.reject_body` | 거절하면 {학교}에 「거절했어요」 소식이 가고, 되돌릴 수 없어요. 마음이 바뀌면 {학교}에서 「아이디로 연결」을 다시 하면 새 요청이 와요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:359 | web/src/admin/Transfers.jsx:92 |
| `roster.transfer.reject_reason` | 사유(적지 않아도 돼요 · {학교}에 소식으로 가요) | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:360 | web/src/admin/Transfers.jsx:93 |
| `roster.transfer.reject_no` | 그만두기 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:361 | web/src/admin/Transfers.jsx:95 |
| `roster.transfer.reject_yes` | 거절하기 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:362 | web/src/admin/Transfers.jsx:96 |
| `roster.transfer.reload_failed` | 처리는 됐는데 목록을 새로 못 읽었어요. 다시 불러와 주세요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:363 | web/src/admin/Transfers.jsx:54 · web/src/admin/Transfers.jsx:60 |
| `roster.transfer.load_failed` | 받은 전출 요청을 못 읽었어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:364 | web/src/admin/Transfers.jsx:65 |
| `roster.transfer.reload` | 다시 불러오기 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:365 | web/src/admin/Transfers.jsx:64 |
| `roster.transfer.auto_link` | 앞으로 이런 요청은 자동 승인 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:366 | web/src/admin/Transfers.jsx:80 |
| `roster.transfer.since` | {날짜}에 받았어요 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:367 | web/src/admin/Transfers.jsx:77 |
| `roster.transfer.stale` | 오래됨 · 답을 기다려요 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:368 | web/src/admin/Transfers.jsx:77 |
| `roster.transfer.approved_done` | {이름} 선생님 전출을 승인했어요. 계정이 {학교}(으로/로) 옮겨 갔어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:369 | web/src/admin/Transfers.jsx:50 |
| `roster.transfer.rejected_done` | {이름} 선생님 전출 요청을 거절했어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:370 | web/src/admin/Transfers.jsx:50 |
| `roster.transfer.auto_label` | 다른 학교의 전출 요청 자동 승인 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:371 | web/src/admin/Transfers.jsx:168 |
| `roster.transfer.auto_ask_title` | 앞으로 전출 요청을 자동 승인할까요? | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:372 | web/src/admin/Transfers.jsx:138 |
| `roster.transfer.auto_ask_body` | 앞으로 전출 요청을 묻지 않고 승인해요. 이름이 맞고 경고 없는 요청만 해당하고, 설정 화면에서 언제든 끌 수 있어요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:373 | web/src/admin/Transfers.jsx:140 |
| `roster.transfer.auto_ask_no` | 그만두기 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:374 | web/src/admin/Transfers.jsx:142 |
| `roster.transfer.auto_ask_yes` | 자동 승인 켜기 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:375 | web/src/admin/Transfers.jsx:143 |
| `roster.transfer.auto_on` | 자동 승인을 켰어요 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:376 | web/src/admin/Transfers.jsx:59 · web/src/admin/Transfers.jsx:163 |
| `roster.transfer.auto_off` | 자동 승인을 껐어요 | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:377 | web/src/admin/Transfers.jsx:163 |
| `roster.transfer.auto_safe` | 이름이 맞고 경고 없는 요청만 자동으로 받아요. 이름이 다르거나 경고를 넘기고 보낸 요청, 마지막 기관 관리자의 전출은 직접 승인해 주세요. | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:378 | web/src/admin/Transfers.jsx:59 · web/src/admin/Transfers.jsx:168 |
| `roster.transfer.held_note` | 자동 승인을 켜 두었지만 이 요청은 직접 확인해야 해요(이름이 다르거나 경고를 넘겼거나 마지막 기관 관리자예요). | 명단 탭 › 받은 전출 요청 카드 › 다른 학교가 우리 학교 선생님의 전출을 요청했을 때 | shared/text/roster.js:379 | web/src/admin/Transfers.jsx:78 |
| `roster.transfer_sent.title` | 학교 옮기기 | 명단 탭 › 학교 옮기기 확인창 › 아이디로 연결한 계정이 다른 학교에 재직 중일 때 | shared/text/roster.js:383 | web/src/admin/Transfers.jsx:124 |
| `roster.transfer_sent.requested` | {아이디} 계정은 다른 학교에 재직 중이에요. 그 학교 기관 관리자에게 전출 요청을 보냈어요. 승인하면 계정이 우리 학교로 옮겨 와요. {날짜}까지 기다려요. 답이 없으면 선생님께 초대 코드를 주세요. | 명단 탭 › 학교 옮기기 확인창 › 아이디로 연결한 계정이 다른 학교에 재직 중일 때 | shared/text/roster.js:384 | web/src/admin/Transfers.jsx:121 |
| `roster.transfer_sent.requested_nodate` | {아이디} 계정은 다른 학교에 재직 중이에요. 그 학교 기관 관리자에게 전출 요청을 보냈어요. 승인하면 계정이 우리 학교로 옮겨 와요. | 명단 탭 › 학교 옮기기 확인창 › 아이디로 연결한 계정이 다른 학교에 재직 중일 때 | shared/text/roster.js:385 | web/src/admin/Transfers.jsx:122 |
| `roster.transfer_sent.auto` | {아이디} 계정은 다른 학교가 자동 승인을 켜 두어 그 자리에서 우리 학교로 옮겨 왔어요. | 명단 탭 › 학교 옮기기 확인창 › 아이디로 연결한 계정이 다른 학교에 재직 중일 때 | shared/text/roster.js:386 | web/src/admin/Transfers.jsx:120 |
| `roster.transfer_sent.ok` | 확인 | 명단 탭 › 학교 옮기기 확인창 › 아이디로 연결한 계정이 다른 학교에 재직 중일 때 | shared/text/roster.js:387 | web/src/admin/Transfers.jsx:128 |
| `roster.last_admin.title` | 기관 관리자가 없게 돼요 | 명단·계정 화면 › 마지막 기관 관리자 확인창 › 마지막 기관 관리자의 권한·상태·연결을 바꾸거나 지울 때 | shared/text/roster.js:391 | web/src/admin/LastAdminAsk.jsx:18 · web/src/admin/Transfers.jsx:102 |
| `roster.last_admin.yes` | 그래도 진행 | 명단·계정 화면 › 마지막 기관 관리자 확인창 › 마지막 기관 관리자의 권한·상태·연결을 바꾸거나 지울 때 | shared/text/roster.js:392 | web/src/admin/LastAdminAsk.jsx:25 · web/src/admin/Transfers.jsx:108 |
| `roster.last_admin.no` | 그만두기 | 명단·계정 화면 › 마지막 기관 관리자 확인창 › 마지막 기관 관리자의 권한·상태·연결을 바꾸거나 지울 때 | shared/text/roster.js:393 | web/src/admin/LastAdminAsk.jsx:24 · web/src/admin/Transfers.jsx:107 |
| `roster.last_admin.rows` | 멈춘 줄: {이름} | 명단·계정 화면 › 마지막 기관 관리자 확인창 › 마지막 기관 관리자의 권한·상태·연결을 바꾸거나 지울 때 | shared/text/roster.js:394 | web/src/admin/LastAdminAsk.jsx:22 |
| `roster.concurrent_notice.linked` | {이름} 선생님이 {학교}와 겸임으로 연결됐어요. 겸임 기한은 {기한}까지예요. | 소식 › 학교 소식 한 줄 › 겸임으로 연결됐거나 기간이 바뀌었거나 끝나기 30일 전·끝났을 때 | shared/text/roster.js:398 | (grep 0건) |
| `roster.concurrent_notice.extended` | {이름} 선생님의 {학교} 겸임 기한이 {기한}까지로 바뀌었어요. | 소식 › 학교 소식 한 줄 › 겸임으로 연결됐거나 기간이 바뀌었거나 끝나기 30일 전·끝났을 때 | shared/text/roster.js:399 | (grep 0건) |
| `roster.concurrent_notice.warn` | {이름} 선생님의 {학교} 겸임이 {기한}에 끝나요. 이어 가려면 명단에서 기한을 늘려 주세요. | 소식 › 학교 소식 한 줄 › 겸임으로 연결됐거나 기간이 바뀌었거나 끝나기 30일 전·끝났을 때 | shared/text/roster.js:400 | (grep 0건) |
| `roster.concurrent_notice.ended` | {이름} 선생님의 {학교} 겸임 기한이 지나 겸임 연결이 끝났어요. | 소식 › 학교 소식 한 줄 › 겸임으로 연결됐거나 기간이 바뀌었거나 끝나기 30일 전·끝났을 때 | shared/text/roster.js:401 | (grep 0건) |
| `roster.transfer_notice.approved` | {학교}(이/가) {이름} 선생님 전출 요청을 승인했어요. 우리 명단 줄에 계정이 연결됐어요. | 소식 › 학교 소식 한 줄 › 전출 요청이 승인·거절·만료됐거나 자동 승인됐을 때 | shared/text/roster.js:405 | server/routes/transfer.js:107 |
| `roster.transfer_notice.auto_approved` | {학교}의 전출 요청을 자동 승인했어요. {이름} 선생님 계정이 {학교}(으로/로) 옮겨 갔어요. | 소식 › 학교 소식 한 줄 › 전출 요청이 승인·거절·만료됐거나 자동 승인됐을 때 | shared/text/roster.js:406 | server/routes/transfer.js:108 |
| `roster.transfer_notice.rejected` | {학교}(이/가) {이름} 선생님 전출 요청을 거절했어요. | 소식 › 학교 소식 한 줄 › 전출 요청이 승인·거절·만료됐거나 자동 승인됐을 때 | shared/text/roster.js:407 | server/routes/transfer.js:244 |
| `roster.transfer_notice.rejected_why` | {학교}(이/가) {이름} 선생님 전출 요청을 거절했어요. 사유: {사유} | 소식 › 학교 소식 한 줄 › 전출 요청이 승인·거절·만료됐거나 자동 승인됐을 때 | shared/text/roster.js:408 | server/routes/transfer.js:244 |
| `roster.transfer_notice.expired` | {학교}(이/가) 7일 동안 답하지 않아 {이름} 선생님 전출 요청이 끝났어요. 선생님께 초대 코드를 주면 승인 없이 바로 옮겨져요. | 소식 › 학교 소식 한 줄 › 전출 요청이 승인·거절·만료됐거나 자동 승인됐을 때 | shared/text/roster.js:409 | server/routes/transfer.js:148 |
| `roster.approve.tab` | 가입 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:413 | web/src/admin/Screens.jsx:93 |
| `roster.approve.line_gone` | 명단 줄이 지워졌어요 — 줄을 다시 골라 주세요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:414 | server/routes/roster.js:723 |
| `roster.approve.lead` | 가입한 계정이 우리 학교 선생님이 맞는지 확인하고 명단에 연결해 주세요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:415 | web/src/admin/Approve.jsx:125 · web/src/admin/Screens.jsx:93 |
| `roster.approve.account` | 계정 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:416 | web/src/admin/Approve.jsx:156 |
| `roster.approve.line` | 명단 줄 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:417 | web/src/admin/Approve.jsx:163 |
| `roster.approve.signed_up` | 가입일 {날짜} | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:418 | web/src/admin/Approve.jsx:159 |
| `roster.approve.orgs` | 지금 소속: {학교} | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:419 | web/src/admin/Approve.jsx:160 |
| `roster.approve.orgs_none` | 지금 소속: 없음 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:420 | web/src/admin/Approve.jsx:160 |
| `roster.approve.duty` | 담당 {담당} | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:421 | web/src/admin/Approve.jsx:166 |
| `roster.approve.birth_unknown` | 생년월일 모름 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:422 | server/routes/roster.js:620 · server/routes/transfer.js:182 · web/src/admin/Approve.jsx:158 외 1 |
| `roster.approve.approve` | 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:411 | web/src/admin/Approve.jsx:191 |
| `roster.approve.use_other` | 이 계정으로 연결 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:424 | web/src/admin/Approve.jsx:185 |
| `roster.approve.repick` | 줄 고르기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:425 | web/src/admin/Approve.jsx:176 · web/src/admin/Approve.jsx:190 |
| `roster.approve.repick_label` | 연결할 명단 줄 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:426 | web/src/admin/Approve.jsx:176 |
| `roster.approve.fix_line` | 명단 고치기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:427 | (grep 0건) |
| `roster.approve.fix_hint` | 명단 탭에서 줄을 고친 뒤 이 탭을 다시 열면 경고가 다시 대조돼요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:428 | (grep 0건) |
| `roster.approve.bulk` | 경고 없는 {수}건 한꺼번에 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:429 | (grep 0건) |
| `roster.approve.bulk_done` | {수}건 승인했어요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:430 | web/src/admin/Approve.jsx:113 |
| `roster.approve.bulk_skipped` | 확인 필요 {수}건은 빠졌어요. 한 건씩 승인해 주세요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:431 | web/src/admin/Approve.jsx:114 |
| `roster.approve.birth_only` | 명단에 생년월일이 없어 이름만 대조했어요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:432 | web/src/admin/Approve.jsx:167 |
| `roster.approve.move_in` | 승인하면 {학교} 명단에선 「전출」로 바뀌어요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:433 | web/src/admin/Approve.jsx:171 |
| `roster.approve.done` | {이름} 선생님을 승인했어요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:434 | web/src/admin/Approve.jsx:69 · web/src/admin/Approve.jsx:88 |
| `roster.approve.empty` | 승인을 기다리는 계정이 없어요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:435 | web/src/admin/Approve.jsx:137 |
| `roster.approve.reject` | 거절 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:356 | web/src/admin/Approve.jsx:189 |
| `roster.approve.reject_ask` | {이름}({아이디}) 님의 가입을 거절할까요? 계정은 그대로 남고, 이 학교 승인 대기에서만 빠져요. 본인에게 소식이 한 줄 가요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:437 | web/src/admin/Approve.jsx:97 |
| `roster.approve.reject_yes` | 거절하기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:362 | web/src/admin/Approve.jsx:97 |
| `roster.approve.reject_done` | {이름} 님의 가입을 거절했어요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:439 | web/src/admin/Approve.jsx:101 |
| `roster.approve.reload` | 다시 불러오기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:365 | web/src/admin/Approve.jsx:136 |
| `roster.approve.force` | 그래도 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:441 | web/src/admin/Approve.jsx:204 |
| `roster.approve.cancel` | 그만두기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:442 | web/src/admin/Approve.jsx:203 |
| `roster.approve.concurrent` | 겸임으로 들어와요. 다른 학교 소속은 그대로 남아요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:443 | web/src/admin/Approve.jsx:172 |
| `roster.approve.pick_taken` | 그 줄은 방금 다른 계정이 연결됐어요 — 다시 골라 주세요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:444 | web/src/admin/Approve.jsx:58 |
| `roster.approve.pick_no_line` | 고를 수 있는 빈 줄이 없어요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:445 | web/src/admin/Approve.jsx:176 |
| `roster.approve.pick_apply` | 이 줄로 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:446 | web/src/admin/Approve.jsx:178 |
| `roster.approve.other_pick` | 같은 사람의 계정 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:447 | web/src/admin/Approve.jsx:183 |
| `roster.approve.other_none_pick` | 연결할 계정을 골라 주세요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:448 | web/src/admin/Approve.jsx:183 |
| `roster.approve.confirm_title` | 확인하고 승인할까요? | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:449 | web/src/admin/Approve.jsx:197 |
| `roster.approve.confirm_lead` | 아래 경고를 확인했으면 승인해 주세요. | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:450 | web/src/admin/Approve.jsx:200 |
| `roster.approve.pick_all` | 전체 고르기 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:451 | web/src/admin/Approve.jsx:140 · web/src/admin/Approve.jsx:153 |
| `roster.approve.skip_reason` | {이름} — {사유} | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:452 | web/src/admin/Approve.jsx:132 |
| `roster.approve.bulk_run` | 고른 {수}건 승인 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:453 | web/src/admin/Approve.jsx:142 |
| `roster.approve.bulk_none` | 고른 건이 없어요 | 가입 승인 탭 › 건마다 카드 · 일괄 단추 › 승인을 기다리는 계정이 있을 때 | shared/text/roster.js:454 | web/src/admin/Approve.jsx:107 |
| `roster.approve_warn.name` | 이름이 서로 달라요(계정 {계정} · 명단 {명단}). 다른 사람이거나 둘 중 한쪽이 잘못 적혔을 수 있어요. 확인한 뒤 승인하세요. | 가입 승인 탭 › 건 카드 맨 위 경고 › 계정과 명단 줄이 다르거나 같은 사람 계정이 또 있을 때 | shared/text/roster.js:458 | server/routes/roster.js:610 |
| `roster.approve_warn.birth` | 생년월일이 서로 달라요(계정 {계정} · 명단 {명단}). 다른 사람이거나 둘 중 한쪽이 잘못 적혔을 수 있어요. 확인한 뒤 승인하세요. | 가입 승인 탭 › 건 카드 맨 위 경고 › 계정과 명단 줄이 다르거나 같은 사람 계정이 또 있을 때 | shared/text/roster.js:459 | server/routes/roster.js:611 |
| `roster.approve_warn.other` | {이름}({생년월일}) 님 이름으로 {학교}에 계정(아이디 {아이디})이 하나 더 있어요. 같은 분이면 그 계정으로 연결하세요. | 가입 승인 탭 › 건 카드 맨 위 경고 › 계정과 명단 줄이 다르거나 같은 사람 계정이 또 있을 때 | shared/text/roster.js:460 | server/routes/roster.js:622 |
| `roster.approve_warn.other_none` | {이름}({생년월일}) 님 이름으로 소속 없는 계정(아이디 {아이디})이 하나 더 있어요. 같은 분이면 그 계정으로 연결하세요. | 가입 승인 탭 › 건 카드 맨 위 경고 › 계정과 명단 줄이 다르거나 같은 사람 계정이 또 있을 때 | shared/text/roster.js:461 | server/routes/roster.js:622 |
| `roster.approve_notice.in` | {학교}에 들어왔어요. | 소식 › 개인 소식 한 줄 › 가입 승인으로 학교 명단에 연결됐을 때 | shared/text/roster.js:465 | server/routes/roster.js:656 · server/routes/roster.js:810 · server/routes/transfer.js:113 |
| `roster.approve_notice.rejected` | {학교} 가입 신청이 받아들여지지 않았어요. 궁금하면 학교에 물어봐 주세요. | 소식 › 개인 소식 한 줄 › 가입 승인으로 학교 명단에 연결됐을 때 | shared/text/roster.js:466 | server/routes/roster.js:832 |
| `roster.leave.button` | 이 학교에서 나가기 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:470 | web/src/admin/MyOrg.jsx:41 |
| `roster.leave.title` | {학교}에서 나가기 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:471 | web/src/admin/MyOrg.jsx:45 |
| `roster.leave.lead` | 나가면 {학교} 시간표를 못 봐요. 명단 줄과 시간표는 그대로 남고, 계정은 지워지지 않아요. | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:472 | web/src/admin/MyOrg.jsx:54 |
| `roster.leave.back` | 전입 코드로 옮겨 온 뒤 나가도 앞 학교로 저절로 돌아가지 않아요. 앞 학교 기관 관리자에게 「아이디로 연결」을 부탁하세요. | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:473 | web/src/admin/MyOrg.jsx:55 |
| `roster.leave.yes` | 나가기 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:474 | web/src/admin/MyOrg.jsx:59 |
| `roster.leave.no` | 그만두기 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:475 | web/src/admin/MyOrg.jsx:58 |
| `roster.leave.relogin` | 나갔어요. 다시 로그인해 주세요. | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:476 | web/src/admin/MyOrg.jsx:48 |
| `roster.leave.ok` | 확인 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:477 | web/src/admin/MyOrg.jsx:49 |
| `roster.leave.school` | 이 학교 | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:478 | web/src/admin/MyOrg.jsx:19 |
| `roster.leave.which` | 나갈 학교: {학교} | 내 정보 › 「이 학교에서 나가기」 단추·확인창 › 학교 소속을 스스로 끊을 때 | shared/text/roster.js:479 | web/src/admin/MyOrg.jsx:53 |
| `roster.leave_notice.left` | {이름} 선생님이 「이 학교에서 나가기」로 학교를 나갔어요. 명단 줄은 그대로 남아요. | 소식 › 학교 소식 한 줄 › 선생님이 「이 학교에서 나가기」를 했을 때 | shared/text/roster.js:483 | server/routes/me.js:42 |
| `roster.leave_notice.left_duties` | {이름} 선생님이 「이 학교에서 나가기」로 학교를 나갔어요. 맡은 담임 {담임}건·수업 {수업}건은 명단 줄에 그대로 있어요. 명단에서 재직 상태를 바꾸거나 담당을 옮겨 주세요. | 소식 › 학교 소식 한 줄 › 선생님이 「이 학교에서 나가기」를 했을 때 | shared/text/roster.js:484 | server/routes/me.js:41 |
| `roster.me_code.lead` | 다른 학교에서 받은 초대 코드가 있으면 여기에 넣어요. | 내 정보 › 초대 코드 입력 한 줄 › 늘 | shared/text/roster.js:488 | web/src/admin/MyOrg.jsx:38 |
| `roster.me_code.button` | 초대 코드 입력 | 내 정보 › 초대 코드 입력 한 줄 › 늘 | shared/text/roster.js:489 | web/src/admin/MyOrg.jsx:40 |
| `roster.link_warn.name` | 계정 이름이 명단 줄 이름과 달라요 | 명단 탭 › 계정 연결 창 › 아이디로 연결·명단에 연결에서 「그래도 연결」 전에 | shared/text/roster.js:493 | server/routes/roster.js:348 |
| `roster.link_warn.birth` | 계정의 생년월일이 명단 줄과 달라요 | 명단 탭 › 계정 연결 창 › 아이디로 연결·명단에 연결에서 「그래도 연결」 전에 | shared/text/roster.js:494 | server/routes/roster.js:349 |
| `roster.link_warn.other` | 같은 사람으로 보이는 다른 계정이 있어요: {아이디} | 명단 탭 › 계정 연결 창 › 아이디로 연결·명단에 연결에서 「그래도 연결」 전에 | shared/text/roster.js:495 | server/routes/roster.js:354 |
| `roster.state.none` | 계정 없음 | 명단 탭 › 줄의 계정 칸 › 계정이 연결되지 않은 줄 | shared/text/roster.js:499 | server/routes/roster.js:118 |
| `roster.notice.vacated` | {이름} 선생님이 {상태}(으로/로) 바뀌어 담임 {담임}건·수업 {수업}건의 담당이 비었어요 | 소식 › 학교 소식 한 줄 › 명단에서 재직 상태를 바꿔 담임·수업 담당이 비었을 때 | shared/text/roster.js:503 | server/routes/roster.js:213 · server/routes/transfer.js:111 |
| `roster.notice.vacated_many` | {명}명의 재직 상태가 바뀌어 담임 {담임}건·수업 {수업}건의 담당이 비었어요 | 소식 › 학교 소식 한 줄 › 명단에서 재직 상태를 바꿔 담임·수업 담당이 비었을 때 | shared/text/roster.js:504 | server/routes/roster.js:214 |
| `roster.notice_unlinked.released` | 연결 안 된 계정 {이름}(을/를) 30일이 지나 학교에서 내보냈어요. 아이디로 다시 연결할 수 있어요 | 소식 › 학교 소식 한 줄 › 「연결 안 된 계정」에 30일 동안 그대로 있던 계정을 저절로 내보냈을 때 | shared/text/roster.js:508 | server/accounts.js:132 |
| `roster.excel_link.linked` | 이 계정을 줄에 연결해요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:512 | (grep 0건) |
| `roster.excel_link.pending` | 다른 학교 재직 계정이에요. 반영하면 그 학교로 전출 요청을 보내요(승인 대기) | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:513 | (grep 0건) |
| `roster.excel_link.check` | 계정의 이름·생년월일이 줄과 달라요. 줄 메뉴 「계정 연결」에서 하나씩 확인해 주세요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:514 | (grep 0건) |
| `roster.excel_link.missing` | 이 아이디의 계정이 없어요. 줄만 넣고 연결은 하지 않아요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:515 | (grep 0건) |
| `roster.excel_link.taken` | 이 줄에는 다른 계정이 이미 연결되어 있어요. 연결 해제는 줄 메뉴에서만 해요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:516 | (grep 0건) |
| `roster.excel_link.in_org` | 이 계정은 이 학교 명단의 다른 줄에 이미 연결되어 있어요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:517 | (grep 0건) |
| `roster.excel_link.requested` | 반영하면 이 아이디로 연결 요청을 보내요. 계정 주인이 승낙하면 연결돼요 | 명단 탭 › 엑셀 올리기 › 반영 미리 보기의 아이디 칸 결과 | shared/text/roster.js:518 | (grep 0건) |
| `roster.bulk_link.linked` | 연결했어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:522 | server/routes/roster.js:1187 |
| `roster.bulk_link.pending` | 다른 학교 재직 계정이에요. 그 학교로 전출 요청을 보냈어요(승인 대기) | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:523 | server/routes/roster.js:1188 · web/src/admin/Approve.jsx:88 |
| `roster.bulk_link.row_error` | 이 줄을 처리하다 문제가 생겨 건너뛰었어요. 잠시 뒤 다시 해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:524 | server/routes/roster.js:1211 |
| `roster.bulk_link.bad_input` | 이름(또는 줄 번호)과 아이디를 확인해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:525 | (grep 0건) |
| `roster.bulk_link.line_not_found` | 계정이 연결되지 않은 명단 줄에서 이 이름을 찾지 못했어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:526 | (grep 0건) |
| `roster.bulk_link.line_ambiguous` | 같은 이름의 줄이 여럿이라 정하지 못했어요. 줄 메뉴 「계정 연결」에서 하나씩 연결해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:527 | (grep 0건) |
| `roster.bulk_link.account_not_found` | 이 아이디의 계정이 없어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:528 | (grep 0건) |
| `roster.bulk_link.already_linked` | 이 줄에는 이미 이 계정이 연결되어 있어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:529 | (grep 0건) |
| `roster.bulk_link.line_taken` | 이 줄에는 다른 계정이 이미 연결되어 있어요. 연결 해제는 줄 메뉴에서만 해요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:530 | (grep 0건) |
| `roster.bulk_link.account_in_org` | 이 계정은 이 학교 명단의 다른 줄에 이미 연결되어 있어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:531 | (grep 0건) |
| `roster.bulk_link.name` | 계정의 이름이 명단 줄 이름과 달라요. 줄 메뉴 「계정 연결」에서 하나씩 확인해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:532 | (grep 0건) |
| `roster.bulk_link.birth` | 계정의 생년월일이 명단 줄과 달라요. 줄 메뉴 「계정 연결」에서 하나씩 확인해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:533 | (grep 0건) |
| `roster.bulk_link.other` | 같은 사람으로 보이는 다른 계정이 있어요. 줄 메뉴 「계정 연결」에서 하나씩 확인해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:534 | (grep 0건) |
| `roster.bulk_link.transfer_failed` | 전출 요청을 보내지 못했어요. 줄 메뉴 「계정 연결」에서 다시 해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:535 | (grep 0건) |
| `roster.bulk_link.link_failed` | 연결하지 못했어요. 줄 메뉴 「계정 연결」에서 다시 해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:536 | (grep 0건) |
| `roster.bulk_link.requested` | 이 아이디로 연결 요청을 보냈어요. 계정 주인이 승낙하면 연결돼요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:537 | server/routes/roster.js:1197 · web/src/admin/BulkLink.jsx:128 |
| `roster.bulk_link.limit` | 한 시간에 보낼 수 있는 연결 요청을 다 썼어요. 잠시 뒤에 다시 해 주세요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:538 | (grep 0건) |
| `roster.bulk_link.open` | 계정 일괄 연결 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:539 | (grep 0건) |
| `roster.bulk_link.open_short` | 계정 연결 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:540 | web/src/admin/Roster.jsx:240 |
| `roster.bulk_link.title` | 계정 일괄 연결 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:541 | web/src/admin/BulkLink.jsx:56 |
| `roster.bulk_link.lead` | 계정이 없는 명단 줄마다 선생님이 가입할 때 정한 아이디를 적어 주세요. 아이디를 적은 줄만 연결해요. | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:542 | web/src/admin/BulkLink.jsx:93 |
| `roster.bulk_link.id_label` | 아이디 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:543 | web/src/admin/BulkLink.jsx:100 |
| `roster.bulk_link.concurrent` | 겸임으로 연결 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:544 | web/src/admin/BulkLink.jsx:106 |
| `roster.bulk_link.run` | {수}줄 연결 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:545 | web/src/admin/BulkLink.jsx:109 |
| `roster.bulk_link.none_filled` | 아이디를 적은 줄이 없어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:546 | web/src/admin/BulkLink.jsx:42 |
| `roster.bulk_link.no_line` | 계정이 없는 명단 줄이 없어요 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:547 | web/src/admin/BulkLink.jsx:64 · web/src/admin/BulkLink.jsx:94 |
| `roster.bulk_link.group_linked` | 연결됨 {수} | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:548 | web/src/admin/BulkLink.jsx:116 |
| `roster.bulk_link.group_pending` | 승인 대기 {수} | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:549 | web/src/admin/BulkLink.jsx:117 |
| `roster.bulk_link.group_check` | 확인 필요 {수} | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:550 | web/src/admin/BulkLink.jsx:118 |
| `roster.bulk_link.expires` | {날짜}까지 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:551 | web/src/admin/BulkLink.jsx:128 |
| `roster.bulk_link.close` | 닫기 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:552 | web/src/admin/BulkLink.jsx:66 · web/src/admin/BulkLink.jsx:87 · web/src/admin/BulkLink.jsx:108 외 1 |
| `roster.bulk_link.again` | 다시 적기 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:553 | web/src/admin/BulkLink.jsx:140 |
| `roster.bulk_link.mode_ids` | 아이디 적기 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:554 | web/src/admin/BulkLink.jsx:60 |
| `roster.bulk_link.mode_invite` | 초대 코드 일괄 발급 | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:555 | web/src/admin/BulkLink.jsx:60 |
| `roster.bulk_link.discard_ids` | 적어 둔 아이디가 사라져요. 그래도 닫을까요? | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:556 | web/src/admin/BulkLink.jsx:31 |
| `roster.bulk_link.discard_invite` | 방금 만든 초대 코드는 닫으면 다시 볼 수 없어요(다시 만들면 새 코드가 나와요). 엑셀로 받았는지 확인하세요. 그래도 닫을까요? | 명단 탭 › 계정 일괄 연결 › 줄마다 결과(연결됨·승인 대기·확인 필요) | shared/text/roster.js:557 | web/src/admin/BulkLink.jsx:30 |
| `roster.invite_bulk.sheet` | 초대 코드 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:561 | server/routes/roster.js:1253 |
| `roster.invite_bulk.col_name` | 이름 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:562 | server/routes/roster.js:1254 · web/src/admin/BulkLink.jsx:77 |
| `roster.invite_bulk.col_code` | 초대 코드 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:563 | server/routes/roster.js:1254 · web/src/admin/BulkLink.jsx:77 |
| `roster.invite_bulk.col_expires` | 만료일 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:564 | server/routes/roster.js:1254 · web/src/admin/BulkLink.jsx:77 |
| `roster.invite_bulk.file` | 초대 코드.xlsx | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:565 | server/routes/roster.js:1258 |
| `roster.invite_bulk.lead` | 계정이 없는 명단 줄마다 초대 코드를 한 번에 만들어요. 이미 쓸 수 있는 코드가 있는 줄은 그 코드를 그대로 보여 줘요. 선생님께 이름과 코드를 나눠 주세요. | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:566 | web/src/admin/BulkLink.jsx:63 |
| `roster.invite_bulk.run` | {수}줄 코드 발급 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:567 | web/src/admin/BulkLink.jsx:67 |
| `roster.invite_bulk.done` | {수}줄의 코드를 만들었어요 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:568 | web/src/admin/BulkLink.jsx:73 |
| `roster.invite_bulk.skipped` | 코드를 못 낸 줄 {수} — {이름} | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:569 | web/src/admin/BulkLink.jsx:74 |
| `roster.invite_bulk.download` | 엑셀 내려받기 | 명단 탭 › 계정 일괄 연결 › 초대 코드 일괄 발급 · 결과 표와 엑셀 | shared/text/roster.js:570 | web/src/admin/BulkLink.jsx:86 |
| `roster.import_ui.template_failed` | 양식을 받지 못했어요 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:574 | (grep 0건) |
| `roster.import_ui.template_file` | 명단 양식.xlsx | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:575 | (grep 0건) |
| `roster.import_ui.field_name` | 이름 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:576 | (grep 0건) |
| `roster.import_ui.field_login` | 아이디 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:577 | (grep 0건) |
| `roster.import_ui.field_role` | 권한 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:578 | (grep 0건) |
| `roster.import_ui.field_duty` | 담임/전담 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:579 | (grep 0건) |
| `roster.import_ui.bad_name` | 이름 없음 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:580 | (grep 0건) |
| `roster.import_ui.bad_role` | 권한 모름 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:581 | (grep 0건) |
| `roster.import_ui.odd_duty` | 담당 구분 목록 밖 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:582 | (grep 0건) |
| `roster.import_ui.map_title` | 열 맞추기 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:583 | (grep 0건) |
| `roster.import_ui.map_lead` | 엑셀의 어느 열이 무엇인지 맞춰 주세요. 못 읽은 줄은 빨갛게 표시되고, 나머지는 그대로 만들어져요. | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:584 | (grep 0건) |
| `roster.import_ui.truncated` |  (1000줄까지만 읽었어요) | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:585 | (grep 0건) |
| `roster.import_ui.col_none` | (없음) | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:586 | (grep 0건) |
| `roster.import_ui.col_n` | 열 {번호} | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:587 | (grep 0건) |
| `roster.import_ui.line_head` | 줄 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:588 | (grep 0건) |
| `roster.import_ui.odd_title` | 담당 구분이 기관 설정 목록 밖인 줄이 있어요 — 그래도 올릴까요? | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:589 | (grep 0건) |
| `roster.import_ui.odd_row` | {줄}줄 {이름} — 「{담당}」 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:590 | (grep 0건) |
| `roster.import_ui.odd_list` | 기관 설정 목록: {목록} | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:591 | (grep 0건) |
| `roster.import_ui.odd_go` | 그래도 올리기 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:592 | (grep 0건) |
| `roster.import_ui.go` | {수}줄 올리기 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:593 | (grep 0건) |
| `roster.import_ui.result_title` | 올린 결과 — 만듦 {만듦} · 못 읽음 {못읽음} | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:594 | (grep 0건) |
| `roster.import_ui.class_missing_title` | 담임 반을 못 찾은 줄 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:595 | (grep 0건) |
| `roster.import_ui.class_missing` | {줄}줄 {이름} · {반} 반이 이 학교에 없어서 담임을 못 정했어요 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:596 | (grep 0건) |
| `roster.import_ui.class_taken_line` | {줄}줄 {이름} · {문구} | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:597 | (grep 0건) |
| `roster.import_ui.class_taken_title` | 담임이 이미 있어 안 바꾼 반 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:598 | (grep 0건) |
| `roster.import_ui.result_warn` | 임시 비밀번호는 저장되지 않아요. 지금 「아이디·임시 비밀번호 목록」을 내려받으세요. 창을 닫으면 다시 볼 수 없어요. | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:599 | (grep 0건) |
| `roster.import_ui.made` | 만듦 | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:600 | (grep 0건) |
| `roster.import_ui.made_warn` | 만듦 — {경고} | 명단 탭 › 다른 꼴 엑셀 올리기 › 열 맞추기 창 → 올린 결과 창 | shared/text/roster.js:601 | (grep 0건) |
| `roster.row_err.no_name` | 이름이 비었어요 | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:605 | server/routes/roster.js:1105 |
| `roster.row_err.bad_login` | 아이디에 쓸 수 없는 글자가 있어요 | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:606 | server/routes/roster.js:1105 |
| `roster.row_err.bad_role` | 권한을 알 수 없어요({목록}) | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:607 | server/routes/roster.js:1105 |
| `roster.row_err.bad_duty` | 담임/전담 칸을 알 수 없어요 | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:608 | server/routes/roster.js:1105 |
| `roster.row_err.crashed` | 이 줄을 만드는 중 문제가 생겼어요 — 이 줄만 다시 올려 주세요 | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:609 | server/routes/roster.js:1113 |
| `roster.row_err.class_taken` | {반} 반은 담임이 이미 있어 그대로 뒀어요 | 명단 탭 › 옛 엑셀 올리기 › 줄별 오류 글 | shared/text/roster.js:610 | server/routes/roster.js:1138 |
| `roster.legacy_sheet.sheet` | 명단 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:614 | server/routes/roster.js:1026 |
| `roster.legacy_sheet.file` | 명단 양식.xlsx | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:615 | server/routes/roster.js:1033 |
| `roster.legacy_sheet.h_name` | 이름 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:616 | server/routes/roster.js:1027 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.h_id` | ID | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:617 | server/export/import.js:188 · server/routes/roster.js:1027 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.h_role` | 권한 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:618 | server/export/import.js:171 · server/routes/roster.js:1027 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_role_old` | 역할 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:619 | server/export/import.js:171 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.h_duty` | 담임/전담 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:620 | server/export/import.js:175 · server/routes/roster.js:1027 |
| `roster.legacy_sheet.h_class` | 반 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:621 | server/export/import.js:189 · server/routes/roster.js:1027 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_name_alt` | 성명 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:622 | server/export/import.js:174 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_id_lower` | id | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:623 | server/export/import.js:188 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_id_alt` | 아이디 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:624 | server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_duty_a` | 담임 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:625 | server/export/import.js:175 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.read_duty_b` | 전담 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:626 | server/export/import.js:175 · server/routes/roster.js:1073 |
| `roster.legacy_sheet.ex_name` | 홍길동 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:627 | server/routes/roster.js:1028 |
| `roster.legacy_sheet.ex_role` | 교직원 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:628 | server/routes/roster.js:1028 |
| `roster.legacy_sheet.ex_duty` | 담임 | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:629 | server/routes/roster.js:1028 |
| `roster.legacy_sheet.note` | (예시 줄은 지우고 채우세요. 권한: 기관관리자·교직원·보기만 / 담임·전담·비교과는 비워도 됩니다. ID 를 비우면 이름이 ID 가 됩니다. 「반」은 선택 — 3-1 꼴로 적으면 그 반 담임으로 붙고, 비워도 됩니다) | 명단 탭 › 옛 엑셀 양식 내려받기 › 받은 파일의 시트·머리·예시 줄 | shared/text/roster.js:630 | server/routes/roster.js:1029 |
| `roster.link_request.sent` | 연결 요청을 보냈어요. 계정 주인이 승낙하면 연결돼요 | 명단 탭 › 아이디로 연결·겸임 데려오기·일괄 연결 › 바로 잇지 않고 계정 주인에게 보낸 연결 요청(T-1440) · 첫 화면 위 › 받은 연결 요청(T-1441) | shared/text/roster.js:634 | (grep 0건) |
| `roster.link_request.notice` | {학교}에서 연결 요청을 보냈어요. 첫 화면 위 알림에서 받아들이거나 거절해 주세요 | 명단 탭 › 아이디로 연결·겸임 데려오기·일괄 연결 › 바로 잇지 않고 계정 주인에게 보낸 연결 요청(T-1440) · 첫 화면 위 › 받은 연결 요청(T-1441) | shared/text/roster.js:635 | server/linkRequest.js:51 |
| `roster.link_request.accepted` | {아이디} 계정 주인이 연결 요청을 승낙했어요 | 명단 탭 › 아이디로 연결·겸임 데려오기·일괄 연결 › 바로 잇지 않고 계정 주인에게 보낸 연결 요청(T-1440) · 첫 화면 위 › 받은 연결 요청(T-1441) | shared/text/roster.js:636 | server/linkRequest.js:102 |
