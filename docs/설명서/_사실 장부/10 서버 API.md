# 10 서버 API — 사실 장부 (5권 개발자용)

> 앱 「우리학교 시간표」 0.3.21 · 근거는 워크트리 p-1506 의 `server/app.js` 와 `server/routes/*.js`. 줄 번호는 이 가지 기준.

## 센 방법과 대조

- 센 명령: `node /tmp/T-1506/routes.mjs <워크트리>` — `server/routes/*.js` 의 줄머리 `r.(get|post|put|patch|delete)(` 를 전부 잡는다(모든 라우터 변수 이름이 `r` 임을 grep 으로 확인 · `r[...]`·`.route(` 꼴 0건).
- 센 등록 줄: **223**(`server/routes/linkRequest.js:28-29` 의 `for` 한 줄이 `accept`·`decline` 두 경로를 등록). 표 줄: **224**(손으로 펼침). → 223 + 1 = 224 로 맞음. 줄 번호는 판 T-1713 기준 커밋 시점이다.
- 표 밖: `app.js` 가 직접 단 경로 둘(`GET /healthz/db` server/app.js:73 · `GET *` 화면 되돌림 app.js:186) — 아래 공통 표에 둠.
- `guard(...)`·`guard0(...)` 는 오류를 `next` 로 넘기는 감싸개라 권한 칸에서 뺐다. 「안:」 뒤는 길목 몸 안에서 역할로 가르는 검사.

| 파일 | 표 줄 | 마운트 |
|---|---|---|
| admin.js | 22 | server/app.js:124 |
| attendance.js | 9 | server/app.js:166 |
| audit-log.js | 1 | server/app.js:157 |
| auth.js | 9 | server/app.js:122 |
| backup.js | 1 | server/app.js:172 |
| board.js | 13 | server/app.js:128 |
| booking.js | 7 | server/app.js:169 |
| export.js | 9 | server/app.js:171 |
| generate.js | 8 | server/routes/timetables.js:71 (r.use(generateRouter) — timetablesRouter 안, server/app.js:164) |
| gridExcel.js | 4 | server/app.js:165 |
| linkRequest.js | 3 | server/app.js:127 |
| loads.js | 10 | server/app.js:160 |
| me.js | 1 | server/app.js:126 |
| notifications.js | 2 | server/app.js:125 |
| org.js | 4 | server/app.js:158 |
| pins.js | 4 | server/app.js:162 |
| roster.js | 32 | server/app.js:156 |
| rules.js | 2 | server/app.js:163 |
| school.js | 31 | server/app.js:159 |
| schoolSetup.js | 11 | server/app.js:161 |
| signup.js | 6 | server/app.js:123 |
| soft-weights.js | 5 | server/app.js:167 |
| substitute.js | 9 | server/app.js:168 |
| timetables.js | 10 | server/app.js:164 |
| transfer.js | 4 | server/app.js:170 |
| trash.js | 7 | server/app.js:173 |
| **합계** | **224** | |

## 공통 미들웨어 (app.js 순서대로)

| 무엇 | 거는 범위 | 값 | 근거 |
|---|---|---|---|
| helmet(CSP: self · style unsafe-inline · img data: · worker blob:) | 전부 | — | server/app.js:51-63 |
| JSON 본문 | 전부 | 1mb | server/app.js:64 |
| NUL 글자 거절 | 본문·쿼리 | 400 `admin.err.bad_input` | server/app.js:66-70 |
| `GET /healthz/db` | 세션 앞(로그인 안 봄) | DB `SELECT 1`, 2초 넘으면 503 | server/app.js:73-82 |
| 세션(express-session + connect-pg-simple) | 전부 | 쿠키 `sid` · httpOnly · sameSite lax · secure(COOKIE_SECURE≠false) · 15분마다 지난 세션 치움 · 비밀 키 쉼표로 여러 개 | server/app.js:86-99 |
| 세션 유지 기간 | 로그인 때 | 「기억」이면 30일, 아니면 브라우저 닫으면 끝 | auth.js:41 |
| CSRF | GET·HEAD·OPTIONS 뺀 전부 | 세션 토큰 = 헤더 `x-csrf-token`(timingSafeEqual) · 틀리면 403 + 새 토큰 | server/app.js:102-113 |
| 캐시 금지 | `/api` | `Cache-Control: no-store` | server/app.js:116 |
| 속도 제한 apiLimit | `/api` | 1분 300회(opts.apiLimit) | server/app.js:118-119 |
| 낱말 범위 wordsScope | `/api` | 학교가 고른 낱말로 서버 글 | server/app.js:120 |
| 보관 학기 시간표 고치기 되묻기 | `/api/orgs/:orgId/timetables/:tid` GET·HEAD 뺀 것 | 보관 학기면 409 needConfirm · force 면 감사 `archived.force_edit` | server/app.js:130-138 |
| 보관 학기 시수·고정·반 고치기 되묻기 | `/api/orgs/:orgId/(loads\|pins\|classrooms)/:id` GET·HEAD 뺀 것 | 같은 409 | server/app.js:139-155 |
| 없는 `/api` | 마지막 | 404 | server/app.js:175 |
| 화면 파일·SPA 되돌림 | `/assets`(1년 캐시) · `GET *` → index.html | — | server/app.js:177-189 |
| 오류 처리 | 마지막 | 500 은 오류 기록에 남기고 reportId 만 응답 | server/app.js:191-199 |

| 길목별 속도 제한 | 값 | 근거 |
|---|---|---|
| loginLimit(`POST /api/auth/login`) | 15분 30회 · 성공은 안 셈 | server/routes/auth.js:66 |
| pwLimit(`POST /api/auth/password`) | 15분 30회 · 성공은 안 셈 · 값은 opts.loginLimit 을 같이 씀 | server/routes/auth.js:235 |
| codeLimit(`/api/signup/code…`) | 15분 60회 | server/routes/signup.js:158 |
| errLimit(`POST /api/board/errors`) | 1분 20회 | server/routes/board.js:174 |
| 가입 하루 한도 | IP 하루·학교 하루(코드 있을 때) → 429 | signup.js 가입 길목 안(server/routes/signup.js:201 아래) |
| 로그인 실패 잠금 | MAX_FAILS 회 넘으면 LOCK_MINUTES 동안 잠김 | server/routes/auth.js:122-127 |

| 본문 raw 한도 | 근거 |
|---|---|
| 엑셀 5mb(rawXlsx·raw) | server/routes/gridExcel.js:25 · server/routes/roster.js:862 · server/routes/schoolSetup.js:45 · server/routes/loads.js:298 · server/routes/export.js:110 |
| 명단 가져오기 2mb | server/routes/roster.js:944 |
| 게시판 첨부 11mb(파일 10MB 상한) | server/routes/board.js:392 · server/routes/board.js:138 |

## 라우터별 표

### admin.js — 22줄 · 접두사 `/api/admin` · 마운트 server/app.js:124

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/admin/orgs/:id/audit` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 하나의 감사 로그(누가·언제·무엇만 — before/after 값은 비움, server/routes/admin.js:64) | server/routes/admin.js:64 |
| GET | `/api/admin/orgs` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 목록(관리자 수 포함) | server/routes/admin.js:75 |
| POST | `/api/admin/orgs` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 등록 | server/routes/admin.js:91 |
| PATCH | `/api/admin/orgs/:id` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 상태(사용/중지)·이름·표기·코드 고치기 — 상위 기관 자신은 못 멈춤 · 중지하면 그 기관 세션 전부 끊음(admin.js:126) | server/routes/admin.js:107 |
| GET | `/api/admin/orgs/:id/admins` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 관리자 목록(이름·ID·상태만) — 비밀번호 초기화 대상 고르기용 | server/routes/admin.js:135 |
| POST | `/api/admin/orgs/:id/first-admin` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 첫 관리자 만들기(이미 있는 ID 면 그 계정에 소속만 더함 — 겸임) | server/routes/admin.js:152 |
| POST | `/api/admin/orgs/:id/members` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 겸임 소속 추가 — 이미 있는 계정에 이 기관 소속·역할을 더함 | server/routes/admin.js:170 |
| POST | `/api/admin/orgs/:id/reset-password` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 비밀번호 초기화(비상문, 겸임 계정 포함) — 임시 비밀번호 한 번 보임 · 시스템관리자 계정은 404(admin.js:197) | server/routes/admin.js:189 |
| GET | `/api/admin/orgs/:id/delete-preview` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 삭제 미리보기 — 영향 수만 | server/routes/admin.js:217 |
| DELETE | `/api/admin/orgs/:id` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 삭제 — 중지된 기관만 · 확인 글자 = 기관 이름 · 표시 삭제 | server/routes/admin.js:235 |
| GET | `/api/admin/users/:uid/delete-preview` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 계정 삭제 미리보기 — 사라지는 것의 수만 | server/routes/admin.js:261 |
| DELETE | `/api/admin/users/:uid` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 계정 삭제 — 확인 글자 = 로그인 ID · 자기 자신·마지막 시스템관리자·어느 기관의 마지막 관리자면 409 needConfirm(force 로 진행) | server/routes/admin.js:279 |
| POST | `/api/admin/orgs/:id/admins/:uid/demote` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 관리자 떼기 — 역할만 교직원으로 · 마지막 관리자면 409 needConfirm · 세션 끊음(admin.js:320) | server/routes/admin.js:310 |
| GET | `/api/admin/accounts/unlinked` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 소속 없는 계정 목록(adminAccounts.unlinked) | server/routes/admin.js:329 |
| GET | `/api/admin/schools/no-admin` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 기관 관리자 없는 학교 목록(adminAccounts.noAdminSchools) | server/routes/admin.js:330 |
| GET | `/api/admin/signup-watch` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 최근 하루 가입 시도·의심 수와 캡차 스위치 상태(adminAccounts.watch) | server/routes/admin.js:331 |
| PUT | `/api/admin/signup-captcha` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 가입 캡차 스위치 켜고 끄기(adminAccounts.setCaptcha) | server/routes/admin.js:332 |
| POST | `/api/admin/users/:uid/lock` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 계정 잠그기(adminAccounts.lock(true)) — 세션 끊음(adminAccounts.js:115) | server/routes/admin.js:333 |
| POST | `/api/admin/users/:uid/unlock` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 계정 잠금 풀기(adminAccounts.lock(false)) | server/routes/admin.js:334 |
| GET | `/api/admin/error-reports` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 오류 기록 목록(한 건·최근 순) — 4권 19장 **오류 기록** 탭이 부름 | server/routes/admin.js:335 |
| GET | `/api/admin/contact` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 총괄관리자 연락처 읽기(adminAccounts.getContact) | server/routes/admin.js:336 |
| PUT | `/api/admin/contact` | (라우터) requireSystemAction('org.manage')(admin.js:58) | 총괄관리자 연락처 저장(adminAccounts.setContact) | server/routes/admin.js:337 |

### attendance.js — 9줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:166

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/attendance` | `own` = requireOrgAction('attendance.own') · 안: 관리자(attendance.manage)면 전체, 아니면 내 것(attendance.js:107) | 그 달(ym) 근태 목록 | server/routes/attendance.js:104 |
| GET | `/api/orgs/:orgId/attendance/summary` | `own` = requireOrgAction('attendance.own') · 안: 관리자면 전체, 아니면 내 것(server/routes/attendance.js:117) | 그 달(ym) 근태 합계 | server/routes/attendance.js:117 |
| POST | `/api/orgs/:orgId/attendance` | `own` = requireOrgAction('attendance.own') · 안: 남의 줄은 attendance.manage 만(attendance.js:63) | 근태 한 줄 넣기(같은 날 있으면 overwrite 로 덮기) · 업무 규칙 위반은 confirm 으로 되물음 | server/routes/attendance.js:130 |
| PATCH | `/api/orgs/:orgId/attendance/:id` | `own` = requireOrgAction('attendance.own') · 안: 남의 줄은 attendance.manage 만(attendance.js:158) | 근태 한 줄 고치기 | server/routes/attendance.js:162 |
| DELETE | `/api/orgs/:orgId/attendance/:id` | `own` = requireOrgAction('attendance.own') · 안: 남의 줄은 attendance.manage 만(attendance.js:158) | 근태 한 줄 지우기(표시만) | server/routes/attendance.js:197 |
| POST | `/api/orgs/:orgId/attendance/close` | `manage` = requireOrgAction('attendance.manage') | 월 마감 | server/routes/attendance.js:211 |
| DELETE | `/api/orgs/:orgId/attendance/close/:ym` | `manage` = requireOrgAction('attendance.manage') | 월 마감 풀기 | server/routes/attendance.js:219 |
| GET | `/api/orgs/:orgId/attendance/allowed` | `own` = requireOrgAction('attendance.own') | 허용 교과 읽기 | server/routes/attendance.js:228 |
| PUT | `/api/orgs/:orgId/attendance/allowed` | `manage` = requireOrgAction('attendance.manage') | 사람별 허용 교과 저장 | server/routes/attendance.js:234 |

### audit-log.js — 1줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:157

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/audit` | `requireOrgAction('audit.view')` | 이 기관 감사 로그 쪽 읽기(auditPage) | server/routes/audit-log.js:70 |

### auth.js — 9줄 · 접두사 `/api/auth` · 마운트 server/app.js:122

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/auth/orgs` | 없음(로그인 안 봄) | 로그인 화면 기관 고르기 목록 — 사용 중 기관 이름만 | server/routes/auth.js:69 |
| GET | `/api/auth/session` | 없음(로그인 안 봄) | 지금 세션 + CSRF 토큰 | server/routes/auth.js:79 |
| POST | `/api/auth/login` | 없음(로그인 안 봄) · [속도 제한 loginLimit] | 로그인 — 실패 횟수 차면 잠시 잠김 · 소속 여럿이면 고르기(choose) · 소속 없으면 학교 없는 세션 | server/routes/auth.js:92 |
| POST | `/api/auth/pick-org` | 없음(로그인 안 봄) | 로그인 뒤 소속 고르기 — 비밀번호 맞은 세션(pending)의 목록 안 기관만 | server/routes/auth.js:155 |
| GET | `/api/auth/memberships` | `requireLogin` | 내 소속 목록(겸임이면 둘 이상) | server/routes/auth.js:189 |
| POST | `/api/auth/switch-org` | `requireLogin` | 현재 기관 바꾸기 — 내 소속만(아니면 404) · 세션 ID 새로 발급 | server/routes/auth.js:203 |
| POST | `/api/auth/logout` | 없음(로그인 안 봄) | 로그아웃 | server/routes/auth.js:230 |
| POST | `/api/auth/password` | `requireLogin` · [속도 제한 pwLimit] | 비밀번호 바꾸기 — 성공하면 다른 세션 끊음(server/routes/auth.js:246) | server/routes/auth.js:236 |
| POST | `/api/auth/logout-others` | `requireLogin` | 로그인된 다른 기기 끊기 | server/routes/auth.js:259 |

### backup.js — 1줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:172

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/backup` | `requireOrgAction('school.backup')` | 학교 자료 내려받기(백업) | server/routes/backup.js:56 |

### board.js — 13줄 · 접두사 `/api/board` · 마운트 server/app.js:128

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| POST | `/api/board/errors` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · [속도 제한 errLimit] | 화면 오류 기록 받기 — 로그인 전에도 받음(requireLogin 앞) | server/routes/board.js:175 |
| GET | `/api/board/posts` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 볼 수 있는 글 = 내 글·public·(총괄)sysadmin 범위·(기관 관리자)우리 학교 org_admins 범위(server/routes/board.js:39-41) | 도움·요청 글 목록 — 내가 볼 수 있는 글(stage·kind·tag·mine) | server/routes/board.js:186 |
| GET | `/api/board/similar` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 같은 VIS 조건(server/routes/board.js:39-41) | 비슷한 글 — 제목 낱말이 겹치는 글 | server/routes/board.js:206 |
| GET | `/api/board/posts/:id` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 같은 VIS 조건(findVisible) | 글 하나 + 답글 + 묶인 글 | server/routes/board.js:227 |
| POST | `/api/board/posts` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: can(role,'board.write') + 소속 있음(board.js:260) | 글쓰기 — 소속 없는 계정·승인 대기 계정은 403 | server/routes/board.js:258 |
| POST | `/api/board/posts/:id/comments` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: mayManage = 총괄관리자 또는 우리 학교 글의 기관 관리자(shared/text/board.js:66,282) | 답글 — 총괄관리자·(우리 학교 글이면) 기관 관리자 | server/routes/board.js:278 |
| PATCH | `/api/board/posts/:id/stage` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 총괄관리자, 또는 mayManage + 공개 범위 org_admins + can(board.stage)(board.js:311) | 처리 상태 바꾸기 | server/routes/board.js:303 |
| PATCH | `/api/board/posts/:id/kind` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: mayManage(server/routes/board.js:317) | 글 종류 고치기 | server/routes/board.js:322 |
| PUT | `/api/board/posts/:id/tags` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: mayManage(server/routes/board.js:332) | 태그 붙이기 | server/routes/board.js:337 |
| PUT | `/api/board/posts/:id/group` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: mayManage(server/routes/board.js:348,353) | 비슷한 글 묶기·풀기(groupId null) | server/routes/board.js:353 |
| POST | `/api/board/posts/:id/raise` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 기관 관리자 + mayManage + 공개 범위 org_admins(server/routes/board.js:369-370) | 「기관 관리자만」 글을 「기관 관리자와 총괄관리자」로 올리기(거꾸로 없음) | server/routes/board.js:376 |
| POST | `/api/board/posts/:id/attachments` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: 글쓴이 본인만(board.js:401) · [본문 raw 11mb] | 첨부 올리기 — 글쓴이만 · 10MB · 글당 5개 · 확장자+첫 바이트 검사 | server/routes/board.js:393 |
| GET | `/api/board/attachments/:id` | (라우터) requireLogin(server/routes/board.js:177 — /errors 뒤부터) · 안: VIS 조건(board.js:421) | 첨부 내려받기 — 글을 볼 수 있는 사람만 · 90일 지나 비운 것은 410 | server/routes/board.js:415 |

### booking.js — 7줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:169

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/bookings` | `own` = requireOrgAction('booking.own') | 특별실 예약 목록(from~to) | server/routes/booking.js:65 |
| POST | `/api/orgs/:orgId/bookings` | `own` = requireOrgAction('booking.own') | 특별실 예약하기 | server/routes/booking.js:80 |
| DELETE | `/api/orgs/:orgId/bookings/:bid` | `own` = requireOrgAction('booking.own') · 안: 남의 예약은 booking.manage 만(booking.js:125) | 예약 취소 | server/routes/booking.js:118 |
| GET | `/api/orgs/:orgId/room-locks` | `own` = requireOrgAction('booking.own') | 고정 칸 잠금 목록 | server/routes/booking.js:133 |
| POST | `/api/orgs/:orgId/room-locks` | `manage` = requireOrgAction('booking.manage') | 고정 칸 잠금 만들기(요일·교시) | server/routes/booking.js:141 |
| DELETE | `/api/orgs/:orgId/room-locks/:lid` | `manage` = requireOrgAction('booking.manage') | 고정 칸 잠금 풀기 | server/routes/booking.js:155 |
| GET | `/api/orgs/:orgId/rooms/free` | `own` = requireOrgAction('booking.own') | 빈 특별실 찾기(그 날 그 교시) | server/routes/booking.js:167 |

### export.js — 9줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:171

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/export/targets` | `view` = requireOrgAction('timetable.view') | 내려받을 시간표 고르기 목록 — 확정본 먼저, 시안 뒤 | server/routes/export.js:49 |
| GET | `/api/orgs/:orgId/export/settings` | `view` = requireOrgAction('timetable.view') | 출력 설정(색 등) 읽기 | server/routes/export.js:57 |
| PUT | `/api/orgs/:orgId/export/settings` | `edit` = requireOrgAction('timetable.edit') | 출력 설정 저장 | server/routes/export.js:58 |
| GET | `/api/orgs/:orgId/timetables/:tid/export.:fmt` | `view` = requireOrgAction('timetable.view') · 안: 시안은 timetable.edit 만(seesDrafts, server/routes/export.js:67) | 시간표 내려받기 pdf·xlsx·hwpx(?view=class\|teacher &id=) | server/routes/export.js:68 |
| GET | `/api/orgs/:orgId/lunch-clock` | `view` = requireOrgAction('timetable.view') | 급식 교대 벽시계 — 학년별 점심 시각을 교대로 묶음 | server/routes/export.js:86 |
| GET | `/api/orgs/:orgId/timetables/:tid/compare` | `view` = requireOrgAction('timetable.view') · 안: 시안은 timetable.edit 만(seesDrafts, server/routes/export.js:92) | 두 반 나란히 비교(?a=&b=) | server/routes/export.js:92 |
| GET | `/api/orgs/:orgId/homeroom-subjects/template` | `edit` = requireOrgAction('timetable.edit') | 담임 과목 취합본 양식 내려받기 | server/routes/export.js:105 |
| POST | `/api/orgs/:orgId/homeroom-subjects/preview` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 담임 과목 취합본 미리보기(쓰지 않음) | server/routes/export.js:111 |
| POST | `/api/orgs/:orgId/homeroom-subjects/apply` | `edit` = requireOrgAction('timetable.edit') | 담임 과목 취합본 반영 — 읽힌 줄만 시수표에 | server/routes/export.js:127 |

### generate.js — 8줄 · 접두사 `/api/orgs/:orgId` · 마운트 timetables.js:71 (r.use(generateRouter) — timetablesRouter 안, server/app.js:164)

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/gen/input` | `edit` = requireOrgAction('timetable.edit') | 자동 생성 재료 한 번에(반·교시·시수표·고정/금지·교과·교사·특별실·규칙 수위) | server/routes/generate.js:178 |
| POST | `/api/orgs/:orgId/timetables/generated` | `edit` = requireOrgAction('timetable.edit') | 생성 결과를 새 시안으로 저장 | server/routes/generate.js:223 |
| POST | `/api/orgs/:orgId/timetables/:tid/copy` | `edit` = requireOrgAction('timetable.edit') | 시안 복제(확정본을 복제해도 새것은 시안) | server/routes/generate.js:254 |
| DELETE | `/api/orgs/:orgId/timetables/:tid` | `edit` = requireOrgAction('timetable.edit') | 시안 지우기(표시 삭제 · 휴지통 묶음) | server/routes/generate.js:267 |
| POST | `/api/orgs/:orgId/timetables/:tid/confirm` | `edit` = requireOrgAction('timetable.edit') | 확정 — 적용 시작일·끝나는 날(비우면 끝 없음)과 함께 | server/routes/generate.js:279 |
| POST | `/api/orgs/:orgId/timetables/:tid/unconfirm` | `edit` = requireOrgAction('timetable.edit') | 확정 풀기(다시 시안) | server/routes/generate.js:304 |
| PATCH | `/api/orgs/:orgId/timetables/:tid` | `edit` = requireOrgAction('timetable.edit') | 시간표 이름 바꾸기 | server/routes/generate.js:315 |
| GET | `/api/orgs/:orgId/timetables/:tid/gen-info` | `view` = requireOrgAction('timetable.view') | 생성 정보(순위·못 놓은 시수 등) 읽기 | server/routes/generate.js:328 |

### gridExcel.js — 4줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:165

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/timetables/:tid/grid-excel` | `view` = requireOrgAction('timetable.view') | 격자 엑셀 내려받기 | server/routes/gridExcel.js:47 |
| POST | `/api/orgs/:orgId/timetables/:tid/grid-excel/preview` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 격자 엑셀 미리보기(바뀔 칸 수·오류) | server/routes/gridExcel.js:59 |
| POST | `/api/orgs/:orgId/timetables/:tid/grid-excel/apply` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 격자 엑셀 반영 — 확정본이면 ?confirm=1 없이는 409 | server/routes/gridExcel.js:69 |
| POST | `/api/orgs/:orgId/timetables/:tid/grid-excel/undo` | `edit` = requireOrgAction('timetable.edit') | 격자 엑셀 반영 되돌리기(batchId) | server/routes/gridExcel.js:87 |

### linkRequest.js — 3줄 · 접두사 `/api/link-requests` · 마운트 server/app.js:127

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/link-requests` | (라우터) requireLogin(linkRequest.js:17) | 나에게 온 연결 요청 목록 | linkRequest.js:20 |
| POST | `/api/link-requests/:id/accept` | (라우터) requireLogin(linkRequest.js:17) | 연결 요청 승낙(acceptLinkRequest) | linkRequest.js:29 |
| POST | `/api/link-requests/:id/decline` | (라우터) requireLogin(linkRequest.js:17) | 연결 요청 거절(declineLinkRequest) | linkRequest.js:29 |

### loads.js — 10줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:160

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/loads` | `view` = requireOrgAction('timetable.view') | 시수표 읽기(반·규칙 재료는 뺌) | server/routes/loads.js:266 |
| GET | `/api/orgs/:orgId/loads/vacant` | `view` = requireOrgAction('timetable.view') | 담당이 빈 담임·수업 목록 | server/routes/loads.js:271 |
| GET | `/api/orgs/:orgId/loads/effective` | `view` = requireOrgAction('timetable.view') | 반마다 펼친 시수표(마스터 적용) | server/routes/loads.js:276 |
| GET | `/api/orgs/:orgId/loads/template` | `edit` = requireOrgAction('timetable.edit') | 시수표 엑셀 양식 내려받기 | server/routes/loads.js:285 |
| POST | `/api/orgs/:orgId/loads/wide/errors` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 반 고르기 파일의 틀린 칸 표시 파일 돌려주기(오류 없으면 204 · 쓰지 않음) | server/routes/loads.js:316 |
| POST | `/api/orgs/:orgId/loads/preview` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 시수표 엑셀 미리보기(쓰지 않음) | server/routes/loads.js:331 |
| POST | `/api/orgs/:orgId/loads/apply` | `edit` = requireOrgAction('timetable.edit') · [본문 raw] | 시수표 엑셀 반영 — 처음 보는 이름은 409 needNames 로 한 번 물음 | server/routes/loads.js:361 |
| POST | `/api/orgs/:orgId/loads` | `edit` = requireOrgAction('timetable.edit') | 시수표 한 줄 넣기 | server/routes/loads.js:406 |
| PATCH | `/api/orgs/:orgId/loads/:id` | `edit` = requireOrgAction('timetable.edit') | 시수표 한 줄 고치기 | server/routes/loads.js:426 |
| DELETE | `/api/orgs/:orgId/loads/:id` | `edit` = requireOrgAction('timetable.edit') | 시수표 한 줄 지우기(표시만) | server/routes/loads.js:450 |

### me.js — 1줄 · 접두사 `/api/me` · 마운트 server/app.js:126

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| POST | `/api/me/leave` | (라우터) requireLogin(me.js:16) · 안: 시스템관리자 소속 줄은 대상 아님(me.js:26) | 이 학교에서 나가기 — 마지막 기관 관리자면 409 needConfirm · 성공하면 세션 끝 | server/routes/me.js:18 |

### notifications.js — 2줄 · 접두사 `/api/notifications` · 마운트 server/app.js:125

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/notifications` | (라우터) requireLogin(server/routes/notifications.js:16) · 안: 보이는 소식은 VISIBLE_SQL(총괄관리자 여부·기관 관리자 여부로 범위) · 할 일은 기관 관리자만(server/routes/notifications.js:16) | 내 종(소식) 목록·안 읽은 수·할 일(기관 관리자: 가입 승인·전출 건수) | server/routes/notifications.js:16 |
| POST | `/api/notifications/read` | (라우터) requireLogin(server/routes/notifications.js:16) | 소식 읽음 표시(ids 또는 all) | server/routes/notifications.js:52 |

### org.js — 4줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:158

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/classrooms` | `requireOrgAction('timetable.view')` | 반 목록(학기 범위) | server/routes/org.js:45 |
| GET | `/api/orgs/:orgId/classrooms/:id` | `requireOrgAction('timetable.view')` | 반 하나 | server/routes/org.js:57 |
| GET | `/api/orgs/:orgId/org/config` | `requireOrgAction('timetable.view')` | 기관 설정(낱말·역할 이름 등) 읽기 | server/routes/org.js:74 |
| PUT | `/api/orgs/:orgId/org/config` | `requireOrgAction('timetable.edit')` | 기관 설정 저장 | server/routes/org.js:75 |

### pins.js — 4줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:162

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/pins` | `requireOrgAction('timetable.view')` | 고정·금지·피하기 목록 — timetable.edit 없으면 내 교사 칸 것만(server/routes/pins.js:92-93) | server/routes/pins.js:88 |
| POST | `/api/orgs/:orgId/pins` | `requireOrgAction('timetable.edit')` | 고정·금지·피하기 하나 넣기 | server/routes/pins.js:102 |
| POST | `/api/orgs/:orgId/pins/bulk` | `requireOrgAction('timetable.edit')` | 고정·금지·피하기·풀기 여러 칸 한 번에(되돌리기 묶음) | server/routes/pins.js:124 |
| DELETE | `/api/orgs/:orgId/pins/:id` | `requireOrgAction('timetable.edit')` | 고정·금지·피하기 지우기(표시만) | server/routes/pins.js:160 |

### roster.js — 32줄 · 접두사 `/api/orgs/:orgId/roster` · 마운트 server/app.js:156

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/roster` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단 목록 | roster.js:99 |
| GET | `/api/orgs/:orgId/roster/gather-on` | (라우터) requireOrgAction('school.manage')(server/routes/roster.js:59) | 「교과별로 따로 모으기」를 보일 학교인가 | server/routes/roster.js:123 |
| POST | `/api/orgs/:orgId/roster` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단에 사람 넣기(loginId 있으면 계정도) | roster.js:127 |
| POST | `/api/orgs/:orgId/roster/concurrent` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 겸임 데려오기 — 계정 주인에게 연결 요청(202) | server/routes/roster.js:151 |
| PATCH | `/api/orgs/:orgId/roster/:mid` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단 줄 고치기(역할·담당·이름·생일·아이디·재직 상태·생성 옵션) | server/routes/roster.js:209 |
| POST | `/api/orgs/:orgId/roster/status` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 여러 줄 재직 상태 한 번에 | server/routes/roster.js:256 |
| DELETE | `/api/orgs/:orgId/roster/:mid` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 소속 떼기(이 기관 멤버십만 · 휴지통 묶음) | server/routes/roster.js:281 |
| POST | `/api/orgs/:orgId/roster/:mid/link` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단 줄에 아이디로 계정 연결(다른 학교 재직이면 전출 요청 202) | server/routes/roster.js:371 |
| GET | `/api/orgs/:orgId/roster/link-requests` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 이 학교가 보낸 연결 요청 목록 | server/routes/roster.js:406 |
| DELETE | `/api/orgs/:orgId/roster/link-requests/:id` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 보낸 연결 요청 거두기 | server/routes/roster.js:414 |
| PUT | `/api/orgs/:orgId/roster/:mid/concurrent` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 겸임 기간 바꾸기 | server/routes/roster.js:427 |
| POST | `/api/orgs/:orgId/roster/:mid/account` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 계정 만들어 주기 — 임시 비밀번호 한 번 | server/routes/roster.js:449 |
| POST | `/api/orgs/:orgId/roster/:mid/invite` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 초대 코드 발급·재발급(7일) | server/routes/roster.js:472 |
| DELETE | `/api/orgs/:orgId/roster/:mid/link` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 연결 해제 — 계정은 「연결 안 된 계정」 묶음(30일) | server/routes/roster.js:490 |
| GET | `/api/orgs/:orgId/roster/unlinked` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 「연결 안 된 계정」 묶음 목록 | server/routes/roster.js:506 |
| POST | `/api/orgs/:orgId/roster/unlinked/:uid/link` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 묶음 계정을 명단 줄에 연결 | server/routes/roster.js:532 |
| POST | `/api/orgs/:orgId/roster/unlinked/:uid/release` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 묶음 계정을 학교에서 내보내기(다른 소속 없으면 휴면) | server/routes/roster.js:549 |
| POST | `/api/orgs/:orgId/roster/contact-nudge` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 연락처 적기 권유를 보일지 | server/routes/roster.js:642 |
| GET | `/api/orgs/:orgId/roster/approvals` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 가입 승인 대기 목록 | server/routes/roster.js:651 |
| POST | `/api/orgs/:orgId/roster/approvals/:uid/approve` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 가입 한 건 승인 | server/routes/roster.js:684 |
| POST | `/api/orgs/:orgId/roster/approvals/bulk` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 가입 일괄 승인 | server/routes/roster.js:697 |
| POST | `/api/orgs/:orgId/roster/approvals/:uid/use-other` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 「이 계정으로 연결」 — 같은 사람으로 보이는 다른 계정에 연결 | server/routes/roster.js:719 |
| POST | `/api/orgs/:orgId/roster/:mid/reset-password` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 비밀번호 초기화 — 임시 비밀번호 한 번 · 겸임 계정은 막음(server/routes/roster.js:86-89 sharedElsewhere) | server/routes/roster.js:771 |
| GET | `/api/orgs/:orgId/roster/excel` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 학교 자료 통째 엑셀 내려받기 | server/routes/roster.js:864 |
| POST | `/api/orgs/:orgId/roster/excel/preview` | (라우터) requireOrgAction('school.manage')(roster.js:73) · [본문 raw] | 학교 자료 통째 엑셀 미리보기 | server/routes/roster.js:878 |
| POST | `/api/orgs/:orgId/roster/excel/apply` | (라우터) requireOrgAction('school.manage')(roster.js:73) · [본문 raw] | 학교 자료 통째 엑셀 반영(?remove·?names·?drop) | server/routes/roster.js:902 |
| POST | `/api/orgs/:orgId/roster/excel/undo` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 학교 자료 통째 엑셀 반영 되돌리기(batchId) | server/routes/roster.js:914 |
| GET | `/api/orgs/:orgId/roster/template` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단 엑셀 양식 내려받기 | server/routes/roster.js:926 |
| POST | `/api/orgs/:orgId/roster/import/preview` | (라우터) requireOrgAction('school.manage')(roster.js:73) · [본문 raw 2mb] | 명단 파일 읽어 열 이름+줄 돌려주기(저장 안 함) | server/routes/roster.js:944 |
| POST | `/api/orgs/:orgId/roster/import` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 명단 줄별로 만들기 — 임시 비밀번호는 응답 한 번 | server/routes/roster.js:985 |
| POST | `/api/orgs/:orgId/roster/bulk-link` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 여러 줄 계정 일괄 연결 | server/routes/roster.js:1102 |
| POST | `/api/orgs/:orgId/roster/invites/bulk` | (라우터) requireOrgAction('school.manage')(roster.js:73) | 초대 코드 일괄 발급(+xlsx) | server/routes/roster.js:1122 |

### rules.js — 2줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:163

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/rules` | `requireOrgAction('timetable.view')` | 업무 규칙 수위 읽기 | server/routes/rules.js:13 |
| PUT | `/api/orgs/:orgId/rules` | `requireOrgAction('school.manage')` | 업무 규칙 수위 저장 | server/routes/rules.js:19 |

### school.js — 31줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:159

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/term` | `view` = requireOrgAction('timetable.view') | 지금 학기(없으면 만듦) | server/routes/school.js:174 |
| GET | `/api/orgs/:orgId/terms` | `view` = requireOrgAction('timetable.view') | 학기 목록(보관 포함) | server/routes/school.js:177 |
| GET | `/api/orgs/:orgId/terms/:termId/overview` | `view` = requireOrgAction('timetable.view') | 보관 학기 개요(읽기 전용) | server/routes/school.js:180 |
| POST | `/api/orgs/:orgId/terms/new-semester` | `manage` = requireOrgAction('school.manage') | 새 학기 시작 — 지난 학기 보관 · confirm 없이는 409 | server/routes/school.js:195 |
| POST | `/api/orgs/:orgId/terms/import-previous` | `manage` = requireOrgAction('school.manage') | 지난 학기 반·시수표·고정·금지·피하기 가져오기(없는 것만) | server/routes/school.js:223 |
| POST | `/api/orgs/:orgId/quick-start` | `manage` = requireOrgAction('school.manage') | 빠른 시작(학기·반·교시·빈 시안) — 반이 있으면 409 | server/routes/school.js:238 |
| GET | `/api/orgs/:orgId/school/periods` | `view` = requireOrgAction('timetable.view') | 학년별 교시·점심 읽기 | server/routes/school.js:275 |
| PUT | `/api/orgs/:orgId/school/periods` | `manage` = requireOrgAction('school.manage') | 학년별 교시·점심 저장 | server/routes/school.js:279 |
| POST | `/api/orgs/:orgId/classrooms` | `manage` = requireOrgAction('school.manage') | 반 하나 만들기 | server/routes/school.js:300 |
| POST | `/api/orgs/:orgId/classrooms/bulk` | `manage` = requireOrgAction('school.manage') | 한 학년 반 한꺼번에 만들기 | server/routes/school.js:312 |
| PATCH | `/api/orgs/:orgId/classrooms/:id` | `manage` = requireOrgAction('school.manage') | 반 고치기(학생 수·담임) | server/routes/school.js:325 |
| DELETE | `/api/orgs/:orgId/classrooms/:id` | `manage` = requireOrgAction('school.manage') | 반 지우기(딸린 것까지 휴지통 묶음 · removeRoute) | server/routes/school.js:343 |
| GET | `/api/orgs/:orgId/subjects` | `view` = requireOrgAction('timetable.view') | 교과 목록 | server/routes/school.js:346 |
| POST | `/api/orgs/:orgId/subjects/preset-reload` | `manage` = requireOrgAction('school.manage') | 교과 프리셋 다시 불러오기 | server/routes/school.js:355 |
| POST | `/api/orgs/:orgId/subjects` | `manage` = requireOrgAction('school.manage') | 교과 만들기 | server/routes/school.js:387 |
| PATCH | `/api/orgs/:orgId/subjects/:id` | `manage` = requireOrgAction('school.manage') | 교과 고치기·숨기기 | server/routes/school.js:394 |
| DELETE | `/api/orgs/:orgId/subjects/:id` | `manage` = requireOrgAction('school.manage') | 교과 지우기(휴지통 묶음 · removeRoute) | server/routes/school.js:409 |
| GET | `/api/orgs/:orgId/special-rooms` | `view` = requireOrgAction('timetable.view') | 특별실 목록 | server/routes/school.js:412 |
| POST | `/api/orgs/:orgId/special-rooms` | `manage` = requireOrgAction('school.manage') | 특별실 만들기 | server/routes/school.js:416 |
| PATCH | `/api/orgs/:orgId/special-rooms/:id` | `manage` = requireOrgAction('school.manage') | 특별실 고치기 | server/routes/school.js:422 |
| DELETE | `/api/orgs/:orgId/special-rooms/:id` | `manage` = requireOrgAction('school.manage') | 특별실 지우기(휴지통 묶음 · removeRoute) | server/routes/school.js:433 |
| GET | `/api/orgs/:orgId/special-room-groups` | `view` = requireOrgAction('timetable.view') | 특별실 묶음 목록 | server/routes/school.js:446 |
| POST | `/api/orgs/:orgId/special-room-groups` | `manage` = requireOrgAction('school.manage') | 특별실 묶음 만들기 | server/routes/school.js:450 |
| PATCH | `/api/orgs/:orgId/special-room-groups/:id` | `manage` = requireOrgAction('school.manage') | 특별실 묶음 고치기 | server/routes/school.js:459 |
| DELETE | `/api/orgs/:orgId/special-room-groups/:id` | `manage` = requireOrgAction('school.manage') | 특별실 묶음 지우기(시수표 줄은 남기고 묶음 칸만 비움) | server/routes/school.js:474 |
| GET | `/api/orgs/:orgId/special-room-rules` | `view` = requireOrgAction('timetable.view') | 특별실 규칙 목록(?room=) | server/routes/school.js:514 |
| POST | `/api/orgs/:orgId/special-room-rules` | `manage` = requireOrgAction('school.manage') | 특별실 규칙 만들기 | server/routes/school.js:520 |
| PATCH | `/api/orgs/:orgId/special-room-rules/:id` | `manage` = requireOrgAction('school.manage') | 특별실 규칙 고치기 | server/routes/school.js:532 |
| DELETE | `/api/orgs/:orgId/special-room-rules/:id` | `manage` = requireOrgAction('school.manage') | 특별실 규칙 지우기 | server/routes/school.js:553 |
| GET | `/api/orgs/:orgId/specialists` | `view` = requireOrgAction('timetable.view') | 전담·비교과 탭 목록 | server/routes/school.js:563 |
| PATCH | `/api/orgs/:orgId/specialists/:mid` | `manage` = requireOrgAction('school.manage') | 전담·비교과 담당 구분 바꾸기 | server/routes/school.js:571 |

### schoolSetup.js — 11줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:161

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/school-setup/status` | `view` = requireOrgAction('timetable.view') | 학교 자료 넣기 단계 상태 | server/routes/schoolSetup.js:159 |
| POST | `/api/orgs/:orgId/school-setup/similar-rooms/dismiss` | `requireOrgAction('school.manage')` | 비슷한 방 「따로 써요」 — 다시 안 알림 | server/routes/schoolSetup.js:164 |
| POST | `/api/orgs/:orgId/school-setup/loads-wide/preview` | `wideGate` = requireOrgAction('timetable.edit') · [본문 raw] | 시수표 가로표(반 고르기) 미리보기 | server/routes/schoolSetup.js:219 |
| POST | `/api/orgs/:orgId/school-setup/loads-wide/apply` | `wideGate` = requireOrgAction('timetable.edit') · [본문 raw] | 시수표 가로표(반 고르기) 반영 | server/routes/schoolSetup.js:220 |
| GET | `/api/orgs/:orgId/school-setup/whole` | `wholeGate` = requireOrgAction('school.manage') + requireOrgAction('timetable.edit') | 학교 자료 통째 양식 내려받기 | server/routes/schoolSetup.js:236 |
| POST | `/api/orgs/:orgId/school-setup/whole/preview` | `wholeGate` = requireOrgAction('school.manage') + requireOrgAction('timetable.edit') · [본문 raw] | 학교 자료 통째 미리보기 | server/routes/schoolSetup.js:244 |
| POST | `/api/orgs/:orgId/school-setup/whole/apply` | `wholeGate` = requireOrgAction('school.manage') + requireOrgAction('timetable.edit') · [본문 raw] | 학교 자료 통째 반영 | server/routes/schoolSetup.js:258 |
| GET | `/api/orgs/:orgId/school-setup/:step/file` | `gate` = 단계별 requireOrgAction(school·rooms·roster→school.manage / loads·pins→timetable.edit) | 단계별 양식 내려받기(:step = school·rooms·roster·loads·pins) | server/routes/schoolSetup.js:271 |
| POST | `/api/orgs/:orgId/school-setup/:step/preview` | `gate` = 단계별 requireOrgAction(school·rooms·roster→school.manage / loads·pins→timetable.edit) · [본문 raw] | 단계별 미리보기 | server/routes/schoolSetup.js:285 |
| POST | `/api/orgs/:orgId/school-setup/:step/apply` | `gate` = 단계별 requireOrgAction(school·rooms·roster→school.manage / loads·pins→timetable.edit) · [본문 raw] | 단계별 올리면 바로 저장 | server/routes/schoolSetup.js:300 |
| POST | `/api/orgs/:orgId/school-setup/undo` | `requireOrgAction('school.manage')` | 학교 자료 넣기 되돌리기 | server/routes/schoolSetup.js:335 |

### signup.js — 6줄 · 접두사 `/api/signup` · 마운트 server/app.js:123

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/signup/config` | 없음(로그인 안 봄) | 가입 화면 스위치(캡차 등) | server/routes/signup.js:161 |
| GET | `/api/signup/contacts` | 없음(로그인 안 봄) | 가입 화면 연락처 | server/routes/signup.js:166 |
| GET | `/api/signup/code/:code` | 없음(로그인 안 봄) · [속도 제한 codeLimit] | 초대 코드 확인 — 학교 이름과 갈래만 | server/routes/signup.js:171 |
| POST | `/api/signup` | 없음(로그인 안 봄) | 가입 — 칸 넷(+선택 코드) · 숨은 칸·캡차·IP/학교 하루 한도 | signup.js:201 |
| POST | `/api/signup/code` | `requireLogin` · [속도 제한 codeLimit] | 로그인 상태에서 코드 입력(승인 대기 화면) | server/routes/signup.js:248 |
| GET | `/api/signup/pending` | `requireLogin` | 승인 대기 화면 재료 | server/routes/signup.js:257 |

### soft-weights.js — 5줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:167

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/soft-weights` | `view` = requireOrgAction('timetable.view') | 생성 가중치·사람 티어 읽기 | server/routes/soft-weights.js:55 |
| PUT | `/api/orgs/:orgId/soft-weights` | `manage` = requireOrgAction('school.manage') | 생성 가중치 저장 | server/routes/soft-weights.js:61 |
| PUT | `/api/orgs/:orgId/soft-weights/tier` | `manage` = requireOrgAction('school.manage') | 사람 티어 저장(1 보직 · 2 일반 전담 · 3 지원인력 · null) | server/routes/soft-weights.js:71 |
| GET | `/api/orgs/:orgId/small-school` | `view` = requireOrgAction('timetable.view') | 작은 학교 설정 읽기 | server/routes/soft-weights.js:81 |
| PUT | `/api/orgs/:orgId/small-school` | `manage` = requireOrgAction('school.manage') | 작은 학교 설정 저장 | server/routes/soft-weights.js:87 |

### substitute.js — 9줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:168

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/substitutes` | `own` = requireOrgAction('substitute.own') · 안: 응답 모양이 substitute.force 여부로 갈림(present, server/routes/substitute.js:146) | 보결 목록(기간) | server/routes/substitute.js:139 |
| GET | `/api/orgs/:orgId/substitutes/fairness` | `own` = requireOrgAction('substitute.own') | 보결 형평성(안 간 사람부터) | server/routes/substitute.js:152 |
| GET | `/api/orgs/:orgId/substitutes/lessons` | `own` = requireOrgAction('substitute.own') · 안: 남의 것은 substitute.force 만(substitute.js:173) | 그 날 내 수업 칸(결강 올리기용) | server/routes/substitute.js:166 |
| POST | `/api/orgs/:orgId/substitutes` | `own` = requireOrgAction('substitute.own') · 안: 남의 결강은 substitute.force 만(substitute.js:193) | 결강 올리기 | server/routes/substitute.js:185 |
| GET | `/api/orgs/:orgId/substitutes/:sid/candidates` | `own` = requireOrgAction('substitute.own') | 보결 후보 | server/routes/substitute.js:232 |
| POST | `/api/orgs/:orgId/substitutes/:sid/take` | `own` = requireOrgAction('substitute.own') | 보결 맡기 | server/routes/substitute.js:282 |
| POST | `/api/orgs/:orgId/substitutes/:sid/assign` | `requireOrgAction('substitute.force')` | 보결 강제 지정 | server/routes/substitute.js:291 |
| POST | `/api/orgs/:orgId/substitutes/:sid/release` | `own` = requireOrgAction('substitute.own') · 안: 관리자(substitute.force) 또는 맡은 본인(server/routes/substitute.js:295) | 보결 해제 | server/routes/substitute.js:301 |
| POST | `/api/orgs/:orgId/substitutes/:sid/cancel` | `own` = requireOrgAction('substitute.own') · 안: 관리자(substitute.force) 또는 올린 본인(substitute.js:325) | 결강 취소 | server/routes/substitute.js:320 |

### timetables.js — 10줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:164

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/timetables` | `view` = requireOrgAction('timetable.view') | 시간표 목록(시안은 timetable.edit 있을 때만 — draftParams) | server/routes/timetables.js:125 |
| POST | `/api/orgs/:orgId/timetables` | `edit` = requireOrgAction('timetable.edit') | 빈 시안 만들기 | server/routes/timetables.js:132 |
| GET | `/api/orgs/:orgId/timetables/applied` | `view` = requireOrgAction('timetable.view') | 그 날 적용 중인 확정본 | server/routes/timetables.js:151 |
| GET | `/api/orgs/:orgId/timetables/applied/mine` | `view` = requireOrgAction('timetable.view') | 내 시간표(적용 중 확정본 기준) | server/routes/timetables.js:155 |
| GET | `/api/orgs/:orgId/timetables/:tid` | `view` = requireOrgAction('timetable.view') | 격자 재료 한 번에(시간표·칸·반·교과·교사·특별실·교시·위반) | server/routes/timetables.js:165 |
| PUT | `/api/orgs/:orgId/timetables/:tid/cells` | `edit` = requireOrgAction('timetable.edit') | 칸 하나 저장(비우기·되돌리기 포함) | server/routes/timetables.js:190 |
| POST | `/api/orgs/:orgId/timetables/:tid/cells/swap` | `edit` = requireOrgAction('timetable.edit') | 두 칸 맞바꾸기(트랜잭션 하나) | server/routes/timetables.js:211 |
| GET | `/api/orgs/:orgId/timetables/:tid/mine` | `view` = requireOrgAction('timetable.view') | 내 시간표 — 내 칸만 | server/routes/timetables.js:251 |
| GET | `/api/orgs/:orgId/me/guide` | `view` = requireOrgAction('timetable.view') | 처음 안내 닫았는지 읽기(본인 것) | server/routes/timetables.js:260 |
| PUT | `/api/orgs/:orgId/me/guide` | `view` = requireOrgAction('timetable.view') | 처음 안내 닫음 저장(본인 것) | server/routes/timetables.js:263 |

### transfer.js — 4줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:170

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/transfers` | `gate` = requireOrgAction('member.transfer') | 받은·보낸 전출 요청 목록과 자동 승인 설정 | server/routes/transfer.js:154 |
| POST | `/api/orgs/:orgId/transfers/:id/approve` | `gate` = requireOrgAction('member.transfer') | 전출 승인 — 우리 학교 마지막 관리자면 409 needConfirm | server/routes/transfer.js:197 |
| POST | `/api/orgs/:orgId/transfers/:id/reject` | `gate` = requireOrgAction('member.transfer') | 전출 거절 | server/routes/transfer.js:210 |
| PUT | `/api/orgs/:orgId/transfers/auto-approve` | `gate` = requireOrgAction('member.transfer') | 전출 요청 자동 승인 켜고 끄기 | server/routes/transfer.js:235 |

### trash.js — 7줄 · 접두사 `/api/orgs/:orgId` · 마운트 server/app.js:173

| 방법 | 전체 경로 | 권한 | 뜻 | 근거 |
|---|---|---|---|---|
| GET | `/api/orgs/:orgId/delete-preview` | `manage` = requireOrgAction('school.manage') | 지우기 미리보기(?kind=&id=) | server/routes/trash.js:18 |
| GET | `/api/orgs/:orgId/trash` | `manage` = requireOrgAction('school.manage') | 휴지통 목록 | server/routes/trash.js:27 |
| POST | `/api/orgs/:orgId/trash/:bid/restore` | `manage` = requireOrgAction('school.manage') | 휴지통 묶음 되살리기 | server/routes/trash.js:39 |
| GET | `/api/orgs/:orgId/terms/:termId/clear-preview` | `manage` = requireOrgAction('school.manage') | 학기 비우기 미리보기(?level=) | server/routes/trash.js:54 |
| POST | `/api/orgs/:orgId/terms/:termId/clear` | `manage` = requireOrgAction('school.manage') | 학기 비우기(확인 글자) | server/routes/trash.js:64 |
| GET | `/api/orgs/:orgId/terms/undo-new-semester` | `manage` = requireOrgAction('school.manage') | 방금 연 학기 되돌리기 가능한지 | server/routes/trash.js:80 |
| POST | `/api/orgs/:orgId/terms/undo-new-semester` | `manage` = requireOrgAction('school.manage') | 방금 연 학기 되돌리기 실행 | server/routes/trash.js:84 |
