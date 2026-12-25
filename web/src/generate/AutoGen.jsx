import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Checkbox, Collapse, Group, NumberInput, Progress, Select, Stack, Switch, Table, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { schoolStatusStore } from '../school/schoolStatus.js';
import { currentConflicts, moveConflicts } from '../gen/core.js';
import { dropPartial, genKey, loadPartial, savePartial } from '../gen/store.js';
import { combinedOf } from '../gen/overlap.js';
import { overHours, periodsMax, periodsOn } from '../../../shared/periods.js';
import { DEFAULTS, useOrgConfig } from '../orgConfig.js';
import { genNoteTexts, roomDayKindText, roomDayFloorText, skippedLineTexts } from './genNotes.js';
import { stampOf, stampState } from './genStamp.js';
import { reportError } from '../ErrorBoundary.jsx';
import { defaultDraftName } from './draftName.js';
import { currentDraft } from './draftGuard.js';
import { allOff, allOn, relaxInput, RELAX_KEYS } from './relaxInput.js';
import { todayStr } from '../today.js';
import { teacherNames } from '../grid/secondTeacher.js';
import { markedName, vacantText } from '../grid/vacant.js';
import { hasTeacher } from '../../../shared/cellTeachers.js';
import { buildSheets, SHEET_DEFAULTS, placeView, anyRoom } from '../../../shared/sheetCalc.js';
import { t, valueName } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { loadPick, savePick, findById, saveFix, draftFixClass } from '../grid/pick.js';
import { writeRoute } from '../tabRoute.js';
import { cascadeOpts, useDelete } from '../DeleteDialog.jsx';
import { memoGet, memoSet, readRes } from './genMemo.js';
import OverFix from './OverFix.jsx';
import { foldNotes } from './genFold.js';

const K = 8; // 후보 수 기본값(화면 입력칸이 덮고 localStorage 에 기억)
const PER_MS = 3000; // 후보 하나당 시간 기본값(ms)
// 저장 값(화면 글자 아님) — 규칙 수위(levels)·시간표 상태(status). 비교는 이 상수로만.
const LEVEL_COLOR = { '경고': 'red', '알림': 'yellow', '재확인': 'orange', '끔': 'green' }; // 문구-예외: 저장 값
const LEVEL_RECHECK = '재확인'; // 문구-예외: 저장 값
const STATUS = Object.freeze({ DRAFT: '시안', CONFIRMED: '확정' }); // 문구-예외: 저장 값
// 변수 든 문구 — 변수 이름이 한글이라 한 줄씩 따로 둔다
const numV = (n) => ({ 수: n }); // 문구-예외: 문구 변수 이름
const countV = (n) => ({ 개수: n }); // 문구-예외: 문구 변수 이름
const nameV = (name) => ({ 이름: name }); // 문구-예외: 문구 변수 이름
const savedText = (r) => `${t('generate.gen_save.saved', nameV(r.name))}${r.violations?.length ? ` · ${t('generate.gen_save.saved_alerts', countV(r.violations.length))}` : ''}${r.dropped?.count ? ` · ${r.dropped.text}` : ''}`;
const savedWithKinds = (r, cand) => [savedText(r), roomDayKindText(cand)].filter(Boolean).join(' · '); // 켠 학교만 「섞인 날·방을 나눠 쓴 날」을 저장 알림에도
const noLunchText = (gs) => t('generate.gen_warn.no_lunch', { 학년: gs.map((g) => t('generate.gen_warn.grade', { 학년: g })).join('·') }); // 문구-예외: 문구 변수 이름
const overText = (over) => t('generate.gen_warn.over_line', { 목록: over.map((o) => t('generate.gen_warn.over_item', { 학년: o.grade, 반: o.class_no, 시수: o.hours, 교시: o.cap })).join(' · ') }); // 문구-예외: 문구 변수 이름
const startText = (opt) => t('generate.gen_run.start', { 개수: opt.k, 초: opt.k * opt.sec }); // 문구-예외: 문구 변수 이름
const pausedText = (s) => t('generate.gen_run.paused_line', { 시각: new Date(s.at).toLocaleString('ko-KR'), 한것: s.done, 전체: s.k }); // 문구-예외: 문구 변수 이름
const rankText = (rank, n) => t('generate.gen_cand.rank', { 순위: rank + 1, 전체: n }); // 문구-예외: 문구 변수 이름
const elapsedText = (res) => t('generate.gen_cand.elapsed', { 초: (res.ms / 1000).toFixed(1), 시각: new Date(res.at).toLocaleString('ko-KR') }); // 문구-예외: 문구 변수 이름
const movedText = (vs) => t('generate.drafts_move.done_with', { 목록: vs.map((v) => v.detail || v.label).join(' · ') }); // 문구-예외: 문구 변수 이름
// 격자로 간다 — classId 가 있으면 그 반으로 열린다(격자가 기억한 반 값을 읽는다)
const goGrid = (tid, classId) => { savePick({ ...loadPick(), tid: String(tid), ...(classId != null ? { classId: String(classId) } : {}) }); writeRoute(['grid']); };
const dayOf = (v) => String(v).slice(0, 10);
const draftUntil = (x) => (x.ends_on ? t('generate.drafts.item_until', { 날짜: dayOf(x.ends_on) }) : ''); // 문구-예외: 문구 변수 이름
const draftFrom = (x) => (x.starts_on ? ` · ${t('generate.drafts.item_from', { 날짜: dayOf(x.starts_on) })}${draftUntil(x)}` : ''); // 문구-예외: 문구 변수 이름
const statusOf = (x) => valueName('timetable.status', x.status);
const draftLabel = (x) => t('generate.drafts.item', { 이름: x.name, 상태: statusOf(x), 시작: draftFrom(x) }); // 문구-예외: 문구 변수 이름
const confirmAsk = (tt, date, endsOn = '') => t(endsOn ? 'generate.drafts_confirm.confirm_ask_until' : 'generate.drafts_confirm.confirm_ask', { 이름: tt.name, 날짜: date, 끝날: endsOn }); // 문구-예외: 문구 변수 이름
const deleteLead = (tt) => `${t('generate.drafts_edit.delete_lead', { 상태: statusOf(tt) })}${tt.status === STATUS.CONFIRMED ? ` ${t('generate.drafts_edit.delete_lead_confirmed')}` : ''}`; // 문구-예외: 문구 변수 이름
const classOption = (c) => t('generate.mode.class_option', { 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름
const BG = { green: 'var(--mantine-color-green-1)', yellow: 'var(--mantine-color-yellow-1)', red: 'var(--mantine-color-red-1)', orange: 'var(--mantine-color-orange-1)' };

// 자동 생성 · 시안 관리 · 수정 모드(관리자만)
export default function AutoGen({ P, onGoVacant, onGoLoads }) {
  const [input, setInput] = useState(null);
  const [error, setError] = useState('');
  const [list, setList] = useState([]);
  const [tid, setTid] = useState(null);
  const loadList = useCallback(() => api('GET', `${P}/timetables`).then(setList).catch((e) => setError(e.message)), [P]);
  useEffect(() => { if (tid) savePick({ ...loadPick(), tid: String(tid) }); }, [tid]); // 방금 저장하거나 고른 시안을 기억 — 시간표 격자 탭이 그 시안부터 연다
  useEffect(() => {
    api('GET', `${P}/gen/input`).then(setInput).catch((e) => setError(e.message));
    loadList();
  }, [P, loadList]);
  const cfg = useOrgConfig(P);
  const gin = useMemo(() => (input ? { ...input, weekdays: cfg.weekdays, days: cfg.weekdays.length, maxPeriods: cfg.limits.periods } : null), [input, cfg]);
  if (!input) return error ? <Alert color="red">{error}</Alert> : null;
  return (
    <Stack>
      {error && <Alert color="red" withCloseButton onClose={() => setError('')}>{error}</Alert>}
      <Generator P={P} input={gin} list={list} onGoVacant={onGoVacant} onGoLoads={onGoLoads} onSaved={(t) => { loadList(); setTid(t.id); }} />
      <Drafts P={P} input={gin} list={list} tid={tid} setTid={setTid} reload={loadList} />
    </Stack>
  );
}

const storeKey = (P, termId) => `gen:${P}:${termId ?? ''}`; // 학기가 바뀌면 지난 학기 결과가 안 보이게

const optKey = (P) => `genopt:${P}`;
const readOpt = (P) => { try { return JSON.parse(localStorage.getItem(optKey(P)) || '{}') || {}; } catch { return {}; } };
// 후보 수·후보당 시간(초) 범위 — 밖이면 기본값
export const clampOpt = (o) => ({
  k: Number.isInteger(o?.k) && o.k >= 1 && o.k <= 40 ? o.k : K,
  sec: Number.isFinite(o?.sec) && o.sec >= 0.5 && o.sec <= 60 ? o.sec : PER_MS / 1000,
  mealGap: o?.mealGap !== false,
});

function Generator({ P, input, list = [], onSaved, onGoVacant, onGoLoads }) {
  const [opt, setOptState] = useState(() => clampOpt(readOpt(P)));
  const setOpt = (o) => { const c = clampOpt({ ...opt, ...o }); setOptState(c); try { localStorage.setItem(optKey(P), JSON.stringify(c)); } catch { /* 기억 못 해도 이번 화면엔 쓴다 */ } };
  const [run, setRun] = useState(null); // {done, k}
  const [draft, setDraft] = useState({}); // 후보 수·시간 칸은 치는 동안 글자로 쥐고, 칸을 벗어날 때 범위를 맞춘다(T-1795 · 판정 T-1791 6)
  const commitOpt = (key) => { const v = draft[key]; setDraft(({ [key]: _, ...rest }) => rest); if (v !== undefined && v !== '') setOpt({ [key]: Number(v) }); };
  const [skipOpen, setSkipOpen] = useState(false);
  const termId = input.term?.id;
  const [res, setRes] = useState(() => { let raw = null; try { raw = localStorage.getItem(storeKey(P, termId)); } catch { /* 저장소를 못 읽으면 메모리로 */ } return readRes(P, termId, raw); });
  const [rank, setRank] = useState(() => memoGet(P, termId)?.rank ?? 0); // 탭을 다녀와도 고른 순위·이름·저장 알림이 남는다(새로 고침 전까지 · T-1356a)
  const [name, setName] = useState(() => memoGet(P, termId)?.name ?? '');
  const [msg, setMsg] = useState(() => memoGet(P, termId)?.msg ?? null);
  useEffect(() => { memoSet(P, termId, { res, rank, name, msg }); }, [P, termId, res, rank, name, msg]);
  const [relaxUse, setRelaxUse] = useState(allOn); // 이번 생성에 쓸 것 — 기억하지 않는다(다음에 열면 다시 전부 켬)
  const [relaxOpen, setRelaxOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false); // 「확인 n건」은 처음엔 접힘
  const worker = useRef(null);
  const pkey = genKey(P.split('/')[2], input.term?.id);
  const stampNow = useMemo(() => stampOf(input), [input]);
  const [saved, setSaved] = useState(null);
  useEffect(() => { loadPartial(pkey).then(setSaved); }, [pkey]);
  useEffect(() => () => worker.current?.terminate(), []);

  const start = (resume, use = relaxUse) => {
    if (resume && stampState(saved.stamp, stampNow) === 'changed') return; // 재료가 바뀐 조각은 새 재료 후보와 섞지 않는다
    setMsg(null);
    const prev = resume ? saved.candidates : [];
    const k = resume ? Math.max(1, saved.k - saved.done) : opt.k;
    if (!resume) { setSaved(null); dropPartial(pkey); }
    worker.current?.terminate();
    const relaxedNow = resume ? (saved.relaxed ?? []) : RELAX_KEYS.filter((k) => use[k] === false); // 이번 생성에서 뺀 것(결과에 붙는다)
    const w = new Worker(new URL('../gen/worker.js', import.meta.url), { type: 'module' });
    worker.current = w;
    setRun({ done: 0, k });
    w.onerror = (ev) => { reportError(ev?.error || new Error(ev?.message || 'generate worker error')); setRun(null); setMsg({ color: 'red', text: t('generate.gen_run.worker_dead') }); w.terminate(); loadPartial(pkey).then(setSaved); };
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') {
        setRun({ done: m.done, k: m.k });
        const cs = prev.length ? [...prev, ...m.candidates].sort((a, b) => a.hard - b.hard || a.rr - b.rr || a.soft - b.soft).map((c, rank) => ({ ...c, rank })) : m.candidates;
        savePartial(pkey, { stamp: resume ? saved.stamp : stampNow, relaxed: relaxedNow, done: (resume ? saved.done : 0) + m.done, k: resume ? saved.k : m.k, candidates: cs });
      }
      if (m.type === 'error') { setRun(null); setMsg({ color: 'red', text: t('generate.gen_run.worker_error') }); console.error('[generate worker]', m.message); reportError(new Error(`[generate worker] ${m.message}`)); }
      if (m.type === 'done') {
        const out = { at: new Date().toISOString(), ...((resume ? saved.stamp : stampNow) ? { stamp: resume ? saved.stamp : stampNow } : {}), relaxed: relaxedNow, skipped: m.skipped, ...(m.skippedLines ? { skippedLines: m.skippedLines } : {}), ms: m.ms, ...(m.roomDayFloor ? { roomDayFloor: m.roomDayFloor } : {}), candidates: [...prev, ...m.candidates].sort((a, b) => a.hard - b.hard || a.rr - b.rr || a.soft - b.soft).map((c, rank) => ({ ...c, rank }))
          .map((c) => ({ rank: c.rank, hard: c.hard, rr: c.rr, gaps: c.gaps, soft: c.soft, cells: c.cells, unplaced: c.unplaced, warnings: c.warnings, ...(c.roomDayKinds ? { roomDayKinds: c.roomDayKinds } : {}) })) };
        setRes(out); setRank(0); setRun(null); setSaved(null); dropPartial(pkey);
        try { localStorage.setItem(storeKey(P, input.term?.id), JSON.stringify(out)); } catch { setMsg({ color: 'yellow', text: t('generate.gen_cand.store_full') }); } // 저장 공간이 모자라면 이번 화면(메모리)에만 둔다 — 새로 고치면 사라진다고 알린다
        w.terminate();
        schoolStatusStore.refresh(P); // 한 줄·단계 상태가 방금 만든 시간표를 세게(T-1480)
      }
    };
    // 빼는 자리는 여기 한 곳 — 워커에 넘기는 사본에서만 뺀다(저장된 설정·원본 input 은 그대로)
    const resumeUse = resume ? Object.fromEntries(RELAX_KEYS.map((k) => [k, !relaxedNow.includes(k)])) : use;
    w.postMessage({ input: relaxInput(input, { ...resumeUse, meal: resumeUse.meal && opt.mealGap }), k, perMs: Math.round(opt.sec * 1000), init: resume ? saved.candidates[0]?.cells : null });
  };
  const stop = () => { worker.current?.terminate(); worker.current = null; setRun(null); loadPartial(pkey).then(setSaved); }; // 지금까지 것은 savePartial 로 남아 「이어서 하기」로 잇는다
  const cand = res?.candidates?.[rank];
  const resState = res ? stampState(res.stamp, stampNow) : 'same'; // 결과를 만든 뒤 재료가 바뀌었나
  const pausedState = saved ? stampState(saved.stamp, stampNow) : 'same';
  const autoName = defaultDraftName(list.map((x) => x.name), todayStr(), res?.relaxed?.length > 0); // 이름을 안 적어도 저장된다
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const r = await api('POST', `${P}/timetables/generated`, { name: name.trim() || autoName, cells: cand.cells, gen_info: { rank, hard: cand.hard, rr: cand.rr, soft: cand.soft, unplaced: cand.unplaced } });
      setName('');
      const fx = saveFix(input.classrooms, r, { unplaced: cand.unplaced, over });
      setMsg({ color: fx.warn ? 'yellow' : 'green', text: savedWithKinds(r, cand), tid: fx.tid, classIds: fx.classIds, at: res.at, rank }); // 못 놓은 수업만 있어도 단추(T-1354)
      onSaved(r);
    } catch (e) { setMsg({ color: 'red', text: e.message }); } finally { setSaving(false); }
  };

  const over = overHours(input.classrooms, input.lines, input.periods, input.weekdays || 5); // 시수 합 > 요일별 교시 합 — 알림만, 막지 않는다(T-1205)
  // 「격자에서 고치기」·반별 「이 반 고치기」 — 이 시안을 방금 저장했으면 못 놓은 수업 경고 바로 아래, 아니면 저장 알림 안에 둔다(T-1354)
  const fixAtUnplaced = msg?.tid != null && cand?.unplaced?.length > 0 && msg.at === res?.at && msg.rank === rank;
  const fixButtons = (m) => (
    <Group gap={6} mt={6} data-testid="fix-class-list">
      <Button size="compact-sm" variant="light" data-testid="go-grid-alert" onClick={() => goGrid(m.tid, m.classIds?.[0])}>{t('generate.drafts_edit.go_grid')}</Button>
      {(m.classIds || []).map((id) => { const k = findById(input.classrooms, id); return k && <Button key={id} size="compact-xs" variant="default" data-testid="fix-class" onClick={() => goGrid(m.tid, id)}>{t('generate.gen_save.fix_class', { 학년: k.grade, 반: k.class_no })}</Button>; })}
    </Group>
  );
  const noLunch = [...new Set(input.classrooms.map((c) => c.grade))].sort((x, y) => x - y).filter((g) => !(input.periods?.grades?.[g]?.lunchAfter > 0)); // 알림만, 막지 않는다
  // 만들기 단추 아래 알림들 — 하나면 그대로, 여럿이면 접힌 「확인 n건」 하나로(T-1480)
  const notes = [
    input.vacant?.count > 0 && { key: 'vacant', node: (
      <Group gap="xs" data-testid="vacant-line">
        <Text size="sm" c="yellow.8">{vacantText.genLine(input.vacant.count)}</Text>
        {onGoVacant && <Button size="compact-xs" variant="light" onClick={onGoVacant}>{t('generate.vacant.go')}</Button>}
      </Group>) },
    noLunch.length > 0 && { key: 'lunch', node: <Text size="sm" c="yellow.8">{noLunchText(noLunch)}</Text> },
    over.length > 0 && { key: 'over', node: <><Text size="sm" c="yellow.8" data-testid="over-hours">{overText(over)}</Text><OverFix over={over} classrooms={input.classrooms} onGoLoads={onGoLoads} /></> },
    !opt.mealGap && { key: 'meal', node: <Text size="sm" c="yellow.8">{t('generate.gen_opt.meal_off')}</Text> },
  ].filter(Boolean);
  return (
    <Stack>
      <Group align="end">
        <NumberInput label={t('generate.gen_opt.k_label')} min={1} max={40} w={90} value={draft.k ?? opt.k} onChange={(v) => setDraft({ ...draft, k: v })} onBlur={() => commitOpt('k')} />
        <NumberInput label={t('generate.gen_opt.sec_label')} min={0.5} max={60} step={0.5} decimalScale={1} w={100} value={draft.sec ?? opt.sec} onChange={(v) => setDraft({ ...draft, sec: v })} onBlur={() => commitOpt('sec')} />
        <Switch label={t('generate.gen_opt.meal_label')} description={t('generate.gen_opt.meal_desc')} checked={opt.mealGap} onChange={(e) => setOpt({ mealGap: e.currentTarget.checked })} />
      </Group>
      <Group align="end">
        <Button onClick={() => start(false)} loading={!!run} disabled={!input.classrooms.length || !input.lines?.length}>{startText(opt)}</Button>
        <Button variant="light" data-testid="rough-gen" onClick={() => start(false, allOff())} loading={!!run} disabled={!input.classrooms.length || !input.lines?.length}>{t('generate.gen_relax.rough')}</Button>
        {res && <Button variant="default" data-testid="prev-cand" disabled={!!run || rank === 0} onClick={() => setRank(rank - 1)}>{t('generate.gen_run.prev')}</Button>}
        {res && <Button variant="default" disabled={!!run || rank + 1 >= res.candidates.length} onClick={() => setRank(rank + 1)}>{t('generate.gen_run.next')}</Button>}
      </Group>
      <Notes items={notes} open={notesOpen} setOpen={setNotesOpen} />
      <Button variant="subtle" size="compact-xs" w="fit-content" data-testid="relax-toggle" onClick={() => setRelaxOpen(!relaxOpen)}>{t('generate.gen_relax.open')}</Button>
      <Collapse in={relaxOpen}>
        <Stack gap={4} data-testid="relax-box">
          <Text size="xs" c="dimmed">{t('generate.gen_relax.rough_desc')}</Text>
          <Group>{RELAX_KEYS.map((k) => <Checkbox key={k} label={t(`generate.gen_relax.${k}`)} checked={relaxUse[k]} onChange={(e) => setRelaxUse({ ...relaxUse, [k]: e.currentTarget.checked })} />)}</Group>
          <Text size="xs" c="dimmed">{t('generate.gen_relax.hint')}</Text>
        </Stack>
      </Collapse>
      {saved && !run && (
        <Alert color="yellow" title={t('generate.gen_run.paused_title')}>
          <Text size="sm">{pausedText(saved)}</Text>
          {pausedState !== 'same' && <Text size="sm" c="red" data-testid="paused-stale">{t(`generate.gen_cand.stale_paused_${pausedState}`)}</Text>}
          <Group mt="xs"><Button size="xs" disabled={pausedState === 'changed'} onClick={() => start(true)}>{t('generate.gen_run.resume')}</Button><Button size="xs" variant="default" onClick={() => { setSaved(null); dropPartial(pkey); }}>{t('generate.gen_run.discard')}</Button></Group>
        </Alert>
      )}
      {!input.classrooms.length && <Text size="sm" c="dimmed">{t('generate.gen_warn.no_class')}</Text>}
      {input.classrooms.length > 0 && !input.lines?.length && <Text size="sm" c="dimmed" data-testid="no-lines">{t('generate.gen_warn.no_lines')}</Text>}
      {run && <Group data-testid="run-box"><Progress value={(run.done / run.k) * 100} animated style={{ flex: 1 }} /><Button size="compact-sm" variant="default" data-testid="run-stop" onClick={stop}>{t('generate.gen_run.stop')}</Button></Group>}
      {msg && <Alert color={msg.color} withCloseButton onClose={() => setMsg(null)}>{msg.text}{msg.tid != null && !fixAtUnplaced && fixButtons(msg)}</Alert>}
      {cand && (
        <Stack gap="xs">
          <Group>
            <Badge size="lg">{rankText(rank, res.candidates.length)}</Badge>
            <Badge size="lg" color={cand.hard ? 'red' : 'green'}>{t('generate.gen_cand.hard', numV(cand.hard))}</Badge>
            <Badge size="lg" color={cand.rr ? 'yellow' : 'green'}>{t('generate.gen_cand.rr', numV(cand.rr))}</Badge>
            {cand.gaps > 0 && <Badge size="lg" color="yellow" data-testid="gap-badge">{t('generate.gen_cand.gaps', numV(cand.gaps))}</Badge>}
            <Badge size="lg" color="gray">{t('generate.gen_cand.soft', numV(cand.soft))}</Badge>
            {roomDayKindText(cand) && <Badge size="lg" color="gray" variant="light" data-testid="room-day-badge">{roomDayKindText(cand)}</Badge>}
            {roomDayFloorText(cand, res.roomDayFloor) && <Text size="xs" c="dimmed" data-testid="room-day-floor">{roomDayFloorText(cand, res.roomDayFloor)}</Text>}
            <Text size="xs" c="dimmed">{elapsedText(res)}</Text>
          </Group>
          {res.relaxed?.length > 0 && <Text size="sm" c="yellow.8" data-testid="relaxed-note">{t('generate.gen_relax.result_note', { 목록: res.relaxed.map((k) => t(`generate.gen_relax.${k}`)).join(' · ') })}</Text>}
          {cand.unplaced?.length > 0 && <Text size="sm" c="red">{t('generate.gen_cand.unplaced', countV(cand.unplaced.length))}</Text>}
          {fixAtUnplaced && fixButtons(msg)}
          {genNoteTexts(cand).map((s) => <Text key={s} size="sm" c="yellow.8">{s}</Text>)}
          {resState !== 'same' && <Alert color={resState === 'changed' ? 'red' : 'yellow'} data-testid="res-stale">{t(`generate.gen_cand.stale_${resState}`)}</Alert>}
          {res.skipped > 0 && <Text size="sm" c="yellow.8">{t('generate.gen_cand.skipped', countV(res.skipped))}</Text>}
          {res.skippedLines?.length > 0 && (
            <>
              <Button variant="subtle" size="compact-xs" w="fit-content" data-testid="skipped-toggle" onClick={() => setSkipOpen(!skipOpen)}>{t(skipOpen ? 'generate.gen_cand.skipped_close' : 'generate.gen_cand.skipped_open')}</Button>
              <Collapse in={skipOpen}><Stack gap={2} data-testid="skipped-box">{skippedLineTexts(res.skippedLines, input).map((s, i) => <Text key={i} size="xs" c="dimmed">{s}</Text>)}</Stack></Collapse>
            </>
          )}
          <Group align="end">
            <TextInput label={t('generate.gen_save.name_label')} placeholder={autoName} value={name} onChange={(e) => setName(e.currentTarget.value)} />
            <Button onClick={save} loading={saving} disabled={resState === 'changed'}>{t('generate.gen_save.save')}</Button>
          </Group>
          <ResultView input={input} cells={cand.cells} />
        </Stack>
      )}
    </Stack>
  );
}

function Notes({ items, open, setOpen }) {
  const { shown, folded } = foldNotes(items);
  return (
    <>
      {shown.map((n) => <div key={n.key}>{n.node}</div>)}
      {folded.length > 0 && (
        <>
          <Button variant="subtle" size="compact-xs" w="fit-content" data-testid="notes-toggle" onClick={() => setOpen(!open)}>{t('generate.gen_notes.fold', { 수: folded.length })}</Button>
          <Collapse in={open}><Stack gap={4} data-testid="notes-box">{folded.map((n) => <div key={n.key}>{n.node}</div>)}</Stack></Collapse>
        </>
      )}
    </>
  );
}

function Drafts({ P, input, list, tid, setTid, reload }) {
  const [d, setD] = useState(null);
  const [date, setDate] = useState(() => todayStr()); // 확정 날짜는 오늘로 미리 채운다
  const [endDate, setEndDate] = useState(''); // 끝나는 날(비우면 계속)
  useEffect(() => { setEndDate(''); }, [tid]); // 다른 시안으로 옮기면 끝나는 날 칸을 비운다(T-1686)
  const [copyName, setCopyName] = useState('');
  const [copying, setCopying] = useState(false);
  const [msg, setMsg] = useState(null);
  const [info, setInfo] = useState(null); // 그 시안의 생성 정보(못 놓은 수업) — 패널 「격자에서 고치기」의 첫 반(T-1354)
  const [ask, confirmBox] = useConfirm();
  const [del, delBox] = useDelete();
  const load = useCallback(() => (tid ? api('GET', `${P}/timetables/${tid}`).then(setD).catch((e) => setMsg({ color: 'red', text: e.message })) : setD(null)), [P, tid]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setInfo(null); if (tid) api('GET', `${P}/timetables/${tid}/gen-info`).then(setInfo).catch(() => setInfo(null)); }, [P, tid]);
  const act = (fn) => async (...a) => { setMsg(null); try { await fn(...a); } catch (e) { setMsg({ color: 'red', text: e.message }); } };
  const cur = currentDraft(d, tid); // 앞 시안 응답이면 패널을 안 그린다(T-1666)
  const tt = cur?.timetable;
  const levelOf = (rule) => cur?.levels?.[rule];

  // 수정 모드: 같은 반 안 두 칸 맞바꾸기(맞바꾸기 한 번 호출)
  const swap = act(async (from, to) => {
    if (tt.status === STATUS.CONFIRMED && levelOf('edit_confirmed') === LEVEL_RECHECK && !(await ask(t('generate.drafts_move.ask'), { yes: t('generate.drafts_move.yes') }))) return;
    const r = await api('POST', `${P}/timetables/${tid}/cells/swap`, { from: { classroom_id: from.classroom_id, weekday: from.weekday, period: from.period }, to: { classroom_id: to.classroom_id, weekday: to.weekday, period: to.period } });
    setMsg(r.violations?.length ? { color: r.violations.some((v) => v.color === 'red') ? 'red' : 'yellow', text: movedText(r.violations) } : { color: 'green', text: t('generate.drafts_move.done') });
    await load();
  });

  if (!list.length) return null;
  return (
    <Stack mt="lg">
      {confirmBox}{delBox}
      <Group align="end">
        <Select label={t('generate.drafts.pick_label')} placeholder={t('generate.drafts.pick_ph')} data={list.map((x) => ({ value: String(x.id), label: draftLabel(x) }))} value={tid ? String(tid) : null} onChange={(v) => setTid(v ? Number(v) : null)} />
      </Group>
      {msg && <Alert color={msg.color} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {tt && (
        <>
          <Group align="end">
            {tt.status === STATUS.DRAFT ? (
              <>
                <TextInput type="date" label={t('generate.drafts_confirm.start_label')} value={date} onChange={(e) => setDate(e.currentTarget.value)} />
                <TextInput type="date" label={t('generate.drafts_confirm.end_label')} value={endDate} onChange={(e) => setEndDate(e.currentTarget.value)} />
                <Button color="green" disabled={!date.trim()} onClick={act(async () => {
                  if (!(await ask(confirmAsk(tt, date, endDate), { yes: t('generate.drafts_confirm.confirm') }))) return;
                  const r = await api('POST', `${P}/timetables/${tid}/confirm`, endDate ? { starts_on: date, ends_on: endDate } : { starts_on: date });
                  setMsg({ color: r.notes?.length ? 'yellow' : 'green', text: `${t('generate.drafts_confirm.confirmed')}${r.notes?.length ? ` ${r.notes.map((n) => n.detail || n.label).filter(Boolean).join(' · ')}` : ''}` });
                  reload(); load();
                })}>{t('generate.drafts_confirm.confirm')}</Button>
              </>
            ) : (
              <Button variant="default" onClick={act(async () => { if (!(await ask(t('generate.drafts_edit.unconfirm_ask'), { yes: t('generate.drafts_edit.unconfirm') }))) return; await api('POST', `${P}/timetables/${tid}/unconfirm`); reload(); load(); })}>{t('generate.drafts_edit.unconfirm')}</Button>
            )}
            <TextInput label={t('generate.drafts_edit.copy_label')} placeholder={t('generate.drafts_edit.copy_default', nameV(tt.name))} value={copyName} onChange={(e) => setCopyName(e.currentTarget.value)} />
            <Button variant="default" loading={copying} onClick={act(async () => { if (copying) return; setCopying(true); try { const r = await api('POST', `${P}/timetables/${tid}/copy`, { name: copyName.trim() || t('generate.drafts_edit.copy_default', nameV(tt.name)) }); setCopyName(''); reload(); schoolStatusStore.refresh(P); setTid(r.id); } finally { setCopying(false); } })}>{t('generate.drafts_edit.copy')}</Button>
            <Button color="red" variant="light" onClick={() => del(cascadeOpts(P, 'timetable', tid, tt.name, `${P}/timetables/${tid}`, {
              lead: deleteLead(tt), onDone: () => { setTid(null); reload(); schoolStatusStore.refresh(P); } }))}>{t('generate.drafts_edit.delete')}</Button>
          </Group>
          <Group gap="sm">
            <Button variant="light" data-testid="go-grid" onClick={() => goGrid(tid, draftFixClass(input.classrooms, info, cur.violations))}>{t('generate.drafts_edit.go_grid')}</Button>
            <Text size="sm" c="dimmed">{t('generate.drafts_edit.no_undo')}</Text>
          </Group>
          <ModeGrid input={input} cells={cur.cells} levels={cur.levels} onSwap={swap} />
        </>
      )}
    </Stack>
  );
}

// 자동 생성 결과 보기 — 엑셀 출력과 같은 계산(shared/sheetCalc.js)으로 교사별·특별실별·반별 표를 그린다.
// 상태를 여기 두어 「다음 시안」으로 넘겨도 보던 보기·대상이 남는다.
const VIEWS = ['teacher', 'room', 'class'];
export function ResultView({ input, cells }) {
  const [view, setView] = useState('teacher');
  const [pick, setPick] = useState({});
  const d = useMemo(() => ({ cells, classrooms: input.classrooms, subjects: input.subjects, teachers: input.teachers, rooms: input.rooms, weekdays: input.weekdays, periodConfig: input.periods }), [input, cells]);
  const sd = useMemo(() => ({ ...d, teachers: [...d.teachers, ...(input.inactive_teachers || []).map((x) => ({ id: x.id, name: markedName(x.name) }))] }), [d, input]); // 칸에 이름은 보이되 고르는 목록엔 안 넣는다
  const all = useMemo(() => buildSheets(sd, SHEET_DEFAULTS, { view }), [sd, view]);
  // 고르기 목록: 시트 제목과 같은 순서 · 값은 대상 id (반별은 input.classrooms 순서)
  const owners = view === 'teacher' ? d.teachers.filter((x) => cells.some((c) => hasTeacher(c, x.id))).sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    : view === 'room' ? (d.rooms || []).filter((x) => cells.some((c) => Number(c.special_room_id) === Number(x.id))).sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      : d.classrooms;
  const label = (x) => (view === 'class' ? `${x.grade}학년 ${x.class_no}반` : x.name); // 문구-예외: 반 이름 꼴(출력 시트와 같은 글자)
  const cur = owners.find((x) => String(x.id) === String(pick[view])) || owners[0];
  const sheet = cur ? buildSheets(sd, SHEET_DEFAULTS, { view, id: cur.id })[0] : null;
  return (
    <Stack gap="xs">
      <Group>
        <Select label={t('generate.result.view_label')} data={VIEWS.map((v) => ({ value: v, label: t(`generate.result.view_${v}`) }))} value={view} onChange={(v) => v && setView(v)} allowDeselect={false} w={130} data-testid="result-view" />
        <Select label={t(`generate.result.pick_${view}`)} data={owners.map((x) => ({ value: String(x.id), label: label(x) }))} value={cur ? String(cur.id) : null} onChange={(v) => setPick({ ...pick, [view]: v })} allowDeselect={false} w={170} disabled={!cur} data-testid="result-pick" />
      </Group>
      {!sheet || !all.length ? <Text size="sm" c="dimmed">{view === 'class' ? '' : t(`generate.result.empty_${view}`)}</Text> : (
        <div className="grid-scroll">
          <Table withTableBorder withColumnBorders className="tt-grid" data-testid="result-table">
            <Table.Thead><Table.Tr>{sheet.header.map((h, i) => <Table.Th key={i} ta="center">{h.text}</Table.Th>)}</Table.Tr></Table.Thead>
            <Table.Tbody>
              {sheet.rows.map((row, ri) => (
                <Table.Tr key={ri}>
                  {row.map((c, ci) => <Table.Td key={ci} ta="center" fw={ci === 0 ? 600 : undefined} style={{ whiteSpace: 'pre-line', minWidth: ci ? 74 : undefined }}><Text size="sm">{c.text}</Text></Table.Td>)}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </div>
      )}
    </Stack>
  );
}

// 수정 모드 격자 — 칸을 끌어 옮기거나(PC) 눌러 고른 뒤 눌러 옮긴다(폰).
// 고른 칸이 있으면 같은 반 칸마다 색: 초록=옮겨도 안전 · 노랑/빨강=옮기면 위반(규칙 수위 따라) · 빗금 빨강=지금 위반
export function ModeGrid({ input, cells, levels = input.levels || {}, onSwap }) {
  const DAYS = input.weekdays || DEFAULTS.weekdays;
  const [classId, setClassId] = useState(input.classrooms[0]?.id ?? null);
  const [src, setSrc] = useState(null);
  const classInfo = useMemo(() => {
    const g = input.periods?.grades || {};
    // P = 가장 긴 날(격자 줄 수) · PW = 요일별 교시 수(그 밖은 「수업 없음」 · 옮기면 범위 밖)
    return Object.fromEntries(input.classrooms.map((c) => [c.id, { L: g[c.grade]?.lunchAfter || 0, P: periodsMax(input.periods, c.grade), PW: Object.fromEntries(DAYS.map((_x, wi) => [wi + 1, periodsOn(input.periods, c.grade, wi + 1)])) }]));
  }, [input, DAYS]);
  // 복식 묶음·교시 시각을 아는 겹침 규칙(서버 violations.js 와 같은 규칙)
  const ctx = useMemo(() => ({ periods: input.periods || {}, gradeOf: Object.fromEntries(input.classrooms.map((c) => [c.id, c.grade])), combined: combinedOf(input.small) }), [input]);
  const now = useMemo(() => currentConflicts(cells, classInfo, ctx), [cells, classInfo, ctx]);
  const cellMap = useMemo(() => new Map(cells.map((c) => [`${c.classroom_id}:${c.weekday}:${c.period}`, c])), [cells]);
  const cls = input.classrooms.find((c) => c.id === classId) || input.classrooms[0];
  if (!cls) return null;
  const nm = (list, v) => list?.find((x) => String(x.id) === String(v));
  const placeOf = (c) => placeView(nm(input.rooms, c.special_room_id)?.name, anyRoom(input.rooms)); // 칸 장소 글자는 shared/sheetCalc.js 한 곳
  const subj = (v) => nm(input.subjects, v)?.short_name || nm(input.subjects, v)?.name || '';
  const colorOf = (rules) => {
    let worst = 'green';
    for (const r of rules) {
      const c = LEVEL_COLOR[levels[r.rule]] || 'red';
      if (c === 'red') return 'red';
      if (c === 'orange' || (c === 'yellow' && worst === 'green')) worst = c;
    }
    return worst;
  };
  const pcount = classInfo[cls.id].P;
  const slot = (w, p) => ({ classroom_id: cls.id, weekday: w, period: p });
  const drop = (w, p) => {
    if (!src || !onSwap) return;
    if (src.weekday === w && src.period === p) { setSrc(null); return; }
    const from = src;
    setSrc(null);
    onSwap(from, slot(w, p));
  };
  const tap = (w, p) => {
    if (!onSwap) return;
    if (!src) { if (cellMap.get(`${cls.id}:${w}:${p}`)) setSrc(slot(w, p)); return; }
    drop(w, p);
  };
  return (
    <Stack gap="xs">
      <Group>
        <Select label={t('generate.mode.class_label')} data={input.classrooms.map((c) => ({ value: String(c.id), label: classOption(c) }))} value={String(cls.id)} onChange={(v) => { setClassId(Number(v)); setSrc(null); }} allowDeselect={false} w={150} />
        {onSwap && <Text size="sm" c="dimmed">{src ? t('generate.mode.hint_target') : t('generate.mode.hint_start')}</Text>}
      </Group>
      <div className="grid-scroll">
        <Table withTableBorder withColumnBorders className="tt-grid">
          <Table.Thead><Table.Tr><Table.Th w={50}>{t('generate.mode.period')}</Table.Th>{DAYS.map((x) => <Table.Th key={x} ta="center">{x}</Table.Th>)}</Table.Tr></Table.Thead>
          <Table.Tbody>
            {Array.from({ length: pcount }, (_, i) => i + 1).map((p) => (
              <Table.Tr key={p}>
                <Table.Td ta="center" fw={600}>{p}</Table.Td>
                {DAYS.map((_x, wi) => {
                  const w = wi + 1;
                  const k = `${cls.id}:${w}:${p}`;
                  const c = cellMap.get(k);
                  const bad = now.get(k);
                  const isSrc = src && src.weekday === w && src.period === p;
                  const hint = src && !isSrc ? colorOf(moveConflicts(cells, classInfo, src, slot(w, p), ctx)) : null;
                  const style = {
                    cursor: onSwap ? 'pointer' : 'default', minWidth: 74,
                    background: hint ? BG[hint] : bad ? `repeating-linear-gradient(45deg, ${BG.red}, ${BG.red} 6px, transparent 6px, transparent 12px)` : undefined,
                    outline: isSrc ? '2px solid var(--mantine-color-blue-6)' : undefined,
                  };
                  return (
                    <Table.Td key={w} style={style} draggable={!!onSwap && !!c} onDragStart={() => setSrc(slot(w, p))} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(w, p)} onClick={() => tap(w, p)}>
                      {c ? (
                        <>
                          <Text size="sm" fw={600}>{subj(c.subject_id) || '·'}</Text>
                          <Text size="xs" c="dimmed">{teacherNames(c, input.teachers, input.inactive_teachers, t('grid.vacant.mark')).join(' · ')}</Text>
                          {placeOf(c) && <Text size="xs" c={placeOf(c).special ? 'blue.8' : 'dimmed'} fw={placeOf(c).special ? 700 : 400} data-testid="cell-place">{placeOf(c).text}</Text>}
                          {bad && <Text size="xs" c="red" fw={700}>{bad.some((b) => b.rule === 'teacher_overlap') ? t('generate.mode_cell.teacher_overlap') : t('generate.mode_cell.room_overlap')}</Text>}
                          {p > classInfo[cls.id].PW[w] && <Text size="xs" c="orange" fw={700}>{t('generate.mode_cell.outside')}</Text>}
                        </>
                      ) : <Text size="xs" c="dimmed">{p > classInfo[cls.id].PW[w] ? t('generate.mode_cell.no_class') : ' '}</Text>}
                    </Table.Td>
                  );
                })}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </div>
    </Stack>
  );
}
