// 시간표 → 표(시트) 순수 계산. 서버 출력(PDF·엑셀·HWPX)과 자동 생성 결과 화면이 같은 함수를 부른다.
// d: { cells, classrooms, subjects, teachers, rooms, weekdays?, periodConfig? } — 서버든 브라우저 메모리든 같은 꼴.
// 시트: { title, header: [칸...], rows: [[칸...]] } · 칸: { text, kind: null|'changche'|'specialist', shade: bool }
import { periodsMax, periodsOn } from './periods.js';
import { teachersOf, hasTeacher } from './cellTeachers.js';
import { t } from './text/index.js';

export const DEFAULT_WEEKDAYS = ['월', '화', '수', '목', '금']; // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)
export const SHEET_DEFAULTS = { changcheNames: ['창의적체험활동', '창체'], shadeRoomKeywords: ['과학'] }; // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)

const EXTRA_DAYS = ['토', '일']; // 문구-예외: 설정에 없는 요일 칸을 머리에 붙일 때 글자
// 요일 머리 = 설정 요일과 칸에 든 가장 큰 weekday 중 긴 쪽(요일을 줄인 뒤에도 옛 칸이 말없이 안 사라진다 · T-1758)
export function sheetWeekdays(cfgDays, cells) {
  const days = [...(cfgDays ?? DEFAULT_WEEKDAYS)];
  const max = (cells || []).reduce((m, c) => Math.max(m, Number(c.weekday) || 0), 0);
  while (days.length < max) days.push(EXTRA_DAYS[days.length - 5] ?? String(days.length + 1));
  return days;
}
export const sheetDays = (d) => sheetWeekdays(d.weekdays, d.cells);
const daysOf = sheetDays;
// 표 줄 수 = 설정 교시 수와 칸에 든 가장 큰 교시 중 긴 쪽(교시 수를 줄여도 있는 칸은 그대로 찍는다 · T-1758)
const withCells = (n, own) => own.reduce((m, c) => Math.max(m, Number(c.period) || 0), n);
const FALLBACK_PERIODS = 6; // 학교 기본에 교시 수가 하나도 없을 때만

// 그 학년의 가장 긴 날 교시 수 — 없으면 다른 학년 가운데 가장 큰 값 — 그래도 없으면 fallback
function periodsOf(cfg, grade, fallback) {
  const g = cfg?.grades ?? {};
  const own = periodsMax(cfg, grade, 0);
  if (own > 0) return own;
  const all = Object.keys(g).map((k) => periodsMax(cfg, k, 0)).filter((n) => n > 0);
  return all.length ? Math.max(...all) : fallback;
}
const maxPeriods = (cfg, grades) => Math.max(1, ...grades.map((g) => periodsOf(cfg, g, FALLBACK_PERIODS)));
const className = (c) => `${c.grade}학년 ${c.class_no}반`; // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)

// 칸 장소 글자 — 네 화면(격자·자동 생성·내 시간표·출력)이 같이 쓰는 한 곳.
// roomName: 그 칸의 특별실 이름(없으면 빈 값) · any: 이 학교에 특별실 자료가 하나라도 있나.
// 특별실이 하나도 없으면 null(전부 「교실」이라 정보 0 — 장소 줄을 안 보임) · 특별실 칸은 방 이름(@ 없이) · 아닌 칸은 「교실」.
export function placeView(roomName, any) {
  if (!any) return null;
  return roomName ? { text: roomName, special: true } : { text: t('grid.cell.classroom'), special: false };
}
export const anyRoom = (rooms) => (rooms || []).length > 0;

// 칸 하나의 글자·종류. opt: { teacher: 교사 이름 줄 · cls: 반 이름 줄(문자열) · room: 특별실 이름 줄 }
function cellView(c, ix, st, { teacher = true, cls = null, room = true } = {}) {
  const sub = ix.subject.get(Number(c.subject_id));
  const t1 = ix.teacher.get(Number(c.membership_id));
  const rm = ix.room.get(Number(c.special_room_id));
  const lines = [sub ? sub.short_name || sub.name : ''];
  if (cls) lines.push(cls);
  // 교사 이름: 「이 칸의 교사들」 — 둘째 교사가 있으면 「첫째·둘째」, 없으면 이름 하나
  const names = teachersOf(c).map((x) => ix.teacher.get(Number(x))?.name).filter(Boolean);
  if (teacher && names.length) lines.push(names.join('·'));
  const pl = room ? placeView(rm?.name, ix.anyRoom) : null;
  if (pl) lines.push(pl.text);
  const isChangche = !!sub && [sub.name, sub.short_name].some((n) => n && st.changcheNames.includes(n));
  const kind = isChangche ? 'changche' : t1?.duty && t1.duty !== '담임' ? 'specialist' : null; // 문구-예외: 기존 판정 그대로
  const shade = !!rm && st.shadeRoomKeywords.some((k) => rm.name.includes(k));
  return { text: lines.filter(Boolean).join('\n'), kind, shade, special: !!pl?.special };
}

export function index(d) {
  const by = (a) => new Map((a || []).map((x) => [Number(x.id), x])); // pg bigint 는 문자열 — 숫자로 맞춘다
  return { subject: by(d.subjects), teacher: by(d.teachers), room: by(d.rooms), classroom: by(d.classrooms), anyRoom: anyRoom(d.rooms) };
}

const head = (d) => [{ text: '' }, ...daysOf(d).map((x) => ({ text: x }))];

// 반 하나의 시트
export function classSheet(d, st, classroom) {
  const ix = index(d);
  const own = d.cells.filter((c) => Number(c.classroom_id) === Number(classroom.id));
  const n = withCells(maxPeriods(d.periodConfig, [classroom.grade]), own);
  const rows = [];
  for (let p = 1; p <= n; p++) {
    rows.push([{ text: `${p}교시` }, ...daysOf(d).map((_, i) => { // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)
      const c = own.find((x) => x.weekday === i + 1 && x.period === p);
      if (c) return cellView(c, ix, st); // 교시 수 밖이어도 있는 칸은 그대로 찍는다(지우지 않음)
      return { text: p > periodsOn(d.periodConfig, classroom.grade, i + 1, n) ? '—' : '' }; // 그날 수업 없는 교시(요일별 교시 수) // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)
    })]);
  }
  return { title: className(classroom), header: head(d), rows };
}

// 교사·특별실 시트의 공통 몸통: 고른 칸들을 요일×교시 표로
function ownerSheet(d, st, own, title, cellOf) {
  const ix = index(d);
  const n = withCells(maxPeriods(d.periodConfig, d.classrooms.map((c) => c.grade).concat(1)), own);
  const rows = [];
  for (let p = 1; p <= n; p++) {
    rows.push([{ text: `${p}교시` }, ...daysOf(d).map((_, i) => { // 문구-예외: 출력 표 기존 글자 그대로(서버 출력과 같은 계산)
      const c = own.find((x) => x.weekday === i + 1 && x.period === p);
      return c ? cellOf(c, ix) : { text: '' };
    })]);
  }
  return { title, header: head(d), rows };
}

// 선생님별·특별실별 보기의 칸 글자 — 출력 시트·자동 생성 결과·격자 선생님별 보기가 같이 쓰는 한 곳.
// view: 'teacher'(칸에 반 이름, 교사 줄 없음) | 'room'(반 이름 + 교사, 장소 줄 없음) · ix: index(d)
export function ownerCell(c, ix, st, view) {
  const cl = ix.classroom.get(Number(c.classroom_id));
  const cls = cl ? className(cl) : null;
  return view === 'room' ? cellView(c, ix, st, { teacher: true, cls, room: false }) : cellView(c, ix, st, { teacher: false, cls });
}

// 교사 하나의 시트 — 칸에 반 이름
export function teacherSheet(d, st, teacher) {
  const own = d.cells.filter((c) => hasTeacher(c, teacher.id));
  return ownerSheet(d, st, own, t('output.sheet.teacher_title', { 이름: teacher.name }), (c, ix) => {
    return ownerCell(c, ix, st, 'teacher');
  });
}

// 특별실 하나의 시트 — 칸에 반 이름 + 교사
export function roomSheet(d, st, room) {
  const own = d.cells.filter((c) => Number(c.special_room_id) === Number(room.id));
  return ownerSheet(d, st, own, t('output.sheet.room_title', { 이름: room.name }), (c, ix) => {
    return ownerCell(c, ix, st, 'room');
  });
}

// view: 'class'(기본) | 'teacher' | 'room'. id 로 하나만 고를 수 있다.
export function buildSheets(d, st, { view = 'class', id = null } = {}) {
  const one = (x) => !id || Number(x.id) === Number(id);
  if (view === 'teacher') {
    return d.teachers.filter((x) => d.cells.some((c) => hasTeacher(c, x.id)) && one(x))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko')).map((x) => teacherSheet(d, st, x));
  }
  if (view === 'room') {
    return (d.rooms || []).filter((x) => d.cells.some((c) => Number(c.special_room_id) === Number(x.id)) && one(x))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko')).map((x) => roomSheet(d, st, x));
  }
  return d.classrooms.filter(one).map((c) => classSheet(d, st, c));
}
