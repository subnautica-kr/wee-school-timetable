import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Group, MultiSelect, NumberInput, Select, Stack, Switch, Table, Tabs, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { buildTimes, rowsOf } from './periodTimes.js';
import { numOfText, intOutOfRange } from './numberText.js';
import { makePeriodsSaver, gradePatch, timesPatch } from './periodsSave.js';
import { hasSingles } from './gatherSwitch.js';
import { onEnterDown } from './enterNext.js';
import { CLASS_NO_CEIL, GRADE_CEIL, periodsMax } from '../../../shared/periods.js';

// 학교 기본 · 전담·비교과 · 시수표 · 고정·금지 · 규칙 수위 거부 없이 저장하고 알림만 띄운다.
import { useOrgConfig } from '../orgConfig.js';
import { SCHOOL_TAB_FEATURE, visibleTabs } from '../features.js';
import OneLine from '../OneLine.jsx';
import { schoolStatusStore, loadsOneLine, useSchoolStatus } from './schoolStatus.js';
import { useConfirm } from '../Confirm.jsx';
import { cascadeOpts, useDelete } from '../DeleteDialog.jsx';
import { pickerRows } from '../admin/teacherSettingsView.js';
import LoadUpload from './LoadUpload.jsx';
import { findPerson, withCurrent, markedName, vacantText } from '../grid/vacant.js';
import SpecialRooms, { warnTexts } from './SpecialRooms.jsx';
import SchoolSetup from './SchoolSetup.jsx';
import TabExcel from './TabExcel.jsx';
import PinGrid from './PinGrid.jsx';
import { useRoute } from '../tabRoute.js';
import { roomFocusOf } from './fixHref.js';
import { loadsOfClass } from '../grid/unplaced.js';
import LoadsFilter from './LoadsFilter.jsx';
import { ruleRoomName } from './roomRuleInput.js';
import { runLoad } from './loadRun.js';
import { addToClasses, leftClasses } from './loadAdd.js';
import { t, 값이름 as valueName } from '../../../shared/text/index.js'; // 문구-예외: 함수 이름
import { ROLE, PIN_TARGET, PIN_KIND } from '../../../shared/codes.js';
const termStatus = (tm) => valueName('term.status', tm.status);

const DUTY = { HOME: '담임', SPEC: '전담' }; // 문구-예외: 서버가 주고받는 담당 구분 값
const PIN = { TEACHER: PIN_TARGET.TEACHER, CLASS: PIN_TARGET.CLASS, ROOM: PIN_TARGET.ROOM, FIX: PIN_KIND.FIXED, BAN: PIN_KIND.BAN }; // 서버가 주고받는 값 — shared/codes.js 에서(T-1456)

function useLoad(path) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const reload = () => runLoad(() => api('GET', path), setData, setErr);
  useEffect(() => { reload(); }, [path]); // eslint-disable-line
  return [data, reload, err];
}
// 누르는 중 잠금(T-1767) — 같은 단추를 두 번 눌러도 요청은 한 번. ref 로 바로 잠가 같은 틱의 두 번째 누름도 막는다
function useOnce() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const once = (fn) => async (...a) => {
    if (lock.current) return undefined;
    lock.current = true; setBusy(true);
    try { return await fn(...a); } finally { lock.current = false; setBusy(false); }
  };
  return [busy, once];
}
// 점심 칸 — blur 때나 잠깐(0.8초) 쉬면 저장한다. 형식은 HH:MM
function LunchInput({ value, disabled, onSave, label }) {
  const [v, setV] = useState(value ?? '');
  const last = useRef(value ?? '');
  const ok = v === '' || /^\d\d:\d\d$/.test(v); // 빈 칸 = 점심 시각 지움(T-1767 12번)
  const save = () => { last.current = v; onSave(v === '' ? null : v); };
  useEffect(() => {
    if (!ok || v === last.current) return undefined;
    const t = setTimeout(save, 800);
    return () => clearTimeout(t);
  }, [v]); // eslint-disable-line
  const flush = () => { if (ok && v !== last.current) save(); };
  return <TextInput aria-label={label} disabled={disabled} placeholder={t('school.period_ui.lunch_ph')} value={v} onChange={(e) => setV(e.currentTarget.value)} onBlur={flush} error={ok ? undefined : `${t('school.period_ui.lunch_bad')}${t('school.period_ui.unsaved')}`} w={110} />;
}
// 교시 시각 표 — 두 칸이 다 09:00 꼴이면 0.8초 쉴 때나 blur 때 저장한다(점심 칸과 같은 꼴). 틀린 칸은 이유를 적는다.
function TimesTable({ n, times, disabled, onSave }) {
  const [rows, setRows] = useState(() => rowsOf(times, n));
  const last = useRef(JSON.stringify(buildTimes(rowsOf(times, n)).times ?? []));
  const res = buildTimes(rows);
  const sig = res.ok ? JSON.stringify(res.times) : null;
  const doSave = () => { if (sig && sig !== last.current) { last.current = sig; onSave(res.times); } };
  useEffect(() => {
    if (!sig || sig === last.current) return undefined;
    const t = setTimeout(doSave, 800);
    return () => clearTimeout(t);
  }, [sig]); // eslint-disable-line
  const set = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <Stack gap="xs">
      <Table><Table.Tbody>
        {rows.map((r, i) => (
          <Table.Tr key={i}>
            <Table.Td>{t('school.period_ui.row_label', { 교시: i + 1 })}</Table.Td>
            <Table.Td><TextInput aria-label={t('school.period_ui.start_aria', { 교시: i + 1 })} disabled={disabled} placeholder={t('school.period_ui.start_ph')} value={r.start} onChange={(e) => set(i, 'start', e.currentTarget.value)} onBlur={doSave} w={110} /></Table.Td>
            <Table.Td><TextInput aria-label={t('school.period_ui.end_aria', { 교시: i + 1 })} disabled={disabled} placeholder={t('school.period_ui.end_ph')} value={r.end} onChange={(e) => set(i, 'end', e.currentTarget.value)} onBlur={doSave} w={110} /></Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody></Table>
      {!res.ok && <Text size="sm" c="red">{res.msg}{t('school.period_ui.unsaved')}</Text>}
    </Stack>
  );
}
// 학년별 교시 시각 — 접어 둔다. 안 펴면 학교 공통 시각을 쓴다(지금과 같다).
function GradeTimes({ label, n, times, disabled, onSave }) {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap={4}>
      <Button size="compact-xs" variant="subtle" aria-label={t('school.period_ui.times_aria', { 학년: label })} onClick={() => setOpen(!open)}>{open ? t('school.period_ui.times_close') : `${t('school.period_ui.times_open')}${times?.length ? t('school.period_ui.has_mark') : ''}`}</Button>
      {open && <TimesTable n={n} times={times} disabled={disabled} onSave={onSave} />}
    </Stack>
  );
}
// 요일별 교시 수 — 접어 둔다(T-1205). 비운 요일은 학년 교시 수를 쓴다. 안 펴는 학교는 지금과 같다.
// 숫자 칸은 numOfText 로 읽는다(「4교시」처럼 글자가 붙어도 4 — T-1204f 결함 되풀이 금지)
function ByDay({ label, days, base, byDay, disabled, onSave }) {
  const has = Object.keys(byDay ?? {}).length > 0;
  const [open, setOpen] = useState(has);
  const save = (w, raw) => {
    const n = numOfText(raw);
    const cur = byDay?.[String(w)];
    if ((n ?? undefined) === cur) return;
    const next = { ...(byDay ?? {}) };
    if (n && n > 0) next[String(w)] = n; else delete next[String(w)];
    onSave(Object.keys(next).length ? next : undefined);
  };
  return (
    <Stack gap={4}>
      <Button size="compact-xs" variant="subtle" aria-label={t('school.period_ui.byday_aria', { 학년: label })} onClick={() => setOpen(!open)}>{open ? t('school.period_ui.byday_close') : `${t('school.period_ui.byday_open')}${has ? t('school.period_ui.has_mark') : ''}`}</Button>
      {open && (
        <Group gap={4} wrap="nowrap">
          {days.map((d, i) => (
            <NumberInput key={`${d}:${byDay?.[String(i + 1)] ?? ''}`} aria-label={t('school.period_ui.byday_cell_aria', { 학년: label, 요일: d })} disabled={disabled} min={1} allowDecimal={false} label={d} placeholder={String(base)} defaultValue={byDay?.[String(i + 1)] ?? ''} onBlur={(e) => save(i + 1, e.currentTarget.value)} w={56} hideControls />
          ))}
        </Group>
      )}
    </Stack>
  );
}
const Err = ({ e }) => (e ? <Alert color="red">{e}</Alert> : null);

// 교과 — 기본 14 는 프리셋일 뿐. 기관이 추가·이름·줄임말 고치기·숨김(되살리기)·프리셋 다시 불러오기(없는 것만)
function Subjects({ P, admin }) {
  const [rows, reload, loadErr] = useLoad(`${P}/subjects?hidden=1`);
  const [nw, setNw] = useState({ name: '', short_name: '' });
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [failN, setFailN] = useState(0); // 실패 횟수 — 칸 key 에 섞어 서버 값으로 다시 세운다(T-1672)
  const run = (fn) => async () => { setError(''); setNote(''); try { await fn(); reload(); } catch (e) { setError(e.message); setFailN((n) => n + 1); reload(); } };
  const shown = (rows || []).filter((s) => !s.hidden);
  const hidden = (rows || []).filter((s) => s.hidden);
  const [adding, addOnce] = useOnce();
  const patch = (s, body) => run(() => api('PATCH', `${P}/subjects/${s.id}`, body))();
  const [del, delBox] = useDelete();
  return (
    <Stack>
      {delBox}
      <Err e={error || loadErr} />
      <Text fw={600}>{t('school.subjects.title', { 개수: shown.length })}</Text>
      {!admin && <Text size="sm">{shown.map((s) => s.name).join(' · ')}</Text>}
      {admin && (
        <Table.ScrollContainer minWidth={0} type="native"><Table><Table.Tbody>
          {shown.map((s) => (
            <Table.Tr key={s.id}>
              <Table.Td><TextInput key={`${s.id}:n:${failN}`} defaultValue={s.name} onBlur={(e) => { const nm = e.currentTarget.value.trim(); if (!nm) setFailN((n) => n + 1); else if (nm !== s.name) patch(s, { name: nm }); }} w={{ base: 140, sm: 190 }} /></Table.Td>
              <Table.Td><TextInput key={`${s.id}:s:${failN}`} defaultValue={s.short_name ?? ''} placeholder={t('school.subjects.short_ph')} onBlur={(e) => e.currentTarget.value !== (s.short_name ?? '') && patch(s, { short_name: e.currentTarget.value })} w={80} /></Table.Td>
              <Table.Td><Group gap={4} wrap="nowrap"><Button size="xs" variant="default" onClick={() => patch(s, { hidden: true })}>{t('school.subjects.hide')}</Button><Button size="xs" variant="subtle" color="red" onClick={() => del(cascadeOpts(P, 'subject', s.id, s.name, `${P}/subjects/${s.id}`, { lead: t('school.subjects.delete_lead'), onDone: reload }))}>{t('school.page_common.delete')}</Button></Group></Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody></Table></Table.ScrollContainer>
      )}
      {admin && (
        <Group>
          <TextInput placeholder={t('school.subjects.new_ph')} value={nw.name} onChange={(e) => setNw({ ...nw, name: e.currentTarget.value })} />
          <TextInput placeholder={t('school.subjects.short_ph')} value={nw.short_name} onChange={(e) => setNw({ ...nw, short_name: e.currentTarget.value })} w={80} />
          <Button loading={adding} onClick={addOnce(run(async () => { await api('POST', `${P}/subjects`, { name: nw.name, short_name: nw.short_name || null }); setNw({ name: '', short_name: '' }); }))}>{t('school.subjects.add')}</Button>
          <Button variant="default" onClick={run(async () => {
            const r = await api('POST', `${P}/subjects/preset-reload`);
            setNote(r.added.length ? t('school.subjects.preset_added', { 목록: r.added.join(' · ') }) : t('school.subjects.preset_none'));
          })}>{t('school.subjects.preset_button')}</Button>
        </Group>
      )}
      {note && <Text size="sm" c="dimmed">{note}</Text>}
      {admin && hidden.length > 0 && (
        <>
          <Text size="sm" fw={600}>{t('school.subjects.hidden_title')}</Text>
          {hidden.map((s) => (
            <Group key={s.id} gap="xs"><Text size="sm">{s.name}</Text><Button size="xs" variant="default" onClick={() => patch(s, { hidden: false })}>{t('school.subjects.show_again')}</Button></Group>
          ))}
        </>
      )}
    </Stack>
  );
}

// 못 넘긴 선생님이 1명 이상이면 알림 한 줄(앞에 빈칸 하나) — 아니면 빈 글
const skipNote = (n) => (Number(n) >= 1 ? ` ${t('school.semester.skipped_teachers', { 명: Number(n) })}` : '');

// 새 학기 시작(되돌릴 수 없음 — 한 번 더 묻는다) · 보관 학기 보기(읽기 전용)
function Semester({ P, admin, term, classes, onDone }) {
  const [terms, , termsErr] = useLoad(`${P}/terms`);
  const [ov, setOv] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState(''); // 지난 학기 가져오기 결과 알림
  const [ask, confirmBox] = useConfirm();
  const [busy, once] = useOnce(); // 새 학기 시작·지난 학기 가져오기가 함께 잠긴다
  const start = once(async () => {
    setErr('');
    let need = null;
    try {
      const r0 = await api('POST', `${P}/terms/new-semester`, {});
      setMsg(skipNote(r0?.copied?.skippedTeachers).trim());
    } catch (e) {
      if (e.status !== 409 || !e.body?.needConfirm) return setErr(e.message);
      need = e;
    }
    // 되물을 때 본 지금 학기(from)를 싣는다 — 그새 다른 관리자가 넘겼으면 서버가 409 로 다시 묻고, 새 학기 기준으로 한 번 더 묻는다
    while (need) {
      if (!(await ask(t('school.semester.confirm_ask', { 내용: need.message }), { yes: t('school.semester.start') }))) return;
      try { const r2 = await api('POST', `${P}/terms/new-semester`, { confirm: true, from: need.body?.current?.id }); setMsg(skipNote(r2?.copied?.skippedTeachers).trim()); return onDone(); } catch (e2) {
        if (e2.status === 409 && e2.body?.needConfirm) need = e2; else { setErr(e2.message); need = null; }
      }
    }
  });
  const importPrev = once(async () => {
    setErr(''); setMsg('');
    if (!(await ask(t('school.semester.import_ask'), { yes: t('school.semester.import_yes') }))) return;
    try { const r = await api('POST', `${P}/terms/import-previous`, {}); const n = (r?.classrooms || 0) + (r?.loads || 0) + (r?.pins || 0); setMsg((n ? t('school.semester.import_done', { 반: r.classrooms || 0, 시수: r.loads || 0, 고정: r.pins || 0 }) : t('school.semester.import_none')) + skipNote(r?.skippedTeachers)); onDone(); } catch (e) { setErr(e.message); }
  });
  const view = (v) => { setErr(''); setOv(null); if (v) api('GET', `${P}/terms/${v}/overview`).then(setOv).catch((e) => setErr(e.message)); };
  return (
    <Stack gap="xs">
      {confirmBox}
      <Err e={err || termsErr} />
      {msg && <Alert color="blue" withCloseButton onClose={() => setMsg('')} data-testid="import-prev-msg">{msg}</Alert>}
      <Group>
        {admin && <Button color="gray" variant="default" loading={busy} onClick={start}>{t('school.semester.start')}</Button>}
        {admin && (terms || []).length > 1 && <Button variant="default" loading={busy} onClick={importPrev}>{t('school.semester.import_prev')}</Button>}
        <Select placeholder={t('school.semester.view_ph')} clearable w={200} onChange={view}
          data={(terms || []).filter((tm) => tm.id !== term?.id).map((tm) => ({ value: String(tm.id), label: t('school.semester.term_label', { 년: tm.year, 학기: tm.semester, 상태: termStatus(tm) }) }))} />
      </Group>
      {ov && (
        <Alert color="gray" title={t('school.semester.ov_title', { 년: ov.term.year, 학기: ov.term.semester })}>
          <Text size="sm">{t('school.semester.ov_text', { 반목록: ov.classrooms.map((c) => `${c.grade}-${c.class_no}`).join(' · ') || t('school.semester.ov_none'), 개수: ov.loadCount, 시간표: ov.timetables.map((tt) => `${tt.name}(${valueName('timetable.status', tt.status)})`).join(', ') || t('school.semester.ov_none') })}</Text>
        </Alert>
      )}
    </Stack>
  );
}

// 반 표 — 반마다 담임 고르기(선택 항목). 담당 구분 「담임」인 분을 위에, 나머지 분도 아래에 둔다(작은 학교는 교감·전담이 담임을 겸한다).
// 한 분이 두 반 이상이어도 막지 않고 노란 알림만. 붙일 때 그 반 시수표에 교사 빈 줄이 있으면 담임으로 채울지 묻는다.
function ClassTable({ P, admin, classes, reload, setError, loadErr }) {
  const [people, , peopleErr] = useLoad(`${P}/specialists`);
  const [ask, box] = useConfirm();
  const [del, delBox] = useDelete();
  const list = classes || [];
  const nameOf = (mid) => (people || []).find((x) => x.membership_id === mid)?.name;
  const data = [
    { group: t('school.class_table.group_home'), items: (people || []).filter((x) => x.duty === DUTY.HOME).map((x) => ({ value: String(x.membership_id), label: x.name })) },
    { group: t('school.class_table.group_other'), items: (people || []).filter((x) => x.duty !== DUTY.HOME).map((x) => ({ value: String(x.membership_id), label: `${x.name}${x.duty ? ` (${x.duty})` : ''}` })) },
  ].filter((g) => g.items.length);
  const byHome = {};
  for (const c of list) if (c.homeroom_membership_id) (byHome[c.homeroom_membership_id] ||= []).push(`${c.grade}-${c.class_no}`);
  const dup = Object.entries(byHome).filter(([, v]) => v.length > 1);
  const pick = async (c, v) => {
    setError('');
    try {
      const mid = v ? Number(v) : null;
      await api('PATCH', `${P}/classrooms/${c.id}`, { homeroom_membership_id: mid });
      await reload();
      if (!mid) return;
      const blank = ((await api('GET', `${P}/loads`)).lines || []).filter((l) => l.classroom_id === c.id && !l.membership_id);
      if (blank.length && (await ask(t('school.class_table.fill_ask', { 반: `${c.grade}-${c.class_no}`, 개수: blank.length, 이름: nameOf(mid) ?? t('school.class_table.group_home') }), { yes: t('school.class_table.fill_yes'), no: t('school.class_table.fill_no') }))) {
        let done = 0;
        try { for (const l of blank) { await api('PATCH', `${P}/loads/${l.id}`, { membership_id: mid }); done += 1; } } catch (e2) {
          return setError(t('school.class_table.fill_partial', { 전체: blank.length, 완료: done, 오류: e2.message }));
        }
      }
    } catch (e) { setError(e.message); }
  };
  return (
    <Stack gap="xs">
      {box}{delBox}
      {dup.map(([mid, v]) => <Alert key={mid} color="yellow">{t('school.class_table.dup_alert', { 이름: nameOf(Number(mid)) ?? t('school.class_table.someone'), 반목록: v.join('·') })}</Alert>)}
      {(loadErr || peopleErr) && <Err e={loadErr || peopleErr} />}
      {list.length === 0 ? (loadErr ? null : <Text size="sm">{t('school.class_table.none')}</Text>) : (
        <Table w="auto"><Table.Tbody>
          {list.map((c) => (
            <Table.Tr key={c.id}>
              <Table.Td>{c.grade}-{c.class_no}</Table.Td>
              <Table.Td><Select aria-label={t('school.class_table.home_aria', { 반: `${c.grade}-${c.class_no}` })} placeholder={t('school.class_table.home_ph')} clearable searchable disabled={!admin} data={data} value={c.homeroom_membership_id ? String(c.homeroom_membership_id) : null} onChange={(v) => pick(c, v)} w={200} /></Table.Td>
              {admin && <Table.Td><Button size="xs" variant="subtle" color="red" onClick={() => del(cascadeOpts(P, 'classroom', c.id, t('school.class_table.class_name', { 반: `${c.grade}-${c.class_no}` }), `${P}/classrooms/${c.id}`, { lead: t('school.class_table.delete_lead'), onDone: reload }))}>{t('school.page_common.delete')}</Button></Table.Td>}
            </Table.Tr>
          ))}
        </Table.Tbody></Table>
      )}
    </Stack>
  );
}

function Basics({ P, admin, seed, roomFocus }) {
  const org = useOrgConfig(P); // 기관 설정: 학기 시작 달·상한(넘으면 경고만 — 입력은 막지 않음)
  const [term, reloadTerm, termErr] = useLoad(`${P}/term`);
  const [classes, reloadClasses, classesErr] = useLoad(`${P}/classrooms`);
  const reloadC = () => { schoolStatusStore.refresh(P); return reloadClasses(); }; // 반 수가 바뀌면 한 줄 상태도 새로
  const [cfg, reloadCfg, cfgErr] = useLoad(`${P}/school/periods`);
  const [del, delBox] = useDelete();
  const [grade, setGrade] = useState(1);
  const [count, setCount] = useState(3);
  const [error, setError] = useState('');
  // 반 줄이기 — 고른 학년의 맨 뒤 반(반 번호가 가장 큰 반) 하나를 지우기 창(딸린 것 미리보기)으로 지운다
  const gradeVar = { 학년: grade }; // 문구-예외: 문구 변수 이름
  const shrink = () => {
    const mine = (classes || []).filter((c) => c.grade === Number(grade));
    if (!mine.length) { setError(t('school.class.shrink_none', gradeVar)); return; }
    const last = mine.reduce((a, b) => (b.class_no > a.class_no ? b : a));
    del(cascadeOpts(P, 'classroom', last.id, `${last.grade}-${last.class_no}반`, `${P}/classrooms/${last.id}`, { lead: t('school.class.shrink_lead'), onDone: reloadC })); // 문구-예외: 반 이름 꼴(236줄과 같다)
  };
  const run = (fn) => async () => { setError(''); try { await fn(); } catch (e) { setError(e.message); } };
  const [making, makeOnce] = useOnce();
  const countBad = intOutOfRange(count, 1, CLASS_NO_CEIL); // 입력 단계 검사 — 서버 400 은 그대로 뒤에 있다
  const grades = cfg?.grades || {};
  const [saved, setSaved] = useState('');
  const saveP = useMemo(() => makePeriodsSaver(api, `${P}/school/periods`), [P]);
  const doSave = (build) => { setSaved(t('school.basics.saving')); return saveP(build).then(() => { setSaved(t('school.basics.saved')); setError(''); return reloadCfg(); }).catch((e) => { setSaved(''); throw e; }); };
  const setG = (g, patch) => doSave(gradePatch(g, patch));
  const saveTimes = (times) => doSave(timesPatch(times));
  const locked = !admin || !cfg; // 교시 설정을 못 받았으면 칸을 잠근다(빈 표에 적어 기존 설정을 덮지 않게)
  const gradeList = Array.from({ length: Math.min(GRADE_CEIL, Math.max(6, ...Object.keys(grades).map(Number).filter(Number.isInteger), ...(classes || []).map((c) => c.grade))) }, (_, i) => i + 1); // 6학년까지는 늘 보이고, 학교에 더 있으면 그 학년까지
  const maxP = Math.max(1, ...Object.keys(grades).map((g) => periodsMax(cfg, g, 0)));
  return (
    <Stack>
      <Err e={error} />
      <Err e={cfgErr} />
      <Err e={termErr} />
      {term && <Text size="sm" c="dimmed">{t('school.basics.term_line', { 년: term.year, 학기: term.semester, 달: org.semesterStarts.join('·') })}</Text>}
      <Semester P={P} admin={admin} term={term} classes={classes} onDone={() => { reloadTerm(); reloadC(); }} />
      <Text fw={600}>{t('school.basics.class_title')}</Text>
      <ClassTable P={P} admin={admin} classes={classes} reload={reloadC} setError={setError} loadErr={classesErr} />
      {admin && (
        <Group>
          <NumberInput label={t('school.basics.grade_label')} description={t('school.basics.org_limit', { 값: org.limits.grades })} min={1} value={grade} onChange={setGrade} w={80} />
          <NumberInput label={t('school.basics.count_label')} description={t('school.basics.class_no_hint', { 상한: org.limits.classNo })} error={countBad ? t('school.basics.count_range', { 하한: 1, 상한: CLASS_NO_CEIL }) : undefined} min={1} max={CLASS_NO_CEIL} step={1} clampBehavior="none" value={count} onChange={(v) => { setCount(v); setError(''); }} w={80} />
          <Button mt={24} disabled={countBad} loading={making} onClick={makeOnce(run(async () => { await api('POST', `${P}/classrooms/bulk`, { grade, count }); reloadC(); }))}>{t('school.basics.make_button')}</Button>
          <Button mt={24} variant="default" color="red" onClick={shrink}>{t('school.class.shrink_button', gradeVar)}</Button>
        </Group>
      )}
      <Group gap="xs"><Text fw={600}>{t('school.basics.periods_title')}</Text>{saved && <Badge variant="light" color={saved === t('school.basics.saved') ? 'green' : 'gray'}>{saved}</Badge>}</Group>
      <Table className="card-table"><Table.Tbody>
        {gradeList.map((g) => (
          <Table.Tr key={g}>
            <Table.Td>{t('school.basics.grade_n', { 학년: g })}</Table.Td>
            <Table.Td><NumberInput aria-label={t('school.basics.periods_aria', { 학년: g })} disabled={locked} min={1} description={t('school.basics.org_limit', { 값: org.limits.periods })} key={`${g}:p:${grades[g]?.periods ?? ''}`} defaultValue={grades[g]?.periods ?? ''} onBlur={(e) => { const n = numOfText(e.currentTarget.value); if (n && n !== grades[g]?.periods) run(() => setG(g, { periods: n }))(); }} w={80} suffix={t('school.basics.suffix_period')} /></Table.Td>
            <Table.Td><LunchInput key={`${g}:${grades[g]?.lunch ?? ''}`} label={t('school.basics.lunch_aria', { 학년: g })} disabled={locked} value={grades[g]?.lunch ?? ''} onSave={(v) => run(() => setG(g, { lunch: v }))()} /></Table.Td>
            <Table.Td><NumberInput aria-label={t('school.basics.lunch_after_aria', { 학년: g })} disabled={locked} min={0} max={org.limits.periods} allowDecimal={false} placeholder={t('school.basics.lunch_after_ph')} key={`${g}:la:${grades[g]?.lunchAfter ?? ''}`} defaultValue={grades[g]?.lunchAfter ?? ''} onBlur={(e) => { const n = numOfText(e.currentTarget.value); const v = n === null ? undefined : n; if (v !== grades[g]?.lunchAfter) run(() => setG(g, { lunchAfter: v }))(); }} w={110} suffix={t('school.basics.suffix_after')} /></Table.Td>
            <Table.Td><ByDay label={t('school.basics.grade_n', { 학년: g })} days={org.weekdays} base={grades[g]?.periods || 5} byDay={grades[g]?.byDay} disabled={locked} onSave={(b) => run(() => setG(g, { byDay: b }))()} /></Table.Td>
            <Table.Td><GradeTimes label={t('school.basics.grade_n', { 학년: g })} n={periodsMax(cfg, g)} times={grades[g]?.times} disabled={locked} onSave={(t) => run(() => setG(g, { times: t }))()} /></Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody></Table>
      <Text fw={600}>{t('school.basics.times_title')}</Text>
      <Text size="sm" c="dimmed">{t('school.basics.lunch_note')}</Text>
      <TimesTable key={cfg ? `ready:${maxP}` : 'wait'} n={maxP} times={cfg?.times} disabled={locked} onSave={(t) => run(() => saveTimes(t))()} />
      {delBox}
      <SpecialRooms P={P} admin={admin} seed={seed} focus={roomFocus} onSaved={() => setError('')} />
      <Subjects P={P} admin={admin} />
    </Stack>
  );
}

function Specialists({ P, admin }) {
  const cfg = useOrgConfig(P);
  const [rows, reload, loadErr] = useLoad(`${P}/specialists`);
  const [saveErr, setSaveErr] = useState('');
  const err = saveErr || loadErr;
  return (
    <Stack>
      <Err e={err} />
      {rows && rows.length === 0 && <Text size="sm" c="dimmed" data-testid="spec-empty">{t('school.tabs.spec_empty')}</Text>}
      <Table><Table.Tbody>
        {(rows || []).map((r) => (
          <Table.Tr key={r.membership_id}>
            <Table.Td>{r.name}</Table.Td>
            <Table.Td>
              <Switch disabled={!admin} label={t('school.basics.specialist_switch')} checked={!!r.duty && r.duty !== DUTY.HOME}
                onChange={(e) => api('PATCH', `${P}/specialists/${r.membership_id}`, { duty: e.currentTarget.checked ? (cfg.duties.find((d) => d !== DUTY.HOME) ?? DUTY.SPEC) : DUTY.HOME }).then(() => { setSaveErr(''); return reload(); }).catch((e) => setSaveErr(e.message))} />
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody></Table>
    </Stack>
  );
}

// 알림 한 상자 — 「시수표에 빠진 교사 ○명」 + 펼치면 이름 목록. 사람 목록이 없는 알림은 지금처럼 한 줄.
function MissingBox({ a }) {
  const [open, setOpen] = useState(false);
  const people = a.detail?.people;
  if (!people) return <Alert color={a.color}>{a.label}: {a.detail?.name}</Alert>;
  return (
    <Alert color={a.color} title={t('school.basics.missing_title', { 이름: a.label, 명수: a.detail.count })}>
      <Button size="compact-xs" variant="subtle" onClick={() => setOpen(!open)}>{open ? t('school.basics.fold') : t('school.basics.unfold')}</Button>
      {open && <Text size="sm">{people.map((x) => x.name).join(' · ')}</Text>}
    </Alert>
  );
}

// 담당이 빈 담임·수업 목록 — 재직이 아닌 선생님이 맡은 것. 각 줄에서 다른 선생님을 바로 고른다(고르는 목록엔 재직 선생님만).
function VacantBox({ P, admin, people, focus, onChanged }) {
  const [v, setV] = useState(null);
  const [err, setErr] = useState('');
  const ref = useRef(null);
  const load = () => api('GET', `${P}/loads/vacant`).then(setV).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [P]); // eslint-disable-line
  useEffect(() => { if (focus && v) ref.current?.scrollIntoView({ block: 'start' }); }, [focus, !!v]); // eslint-disable-line
  const total = v ? v.homerooms.length + v.loads.length : 0;
  const data = (people || []).map((x) => ({ value: String(x.membership_id), label: x.name }));
  const who = vacantText.who;
  const set = async (call) => { setErr(''); try { await call(); await load(); onChanged?.(); } catch (e) { setErr(e.message); } };
  if (!v || total === 0) return err ? <Alert color="red">{err}</Alert> : null;
  return (
    <div ref={ref} data-testid="vacant-box">
      <Alert color="yellow" title={vacantText.title(total)}>
        <Stack gap="xs">
          <Text size="sm">{t('school.vacant.hint')}</Text>
          {err && <Text size="sm" c="red">{err}</Text>}
          {v.homerooms.map((h) => (
            <Group key={`h${h.classroom_id}`} gap="xs" data-testid="vacant-row">
              <Text size="sm" w={260}>{vacantText.homeroom(h)} · {who(h)}</Text>
              {admin && <Select aria-label={t('school.vacant.pick')} placeholder={t('school.vacant.pick')} searchable data={data} value={null} onChange={(m) => m && set(() => api('PATCH', `${P}/classrooms/${h.classroom_id}`, { homeroom_membership_id: Number(m) }))} w={200} />}
            </Group>
          ))}
          {v.loads.map((l) => (
            <Group key={`l${l.load_id}`} gap="xs" data-testid="vacant-row">
              <Text size="sm" w={260}>{vacantText.load(l)} · {who(l)}</Text>
              {admin && <Select aria-label={t('school.vacant.pick')} placeholder={t('school.vacant.pick')} searchable data={data} value={null} onChange={(m) => m && set(() => api('PATCH', `${P}/loads/${l.load_id}`, { membership_id: Number(m) }))} w={200} />}
            </Group>
          ))}
        </Stack>
      </Alert>
    </div>
  );
}

function Loads({ P, admin, focus, classId, onAllClasses }) {
  const org = useOrgConfig(P);
  const [d, reloadLoads, err] = useLoad(`${P}/loads`);
  const reload = () => { schoolStatusStore.refresh(P); return reloadLoads(); }; // 시수표가 바뀌면 한 줄 상태도 새로
  const [people, , e1] = useLoad(`${P}/specialists`);
  const [subjects, , e2] = useLoad(`${P}/subjects`);
  const [classes, , e3] = useLoad(`${P}/classrooms`);
  const [rooms, , e4] = useLoad(`${P}/special-rooms`);
  const [roomGroups, , e5] = useLoad(`${P}/special-room-groups`);
  const pickErr = e1 || e2 || e3 || e4 || e5; // 고르기 목록을 못 받은 오류
  const [row, setRow] = useState({});
  const [picking, setPicking] = useState(null); // 규칙으로 붙은 방을 눌러 직접 고르는 중인 줄
  const [ask, box] = useConfirm();
  const [fail, setFail] = useState('');
  const [failN, setFailN] = useState(0); // 실패 횟수 — 칸 key 에 섞어 서버 값으로 다시 세운다(T-1672)
  const [adding, setAdding] = useState(false);
  const errRef = useRef(null);
  useEffect(() => { if (fail) errRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); }, [fail, failN]);
  const [notes, setNotes] = useState([]); // 저장하며 서버가 돌려준 알림(노랑)
  // 특별실 고르기 — 방은 r번호, 묶음은 g번호. 묶음은 맨 위 「묶음」 모음에 둔다
  const roomData = [
    ...((roomGroups || []).length ? [{ group: t('school.room.load_group_head'), items: roomGroups.map((g) => ({ value: `g${g.id}`, label: g.name })) }] : []),
    { group: t('school.room.load_room_head'), items: (rooms || []).map((r) => ({ value: `r${r.id}`, label: r.name })) },
  ];
  const roomVal = (l) => (l.special_room_id ? `r${l.special_room_id}` : l.room_group_id ? `g${l.room_group_id}` : null);
  const roomBody = (v) => ({ special_room_id: v?.startsWith('r') ? Number(v.slice(1)) : null, room_group_id: v?.startsWith('g') ? Number(v.slice(1)) : null, ...(v ? {} : { room_hours: null }) });
  const roomShow = (l) => {
    const n = l.special_room_id ? nm(rooms, 'id', l.special_room_id)?.name : l.room_group_id ? nm(roomGroups, 'id', l.room_group_id)?.name : null;
    return n ? t('school.room.load_show_room', { 이름: n }) + (l.room_hours != null ? t('school.room.load_show_hours', { 시수: l.room_hours }) : t('school.room.load_show_all')) : null;
  };
  const opt = (a, f) => (a || []).map((x) => ({ value: String(f.v(x)), label: f.l(x) }));
  const nm = (arr, k, id) => (arr || []).find((x) => String(x[k]) === String(id));
  const secondName = (l) => nm(people, 'membership_id', l.second_membership_id)?.name ?? '';
  const guard = (fn) => () => { setFail(''); setNotes([]); return Promise.resolve().then(fn).then((r) => { setNotes(warnTexts(r)); return reload(); }).catch((e) => { setFail(e.message); setFailN((n) => n + 1); return reload(); }); };
  // 반 고르기: 「○학년 전체」(g○)와 낱개 반을 섞어 고른다. 겹치면 한 번만 센다. 비우면 모든 반(반 지정 없음).
  const grades = [...new Set((classes || []).map((c) => c.grade))].sort((a, b) => a - b);
  const classData = [
    { group: t('school.class_pick.group_all'), items: grades.map((g) => ({ value: `g${g}`, label: t('school.class_pick.all_label', { 학년: g }) })) },
    ...grades.map((g) => ({ group: t('school.basics.grade_n', { 학년: g }), items: classes.filter((c) => c.grade === g).map((c) => ({ value: String(c.id), label: `${c.grade}-${c.class_no}` })) })),
  ];
  const pickedIds = (vals) => [...new Set((vals || []).flatMap((v) => (v.startsWith('g') ? classes.filter((c) => c.grade === Number(v.slice(1))).map((c) => c.id) : [Number(v)])))];
  const add = guard(async () => {
    const ids = pickedIds(row.c);
    const base = { membership_id: row.m ? Number(row.m) : null, subject_id: row.s ? Number(row.s) : null, weekly_hours: row.h || 0, sync_progress: !!row.p, block: row.b ? 2 : 1, ...(row.m2 ? { second_membership_id: Number(row.m2), second_hours: row.h2 === '' || row.h2 == null ? null : Number(row.h2) } : {}), ...(row.r ? { ...roomBody(row.r), room_hours: row.rh === '' || row.rh == null ? null : Number(row.rh) } : {}) };
    try {
      const { got } = await addToClasses((c) => api('POST', `${P}/loads`, { ...base, classroom_id: c }), ids);
      setRow({});
      return { warnings: [...new Set(got.flatMap((r) => warnTexts(r)))].map((msg) => ({ msg })) };
    } catch (e) {
      if (e.done?.length) setRow((r) => ({ ...r, c: leftClasses(ids, e.done) })); // 이미 들어간 반은 목록에서 뺀다
      throw e;
    }
  });
  const addOnce = async () => { if (adding) return; setAdding(true); try { await add(); } finally { setAdding(false); } };
  const patch = (l, body) => guard(() => api('PATCH', `${P}/loads/${l.id}`, body))();
  const remove = async (l) => {
    const who = nm(people, 'membership_id', l.membership_id)?.name ?? findPerson(l.membership_id, [], d?.inactive_teachers)?.name ?? t('school.vacant.teacher_empty');
    const c = nm(classes, 'id', l.classroom_id);
    if (!(await ask(t('school.loads.delete_ask', { 누구: who, 교과: nm(subjects, 'id', l.subject_id)?.name ?? t('school.loads.subject_empty'), 반: c ? `${c.grade}-${c.class_no}` : t('school.loads.all_classes'), 시수: l.weekly_hours }), { yes: t('school.page_common.delete') }))) return;
    guard(() => api('DELETE', `${P}/loads/${l.id}`))();
  };
  return (
    <Stack>
      {box}
      <div ref={errRef}><Err e={err || fail || pickErr} /></div>
      <VacantBox P={P} admin={admin} people={people} focus={focus} onChanged={reload} />
      {notes.map((m, i) => <Alert key={i} color="yellow">{m}</Alert>)}
      {(d?.alerts || []).map((a, i) => <MissingBox key={i} a={a} />)}
      {admin && <LoadUpload P={P} onDone={reload} />}
      <LoadsFilter classes={classes} classId={classId} onAll={onAllClasses} />
      <Table.ScrollContainer minWidth={0} type="native"><Table className="card-table"><Table.Tbody>
        {loadsOfClass(d?.lines, (classes || []).some((c) => String(c.id) === String(classId)) ? classId : null).map((l) => (
          <Table.Tr key={l.id} bg={l.incomplete ? 'yellow.0' : undefined}>
            {admin ? (
              <>
                <Table.Td><Select aria-label={t('school.loads.teacher')} placeholder={`(${t('school.vacant.teacher_empty')})`} clearable searchable data={withCurrent(opt(people, { v: (x) => x.membership_id, l: (x) => x.name }), l.membership_id, d?.inactive_teachers, (x) => markedName(x.name))} value={l.membership_id ? String(l.membership_id) : null} onChange={(v) => patch(l, { membership_id: v ? Number(v) : null })} w={190} /></Table.Td>
                <Table.Td><Select aria-label={t('school.loads.subject')} placeholder={t('school.loads.subject_empty_p')} clearable data={opt(subjects, { v: (x) => x.id, l: (x) => x.name })} value={l.subject_id ? String(l.subject_id) : null} onChange={(v) => patch(l, { subject_id: v ? Number(v) : null })} w={130} /></Table.Td>
              </>
            ) : (
              <>
                <Table.Td>{(() => { const who = findPerson(l.membership_id, (people || []).map((x) => ({ id: x.membership_id, name: x.name })), d?.inactive_teachers); return who ? (who.vacant ? markedName(who.name) : who.name) : `(${t('school.vacant.teacher_empty')})`; })()}</Table.Td>
                <Table.Td>{nm(subjects, 'id', l.subject_id)?.name ?? t('school.loads.subject_empty_p')}</Table.Td>
              </>
            )}
            <Table.Td>{l.classroom_id ? (() => { const c = nm(classes, 'id', l.classroom_id); return c ? `${c.grade}-${c.class_no}` : ''; })() : t('school.loads.all_classes_long')}</Table.Td>
            <Table.Td>
              {admin ? (
                <Group gap="xs" wrap="nowrap">
                  <Select aria-label={t('school.loads.second')} placeholder={t('school.loads.second_ph')} clearable searchable data={opt(people, { v: (x) => x.membership_id, l: (x) => x.name }).filter((o) => o.value !== String(l.membership_id))} value={l.second_membership_id ? String(l.second_membership_id) : null} onChange={(v) => patch(l, v ? { second_membership_id: Number(v) } : { second_membership_id: null, second_hours: null })} w={130} />
                  {l.second_membership_id && <NumberInput aria-label={t('school.loads.second_hours')} onKeyDown={onEnterDown} placeholder={t('school.loads.all')} min={0} allowDecimal={false} key={`${l.id}:h2:${l.second_hours}:${failN}`} defaultValue={l.second_hours ?? ''} onBlur={(e) => { const v = numOfText(e.currentTarget.value); if (v !== (l.second_hours ?? null)) patch(l, { second_hours: v }); }} w={90} suffix={t('school.loads.hours')} />}
                </Group>
              ) : (l.second_membership_id ? <>{t('school.loads.second_show', { 이름: secondName(l) })}{l.second_hours != null ? t('school.loads.second_show_hours', { 시수: l.second_hours }) : t('school.loads.second_show_all')}</> : null)}
            </Table.Td>
            <Table.Td>
              {admin ? (
                <Group gap="xs" wrap="nowrap">
                  <NumberInput aria-label={t('school.loads.hours')} onKeyDown={onEnterDown} min={0} allowDecimal={false} key={`${l.id}:${l.weekly_hours}:${failN}`} defaultValue={l.weekly_hours} onBlur={(e) => { const v = numOfText(e.currentTarget.value); if (v !== null && v !== l.weekly_hours) patch(l, { weekly_hours: v }); }} w={70} suffix={t('school.loads.hours')} />
                  <Switch size="xs" label={t('school.loads.block')} checked={l.block === 2} onChange={(e) => patch(l, { block: e.currentTarget.checked ? 2 : 1 })} />
                  {(hasSingles(l.block, l.weekly_hours) || l.gather_singles) && <Switch size="xs" label={t('school.loads.gather')} checked={!!l.gather_singles} onChange={(e) => patch(l, { gather_singles: e.currentTarget.checked })} />}
                  {l.sync_progress && <Text size="xs" c="dimmed">{t('school.loads.sync')}</Text>}
                </Group>
              ) : <>{t('school.loads.hours_n', { 시수: l.weekly_hours })}{l.sync_progress ? t('school.loads.sync_show') : ''}{l.block === 2 ? t('school.loads.block_show') : ''}{l.gather_singles ? t('school.loads.gather_show') : ''}</>}
            </Table.Td>
            <Table.Td>
              {admin ? (
                <Group gap="xs" wrap="nowrap">
                  {ruleRoomName(l, rooms) && picking !== l.id
                    ? <Text size="sm" c="dimmed" fs="italic" style={{ cursor: 'pointer' }} title={t('school.room.rule_by_rule')} data-testid={`rule-room-${l.id}`} onClick={() => setPicking(l.id)}>{ruleRoomName(l, rooms)}</Text>
                    : <Select aria-label={t('school.room.load_room_label')} placeholder={t('school.room.load_room_ph')} clearable searchable data={roomData} value={roomVal(l)} defaultDropdownOpened={picking === l.id} onBlur={() => setPicking(null)} onChange={(v) => { setPicking(null); if (v || roomVal(l)) patch(l, roomBody(v)); }} w={150} />}
                  {roomVal(l) && <NumberInput aria-label={t('school.room.load_hours_label')} onKeyDown={onEnterDown} placeholder={t('school.room.load_hours_ph')} min={0} allowDecimal={false} key={`${l.id}:rh:${l.room_hours}:${failN}`} defaultValue={l.room_hours ?? ''} onBlur={(e) => { const v = numOfText(e.currentTarget.value); if (v !== (l.room_hours ?? null)) patch(l, { room_hours: v }); }} w={110} suffix={t('school.room.load_hours_suffix')} />}
                </Group>
              ) : (roomShow(l) ?? (ruleRoomName(l, rooms) && <Text size="sm" c="dimmed" fs="italic" title={t('school.room.rule_by_rule')}>{ruleRoomName(l, rooms)}</Text>))}
            </Table.Td>
            <Table.Td>{admin && <Button size="xs" variant="subtle" color="red" onClick={() => remove(l)}>{t('school.page_common.delete')}</Button>}</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody></Table></Table.ScrollContainer>
      {admin && (
        <Group align="end">
          <Select placeholder={t('school.loads.teacher')} clearable searchable data={opt(people, { v: (x) => x.membership_id, l: (x) => x.name })} value={row.m ?? null} onChange={(v) => setRow({ ...row, m: v })} w={130} />
          <Select placeholder={t('school.loads.subject')} clearable data={opt(subjects, { v: (x) => x.id, l: (x) => x.name })} value={row.s ?? null} onChange={(v) => setRow({ ...row, s: v })} w={130} />
          <MultiSelect placeholder={t('school.loads.classes_ph')} description={t('school.loads.classes_hint')} clearable searchable data={classData} value={row.c ?? []} onChange={(v) => setRow({ ...row, c: v })} w={260} />
          <NumberInput placeholder={t('school.loads.hours')} description={t('school.loads.org_limit', { 값: org.limits.loadPerWeek })} min={0} value={row.h ?? ''} onChange={(v) => setRow({ ...row, h: v })} w={80} />
          <Select placeholder={t('school.loads.second_ph')} clearable searchable data={opt(people, { v: (x) => x.membership_id, l: (x) => x.name }).filter((o) => o.value !== row.m)} value={row.m2 ?? null} onChange={(v) => setRow({ ...row, m2: v })} w={150} />
          {row.m2 && <NumberInput placeholder={t('school.loads.second_hours')} description={t('school.loads.second_hint')} min={0} allowDecimal={false} value={row.h2 ?? ''} onChange={(v) => setRow({ ...row, h2: v })} w={100} />}
          <Select placeholder={t('school.room.load_room_ph')} clearable searchable data={roomData} value={row.r ?? null} onChange={(v) => setRow({ ...row, r: v })} w={150} />
          {row.r && <NumberInput placeholder={t('school.room.load_hours_ph')} description={t('school.room.load_hours_hint')} min={0} allowDecimal={false} value={row.rh ?? ''} onChange={(v) => setRow({ ...row, rh: v })} w={130} />}
          <Switch label={t('school.loads.sync')} checked={!!row.p} onChange={(e) => setRow({ ...row, p: e.currentTarget.checked })} />
          <Switch label={t('school.loads.block_2')} checked={!!row.b} onChange={(e) => setRow({ ...row, b: e.currentTarget.checked })} />
          <Button loading={adding} onClick={addOnce}>{t('school.loads.add_button')}</Button>
        </Group>
      )}
      <Text size="xs" c="dimmed">{t('school.loads.note')}</Text>
    </Stack>
  );
}

function Pins({ P, admin, kind }) {
  const org = useOrgConfig(P);
  const DAYS = org.weekdays;
  const [pins, reloadPins, err] = useLoad(`${P}/pins?target_kind=${encodeURIComponent(kind)}`);
  const reload = () => { schoolStatusStore.refresh(P); return reloadPins(); };
  const [people, , e1] = useLoad(`${P}/specialists`);
  const [classes, , e2] = useLoad(`${P}/classrooms`);
  const [rooms, , e3] = useLoad(`${P}/special-rooms`);
  const [f, setF] = useState({ kind: PIN.BAN, weekday: '1', period: 1 });
  const [showAll, setShowAll] = useState(false); // 수업 없는 사람도 보기
  const { shown: pickPeople, hidden: pickHidden } = pickerRows(people || [], showAll, f.t);
  const targets = kind === PIN.TEACHER ? pickPeople.map((x) => ({ value: String(x.membership_id), label: x.name }))
    : kind === PIN.CLASS ? (classes || []).map((x) => ({ value: String(x.id), label: `${x.grade}-${x.class_no}` }))
    : (rooms || []).map((x) => ({ value: String(x.id), label: x.name }));
  const [subjects, , e4] = useLoad(`${P}/subjects`);
  const [error, setError] = useState('');
  const [gridOpen, setGridOpen] = useState(false);
  const [ask, box] = useConfirm();
  const [adding, addOnce] = useOnce();
  const add = () => { setError(''); return api('POST', `${P}/pins`, { target_kind: kind, target_id: Number(f.t), weekday: Number(f.weekday), period: f.period, kind: f.kind, subject_id: kind === PIN.CLASS && f.kind === PIN.FIX && f.s ? Number(f.s) : null }).then(reload).catch((e) => setError(e.message)); };
  const nameOfTarget = (id) => (kind === PIN.TEACHER ? (people || []).find((x) => String(x.membership_id) === String(id))?.name : null); // 고르기 목록은 수업 없는 사람을 숨기니 이름은 전체에서(T-1671)
  const label = (id) => nameOfTarget(id) ?? targets.find((x) => x.value === String(id))?.label ?? id;
  const delAsk = (p) => t('school.pin.delete_ask', { 종류: p.kind, 대상: label(p.target_id), 요일: DAYS[p.weekday - 1], 교시: p.period }); // 문구-예외: 문구 변수 이름
  return (
    <Stack>
      {box}
      <Err e={err || error || e1 || e2 || e3 || e4} />
      {admin && <Group><Button variant="light" size="xs" onClick={() => setGridOpen((v) => !v)} data-testid="pin-grid-toggle">{t(gridOpen ? 'school.pin.grid_close' : 'school.pin.grid_open')}</Button></Group>}
      {admin && gridOpen && <PinGrid P={P} kind={kind} onChanged={reload} />}
      {pins && pins.length === 0 && <Text size="sm" c="dimmed" data-testid="pins-empty">{t('school.pin.empty')}</Text>}
      {(pins || []).map((p) => (
        <Group key={p.id}>
          <Badge color={p.kind === PIN.FIX ? 'blue' : 'gray'}>{valueName('pin.kind', p.kind)}</Badge>
          <Text size="sm">{label(p.target_id)} · {DAYS[p.weekday - 1]} {t('school.period_ui.row_label', { 교시: p.period })}{p.subject_id ? ` · ${(subjects || []).find((x) => x.id === p.subject_id)?.name ?? ''}` : (kind === PIN.CLASS && p.kind === PIN.FIX ? t('school.pin.no_subject') : '')}</Text>
          {admin && <Button size="xs" variant="subtle" color="red" onClick={async () => { if (!(await ask(delAsk(p), { yes: t('school.pin.delete_yes') }))) return; setError(''); api('DELETE', `${P}/pins/${p.id}`).then(reload).catch((e) => setError(e.message)); }}>{t('school.page_common.delete')}</Button>}
        </Group>
      ))}
      {admin && (
        <Group align="end">
          <Select placeholder={valueName('pin.target_kind', kind)} data={targets} value={f.t ?? null} onChange={(v) => setF({ ...f, t: v })} w={130} />
          {kind === PIN.TEACHER && <Switch size="xs" label={t('roster.teacher_set.show_all')} checked={showAll} onChange={(e) => setShowAll(e.currentTarget.checked)} />}
          {kind === PIN.TEACHER && !showAll && pickHidden > 0 && <Text size="xs" c="dimmed">{t('roster.teacher_set.hidden', { 수: pickHidden })}</Text>}
          <Select data={DAYS.map((d, i) => ({ value: String(i + 1), label: d }))} value={f.weekday} onChange={(v) => setF({ ...f, weekday: v })} w={80} />
          <NumberInput min={1} description={t('school.pin.org_limit', { 값: org.limits.periods })} value={f.period} onChange={(v) => setF({ ...f, period: v })} w={80} suffix={t('school.basics.suffix_period')} />
          <Select data={[PIN.FIX, PIN.BAN].map((k) => ({ value: k, label: valueName('pin.kind', k) }))} value={f.kind} onChange={(v) => setF({ ...f, kind: v })} w={90} />
          {kind === PIN.CLASS && f.kind === PIN.FIX && <Select placeholder={t('school.pin.subject_ph')} description={t('school.pin.subject_hint')} clearable data={(subjects || []).map((x) => ({ value: String(x.id), label: x.name }))} value={f.s ?? null} onChange={(v) => setF({ ...f, s: v })} w={130} />}
          <Button disabled={!f.t} loading={adding} onClick={addOnce(add)}>{t('school.pin.add_button')}</Button>
        </Group>
      )}
      {admin && kind === PIN.CLASS && <Text size="xs" c="dimmed">{t('school.pin.class_note')}</Text>}
    </Stack>
  );
}

function Rules({ P, admin }) {
  const [d, reload, err] = useLoad(`${P}/rules`);
  const [error, setError] = useState('');
  if (!d) return <Err e={err} />;
  return (
    <Stack>
      <Err e={err || error} />
      <Text size="sm" c="dimmed">{t('school.tabs.levels_note')}</Text>
      {Object.entries(d.rules).map(([k, r]) => (
        <Group key={k} justify="space-between">
          <Text size="sm">{r.label}</Text>
          <Select disabled={!admin} data={d.choices} value={d.levels[k]} allowDeselect={false} w={110}
            onChange={(v) => { setError(''); return api('PUT', `${P}/rules`, { levels: { [k]: v } }).then(reload).catch((e) => setError(e.message)); }} />
        </Group>
      ))}
    </Stack>
  );
}

// 하위 탭 위 한 줄 — 소개 상자 대신(T-1478). 시수표 탭만 상태(줄 수)에 따라 바뀐다
const TabLine = ({ k, testid, link }) => <OneLine text={t(`school.oneline.${k}`)} helpScreen={SCHOOL_TAB_FEATURE[k]} testid={testid} link={link} />;
function LoadsLine({ P, link }) {
  const { st } = useSchoolStatus(P);
  const { key, vars } = loadsOneLine(st);
  return <OneLine text={t(`school.oneline.${key}`, vars)} helpScreen="loads" testid="loads-one-line" link={link} />;
}

export default function SchoolPage({ user, goTab, focus, setupGo }) {
  const P = `/orgs/${user.orgId}`;
  const admin = user.role === ROLE.ORG_ADMIN;
  // 기관 스위치로 꺼진 탭은 숨기고, 첫 탭은 켜진 것 중 첫째(Tabs 가 defaultValue 를 처음에만 읽어 key 로 다시 세운다)
  const features = useOrgConfig(P).features;
  const on = visibleTabs(SCHOOL_TAB_FEATURE, features, ['basic', 'spec', 'loads', 'pins', ...(admin ? ['rules'] : [])]);
  const has = (t) => on.includes(t);
  const [route, goRoute] = useRoute(); // 하위 탭도 주소 해시에 — #/school/loads
  const setTab = (v, opt) => goRoute(['school', v], opt);
  const tab = route[0] === 'school' && route[1] ? route[1] : admin ? 'setup' : null;
  const pinKind = route[0] === 'school' && route[1] === 'pins' && [PIN.TEACHER, PIN.CLASS, PIN.ROOM].includes(route[2]) ? route[2] : PIN.TEACHER;
  useEffect(() => { if (focus) setTab('loads', { replace: true }); }, [focus]); // 「빈 것 목록」으로 오라는 말이 오면 시수표 탭으로 // eslint-disable-line react-hooks/exhaustive-deps
  const [go, setGo] = useState(setupGo || null); // {k, n} — 옛 올리기 자리에서 단계 화면으로 가라는 말
  useEffect(() => { if (setupGo) { setGo(setupGo); setTab('setup', { replace: true }); } }, [setupGo]); // eslint-disable-line react-hooks/exhaustive-deps
  const [xl, setXl] = useState(0); // 탭 엑셀 반영·되돌리기 뒤 그 탭 본문을 다시 세워 새 값을 읽는다
  const refreshStatus = () => { schoolStatusStore.refresh(P); setXl((n) => n + 1); };
  const cur = tab && ((tab === 'setup' && admin) || has(tab)) ? tab : on[0]; // 비관리자가 #/school/setup 로 와도 첫 탭으로(T-1767 14번)
  // 7단계 화면의 「직접 고치는 화면」 링크 — 학교 자료 안 탭은 여기서 옮기고, 바깥 탭(명단·자동 생성)은 윗줄 탭을 바꾸는 goTab 으로 옮긴다
  // 특별실 단계는 방 등록 칸(학교 기본 탭 안 SpecialRooms)으로 — 윗줄 「rooms」 는 예약 메뉴라 그리로 보내면 안 된다
  const INNER = { school: 'basic', rooms: 'basic', loads: 'loads', pins: 'pins' };
  const OUTER = { roster: 'roster', generate: 'gen' };
  const [groupSeed, setGroupSeed] = useState(null); // 「묶음 만들기」 알림 단추 — 그 방들이 미리 담긴 채 학교 기본 › 특별실 묶음 칸이 열린다
  const makeGroup = (ids) => { setGroupSeed({ ids, n: Date.now() }); setTab('basic'); };
  const goOld = (k) => {
    if (INNER[k]) return setTab(INNER[k]);
    goTab?.(OUTER[k]);
  };
  return (
    <>
    {!admin && on.length === 0 && <Alert color="gray" data-testid="school-no-feature">{t('school.tabs.no_feature')}</Alert>}
    <Tabs key={cur === 'setup' ? 'setup' : on[0]} value={cur} onChange={(v) => setTab(v)} keepMounted={false}>
      <Tabs.List>
        {admin && <Tabs.Tab value="setup">{t('school.wizard.tab')}</Tabs.Tab>}
        {has('basic') && <Tabs.Tab value="basic">{t('school.tabs.basic')}</Tabs.Tab>}
        {has('spec') && <Tabs.Tab value="spec">{t('school.tabs.spec')}</Tabs.Tab>}
        {has('loads') && <Tabs.Tab value="loads">{t('school.tabs.loads')}</Tabs.Tab>}
        {has('pins') && <Tabs.Tab value="pins">{t('school.tabs.pins')}</Tabs.Tab>}
        {has('rules') && <Tabs.Tab value="rules">{t('school.tabs.rules')}</Tabs.Tab>}
      </Tabs.List>
      {admin && <Tabs.Panel value="setup" pt="md"><SchoolSetup P={P} goOld={goOld} go={go} onMakeGroup={makeGroup} /></Tabs.Panel>}
      {has('basic') && <Tabs.Panel value="basic" pt="md"><TabLine k="basic" testid="basic-one-line" link={admin ? <><TabExcel P={P} step="school" onDone={refreshStatus} /><TabExcel P={P} step="rooms" onDone={refreshStatus} /></> : null} /><Basics key={xl} P={P} admin={admin} seed={groupSeed} roomFocus={roomFocusOf(route)} /></Tabs.Panel>}
      {has('spec') && <Tabs.Panel value="spec" pt="md"><TabLine k="spec" testid="spec-one-line" /><Specialists P={P} admin={admin} /></Tabs.Panel>}
      {has('loads') && <Tabs.Panel value="loads" pt="md"><LoadsLine P={P} link={admin ? <TabExcel P={P} step="loads" onDone={refreshStatus} /> : null} /><Loads key={xl} P={P} admin={admin} focus={focus} classId={route[0] === 'school' && route[1] === 'loads' ? route[2] : null} onAllClasses={() => setTab('loads')} /></Tabs.Panel>}
      {has('pins') && <Tabs.Panel value="pins" pt="md">
        <TabLine k="pins" testid="pins-one-line" link={admin ? <TabExcel P={P} step="pins" onDone={refreshStatus} /> : null} />
        <Tabs value={pinKind} onChange={(k) => goRoute(['school', 'pins', k])} keepMounted={false}>
          <Tabs.List>{[PIN.TEACHER, PIN.CLASS, PIN.ROOM].map((k) => <Tabs.Tab key={k} value={k}>{valueName('pin.target_kind', k)}</Tabs.Tab>)}</Tabs.List>
          {[PIN.TEACHER, PIN.CLASS, PIN.ROOM].map((k) => <Tabs.Panel key={k} value={k} pt="md"><Pins key={xl} P={P} admin={admin} kind={k} /></Tabs.Panel>)}
        </Tabs>
      </Tabs.Panel>}
      {has('rules') && <Tabs.Panel value="rules" pt="md"><TabLine k="rules" testid="rules-one-line" /><Rules P={P} admin={admin} /></Tabs.Panel>}
    </Tabs>
    </>
  );
}
