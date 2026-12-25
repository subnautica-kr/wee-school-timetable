# 문구 전수 — signup (85줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1607 에서 다시 뽑음). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `signup.err.bad_input` | 입력을 확인해 주세요. 생년월일은 숫자 8자리(예: 19900101)로 적어요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:5 | server/routes/signup.js:208 · server/routes/signup.js:251 · web/src/signup/CodeDialog.jsx:85 외 1 |
| `signup.err.id_taken` | 이미 쓰는 아이디예요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:6 | server/routes/signup.js:238 |
| `signup.err.birth_format` | 숫자 8자리(예: 19900101)로, 실제 있는 날짜를 적어 주세요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:7 | server/routes/signup.js:208 · web/src/signup/Signup.jsx:14 |
| `signup.err.too_many` | 오늘은 이 곳에서 가입을 더 받을 수 없어요. 내일 다시 해 주세요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:8 | server/routes/signup.js:222 · server/routes/signup.js:226 |
| `signup.err.captcha` | 셈 문제의 답이 맞지 않아요. 새 문제로 바꿨으니 다시 풀어 주세요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:9 | server/routes/signup.js:216 · web/src/signup/Signup.jsx:78 |
| `signup.err.code_invalid` | 초대 코드를 확인해 주세요. 없거나 기간이 지났거나 이미 쓰인 코드예요 | 가입 화면 › 가입 단추 · 초대 코드 입력 창 › 서버가 거절할 때 | shared/text/signup.js:10 | server/routes/signup.js:76 · server/routes/signup.js:174 · server/routes/signup.js:229 |
| `signup.link_mine.ask` | {학교}(이/가) 연결을 요청했어요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:14 | (grep 0건) |
| `signup.link_mine.ask_concurrent` | {학교}(이/가) 겸임으로 연결을 요청했어요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:15 | (grep 0건) |
| `signup.link_mine.until` | 겸임 기한은 {기한}까지예요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:16 | web/src/MyLinkRequests.jsx:47 |
| `signup.link_mine.accept` | 받아들임 | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:17 | web/src/MyLinkRequests.jsx:50 |
| `signup.link_mine.decline` | 거절 | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:18 | web/src/MyLinkRequests.jsx:51 |
| `signup.link_mine.accepted` | {학교}에 연결됐어요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:19 | web/src/MyLinkRequests.jsx:21 |
| `signup.link_mine.go` | 그 학교로 들어가기 | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:20 | web/src/MyLinkRequests.jsx:38 |
| `signup.link_mine.declined` | 연결 요청을 거절했어요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:21 | web/src/MyLinkRequests.jsx:22 |
| `signup.link_mine.fail` | 처리하지 못했어요. 잠시 뒤에 다시 해 주세요. | 로그인 뒤 첫 화면 › 연결 요청 줄 › 학교가 내 계정에 연결을 요청했을 때 | shared/text/signup.js:22 | web/src/MyLinkRequests.jsx:23 |
| `signup.notice.pending` | {이름} 선생님이 초대 코드로 연결을 요청했어요. 명단과 이름·생년월일이 달라 승인이 필요해요. | 소식 › 기관 관리자 소식 목록 › 코드로 온 가입이 승인 대기로 넘어왔을 때 | shared/text/signup.js:26 | server/routes/signup.js:99 |
| `signup.form.title` | 가입 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:31 | web/src/signup/Signup.jsx:25 |
| `signup.form.name` | 이름 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:32 | server/routes/signup.js:48 · web/src/signup/CodeDialog.jsx:64 · web/src/signup/Signup.jsx:13 외 1 |
| `signup.form.birth` | 생년월일 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:33 | server/routes/roster.js:41 · server/routes/signup.js:48 · web/src/signup/CodeDialog.jsx:66 외 2 |
| `signup.form.birth_ph` | 19900101 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:34 | web/src/signup/Signup.jsx:92 |
| `signup.form.login_id` | 아이디 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:35 | server/routes/roster.js:41 · server/routes/signup.js:48 · web/src/signup/Pending.jsx:25 외 2 |
| `signup.form.password` | 비밀번호 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:36 | server/routes/signup.js:48 · server/routes/signup.js:208 · web/src/signup/Signup.jsx:16 외 2 |
| `signup.form.code` | 초대 코드(있으면) | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:37 | server/routes/signup.js:48 · web/src/signup/Signup.jsx:103 |
| `signup.form.password_hint` | 8자 이상이어야 해요. 123456·password 처럼 흔한 비밀번호와 아이디와 같은 것은 쓸 수 없어요. | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:38 | web/src/signup/Signup.jsx:102 |
| `signup.form.birth_hint` | 숫자 8자리(예: 19900101) · 이름과 생년월일은 학교 명단과 대조하는 데만 써요. | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:39 | web/src/signup/CodeDialog.jsx:67 · web/src/signup/Signup.jsx:93 |
| `signup.form.old_account` | 예전에 쓰던 계정이 있으면 그 계정으로 로그인하세요. | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:40 | web/src/signup/Signup.jsx:105 |
| `signup.form.admin_first` | 학교 관리자 계정은 총괄(교육지원청)이 만들어 드려요 — 받은 아이디로 로그인하세요. | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:41 | web/src/signup/Signup.jsx:106 |
| `signup.form.submit` | 가입 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:42 | web/src/signup/Signup.jsx:108 |
| `signup.form.back` | 로그인으로 돌아가기 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:43 | web/src/signup/Signup.jsx:109 |
| `signup.form.to_login_first` | 처음이세요? | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:44 | web/src/App.jsx:60 |
| `signup.form.to_signup` | 가입 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:45 | web/src/App.jsx:60 |
| `signup.form.captcha` | 사람인지 확인하는 셈 문제 | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:46 | server/routes/signup.js:48 |
| `signup.form.captcha_q` | {문제} (숫자나 한글로 답해 주세요) | 가입 화면 › 가입 양식 › 처음 열었을 때 | shared/text/signup.js:47 | web/src/signup/Signup.jsx:104 |
| `signup.captcha.question` | {가} 더하기 {나}는? | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:51 | server/captcha.js:12 |
| `signup.captcha.n1` | 하나 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:52 | (grep 0건) |
| `signup.captcha.n2` | 둘 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n3` | 셋 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n4` | 넷 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n5` | 다섯 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n6` | 여섯 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n7` | 일곱 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n8` | 여덟 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n9` | 아홉 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:0 | (grep 0건) |
| `signup.captcha.n10` | 열 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n11` | 열하나 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n12` | 열둘 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n13` | 열셋 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n14` | 열넷 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n15` | 열다섯 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n16` | 열여섯 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n17` | 열일곱 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.captcha.n18` | 열여덟 | 가입 화면 › 사람 확인 셈 문제 › 서버가 한 자리 수 두 개의 덧셈을 한글 낱말로 낼 때 | shared/text/signup.js:53 | (grep 0건) |
| `signup.gate.invite` | {학교} 초대예요. | 가입 화면 › 코드 링크 첫 갈래 › 초대 코드가 든 주소로 들어왔을 때 | shared/text/signup.js:57 | web/src/signup/Signup.jsx:43 |
| `signup.gate.invite_plain` | 초대 코드가 있는 주소예요. | 가입 화면 › 코드 링크 첫 갈래 › 초대 코드가 든 주소로 들어왔을 때 | shared/text/signup.js:58 | web/src/signup/Signup.jsx:43 |
| `signup.gate.have_account` | 계정이 있어요 — 로그인 | 가입 화면 › 코드 링크 첫 갈래 › 초대 코드가 든 주소로 들어왔을 때 | shared/text/signup.js:59 | web/src/signup/Signup.jsx:44 |
| `signup.gate.new_account` | 처음이에요 — 가입 | 가입 화면 › 코드 링크 첫 갈래 › 초대 코드가 든 주소로 들어왔을 때 | shared/text/signup.js:60 | web/src/signup/Signup.jsx:45 |
| `signup.login.pw_help` | 비밀번호를 잊었으면 학교의 기관 관리자(시간표 담당 선생님)에게 초기화를 부탁하세요. | 로그인 화면 › 비밀번호 칸 아래 · 가입 안내 › 로그인 화면을 열었을 때 | shared/text/signup.js:64 | web/src/App.jsx:55 |
| `signup.pending.title` | 승인 대기 | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:31 | web/src/signup/Pending.jsx:49 |
| `signup.pending.no_code` | 가입됐어요. 학교 명단에 연결되면 바로 쓸 수 있어요. 학교의 기관 관리자(시간표 담당 선생님)에게 아이디 **{아이디}** 를 알려 주세요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:69 | web/src/signup/Pending.jsx:70 |
| `signup.pending.with_code` | 기관 관리자에게 승인 요청을 보냈어요. 승인되면 바로 쓸 수 있어요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:70 | web/src/signup/Pending.jsx:54 |
| `signup.pending.school` | 요청한 학교: {학교} | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:71 | web/src/signup/Pending.jsx:55 |
| `signup.pending.avg` | 이 학교는 보통 {일수}일 안에 승인돼요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:72 | web/src/signup/Pending.jsx:56 |
| `signup.pending.expire_new` | 7일 안에 승인되지 않으면 다시 가입해야 해요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:73 | web/src/signup/Pending.jsx:59 |
| `signup.pending.expire_back` | 7일 안에 승인되지 않으면 초대 코드를 다시 받아야 해요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:74 | web/src/signup/Pending.jsx:59 |
| `signup.pending.dormant` | 소속된 학교가 없어 쉬고 있는 계정이에요. 학교에서 받은 초대 코드를 넣으면 다시 쓸 수 있어요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:75 | web/src/signup/Pending.jsx:69 |
| `signup.pending.unlinked` | {학교} 명단과 연결이 해제됐어요. 기관 관리자가 다시 연결하면 시간표가 보여요. | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:76 | web/src/signup/Pending.jsx:63 |
| `signup.pending.contact_org` | 기관 관리자 연락처: {연락처} | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:77 | web/src/signup/Pending.jsx:57 · web/src/signup/Pending.jsx:64 · web/src/signup/Pending.jsx:75 |
| `signup.pending.contact_super` | 총괄관리자 연락처: {연락처} | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:78 | web/src/signup/Pending.jsx:58 · web/src/signup/Pending.jsx:65 · web/src/signup/Pending.jsx:76 |
| `signup.pending.logout` | 로그아웃 | 승인 대기 화면 › 안내 글 · 연락처 · 단추 › 소속 없는 계정으로 로그인했을 때 | shared/text/signup.js:79 | web/src/signup/Pending.jsx:80 |
| `signup.copy.button` | 보낼 메시지 복사 | 승인 대기 화면 › 보낼 메시지 복사 단추 › 코드 없이 가입한 계정일 때 | shared/text/signup.js:83 | web/src/signup/Pending.jsx:71 |
| `signup.copy.done` | 복사했어요 | 승인 대기 화면 › 보낼 메시지 복사 단추 › 코드 없이 가입한 계정일 때 | shared/text/signup.js:84 | web/src/signup/Pending.jsx:72 |
| `signup.copy.fail` | 복사하지 못했어요. 아래 글을 직접 골라 복사해 주세요. | 승인 대기 화면 › 보낼 메시지 복사 단추 › 코드 없이 가입한 계정일 때 | shared/text/signup.js:85 | web/src/signup/Pending.jsx:73 |
| `signup.copy.body` | 안녕하세요. 「우리학교 시간표」에 가입했습니다. 제 아이디는 {아이디} 입니다. 명단 탭에서 제 이름 줄의 「계정 연결」 → 「아이디로 연결」에 이 아이디를 넣어 주시면 제가 직접 제 시간표를 볼 수 있습니다. 감사합니다.
{주소} | 승인 대기 화면 › 보낼 메시지 복사 단추 › 코드 없이 가입한 계정일 때 | shared/text/signup.js:86 | web/src/signup/Pending.jsx:27 |
| `signup.code.open` | 초대 코드 입력 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:90 | web/src/signup/CodeDialog.jsx:45 · web/src/signup/Pending.jsx:79 |
| `signup.code.label` | 초대 코드 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:91 | web/src/signup/CodeDialog.jsx:50 |
| `signup.code.submit` | 확인 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:42 | web/src/signup/CodeDialog.jsx:54 |
| `signup.code.cancel` | 그만두기 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:93 | web/src/signup/CodeDialog.jsx:53 · web/src/signup/CodeDialog.jsx:96 |
| `signup.code.linked` | {학교}에 연결됐어요. | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:94 | (grep 0건) |
| `signup.code.pending` | 기관 관리자에게 승인 요청을 보냈어요. | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:66 | (grep 0건) |
| `signup.code.recheck` | 이름과 생년월일을 한 번만 더 확인할게요. 이름 {이름} · 생년월일 {생년월일} — 맞으면 그대로 기관 관리자 승인으로 넘어가요. | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:96 | web/src/signup/CodeDialog.jsx:61 |
| `signup.code.recheck_ok` | 맞아요 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:97 | web/src/signup/CodeDialog.jsx:80 |
| `signup.code.recheck_fix` | 고칠게요 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:98 | web/src/signup/CodeDialog.jsx:79 |
| `signup.code.recheck_send` | 고쳐서 보내기 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:99 | web/src/signup/CodeDialog.jsx:86 |
| `signup.code.move` | {이전}에서 {새}(으로/로) 옮겨요. {이전} 명단에선 「전출」로 바뀌어요. | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:100 | web/src/signup/CodeDialog.jsx:93 |
| `signup.code.move_ok` | 옮기기 | 승인 대기 화면 › 초대 코드 입력 창 · 확인 단계 › 로그인한 상태에서 코드를 넣을 때 | shared/text/signup.js:101 | web/src/signup/CodeDialog.jsx:97 |
