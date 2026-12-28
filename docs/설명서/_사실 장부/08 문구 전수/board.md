# 문구 전수 — board (134줄)

> 기계 추출(/tmp/t1607/dump.mjs · 레포 밖 · T-1859 에서 다시 뽑음(0.3.24)). 「쓰는 곳」은 키 전체를 따옴표째 grep 한 결과 — 0건이면 키를 조립해 쓰는 곳(동적 키, 예: `guide.feature_${키}.name`)이거나 안 쓰는 문구다(가르지 않았다).
> 「자리(언제)」는 문구 파일의 `_자리` 주석(화면 › 무엇 › 언제)을 그대로 옮겼다. 빈칸은 그 묶음에 `_자리` 가 없는 것.
> `{이름}` 은 그릴 때 채우는 값, `(을/를)` 은 받침 따라 고르는 조사, `{낱말:특별실}` 은 학교가 고른 낱말(우리 학교 낱말)로 바뀌는 자리, `[[낱말]]` 은 낱말 풀이 링크, `**굵게**` 는 굵은 글자다(shared/text/index.js:1-4).

| 키 | 화면 글자 | 자리(언제) | 근거 | 쓰는 곳 |
|---|---|---|---|---|
| `board.err.bad_input` | 입력을 확인해 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:5 | server/routes/board.js:193 · server/routes/board.js:197 · web/src/board/BoardModal.jsx:48 외 1 |
| `board.err.not_found` | 글을 찾지 못했어요. 화면을 새로 고쳐 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:6 | server/routes/board.js:198 · server/routes/board.js:359 |
| `board.err.sysadmin_no_write` | 총괄관리자는 글을 쓰지 않고, 학교에서 올린 글에 답을 달아요. | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:7 | web/src/board/BoardModal.jsx:353 |
| `board.err.no_school` | 소속된 학교가 없어서 글을 쓸 수 없어요. 승인 대기 화면의 연락처로 문의해 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:8 | server/routes/board.js:280 · web/src/board/BoardModal.jsx:353 |
| `board.err.forbidden` | 이 일은 할 수 없어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:9 | server/routes/board.js:309 |
| `board.err.own_school_only` | 우리 학교 글만 고칠 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:10 | server/routes/board.js:434 · server/routes/board.js:449 · server/routes/board.js:465 외 1 |
| `board.err.stage_sysadmin` | 처리 상태는 총괄관리자가 바꿔요. 우리 학교 기관 관리자만 보는 글만 기관 관리자가 바꿀 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:11 | server/routes/board.js:416 |
| `board.err.raise_only_admins` | 공개 범위가 기관 관리자만인 글만 총괄관리자에게 올릴 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:12 | server/routes/board.js:487 |
| `board.err.group_self` | 글을 자기 자신에게 묶을 수 없어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:13 | server/routes/board.js:468 |
| `board.err.group_head_is_child` | 이미 다른 글에 묶인 글에는 묶을 수 없어요. 맨 위 글에 묶어 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:14 | server/routes/board.js:471 |
| `board.err.group_has_children` | 다른 글이 묶여 있는 글은 옮길 수 없어요. 묶인 글을 먼저 풀어 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:15 | server/routes/board.js:472 |
| `board.err.group_not_visible` | 묶을 글을 찾지 못했어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:16 | server/routes/board.js:470 |
| `board.err.attach_too_big` | 파일이 10MB 를 넘어요(지금 {크기}). 화면을 잘라 찍거나 압축해서 다시 골라 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:17 | server/routes/board.js:496 · server/routes/board.js:508 · web/src/board/BoardModal.jsx:126 |
| `board.err.attach_bad_type` | 올릴 수 없는 파일이에요. png·jpg·xlsx·hwpx·pdf·txt 만 올릴 수 있어요. 파일 이름 끝(확장자)과 내용이 맞는지도 확인해 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:18 | server/routes/board.js:509 · web/src/board/BoardModal.jsx:124 |
| `board.err.attach_too_many` | 첨부는 글 하나에 {개수}개까지 올릴 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:19 | server/routes/board.js:521 · web/src/board/BoardModal.jsx:123 |
| `board.err.attach_not_yours` | 내가 쓴 글에만 파일을 붙일 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:20 | server/routes/board.js:505 |
| `board.err.edit_not_yours` | 내가 쓴 글·답글만 고칠 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:21 | server/routes/board.js:338 · server/routes/board.js:387 |
| `board.err.widen_forbidden` | 공개 범위는 좁히기만 할 수 있어요. 더 넓게 보이게 하려면 새 글을 써 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:22 | server/routes/board.js:340 |
| `board.err.take_down_forbidden` | 내가 쓴 글이거나 우리 학교 글일 때만 내릴 수 있어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:23 | server/routes/board.js:356 · server/routes/board.js:400 · server/routes/board.js:535 |
| `board.err.attach_purged` | 첨부 보관 기간(90일)이 지났어요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:24 | server/routes/board.js:552 |
| `board.err.errlog_limit` | 오류 기록을 너무 자주 보내고 있어요. 잠시 뒤에 다시 시도해 주세요 | 글 목록·글 창 › 글쓰기·답글·처리 상태·묶기·태그 단추 › 서버가 거절할 때 | shared/text/board.js:25 | server/routes/board.js:190 |
| `board.errlog.mask` | (가림) | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:29 | server/routes/board.js:88 |
| `board.errlog.recorded` | 오류가 기록됐어요(기록 번호 {번호}) | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:30 | web/src/ErrorBoundary.jsx:86 |
| `board.errlog.recorded_no_id` | 오류가 생겼어요. 기록을 남기지 못했어요 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:31 | web/src/ErrorBoundary.jsx:86 |
| `board.errlog.boundary_head` | 화면에 문제가 생겼어요 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:32 | web/src/ErrorBoundary.jsx:121 · web/src/ErrorBoundary.jsx:125 |
| `board.errlog.boundary_hint` | 화면을 새로 고치면 대부분 풀려요. 계속되면 아래 단추로 알려 주세요 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:33 | web/src/ErrorBoundary.jsx:121 |
| `board.errlog.help_button` | 도움·요청 글쓰기 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:34 | web/src/ErrorBoundary.jsx:90 |
| `board.errlog.reload` | 화면 새로 고침 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:35 | web/src/ErrorBoundary.jsx:89 |
| `board.errlog.dismiss` | 닫기 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:36 | (grep 0건) |
| `board.errlog.post_title` | 오류 기록 {번호} | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:37 | web/src/ErrorBoundary.jsx:93 |
| `board.errlog.post_linked` | 오류 기록 번호 {번호}(이)가 이 글에 함께 붙어요 | 화면 어디서나 › 오류 안내 줄·오류 화면 › 화면에 문제가 생겨 오류가 기록됐을 때 | shared/text/board.js:38 | web/src/board/BoardModal.jsx:47 |
| `board.notify.new_post` | 도움·요청에 새 글이 올라왔어요 — {제목} | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:42 | server/routes/board.js:292 |
| `board.notify.reply` | 내 글 「{제목}」에 답글이 달렸어요 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:43 | server/routes/board.js:315 |
| `board.notify.raised` | 내 글 「{제목}」(이/가) 총괄관리자에게도 보이게 됐어요 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:44 | server/routes/board.js:489 |
| `board.notify.raised_sys` | 도움·요청에 총괄관리자에게 올린 글이 있어요 — {제목} | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:45 | server/routes/board.js:490 |
| `board.notify.author_reply` | 도움·요청 글 「{제목}」에 글쓴이가 답했어요 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:46 | server/routes/board.js:318 |
| `board.notify.stage` | 내 글 「{제목}」(이/가) {상태}(으)로 바뀌었어요 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:47 | server/routes/board.js:419 |
| `board.notify.stage_received` | 접수 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:48 | (grep 0건) |
| `board.notify.stage_reviewing` | 검토 중 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:49 | (grep 0건) |
| `board.notify.stage_working` | 처리 중 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:50 | (grep 0건) |
| `board.notify.stage_done` | 완료 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:51 | (grep 0건) |
| `board.notify.stage_hold` | 보류 | 종 › 소식 줄 › 도움·요청 글이 새로 오르거나 공개 범위가 올라갔을 때 | shared/text/board.js:52 | (grep 0건) |
| `board.win.title` | 도움·요청 | 도움·요청 창 › 창 머리·탭 줄 › 종 옆 「도움·요청」 단추를 눌렀을 때 | shared/text/board.js:56 | web/src/board/BoardModal.jsx:345 |
| `board.win.tab_list` | 글 목록 | 도움·요청 창 › 창 머리·탭 줄 › 종 옆 「도움·요청」 단추를 눌렀을 때 | shared/text/board.js:57 | web/src/board/BoardModal.jsx:348 |
| `board.win.tab_write` | 글쓰기 | 도움·요청 창 › 창 머리·탭 줄 › 종 옆 「도움·요청」 단추를 눌렀을 때 | shared/text/board.js:58 | web/src/board/BoardModal.jsx:349 |
| `board.win.tab_guide` | 사용 설명·자주 묻는 질문·공지 | 도움·요청 창 › 창 머리·탭 줄 › 종 옆 「도움·요청」 단추를 눌렀을 때 | shared/text/board.js:59 | web/src/board/BoardModal.jsx:350 |
| `board.win.close` | 닫기 | 도움·요청 창 › 창 머리·탭 줄 › 종 옆 「도움·요청」 단추를 눌렀을 때 | shared/text/board.js:60 | (grep 0건) |
| `board.list.mine` | 내가 쓴 글만 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:64 | web/src/board/BoardModal.jsx:72 |
| `board.list.kind_all` | 글 종류 전체 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:65 | web/src/board/BoardModal.jsx:71 |
| `board.list.empty` | 아직 글이 없어요 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:66 | web/src/board/BoardModal.jsx:76 |
| `board.list.loading` | 글을 불러오는 중이에요 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:67 | web/src/board/BoardModal.jsx:75 |
| `board.list.load_failed` | 글 목록을 불러오지 못했어요 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:68 | web/src/board/BoardModal.jsx:64 |
| `board.list.comments` | 답글 {개수} | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:69 | web/src/board/BoardModal.jsx:91 |
| `board.list.grouped` | 비슷한 글 {개수} | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:70 | web/src/board/BoardModal.jsx:91 |
| `board.list.mine_badge` | 내 글 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:71 | web/src/board/BoardModal.jsx:89 |
| `board.list.open` | 열기 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:72 | web/src/board/BoardModal.jsx:193 |
| `board.list.more` | 더 보기 | 도움·요청 창 › 글 목록 탭 › 글을 훑어볼 때 | shared/text/board.js:73 | web/src/board/BoardModal.jsx:97 |
| `board.stage_group.active` | 지금 보고 있는 글(검토 중·처리 중) | 도움·요청 창 › 글 목록 탭 › 처리 상태별 세로 묶음 머리글 | shared/text/board.js:77 | (grep 0건) |
| `board.stage_group.waiting` | 아직 안 잡은 글(접수·보류) | 도움·요청 창 › 글 목록 탭 › 처리 상태별 세로 묶음 머리글 | shared/text/board.js:78 | (grep 0건) |
| `board.stage_group.done` | 끝난 글(완료) | 도움·요청 창 › 글 목록 탭 › 처리 상태별 세로 묶음 머리글 | shared/text/board.js:79 | (grep 0건) |
| `board.write.kind` | 글 종류 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:83 | web/src/board/BoardModal.jsx:156 |
| `board.write.visibility` | 공개 범위 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:84 | web/src/board/BoardModal.jsx:159 |
| `board.write.visibility_hint` | 꼭 골라 주세요. 고르기 전에는 올릴 수 없어요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:85 | web/src/board/BoardModal.jsx:159 |
| `board.write.visibility_org_admins` | 「기관 관리자」는 학교 선생님 모두가 아니에요. 학교의 관리자 계정만 봐요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:86 | web/src/board/BoardModal.jsx:163 |
| `board.write.visibility_sysadmin` | 총괄관리자만(우리 학교도 못 봐요) | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:87 | web/src/board/BoardModal.jsx:161 |
| `board.write.visibility_public` | 전체 공개(다른 학교도 봐요) | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:88 | web/src/board/BoardModal.jsx:161 |
| `board.write.visibility_missing` | 공개 범위를 골라 주세요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:89 | web/src/board/BoardModal.jsx:140 |
| `board.write.title` | 제목 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:90 | web/src/board/BoardModal.jsx:165 · web/src/board/BoardModal.jsx:235 |
| `board.write.body` | 내용 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:91 | web/src/board/BoardModal.jsx:171 · web/src/board/BoardModal.jsx:236 |
| `board.write.context_head` | 함께 보내는 정보 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:92 | web/src/board/BoardModal.jsx:175 |
| `board.write.context_text` | 어느 화면에서 무엇을 하다 올렸는지를 함께 보내요. 입력한 내용과 이름은 들어가지 않아요. | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:93 | web/src/board/BoardModal.jsx:177 |
| `board.write.context_check` | 함께 보내기 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:94 | web/src/board/BoardModal.jsx:174 |
| `board.write.similar_head` | 비슷한 글이 있어요. 먼저 확인해 보세요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:95 | web/src/board/BoardModal.jsx:167 |
| `board.write.submit` | 올리기 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:96 | web/src/board/BoardModal.jsx:193 |
| `board.write.sending` | 올리는 중이에요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:97 | (grep 0건) |
| `board.write.done` | 글을 올렸어요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:98 | (grep 0건) |
| `board.write.need_title` | 제목을 적어 주세요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:99 | web/src/board/BoardModal.jsx:141 |
| `board.write.need_body` | 내용을 적어 주세요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:100 | web/src/board/BoardModal.jsx:142 |
| `board.write.attach_add` | 파일 추가 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:101 | web/src/board/BoardModal.jsx:182 |
| `board.write.attach_hint` | png·jpg·xlsx·hwpx·pdf·txt · 파일 하나 10MB 까지 · 글 하나에 5개까지. 큰 그림은 줄여서 올려요 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:102 | web/src/board/BoardModal.jsx:183 |
| `board.write.attach_remove` | 빼기 | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:103 | web/src/board/BoardModal.jsx:188 |
| `board.write.attach_failed` | 글은 올렸지만 첨부 「{이름}」(을/를) 올리지 못했어요. {사유} | 도움·요청 창 › 글쓰기 탭 › 새 글을 쓸 때 | shared/text/board.js:104 | web/src/board/BoardModal.jsx:148 |
| `board.detail.back` | 목록으로 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:108 | web/src/board/BoardModal.jsx:226 · web/src/board/BoardModal.jsx:231 |
| `board.detail.school` | 쓴 학교 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:109 | web/src/board/BoardModal.jsx:249 |
| `board.detail.comments` | 답글 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:110 | web/src/board/BoardModal.jsx:290 |
| `board.detail.no_comments` | 아직 답글이 없어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:111 | web/src/board/BoardModal.jsx:291 |
| `board.detail.by_sysadmin` | 총괄관리자 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:112 | web/src/board/BoardModal.jsx:295 |
| `board.detail.by_admin` | 기관 관리자 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:113 | web/src/board/BoardModal.jsx:295 |
| `board.detail.mine` | 내 글 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:114 | web/src/board/BoardModal.jsx:249 · web/src/board/BoardModal.jsx:295 |
| `board.detail.reply_ph` | 답글을 적어 주세요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:115 | web/src/board/BoardModal.jsx:312 |
| `board.detail.reply_submit` | 답글 달기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:116 | web/src/board/BoardModal.jsx:313 |
| `board.detail.stage` | 처리 상태 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:117 | web/src/board/BoardModal.jsx:275 |
| `board.detail.kind` | 글 종류 고치기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:118 | web/src/board/BoardModal.jsx:278 |
| `board.detail.tags` | 태그(쉼표로 나눠요) | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:119 | web/src/board/BoardModal.jsx:279 |
| `board.detail.tags_save` | 태그 저장 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:120 | web/src/board/BoardModal.jsx:279 |
| `board.detail.raise` | 총괄관리자에게 올리기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:121 | web/src/board/BoardModal.jsx:287 |
| `board.detail.raised` | 총괄관리자에게도 보이게 올렸어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:122 | (grep 0건) |
| `board.detail.group_in` | 비슷한 글 {개수}개가 이 글에 묶여 있어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:123 | web/src/board/BoardModal.jsx:267 |
| `board.detail.group_open` | 묶인 글 「{제목}」 열기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:124 | web/src/board/BoardModal.jsx:271 |
| `board.detail.group_pick` | 다른 글에 묶기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:125 | web/src/board/BoardModal.jsx:283 |
| `board.detail.group_pick_ph` | 묶을 맨 위 글을 골라 주세요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:126 | web/src/board/BoardModal.jsx:283 |
| `board.detail.group_pick_none` | 묶을 수 있는 글이 없어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:127 | web/src/board/BoardModal.jsx:283 |
| `board.detail.group_do` | 묶기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:128 | web/src/board/BoardModal.jsx:284 |
| `board.detail.group_undo` | 묶음에서 빼기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:129 | web/src/board/BoardModal.jsx:280 |
| `board.detail.group_is_child` | 이 글은 다른 글에 묶여 있어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:130 | web/src/board/BoardModal.jsx:280 |
| `board.detail.loading` | 글을 불러오는 중이에요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:131 | web/src/board/BoardModal.jsx:226 |
| `board.detail.attachments` | 첨부 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:132 | web/src/board/BoardModal.jsx:261 |
| `board.detail.attach_download` | 내려받기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:133 | (grep 0건) |
| `board.detail.attach_purged` | 첨부 보관 기간(90일)이 지났어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:134 | web/src/board/BoardModal.jsx:263 |
| `board.detail.edited` | 고침 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:135 | web/src/board/BoardModal.jsx:249 · web/src/board/BoardModal.jsx:295 |
| `board.detail.edit` | 고치기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:136 | web/src/board/BoardModal.jsx:253 · web/src/board/BoardModal.jsx:296 |
| `board.detail.edit_save` | 고친 내용 저장 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:137 | web/src/board/BoardModal.jsx:242 · web/src/board/BoardModal.jsx:303 |
| `board.detail.edit_cancel` | 그만두기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:138 | web/src/board/BoardModal.jsx:243 · web/src/board/BoardModal.jsx:304 |
| `board.detail.edit_visibility` | 공개 범위 좁히기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:139 | web/src/board/BoardModal.jsx:238 |
| `board.detail.edit_visibility_hint` | 지금보다 보는 쪽이 줄어드는 범위만 고를 수 있어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:140 | web/src/board/BoardModal.jsx:238 |
| `board.detail.take_down` | 내리기 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:141 | web/src/board/BoardModal.jsx:218 · web/src/board/BoardModal.jsx:219 · web/src/board/BoardModal.jsx:220 외 3 |
| `board.detail.raise_ask` | 「{제목}」 글을 총괄관리자에게 올릴까요? 총괄관리자에게 보이고 알림이 가요. 되돌릴 수 없어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:142 | web/src/board/BoardModal.jsx:287 |
| `board.detail.take_down_ask` | 이 글을 내릴까요? 답글과 첨부도 함께 내려가 아무도 볼 수 없게 돼요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:143 | web/src/board/BoardModal.jsx:218 |
| `board.detail.reply_take_down_ask` | 이 답글을 내릴까요? 아무도 볼 수 없게 돼요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:144 | web/src/board/BoardModal.jsx:219 |
| `board.detail.attach_take_down_ask` | 첨부 「{이름}」(을/를) 내릴까요? 아무도 내려받을 수 없게 돼요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:145 | web/src/board/BoardModal.jsx:220 |
| `board.detail.taken_down` | 글을 내렸어요 | 도움·요청 창 › 글 보기 › 글 하나를 열었을 때 | shared/text/board.js:146 | (grep 0건) |
| `board.guide.usage_head` | 사용 설명 | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:150 | web/src/board/BoardModal.jsx:325 |
| `board.guide.usage_1` | 오류·불편한 점·기능 요청·질문 가운데 하나를 골라 「글쓰기」 탭에서 올려요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:151 | (grep 0건) |
| `board.guide.usage_2` | 공개 범위를 꼭 골라요. 글쓴이는 학교 이름만 보이고 이름은 아무도 못 봐요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:152 | (grep 0건) |
| `board.guide.usage_3` | 처리 상태는 접수, 검토 중, 처리 중, 완료, 보류 순으로 바뀌어요. 바꾸는 사람은 총괄관리자예요. 기관 관리자만 보는 글은 기관 관리자가 바꿔요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:153 | (grep 0건) |
| `board.guide.faq_head` | 자주 묻는 질문 | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:154 | web/src/board/BoardModal.jsx:327 |
| `board.guide.faq_q1` | 제 글은 누구에게 보이나요? | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:155 | (grep 0건) |
| `board.guide.faq_a1` | 글을 쓸 때 고른 공개 범위만큼만 봐요. 내가 쓴 글은 어느 범위든 나는 늘 볼 수 있어요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:156 | (grep 0건) |
| `board.guide.faq_q2` | 공개 범위를 나중에 바꿀 수 있나요? | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:157 | (grep 0건) |
| `board.guide.faq_a2` | 우리 학교 기관 관리자만 보는 글은 기관 관리자가 총괄관리자에게도 보이게 올릴 수 있어요. 거꾸로 좁히는 길은 없어요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:158 | (grep 0건) |
| `board.guide.faq_q3` | 글을 못 쓰는 계정이 있나요? | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:159 | (grep 0건) |
| `board.guide.faq_a3` | 소속 학교가 없거나 총괄관리자 계정은 글을 쓸 수 없어요. 글쓴이로 학교 이름을 적어야 해서예요. | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:160 | (grep 0건) |
| `board.guide.notice_head` | 공지 | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:161 | web/src/board/BoardModal.jsx:329 |
| `board.guide.notice_empty` | 아직 공지가 없어요 | 도움·요청 창 › 사용 설명·자주 묻는 질문·공지 탭 › 안내를 읽을 때 | shared/text/board.js:162 | web/src/board/BoardModal.jsx:330 |
