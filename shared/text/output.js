export default {
  "_영역": "출력",
  "screen_tabs": {
    "_자리": "출력 화면 › 위쪽 탭 줄 › 화면을 열 때",
    "down": "내려받기",
    "lunch": "급식 벽시계",
    "cmp": "반 비교",
    "homeroom": "담임 {낱말:교과} 올리기"
  },
  "screen_down": {
    "_자리": "출력 화면 › 내려받기 탭 › 시간표를 고르고 받을 때",
    "picker_label": "시간표 (확정본이 먼저)",
    "target_line": "{이름} · {상태}",
    "target_from": " · {날짜}부터",
    "target_until": " ~ {날짜}까지",
    "fail": "내려받지 못했어요",
    "empty": "아직 시간표가 없어요.",
    "view_label": "묶음",
    "view_class": "반별",
    "view_teacher": "선생님별",
    "btn_xlsx": "엑셀",
    "btn_hwpx": "한글(HWPX)",
    "color_note": "처음 색은 창체 파랑 · 전담 빨강 · 음영 낱말이 든 방 칸 회색이에요(HWPX 는 음영 대신 굵은 밑줄). 색은 아래에서 바꿀 수 있어요."
  },
  "screen_setting": {
    "_자리": "출력 화면 › 출력 설정 칸 › 관리자가 색·낱말을 고칠 때",
    "heading": "출력 설정",
    "load_failed": "출력 설정을 불러오지 못했어요. 화면을 새로 고쳐 주세요.",
    "changche_words": "창체로 볼 {낱말:교과} 이름(쉼표)",
    "shade_words": "음영 칠할 {낱말:특별실} 낱말(쉼표)",
    "changche": "창체",
    "specialist": "전담",
    "shade": "음영",
    "lunch_minutes": "급식 한 교대(분)",
    "saved": "저장했어요",
    "save": "설정 저장"
  },
  "screen_lunch": {
    "_자리": "출력 화면 › 급식 벽시계 탭 › 점심 교대를 볼 때",
    "empty": "학교 자료 메뉴에서 학년별 점심 시각을 넣으면 여기에 시계표가 나와요.",
    "bar": "{교대}교대 · {학년}학년",
    "th_shift": "교대",
    "th_time": "시각",
    "th_grade": "학년",
    "grades_cell": "{학년}학년",
    "no_lunch": "점심 시각이 없는 학년: {학년}학년"
  },
  "screen_compare": {
    "_자리": "출력 화면 › 반 비교 탭 › 두 반을 고를 때",
    "class_name": "{학년}학년 {반}반",
    "left": "왼쪽 반",
    "right": "오른쪽 반"
  },
  "screen_homeroom": {
    "_자리": "출력 화면 › 담임 과목 올리기 탭 › 취합 파일을 올릴 때",
    "applied": "{줄}줄을 시수표에 넣었어요",
    "skipped": " ({줄}줄 건너뜀)",
    "reading": "파일을 읽는 중이에요…",
    "lead": "엑셀(.xlsx)이나 한글(.hwpx) 표를 올리면 학년·반·{낱말:교과}·시수를 읽어 미리 보여 줘요. 아직 아무것도 저장하지 않아요.",
    "pick": "파일 고르기",
    "template": "엑셀 양식 내려받기",
    "read": "읽음 {수}",
    "unread": "못 읽음 {수}",
    "th_line": "줄",
    "th_grade": "학년",
    "th_class": "반",
    "th_subject": "{낱말:교과}",
    "th_hours": "시수",
    "th_note": "비고",
    "apply": "읽은 {수}줄을 시수표에 넣기",
    "red_note": "빨강 줄은 넣지 않아요. 고쳐서 다시 올려 주세요."
  },
  "sheet": {
    "_자리": "출력 파일 › 특별실별 시트 › 엑셀·PDF·한글 만들 때",
    "room_title": "{이름} {낱말:특별실}",
    "teacher_title": "{이름} 선생님"
  },
  "view": {
    "_자리": "내려받기 › 묶음 고르개 › 파일 묶는 방식 고를 때",
    "room": "{낱말:특별실}별"
  },
  "import_head": {
    "_자리": "담임 과목 취합본 › 양식 엑셀 머리 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다)",
    "grade": "학년",
    "cls": "반",
    "subject": "{낱말:교과}",
    "hours": "주당 시수",
    "sheet": "담임 {낱말:교과}",
    "ex_subject": "체육"
  },
  "import_err": {
    "_자리": "담임 과목 취합본 올리기 › 미리 보기 빨간 줄·오류 › 파일을 못 읽을 때",
    "not_hwpx": "hwpx 가 아니에요",
    "nested_table": "표 안의 표는 못 읽어요 — 엑셀로 올려 주세요",
    "read_fail_log": "취합본 미리보기 파일 읽기 실패(서버 로그 전용)",
    "not_table": "엑셀(.xlsx)이나 한글(.hwpx) 파일이 아니에요",
    "no_class": "반을 찾지 못함",
    "no_subject": "{낱말:교과}(을/를) 찾지 못함",
    "no_hours": "시수를 읽지 못함(정수로 적어 주세요)",
    "hours_ceil": "시수가 한도 {한도}를 넘음",
    "dup": "위 {줄}줄과 겹쳐요(같은 반·{낱말:교과})"
  },
  "load_head": {
    "_자리": "시수표 올리기 › 양식 엑셀 머리 줄·보기 줄 › 양식 내려받을 때(올리면 낱말로 다시 읽는다)",
    "teacher": "선생님(이름 또는 아이디)",
    "subject": "{낱말:교과}",
    "grade": "학년",
    "cls": "반(비우면 그 학년 전체)",
    "hours": "주당 시수",
    "block": "연강(○ 또는 비움)",
    "teacher2": "둘째 선생님(선택)",
    "hours2": "함께 시수(비우면 전부)",
    "sheet": "시수표",
    "ex_teacher_a": "예) 가나다",
    "ex_subject_a": "체육",
    "ex_subject_b": "음악",
    "ex_teacher_c": "예) 라마바",
    "ex_subject_c": "영어",
    "ex_teacher2_c": "예) 원어민"
  },
  "load_err": {
    "_자리": "시수표 올리기 › 미리 보기 빨간 줄 사유 › 줄을 못 읽을 때",
    "class_bad": "반 칸을 읽지 못함(「{값}」)",
    "class_range": "반 범위가 이상함(「{값}」)",
    "block_bad": "연강 칸을 읽지 못함(「{값}」)",
    "gather_bad": "낱개 모으기 칸을 읽지 못함(「{값}」) — ○ 또는 비움",
    "block_ceil": "연강이 한도 {한도}을 넘음",
    "teacher_empty": "선생님 칸이 비어 있음",
    "teacher_dup": "이름이 같은 분이 여럿 — 아이디로 적어 주세요",
    "teacher_none": "선생님을 찾지 못함",
    "second_dup": "둘째 선생님 이름이 같은 분이 여럿 — 아이디로 적어 주세요",
    "second_none": "둘째 선생님을 찾지 못함",
    "second_same": "둘째 선생님이 첫째 선생님과 같음",
    "hours2_bad": "함께 시수를 읽지 못함",
    "hours2_over": "함께 시수가 주당 시수보다 큼",
    "hours2_alone": "둘째 선생님 없이 함께 시수만 적었음",
    "block_over": "연강이 주당 시수보다 큼",
    "subject_none": "{낱말:교과}(을/를) 찾지 못함",
    "subject_empty": "{낱말:교과} 칸이 비어 있음",
    "hours_bad": "시수를 읽지 못함",
    "hours_ceil": "시수가 한도 {한도}를 넘음",
    "grade_bad": "학년을 읽지 못함",
    "class_no_grade": "학년 없이 반만 적었음",
    "grade_empty": "{학년}학년에 반이 없음",
    "class_lost": "{학년}학년 {반}반을 찾지 못함"
  },
  "load_target": {
    "_자리": "시수표 올리기 › 미리 보기 「대상」 칸 › 줄마다",
    "school": "학교 전체",
    "grade_all": "{학년}학년 전체({수}반)",
    "grade_cls": "{학년}학년 {반}반"
  },
  "lunch_note": {
    "_자리": "출력 파일 › 급식 교대 알림 › 교대가 이상할 때(거부 안 함)",
    "count": "급식 교대가 {수}개예요(3교대가 아님)",
    "overlap": "{앞}교대와 {뒤}교대 시각이 겹쳐요"
  },
  "legend": {
    "_자리": "출력 파일 › 범례 줄 › 엑셀·PDF·한글 만들 때",
    "changche": "창체({이름})",
    "specialist": "전담",
    "shade": "{낱말} {낱말:특별실} 칸"
  },
  "file": {
    "_자리": "출력 파일 › 문서 제목·시트 이름 › 엑셀·PDF·한글 만들 때",
    "draft": " (시안)",
    "sheet_fallback": "시트"
  }
};
