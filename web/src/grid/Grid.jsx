import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Card, Group, Modal, NumberInput, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { schoolStatusStore } from '../school/schoolStatus.js';
import { useOrgConfig } from '../orgConfig.js';
import { useConfirm } from '../Confirm.jsx';
import { cascadeOpts, useDelete } from '../DeleteDialog.jsx';
import { todayStr } from '../today.js';
import { featureOn } from '../features.js';
import { EmptyHint, Finger } from './Guide.jsx';
import T, { t, valueName } from '../T.jsx';
import { quickPeriods, hasSchoolClasses } from './quickDefaults.js';
import { ClearTermButton } from '../settings/DangerZone.jsx';
import { emptyCount, confirmText } from '../../../shared/ttConfirm.js';
import { CLASS_NO_CEIL, GRADE_CEIL, outsideCells, periodsMax, periodsOn } from '../../../shared/periods.js';
import { movePreview } from '../../../shared/ttDrag.js';
import { spotOf, spotKey, dropTarget, dropRequest, dropPlan, toneStyle, PREVIEW_HOST, PREVIEW_STYLE } from './dragState.js';
import { placeView, anyRoom } from '../../../shared/sheetCalc.js';
import UnplacedList from './UnplacedList.jsx';
import { findById, nthClash, clashSpots, pickOrFirst, sameId, loadPick, savePick } from './pick.js';
import { planTeacherEntry } from './teacherEntry.js';
import { teacherNames, teacherClashes, clashText } from './secondTeacher.js';
import { withCurrent, markedName } from './vacant.js';
import GridExcel from './GridExcel.jsx';
import OwnerWeek from './OwnerWeek.jsx';
import { viewsOf, ownersOf, pickOwner } from './owners.js';

const UNDO_MAX = 50;
const GRADE_DEFAULT = 6; // 빠른 시작 처음 학년 칸 수 — 학교 학년 수는 아래 「학년 수」 칸에서 바꾼다(물리 천장만 GRADE_CEIL)
const CONFIRMED = '확정'; // 문구-예외: 저장 값
const RECHECK = '재확인'; // 문구-예외: 저장 값
const vGrade = (g) => ({ 학년: g }); // 문구-예외: 문구 변수 이름
const vTimetable = (x) => ({ 이름: x.name, 상태: valueName('timetable.status', x.status) }); // 문구-예외: 문구 변수 이름
const vStatus = (s) => ({ 상태: valueName('timetable.status', s) }); // 문구-예외: 문구 변수 이름
const vClass = (c) => ({ 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름
const vCount = (n) => ({ 수: n }); // 문구-예외: 문구 변수 이름
const vDate = (d) => ({ 날짜: d }); // 문구-예외: 문구 변수 이름
const vPrint = (name, c) => ({ 이름: name, 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름
const vDay = (d) => ({ 요일: d }); // 문구-예외: 문구 변수 이름
const vOver = (s) => ({ 겹침: s }); // 문구-예외: 문구 변수 이름
const vModal = (c, day, p) => ({ 학년: c.grade, 반: c.class_no, 요일: day, 교시: p }); // 문구-예외: 문구 변수 이름
const vSimilar = (s) => ({ 이름: s }); // 문구-예외: 문구 변수 이름
const vNote = (s) => ({ 알림: s }); // 문구-예외: 문구 변수 이름
const vTeacherWeek = (n) => ({ 선생님: n }); // 문구-예외: 문구 변수 이름
const vOwner = (name, o) => ({ 이름: name, 대상: o.name }); // 문구-예외: 문구 변수 이름
const vLesson = (k, s, w) => ({ 반: k, 교과: s, 선생님: w }); // 문구-예외: 문구 변수 이름
const vLess = (s) => ({ 수업: s }); // 문구-예외: 문구 변수 이름
const vPair = (a, b) => ({ 가: a, 나: b }); // 문구-예외: 문구 변수 이름
const vRoomOf = (k) => ({ 반: k }); // 문구-예외: 문구 변수 이름
// 폰은 오늘 요일부터. 기관 요일 수보다 큰 날(주말인데 토요일이 없는 학교)은 월
const todayDay = (n) => { const w = new Date().getDay(); const k = w === 0 ? 7 : w; return k <= n ? k : 1; };

// 빠른 시작 — 반 수와 교시 수만 묻고 학기·반·교시틀·빈 시안을 한 번에 만든다. 선생님·시수는 나중.
function QuickStart({ P, onDone }) {
  const [cls, setCls] = useState({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 });
  const [per, setPer] = useState(quickPeriods(null));
  const [gradeN, setGradeN] = useState(GRADE_DEFAULT);
  const GRADES = Array.from({ length: gradeN }, (_, i) => i + 1);
  const [fromSchool, setFromSchool] = useState(false);
  const [schoolClasses, setSchoolClasses] = useState(null); // 'fail'=반 목록을 못 읽음(빠른 시작을 안 띄움) ·  null=읽는 중 · true/false=학교 기본에 반이 있나(있으면 상자 없이 단추 하나)
  const [readTry, setReadTry] = useState(0);
  const [readError, setReadError] = useState('');
  useEffect(() => { let off = false; setReadError(''); api('GET', `${P}/classrooms`).then((l) => { if (!off) setSchoolClasses(hasSchoolClasses(l)); }).catch((e) => { if (!off) { setReadError(e.message || ' '); setSchoolClasses('fail'); } }); return () => { off = true; }; }, [P, readTry]);
  useEffect(() => { let off = false; api('GET', `${P}/school/periods`).then((c) => { if (!off && c?.grades) { setPer(quickPeriods(c)); setGradeN((n) => Math.min(GRADE_CEIL, Math.max(n, ...Object.keys(c.grades).map(Number).filter(Number.isInteger)))); setFromSchool(true); } }).catch(() => {}); return () => { off = true; }; }, [P]); // 학교 값이 없거나 못 읽으면 고정값 그대로
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false); // 이번 학기에 이미 반이 있어 서버가 막음(409 exists)
  const go = async () => {
    setBusy(true); setError(''); setBlocked(false);
    try { await api('POST', `${P}/quick-start`, { classes: Object.fromEntries(GRADES.map((g) => [g, cls[g] || 0])), periods: Object.fromEntries(GRADES.map((g) => [g, per[g] || 6])) }); onDone(); } catch (e) { setError(e.message); setBlocked(!!e.body?.exists); setBusy(false); }
  };
  const goSchool = async () => {
    setBusy(true); setError('');
    try { await api('POST', `${P}/quick-start`, {}); onDone(); } catch (e) { setError(e.message); setBusy(false); }
  };
  const total = GRADES.reduce((a, g) => a + (cls[g] || 0), 0);
  if (schoolClasses === null) return null;
  if (schoolClasses === 'fail') return (
    <Alert color="red" maw={420} data-testid="quick-read-fail">
      <Text size="sm" mb="xs">{t('grid.quick_start.read_fail')}{readError.trim() ? ` (${readError})` : ''}</Text>
      <Button size="xs" variant="light" onClick={() => { setSchoolClasses(null); setReadTry((n) => n + 1); }}>{t('grid.quick_start.read_retry')}</Button>
    </Alert>
  );
  if (schoolClasses) return (
    <Card withBorder maw={420}>
      <Stack gap="xs">
        {error && <Alert color="red">{error}</Alert>}
        <Text size="sm"><T k="grid.quick_school.only" /></Text>
        <Button disabled={busy} onClick={goSchool} data-testid="quick-school-btn"><T k="grid.quick_school.button" /></Button>
      </Stack>
    </Card>
  );
  return (
    <Card withBorder maw={420}>
      <Stack gap="xs">
        <Text fw={700}>{t('grid.quick_start.title')}</Text>
        {error && <Alert color="red">{error}</Alert>}
        {blocked && (
          <Alert color="yellow" title={t('grid.quick_start.blocked_title')} data-testid="quick-blocked">
            <Text size="sm" mb="xs">{t('grid.quick_start.blocked_body')}</Text>
            <ClearTermButton P={P} level="classes" label={t('grid.quick_start.clear_button')} onDone={() => { setBlocked(false); setError(''); onDone(); }} />
          </Alert>
        )}
        <Table><Table.Thead><Table.Tr><Table.Th>{t('grid.quick_start.th_grade')}</Table.Th><Table.Th>{t('grid.quick_start.th_classes')}</Table.Th><Table.Th>{t('grid.quick_start.th_periods')}</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>{GRADES.map((g) => (
            <Table.Tr key={g}><Table.Td>{t('grid.quick_start.grade', vGrade(g))}</Table.Td>
              <Table.Td><NumberInput aria-label={t('grid.quick_start.classes_aria', vGrade(g))} min={0} max={CLASS_NO_CEIL} allowDecimal={false} w={90} value={cls[g] ?? 0} onChange={(v) => setCls({ ...cls, [g]: Number(v) || 0 })} /></Table.Td>
              <Table.Td><NumberInput aria-label={t('grid.quick_start.periods_aria', vGrade(g))} min={1} max={30} w={90} value={per[g] ?? 6} onChange={(v) => setPer({ ...per, [g]: Number(v) || 1 })} /></Table.Td></Table.Tr>
          ))}</Table.Tbody></Table>
        <NumberInput label={t('grid.quick_start.grade_count')} min={1} max={GRADE_CEIL} allowDecimal={false} w={110} value={gradeN} onChange={(v) => setGradeN(Math.min(GRADE_CEIL, Math.max(1, Number(v) || 1)))} />
        {fromSchool && <Text size="xs" c="dimmed"><T k="grid.quick.school_hint" /></Text>}
        <Button disabled={busy || !total} onClick={go}>{t('grid.quick_start.make')}</Button>
        <Text size="xs" c="dimmed">{t('grid.quick_start.later')}</Text>
      </Stack>
    </Card>
  );
}

// 손으로 짜기 격자 — 반 하나씩(폰에서도 한 화면), 칸을 눌러 교과·교사·특별실을 넣고 뺀다.
// 겹침은 빨강 표시만 · 저장은 항상 된다. 되돌리기는 칸 단위로 여러 단계.
export default function Grid({ P, admin }) {
  const [list, setList] = useState(null);
  const [tid, setTid] = useState(() => loadPick().tid);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false); // 시안 만들기가 도는 동안 잠금 — 두 번 누르면 둘째가 409 로 성공을 덮는다(T-1702)
  const creatingRef = useRef(false);

  const loadList = useCallback(() => api('GET', `${P}/timetables`).then((r) => { setList(r); setTid((t) => (findById(r, t) ? t : r[0]?.id ?? null)); }).catch((e) => setError(e.message)), [P]);
  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => { if (tid != null) savePick({ ...loadPick(), tid: String(tid) }); }, [tid]); // 고른 시안을 기억 — 다시 열면 그 시안(자동 생성에서 방금 저장한 시안도 같은 자리에 적는다)

  async function create() {
    if (creatingRef.current) return;
    creatingRef.current = true; setCreating(true); setError('');
    try {
      const t = await api('POST', `${P}/timetables`, { name: name.trim() });
      setName(''); setTid(t.id); loadList();
    } catch (e) { setError(e.message); } finally { creatingRef.current = false; setCreating(false); }
  }

  if (!list) return error ? <Alert color="red">{error}</Alert> : null;
  return (
    <Stack>
      {error && <Alert color="red">{error}</Alert>}
      <Group className="no-print" align="end">
        {list.length > 0 && <Select label={t('grid.list.label')} data={list.map((x) => ({ value: String(x.id), label: t('grid.list.item', vTimetable(x)) }))} value={tid ? String(tid) : null} onChange={(v) => setTid(Number(v))} allowDeselect={false} />}
        {admin && (
          <>
            <TextInput label={t('grid.list.new_label')} placeholder={t('grid.list.new_ph')} value={name} onChange={(e) => setName(e.currentTarget.value)} />
            <Button loading={creating} disabled={!name.trim()} onClick={create}>{t('grid.list.create')}</Button>
          </>
        )}
      </Group>
      {list.length === 0 && (admin
        ? <QuickStart P={P} onDone={loadList} />
        : <EmptyHint title={t('grid.list.empty_title')} body={t('grid.list.empty_body')} />)}
      {tid && <Editor key={tid} P={P} tid={tid} admin={admin} onChanged={loadList} onDeleted={() => { setTid(null); loadList(); }} />}
    </Stack>
  );
}

function Editor({ P, tid, admin, onChanged, onDeleted }) {
  const [date, setDate] = useState(() => todayStr());
  const [endDate, setEndDate] = useState(''); // 끝나는 날(비우면 계속)
  const [d, setD] = useState(null);
  const [classId, setClassId] = useState(() => loadPick().classId);
  const [sel, setSel] = useState(null); // 고른 칸 {classroom_id, weekday, period} — 반 번호를 함께 싣는다(T-1847)
  const cfg = useOrgConfig(P);
  const DAYS = cfg.weekdays; // 요일은 기관 설정 한 곳(서버 config.weekdays)
  const roomsFeature = featureOn(cfg.features, 'rooms');
  const [ask, confirmBox] = useConfirm();
  const [del, delBox] = useDelete();
  const [day, setDay] = useState(() => todayDay(DAYS.length));
  useEffect(() => { if (cfg.loaded) setDay(todayDay(cfg.weekdays.length)); }, [cfg.loaded]); // 기관 요일을 받은 뒤 한 번 다시 맞춘다 // 폰에서 보이는 요일(1~요일 수)
  const [tx, setTx] = useState(null);
  const go = (n) => setDay((x) => Math.min(DAYS.length, Math.max(1, x + n)));
  const [form, setForm] = useState({});
  const [undo, setUndo] = useState([]);
  const [view, setView] = useState(() => loadPick().view || 'class'); // 격자 보기: 반별 · 선생님별 · 특별실별(T-1827)
  const [ownerPick, setOwnerPick] = useState(() => loadPick().owner || {}); // 보기마다 고른 선생님·특별실 id
  const [drag, setDrag] = useState(null); // 끌고 있는 칸 {classroom_id, weekday, period} — 선생님별 보기에선 끈 칸의 반(T-1847)
  const [over, setOver] = useState(null); // 지나가는 칸 {weekday, period}
  const saving = useRef(false);
  const [isSaving, setSaving] = useState(false);
  const moved = useRef(false); // 끌어서 다른 칸까지 갔으면 true — 그 뒤 클릭은 칸 열기로 치지 않는다
  const [error, setError] = useState('');
  const [msg, setMsg] = useState(null);

  const load = useCallback(() => api('GET', `${P}/timetables/${tid}`).then((r) => { setD(r); setClassId((c) => (findById(r.classrooms, c) ? c : r.classrooms[0]?.id ?? null)); }).catch((e) => setError(e.message)), [P, tid]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (classId != null) savePick({ ...loadPick(), classId: String(classId) }); }, [classId]);
  useEffect(() => { savePick({ ...loadPick(), view, owner: ownerPick }); }, [view, ownerPick]);
  const [spot, setSpot] = useState(null); // 겹침 배지가 가리킨 칸 {weekday, period}
  const [clashN, setClashN] = useState(0);
  useEffect(() => { // 가리킨 칸으로 스크롤하고 잠깐 테두리를 보인다
    if (!spot) return undefined;
    document.querySelector(`[data-w="${spot.weekday}"][data-p="${spot.period}"]`)?.scrollIntoView?.({ block: 'center', inline: 'center' });
    const id = setTimeout(() => setSpot(null), 4000);
    return () => clearTimeout(id);
  }, [spot, classId]);

  const cellMap = useMemo(() => {
    const m = new Map();
    for (const c of d?.cells || []) m.set(`${c.classroom_id}:${c.weekday}:${c.period}`, c);
    return m;
  }, [d]);
  if (!d) return error ? <Alert color="red">{error}</Alert> : null;
  const roomsOn = roomsFeature || anyRoom(d.rooms); // 쓰면 보인다 — 기능을 꺼도 방 자료가 있으면 칸에서 고를 수 있다
  const placeOf = (c) => placeView(findById(d.rooms, c.special_room_id)?.name, anyRoom(d.rooms)); // 칸 장소 글자는 shared/sheetCalc.js 한 곳
  if (!d.classrooms.length && admin) return <QuickStart P={P} onDone={load} />;
  if (!d.classrooms.length) return <Finger text={t('grid.empty.finger')}><EmptyHint title={t('grid.empty.title')} body={t('grid.empty.body')} /></Finger>;

  const cls = pickOrFirst(d.classrooms, classId);
  const pcount = periodsMax(d.periods, cls.grade); // 가장 긴 날까지 줄을 그린다 — 그날 교시 수 밖은 「수업 없음」(T-1205)
  const offDay = (w, p) => p > periodsOn(d.periods, cls.grade, w);
  const name = (list, v) => findById(list, v);
  const subjName = (id) => name(d.subjects, id)?.short_name || name(d.subjects, id)?.name || '';
  const levelOf = (rule) => d.levels[rule];
  // 이 칸이 걸린 위반(빨강/노랑 색은 수위가 정한다)
  const hit = (c, w, p) => d.violations.find((v) => v.weekday === w && v.period === p && v.classroom_ids?.some((x) => sameId(x, c)));

  // 쓰기 한 번 = 되돌리기 한 줄 · 확정본 재확인 창도 한 번(끌어 옮기기는 두 칸을 맞바꿈 한 번으로 보낸다)
  async function write(send, undoEntry) {
    setError('');
    if (d.timetable.status === CONFIRMED && levelOf('edit_confirmed') === RECHECK) {
      const a = await ask(t('grid.confirm.edit_ask'), { yes: t('grid.confirm.edit_unlock'), alt: t('grid.confirm.edit_keep'), no: t('grid.confirm.no') });
      if (!a) return false;
      if (a === true) {
        try { await api('POST', `${P}/timetables/${tid}/unconfirm`); onChanged(); } catch (e) { setError(e.message); return false; }
      }
    }
    try {
      const r = await send();
      if (undoEntry) setUndo((u) => [...u.slice(-(UNDO_MAX - 1)), undoEntry]);
      setMsg(r.violations.length ? { head: t('grid.confirm.saved'), list: r.violations } : null);
      await load();
      return true;
    } catch (e) { setError(e.message); return false; }
  }
  async function save(cell, { record = true } = {}) {
    const key = `${cell.classroom_id}:${cell.weekday}:${cell.period}`;
    const prev = cellMap.get(key) || { ...cell, subject_id: null, membership_id: null, second_membership_id: null, special_room_id: null };
    return write(() => api('PUT', `${P}/timetables/${tid}/cells`, cell), record ? prev : null);
  }
  // 맞바꿈은 저 자신이 되돌리기다 — 같은 두 칸을 한 번 더 맞바꾸면 둘 다 돌아온다
  const swapCells = (req, { record = true } = {}) => write(() => api('POST', `${P}/timetables/${tid}/cells/swap`, req), record ? { swap: req } : null);
  const undoOnce = async () => {
    const prev = undo[undo.length - 1];
    if (!prev) return;
    const pop = () => setUndo((u) => (u[u.length - 1] === prev ? u.slice(0, -1) : u)); // 보내서 성공했을 때만 뺀다(T-1686)
    if (prev.swap) { const ok = await swapCells(prev.swap, { record: false }); if (ok) pop(); return ok; }
    const ok = await save({ classroom_id: prev.classroom_id, weekday: prev.weekday, period: prev.period, subject_id: prev.subject_id ?? null, membership_id: prev.membership_id ?? null, second_membership_id: prev.second_membership_id ?? null, special_room_id: prev.special_room_id ?? null }, { record: false });
    if (ok) pop();
    return ok;
  };
  const open = (at) => { // at = 칸 자리 {classroom_id, weekday, period}
    if (!admin) return;
    setError('');
    const c = cellMap.get(spotKey(at));
    setSel(at);
    setForm({ subject_id: c?.subject_id ? String(c.subject_id) : null, membership_id: c?.membership_id ? String(c.membership_id) : null, second_membership_id: c?.second_membership_id ? String(c.second_membership_id) : null, special_room_id: c?.special_room_id ? String(c.special_room_id) : null });
  };
  const num = (v) => (v ? Number(v) : null);
  const commit = async (clear) => {
    if (saving.current) return; // 두 번 눌러도 한 번만(같은 이름이 명단에 두 줄 생기지 않게)
    saving.current = true; setSaving(true);
    try { await commitOnce(clear); } finally { saving.current = false; setSaving(false); }
  };
  const commitOnce = async (clear) => {
    const base = { classroom_id: sel.classroom_id, weekday: sel.weekday, period: sel.period };
    const nn = (form.newSubject || '').trim();
    let madeSubject = false;
    if (!clear && nn) { // 처음 보는 과목 이름은 그 자리에서 과목으로 만든다
      try {
        const have = d.subjects.find((x) => x.name === nn);
        form.subject_id = String(have ? have.id : (await api('POST', `${P}/subjects`, { name: nn })).id);
        madeSubject = !have;
      } catch (e) { setError(e.message); return; }
    }
    const plan = planTeacherEntry(form.newTeacher, d.teachers, d.inactive_teachers);
    if (!clear && plan.kind === 'many') { setError(t('grid.modal.teacher_many', { 이름: plan.name, 개수: plan.count })); return; }
    if (!clear && plan.kind === 'existing' && plan.inactive && !(await ask(t('grid.modal.teacher_inactive_ask', { 이름: plan.name }), { yes: t('grid.modal.teacher_inactive_yes') }))) return;
    if (!clear && plan.kind !== 'none') { // 명단에 없는 이름은 그 자리에서 명단에 올린다(있으면 그 사람을 고른다)
      try {
        form.membership_id = String(plan.kind === 'existing' ? plan.id : (await api('POST', `${P}/roster`, { name: plan.name })).id);
      } catch (e) { setError(e.message); return; }
    }
    const ok = await save(clear ? { ...base, subject_id: null, membership_id: null, second_membership_id: null, special_room_id: null } : { ...base, subject_id: num(form.subject_id), membership_id: num(form.membership_id), second_membership_id: num(form.second_membership_id), special_room_id: num(form.special_room_id) });
    if (!ok && madeSubject) setError((e0) => `${e0 ? `${e0} ` : ''}${t('grid.modal.subject_kept', { 이름: nn })}`); // 칸 저장이 안 돼도 새 과목은 만들어졌다고 알린다(T-1793)
    if (ok) setSel(null); // 실패하면 창을 닫지 않는다 — 적은 것이 남고 오류가 창 안에 보인다
  };
  const run = async (fn) => { setError(''); try { await fn(); } catch (e) { setError(e.message); } };
  const confirmTt = () => run(async () => {
    const tt = d.timetable;
    if (!(await ask(confirmText(tt.name, date, d.violations.length, emptyCount(d.classrooms, d.periods, d.cells, DAYS), outsideCells(d.classrooms, d.periods, d.cells).length, endDate), { yes: t('grid.confirm.yes') }))) return;
    const r = await api('POST', `${P}/timetables/${tid}/confirm`, endDate ? { starts_on: date, ends_on: endDate } : { starts_on: date });
    setMsg(r.notes?.length ? { head: t('grid.confirm.done'), list: r.notes } : null);
    await load(); onChanged();
  });
  const unconfirmTt = () => run(async () => {
    if (!(await ask(t('grid.confirm.unconfirm_ask'), { yes: t('grid.confirm.unconfirm') }))) return;
    await api('POST', `${P}/timetables/${tid}/unconfirm`); setMsg(null); await load(); onChanged();
  });
  const deleteTt = () => del(cascadeOpts(P, 'timetable', tid, d.timetable.name, `${P}/timetables/${tid}`, {
    lead: t('grid.confirm.delete_lead', vStatus(d.timetable.status)) + (d.timetable.status === CONFIRMED ? t('grid.confirm.delete_lead_confirmed') : ''), onDone: () => { schoolStatusStore.refresh(P); onDeleted(); } }));
  const teacherPlan = planTeacherEntry(form.newTeacher, d.teachers, d.inactive_teachers);
  const clashNote = sel ? clashText(
    teacherClashes(d.cells, { classroom_id: sel.classroom_id, weekday: sel.weekday, period: sel.period, membership_id: num(form.membership_id), second_membership_id: num(form.second_membership_id) }),
    (id) => name(d.teachers, id)?.name,
    (cid) => { const k = findById(d.classrooms, cid); return k ? `${k.grade}-${k.class_no}` : t('grid.cell.other_class'); }) : '';
  const goClash = () => { // 겹침 배지 → 겹친 칸이 있는 반으로 바꾸고 그 칸으로(누를 때마다 다음 겹침)
    const s = nthClash(d.violations, clashN);
    if (!s) return;
    setClashN(clashN + 1);
    setView('class'); // 겹친 칸은 반별 표에서 가리킨다
    if (s.classId != null && findById(d.classrooms, s.classId)) setClassId(s.classId);
    setDay(s.weekday);
    setSpot({ weekday: s.weekday, period: s.period });
  };
  const hasCells = d.cells.length > 0;
  const redCount = d.violations.filter((v) => v.color === 'red').length;
  const clashCount = clashSpots(d.violations).length || redCount; // 「n곳」 = 배지가 도는 칸 수(칸 없는 빨강만 있으면 위반 수)
  const gradeOf = Object.fromEntries(d.classrooms.map((k) => [k.id, k.grade]));
  // 보기 고르개(T-1827): 특별실 자료가 없으면 특별실별이 빠진다 · 반별이 아닌 보기는 읽기 전용(옛 「특별실 주간 보기」는 특별실별로 옮겼다)
  const views = viewsOf(d);
  const curView = views.includes(view) ? view : 'class';
  const owners = curView === 'class' ? [] : ownersOf(curView, d);
  const selCell = sel ? cellMap.get(spotKey(sel)) : null; // 칸 창이 가리키는 저장된 수업
  const selTeacher = selCell?.membership_id ? d.teachers.find((x) => String(x.id) === String(selCell.membership_id)) : null; // 선생님 없으면 null → 안 그림
  const owner = curView === 'class' ? null : pickOwner(owners, ownerPick[curView]);
  const pickClass = (id) => { setView('class'); setClassId(id); };
  // 끌기 판정 재료 — 선생님별 보기면 그 선생님(owner)을 실어 놓을 자리 판정(색 다섯·숨은 수업·두 수업 서로 바꾸기)을 더 받는다(T-1852)
  const dragCtx = { periods: d.periods, gradeOf, roomCap: Object.fromEntries(d.rooms.filter((r) => r.capacity != null).map((r) => [r.id, r.capacity])), ...(curView === 'teacher' && owner ? { owner: { view: 'teacher', id: owner.id } } : {}) };
  const pv = drag && over ? movePreview(d.cells, drag, dropTarget(drag, over), dragCtx) : null;
  const classLabel = (cid) => { const k = findById(d.classrooms, cid); return k ? `${k.grade}-${k.class_no}` : t('grid.cell.other_class'); };
  const lessonText = (c) => { // 「3-1 국어(가선생)」 — 선생님별 표에 안 보이는 수업도 이름으로 알린다
    if (!c) return '';
    const who = teacherNames(c, d.teachers, d.inactive_teachers, t('grid.vacant.mark')).join(' · ');
    return t(who ? 'grid.owner_drag.lesson' : 'grid.owner_drag.lesson_bare', vLesson(classLabel(c.classroom_id), subjName(c.subject_id) || '·', who));
  };
  const dragTip = (x) => (x.tone === 'clash' ? t('grid.cell.drag_overlap', vOver(x.overlaps.join(' · ')))
    : x.tone === 'noclass' ? t('grid.owner_drag.noclass', vRoomOf(classLabel(x.pairs[0].to.classroom_id)))
      : x.other ? t('grid.owner_drag.swap_other', vLess(lessonText(x.other)))
        : x.hidden ? t('grid.owner_drag.swap_hidden', vLess(lessonText(x.hidden)))
          : t('grid.owner_drag.move_ok'));
  const dropAsk = (asks, x) => [
    ...(asks.includes('other') ? [t('grid.owner_drag.ask_other', vPair(lessonText(cellMap.get(spotKey(x.pairs[0].from))), lessonText(x.other)))] : []),
    ...(asks.includes('hidden') ? [t('grid.owner_drag.ask_hidden', vLess(lessonText(x.hidden)))] : []),
    ...(asks.includes('displaced') ? [t('grid.owner_drag.ask_displaced', vLess(lessonText(x.displaced)))] : []),
    t('grid.owner_drag.ask_tail'),
  ].join('\n');
  const drop = async (w, p) => {
    const from = drag; setDrag(null); setOver(null);
    const req = admin ? dropRequest(from, { weekday: w, period: p }) : null; // 같은 자리면 null · 반은 끈 칸의 반
    if (!req || !cellMap.get(spotKey(from))) return;
    const fpv = movePreview(d.cells, from, dropTarget(from, { weekday: w, period: p }), dragCtx);
    const plan = dropPlan(req, fpv); // 반별은 옛 한 쌍 그대로 · 선생님별은 두 쌍({pairs})·묻기가 붙을 수 있다
    if (plan.asks.length && !(await ask(dropAsk(plan.asks, fpv), { yes: t('grid.owner_drag.ask_yes') }))) return; // 그만두면 아무것도 안 바뀐다
    await swapCells(plan.req); // 놓을 자리에 칸이 있으면 맞바꿈, 없으면 옛 칸이 빈다 — 저장·되돌리기 한 번(두 쌍도 한 줄)
  };
  const ownerEdit = curView === 'teacher' && admin ? { // 선생님별 끌기·누르기(특별실별은 읽기 전용 — 판정 16)
    drag, over, moved, open, tip: dragTip,
    start: (at) => { if (cellMap.get(spotKey(at))) setDrag(at); },
    preview: (w, p) => movePreview(d.cells, drag, dropTarget(drag, { weekday: w, period: p }), dragCtx),
  } : undefined;

  // 끌어 옮기기는 포인터 이벤트(마우스·터치 공통). 손가락은 처음 눌린 칸에 묶이니 좌표로 칸을 찾는다.
  const cellAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-w]'); return el ? { weekday: Number(el.dataset.w), period: Number(el.dataset.p) } : null; };
  const pMove = (e) => {
    if (!drag) return;
    const t = cellAt(e);
    if (!t) return;
    if (!over || over.weekday !== t.weekday || over.period !== t.period) setOver(t);
    if (t.weekday !== drag.weekday || t.period !== drag.period) moved.current = true;
  };
  const pUp = (e) => {
    if (!drag) return;
    const t = cellAt(e);
    if (moved.current && t) drop(t.weekday, t.period); else { setDrag(null); setOver(null); }
  };

  return (
    <Stack>
      {confirmBox}{delBox}
      {error && <Alert color="red">{error}</Alert>}
      <Group className="no-print" justify="space-between">
        <Group align="end">
          <Select label={t('grid.owner_view.label')} data={views.map((v) => ({ value: v, label: t(`grid.owner_view.view_${v}`) }))} value={curView} onChange={(v) => v && setView(v)} allowDeselect={false} w={130} data-testid="grid-view" />
          {curView === 'class'
            ? <Select label={t('grid.bar.class_label')} data={d.classrooms.map((c) => ({ value: String(c.id), label: t('grid.bar.class_item', vClass(c)) }))} value={String(cls.id)} onChange={(v) => setClassId(v)} allowDeselect={false} w={150} />
            : <Select label={t(`grid.owner_view.pick_${curView}`)} data={owners.map((x) => ({ value: String(x.id), label: x.name }))} value={owner ? String(owner.id) : null} onChange={(v) => v && setOwnerPick({ ...ownerPick, [curView]: v })} allowDeselect={false} w={170} disabled={!owner} data-testid="grid-owner" />}
        </Group>
        <Group>
          {redCount > 0 && <Badge color="red" size="lg" component="button" type="button" style={{ cursor: 'pointer' }} title={t('grid.bar.clash_go')} data-testid="clash-badge" onClick={goClash}>{t('grid.bar.clash', vCount(clashCount))}</Badge>}
          {d.violations.some((v) => v.color === 'yellow') && <Badge color="yellow" size="lg">{t('grid.bar.warn')}</Badge>}
          {admin && <Button variant="default" disabled={!undo.length} onClick={undoOnce}>{t('grid.bar.undo', vCount(undo.length))}</Button>}
          <Button variant="default" onClick={() => window.print()}>{t('grid.bar.print')}</Button>
        </Group>
      </Group>
      {admin && (
        <Group className="no-print" align="end">
          {d.timetable.status === CONFIRMED
            ? <><Badge color="green" size="lg">{t('grid.bar.confirmed')}{d.timetable.starts_on ? t('grid.bar.since', vDate(String(d.timetable.starts_on).slice(0, 10))) : ''}{d.timetable.ends_on ? t('grid.bar.until', vDate(String(d.timetable.ends_on).slice(0, 10))) : ''}</Badge><Button variant="default" onClick={unconfirmTt}>{t('grid.confirm.unconfirm')}</Button></>
            : <><TextInput type="date" label={t('grid.bar.start_label')} value={date} onChange={(e) => setDate(e.currentTarget.value)} /><TextInput type="date" label={t('grid.bar.end_label')} value={endDate} onChange={(e) => setEndDate(e.currentTarget.value)} /><Button color="green" disabled={!date} onClick={confirmTt}>{t('grid.confirm.yes')}</Button></>}
          <GridExcel P={P} tid={tid} name={d.timetable.name} onDone={load} />
          <Button color="red" variant="light" onClick={deleteTt}>{t('grid.bar.delete')}</Button>
        </Group>
      )}
      <UnplacedList P={P} tid={tid} d={d} classId={cls.id} onPick={pickClass} />
      <Text className="print-only" fw={700}>{owner ? t('grid.owner_view.print_title', vOwner(d.timetable.name, owner)) : t('grid.bar.print_title', vPrint(d.timetable.name, cls))}</Text>
      {admin && !hasCells && <Finger text={t('grid.empty.finger_cell')} />}
      {msg && (
        <Alert className="no-print" color={msg.list.some((v) => v.color === 'red') ? 'red' : 'yellow'} withCloseButton onClose={() => setMsg(null)}>
          {msg.head} {msg.list.map((v) => v.detail || v.label).join(' · ')}
        </Alert>
      )}
      <Group className="phone-only no-print" justify="space-between">
        <Button variant="default" size="xs" disabled={day <= 1} onClick={() => go(-1)}>◀ {t('grid.day.prev')}</Button>
        <Text fw={700}>{t('grid.day.name', vDay(DAYS[day - 1]))}</Text>
        <Button variant="default" size="xs" disabled={day >= DAYS.length} onClick={() => go(1)}>{t('grid.day.next')} ▶</Button>
      </Group>
      <div className="grid-scroll" onPointerMove={pMove} onPointerUp={pUp} onPointerCancel={() => { setDrag(null); setOver(null); }} onTouchStart={(e) => setTx(e.target.closest?.('[data-drag]') ? null : e.touches[0].clientX)} onTouchEnd={(e) => { if (tx != null && Math.abs(e.changedTouches[0].clientX - tx) > 60) go(e.changedTouches[0].clientX < tx ? 1 : -1); setTx(null); }}>
        {curView !== 'class' ? (owner
          ? <><Text size="xs" c="dimmed" className="no-print" mb={4}>{t(ownerEdit ? 'grid.owner_drag.hint' : 'grid.owner_view.read_only')}</Text><OwnerWeek d={d} view={curView} owner={owner} days={DAYS} day={day} edit={ownerEdit} /></>
          : <Text size="sm" c="dimmed" data-testid="owner-empty">{t(`grid.owner_view.empty_${curView}`)}</Text>) : (
        <Table withTableBorder withColumnBorders className="tt-grid">
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={50}>{t('grid.cell.period')}</Table.Th>
              {DAYS.map((x, i) => <Table.Th key={x} ta="center" className={i + 1 === day ? 'day-on' : 'day-off'}>{x}</Table.Th>)}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {Array.from({ length: pcount }, (_, i) => i + 1).map((p) => (
              <Table.Tr key={p}>
                <Table.Td ta="center" fw={600}>{p}</Table.Td>
                {DAYS.map((_x, wi) => {
                  const w = wi + 1;
                  const c = cellMap.get(`${cls.id}:${w}:${p}`);
                  const v = hit(cls.id, w, p);
                  const here = pv && over.weekday === w && over.period === p; // 놓을 자리 미리보기
                  const cpv = drag ? movePreview(d.cells, drag, dropTarget(drag, { weekday: w, period: p }), dragCtx) : null; // 전 칸 미리 색칠(T-1855 · 선생님별과 같은 판정·색)
                  const bad = here && pv.overlaps.length > 0;
                  return (
                    <Table.Td key={w} data-tone={cpv ? cpv.tone : undefined} className={`${w === day ? 'day-on' : 'day-off'} ${v ? `cell-${v.color}` : ''}`} style={{ cursor: admin ? 'pointer' : 'default', ...(spot && spot.weekday === w && spot.period === p ? { outline: '3px solid var(--mantine-color-red-6)', outlineOffset: -3 } : {}),...(admin && c ? { touchAction: drag ? 'none' : 'pan-y', userSelect: 'none' } : {}), background: here ? (bad ? 'var(--mantine-color-red-2)' : 'var(--mantine-color-green-1)') : v ? (v.color === 'red' ? 'var(--mantine-color-red-1)' : 'var(--mantine-color-yellow-1)') : undefined, ...(toneStyle(cpv) || {}), ...(here ? PREVIEW_HOST : {}) }} onClick={() => { if (moved.current) { moved.current = false; return; } open(spotOf(cls.id, w, p)); }}
                      data-w={w} data-p={p} {...(admin && c ? { 'data-drag': 1 } : {})}
                      onPointerDown={(e) => { moved.current = false; if (admin && c && e.button === 0) { setDrag(spotOf(cls.id, w, p)); } }}>
                      {c ? (
                        <>
                          <Text size="sm" fw={600}>{subjName(c.subject_id) || '·'}</Text>
                          <Text size="xs" c="dimmed">{teacherNames(c, d.teachers, d.inactive_teachers, t('grid.vacant.mark')).join(' · ')}</Text>
                          {placeOf(c) && <Text size="xs" c={placeOf(c).special ? 'blue.8' : 'dimmed'} fw={placeOf(c).special ? 700 : 400} data-testid="cell-place">{placeOf(c).text}</Text>}
                          {v && <Text size="xs" c={v.color} fw={700}>{v.label}</Text>}
                          {offDay(w, p) && <Text size="xs" c="orange" fw={700}>{t('grid.cell.off_period')}</Text>}
                        </>
                      ) : <Text size="xs" c="dimmed">{offDay(w, p) ? t('grid.cell.off_day') : ' '}</Text>}
                      {here && <Text size="xs" fw={700} c={bad ? 'red' : 'green'} data-testid="drag-preview" title={`${bad ? t('grid.cell.drag_overlap', vOver(pv.overlaps.join(' · '))) : t('grid.cell.drag_ok')}${pv.vacates ? t('grid.cell.drag_vacate') : t('grid.cell.drag_swap')}`} style={PREVIEW_STYLE}>{bad ? t('grid.cell.drag_overlap', vOver(pv.overlaps.join(' · '))) : t('grid.cell.drag_ok')}{pv.vacates ? t('grid.cell.drag_vacate') : t('grid.cell.drag_swap')}</Text>}
                    </Table.Td>
                  );
                })}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>)}
      </div>
      <Modal opened={!!sel} onClose={() => setSel(null)} title={sel ? t('grid.modal.title', vModal(findById(d.classrooms, sel.classroom_id) || cls, DAYS[sel.weekday - 1], sel.period)) : ''}>
        <Stack>
          {error && <Alert color="red" data-testid="modal-error">{error}</Alert>}
          <Select label={t('grid.modal.subject')} allowDeselect={false} searchable data={d.subjects.map((s) => ({ value: String(s.id), label: s.name }))} value={form.subject_id} onChange={(v) => setForm({ ...form, subject_id: v })} />
          <TextInput label={t('grid.modal.subject_new')} placeholder={t('grid.modal.subject_new_ph')} value={form.newSubject || ''} onChange={(e) => setForm({ ...form, newSubject: e.currentTarget.value })} />
          <Select label={t('grid.modal.teacher')} clearable searchable data={withCurrent(d.teachers.map((x) => ({ value: String(x.id), label: x.name })), form.membership_id, d.inactive_teachers, (x) => markedName(x.name))} value={form.membership_id} onChange={(v) => setForm({ ...form, membership_id: v })} />
          {admin && <TextInput label={t('grid.modal.teacher_new')} placeholder={t('grid.modal.teacher_new_ph')} value={form.newTeacher || ''} onChange={(e) => setForm({ ...form, newTeacher: e.currentTarget.value })}
            description={teacherPlan.similar.length ? t('grid.modal.teacher_similar', vSimilar(teacherPlan.similar.join(', '))) : undefined} data-testid="teacher-new" />}
          <Select label={t('grid.modal.second')} clearable searchable placeholder={t('grid.modal.none')} data={withCurrent(d.teachers.filter((x) => String(x.id) !== String(form.membership_id)).map((x) => ({ value: String(x.id), label: x.name })), form.second_membership_id, d.inactive_teachers, (x) => markedName(x.name))} value={form.second_membership_id ?? null} onChange={(v) => setForm({ ...form, second_membership_id: v })} />
          {selTeacher && ( // 칸 창 안 선생님의 한 주(T-1861) — OwnerWeek 읽기 전용(edit 없음)
            <div data-testid="modal-teacher-week">
              <Text size="xs" fw={700} mb={4}>{t('grid.modal.teacher_week', vTeacherWeek(selTeacher.name))}</Text>
              <div style={{ overflowX: 'auto' }}><OwnerWeek d={d} view="teacher" owner={selTeacher} days={DAYS} day={sel.weekday} /></div>
            </div>
          )}
          {clashNote && <Alert color="yellow" data-testid="second-clash">{t('grid.modal.clash_note', vNote(clashNote))}</Alert>}
          {roomsOn && <Select label={t('grid.modal.room')} clearable placeholder={t('grid.modal.none')} data={d.rooms.map((r) => ({ value: String(r.id), label: r.name }))} value={form.special_room_id} onChange={(v) => setForm({ ...form, special_room_id: v })} />}
          <Group justify="space-between">
            <Button color="red" variant="light" disabled={isSaving} onClick={() => commit(true)}>{t('grid.modal.clear')}</Button>
            <Button loading={isSaving} disabled={isSaving} onClick={() => commit(false)}>{t('grid.modal.put')}</Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
