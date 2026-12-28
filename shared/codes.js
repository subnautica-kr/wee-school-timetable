// 저장 값 상수 — DB 에 들어가는 값을 코드에서 비교할 땐 이 상수로만 쓴다(T-1320a① · 화면 문구 분리 설계 판정 3).
// 옛 칸의 한국어 값은 「한국어처럼 생긴 코드」다 — 값은 그대로 두고(영어화 마이그레이션 안 함) 화면 낱말은 labels.js 가 낸다.
// 013·014 가 새로 만드는 표·칸은 처음부터 영어 코드. 값을 바꾸려면 이 파일과 마이그레이션 하나로 한다.
// 이 파일은 한국어 허용 목록에 든다(저장 값이라 글자 그대로여야 한다).

const freeze = (o) => Object.freeze(o);

// ── 명단 줄(membership) ─────────────────────────────
// 재직 상태 — 옛 값 '사용'(= 재직)·'숨김'(= 퇴직)은 그대로, '휴직'·'전출' 은 013 이 더함
export const MEMBER_STATUS = freeze({ ACTIVE: '사용', LEAVE: '휴직', TRANSFERRED: '전출', RETIRED: '숨김' });
// 로그인 되는 재직 상태(재직·휴직) — 본 소속 유일 색인도 이 둘만 센다
export const MEMBER_STATUS_LOGIN = freeze([MEMBER_STATUS.ACTIVE, MEMBER_STATUS.LEAVE]);

// 권한(역할) — server/permissions.js 의 ROLES 와 같은 값
export const ROLE = freeze({ SYSADMIN: '시스템관리자', ORG_ADMIN: '기관관리자', STAFF: '교직원', VIEWER: '보기만' });

// ── 기관·계정 ──────────────────────────────────────
export const ORG_STATUS = freeze({ USE: '사용', STOPPED: '중지' });
export const USER_STATUS = freeze({ USE: '사용', LOCKED: '잠김' }); // 휴면은 상태 값이 아니다(연결 줄 0 + dormant_at)

// ── 0.3.0 새 표·칸(영어 코드) ─────────────────────────
export const INVITE_KIND = freeze({ MOVE_IN: 'move_in', CONCURRENT: 'concurrent' });
export const UNLINKED_REASON = freeze({ PENDING_APPROVAL: 'pending_approval', UNLINKED: 'unlinked' });
export const TRANSFER_STATUS = freeze({ WAITING: 'waiting', APPROVED: 'approved', REJECTED: 'rejected', EXPIRED: 'expired' });
export const DORMANT_REASON = freeze({ RETIRED: 'retired', REMOVED: 'removed', LEFT: 'left' });
export const BOARD_KIND = freeze({ BUG: 'bug', USABILITY: 'usability', FEATURE: 'feature', QUESTION: 'question' });
export const BOARD_VISIBILITY = freeze({ ORG_ADMINS: 'org_admins', SYSADMIN: 'sysadmin', ORG_AND_SYSADMIN: 'org_and_sysadmin', PUBLIC: 'public' });
export const BOARD_STAGE = freeze({ RECEIVED: 'received', REVIEWING: 'reviewing', WORKING: 'working', DONE: 'done', HOLD: 'hold' });

// ── T-1319a 서버·공용 쪽에 남아 있던 저장 값(DB 에 들어가는 상태·종류 값) ──────────
// 로그인 상태 — 명단 화면이 읽는 값(roster.js 가 갖고 있던 것을 옮김)
export const LOGIN_STATE = freeze({ FIRST_LOGIN: '첫 로그인 전', IN_USE: '사용 중' });
export const ORG_KIND = freeze({ TOP: '상위 기관' });
export const SCHOOL_KIND = freeze({ ELEMENTARY: '초', MIDDLE: '중', HIGH: '고' });
export const TERM_STATUS = freeze({ ACTIVE: '진행', ARCHIVED: '보관' });
export const TIMETABLE_STATUS = freeze({ CONFIRMED: '확정', DRAFT: '시안' });
export const SUBSTITUTE_STATUS = freeze({ OPEN: '열림', TAKEN: '맡음', CANCELLED: '취소' });
// 알림 종(notification.kind) — 보결
export const NOTIFY_KIND = freeze({ SUB_POSTED: 'substitute.posted', SUB_TAKEN: 'substitute.taken', SUB_CANCELLED: 'substitute.cancelled', SUB_ASSIGNED: 'substitute.assigned', SUB_RELEASED: 'substitute.released' });
export const ROOM_PURPOSE = freeze({ CLASS: '수업용', BOOKING: '예약용' });
export const DUTY_HOMEROOM = '담임';
export const DEFAULT_DRAFT_NAME = '시안 1'; // 새 학기 첫 시간표 이름(저장 값)
export const DELETED_LOGIN_MARK = '~삭제'; // 지운 계정의 로그인 아이디 뒤에 붙는 표
// 칸 고정·금지(pin)
export const PIN_TARGET = freeze({ CLASS: '반', TEACHER: '교사', ROOM: '특별실' });
// 피하기(T-1456): 막지 않고 되도록 피하는 칸 — 선생님 대상만(서버가 거른다) · DB 제약은 026 한 곳 · 생성 재료엔 아직 안 싣는다(뒤 판)
export const PIN_KIND = freeze({ FIXED: '고정', BAN: '금지', AVOID: '피하기' });
export const PIN_KINDS = freeze([PIN_KIND.FIXED, PIN_KIND.BAN, PIN_KIND.AVOID]); // 저장 값 전부(DB 제약과 같은 차례)
export const PIN_BLOCK_KINDS = freeze([PIN_KIND.FIXED, PIN_KIND.BAN]); // 생성기가 막기로 읽는 종류 — 생성 재료 pins 에 싣는 것
export const PIN_TARGETS = freeze([PIN_TARGET.TEACHER, PIN_TARGET.CLASS, PIN_TARGET.ROOM]);
export const PIN_AVOID_TARGETS = freeze([PIN_TARGET.TEACHER]); // 피하기를 받는 대상 — 판정 함수는 server/routes/pins.js pinKindFits
export const PIN_FIXED = PIN_KIND.FIXED;
export const PIN_RELEASE = '풀기'; // 여러 칸 길의 「풀기」 — 저장되는 종류가 아니라 하는 일 이름
// 생성기 규칙 무게(soft) — web/src/gen/soft.js 가 같은 값을 따로 갖고 있다(웹 판 T-1319b 가 이 파일로 옮긴다)
export const BAND = freeze({ MUST: '거의필수', IMPORTANT: '중요', PREFER: '선호' });
export const DAY_MODE = freeze({ SPREAD: '분산', PACK: '몰기' });
// 규칙 수준(level) — server/rules.js 의 LV 와 같은 값
export const LEVEL = freeze({ NOTE: '알림', WARN: '경고', RECHECK: '재확인', OFF: '끔' });
export const LEVEL_OFF = LEVEL.OFF;
// 「상관없음」으로 끌 수 있는 권장 규칙 다섯(org.soft_weights.off · 5차 C2) — 생성 재료에서 levels 「끔」으로 얹힌다. 규칙 키는 web/src/gen/soft.js 의 SOFT_RULES 와 같다
export const SOFT_OFF_KEYS = freeze(['cycleSpread', 'subjAdjacent', 'prefConsec', 'consecutive', 'teacherDayCompact']);
