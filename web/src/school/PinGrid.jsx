import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Group, SegmentedControl, Select, Stack, Switch, Text } from '@mantine/core';
import { api, pinsBulk } from '../api.js';
import { useOrgConfig } from '../orgConfig.js';
import { t, 값이름 as valueName } from '../../../shared/text/index.js'; // 문구-예외: 함수 이름
import { pickerRows } from '../admin/teacherSettingsView.js';
import { PIN_KIND, actionsFor, buildBody, cellExists, cellLook, cellKey, countsOf, gridShape, pinMap, planHead, toggleCell } from './pinGrid.js';

// 읽기 전용 목록 하나를 불러온다(null = 아직). 실패하면 앞 값을 그대로 두고 오류 글을 셋째로 돌려준다(빈 목록으로 삼키지 않는다)
function useList(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [n, setN] = useState(0);
  useEffect(() => { let live = true; api('GET', path).then((r) => { if (live) { setData(r); setError(''); } }).catch((e) => { if (live) setError(e?.message || String(e)); }); return () => { live = false; }; }, [path, n]);
  return [data, () => setN((x) => x + 1), error];
}

// 고정·금지 격자 — 대상을 고르고, 칸을 눌러 모았다가, 고정·금지·풀기 중 하나를 한 번에 보낸다.
// 머리(요일·교시)를 누르면 그 줄 전체를 planHead 계획대로 한 번에 보낸다.
export default function PinGrid({ P, kind, onChanged }) {
  const org = useOrgConfig(P);
  const DAYS = org.weekdays;
  const [periodCfg, , periodErr] = useList(`${P}/school/periods`);
  const [people, , peopleErr] = useList(`${P}/specialists`);
  const [classes, , classesErr] = useList(`${P}/classrooms`);
  const [rooms, , roomsErr] = useList(`${P}/special-rooms`);
  const [subjects, , subjectsErr] = useList(`${P}/subjects`);
  const [pins, reloadPins, pinsErr] = useList(`${P}/pins?target_kind=${encodeURIComponent(kind)}`);
  const [target, setTarget] = useState(null);
  const [action, setAction] = useState(PIN_KIND.BAN);
  const [subject, setSubject] = useState(null);
  const [picked, setPicked] = useState(() => new Set());
  const [res, setRes] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false); // 수업 없는 사람도 보기

  const { shown: pickShown, hidden: pickHidden } = pickerRows(people || [], showAll, target);
  const targets = kind === PIN_KIND.CLASS ? (classes || []).map((x) => ({ value: String(x.id), label: `${x.grade}-${x.class_no}`, grade: x.grade })) // 문구-예외: 반 이름 꼴(목록 화면과 같다)
    : kind === PIN_KIND.TEACHER ? pickShown.map((x) => ({ value: String(x.membership_id), label: x.name }))
      : (rooms || []).map((x) => ({ value: String(x.id), label: x.name }));
  const grade = targets.find((x) => x.value === target)?.grade ?? null;
  const shape = useMemo(() => gridShape(periodCfg, kind, grade, DAYS.length), [periodCfg, kind, grade, DAYS.length]);
  const mine = useMemo(() => pinMap(pins, target), [pins, target]);
  const subjectName = (id) => (subjects || []).find((x) => x.id === id)?.name ?? '';

  const pickTarget = (v) => { setTarget(v); if (!actionsFor(kind).includes(action)) setAction(PIN_KIND.BAN); setPicked(new Set()); setRes(null); setMsg(''); setErr(''); };
  const press = (w, p) => setPicked((s) => toggleCell(s, w, p));
  const send = async () => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await pinsBulk(P, buildBody({ kind, targetId: target, action, picked, subjectId: subject }));
      setRes(r); setPicked(new Set()); reloadPins(); onChanged?.();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  // 머리 누르기 — 줄 전체를 계획대로 한 번에 보낸다(칸마다 요청 아님)
  const pressHead = async (line) => {
    const plan = planHead(shape, line, mine, action);
    if (!plan.cells.length) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await pinsBulk(P, buildBody({ kind, targetId: target, action: plan.action, picked: new Set(plan.cells), subjectId: subject }));
      setRes(r); reloadPins(); onChanged?.();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const headTitle = (line, d, p) => {
    const rel = planHead(shape, line, mine, action).action === PIN_KIND.RELEASE && action !== PIN_KIND.RELEASE;
    return line.weekday != null ? t(rel ? 'school.pin.grid_head_day_release' : 'school.pin.grid_head_day', { 요일: d }) : t(rel ? 'school.pin.grid_head_period_release' : 'school.pin.grid_head_period', { 교시: p });
  };
  const undo = async () => {
    setBusy(true); setErr('');
    try { const u = await api('POST', `${P}/school-setup/undo`, { batchId: res.batchId }); setRes(null); setMsg([t('school.pin.grid_undone'), u?.notice].filter(Boolean).join(' ')); reloadPins(); onChanged?.(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const loadErr = [periodErr, peopleErr, classesErr, roomsErr, subjectsErr, pinsErr].find(Boolean) || '';
  const targetList = kind === PIN_KIND.CLASS ? classes : kind === PIN_KIND.TEACHER ? people : rooms;
  const noTarget = targetList != null && targets.length === 0 && !(kind === PIN_KIND.TEACHER && pickHidden > 0);
  const counts = res ? countsOf(res) : null;
  const actions = actionsFor(kind).map((k) => ({ value: k, label: k === PIN_KIND.RELEASE ? t('school.pin.grid_release') : valueName('pin.kind', k) }));

  return (
    <Stack gap="xs" data-testid="pin-grid">
      <Text size="xs" c="dimmed">{t('school.pin.grid_hint')}</Text>
      {loadErr && <Alert color="red" data-testid="pin-load-error">{t('school.pin.grid_load_failed', { 사유: loadErr })}</Alert>}
      {actions.some((a) => a.value === PIN_KIND.AVOID) && <Text size="xs" c="dimmed" data-testid="pin-avoid-hint">{t('school.pin.grid_avoid_hint')}</Text>}
      <Group align="end" gap="xs">
        <Select placeholder={valueName('pin.target_kind', kind)} data={targets} value={target} onChange={pickTarget} searchable w={150} />
        {kind === PIN_KIND.TEACHER && <Switch size="xs" label={t('roster.teacher_set.show_all')} checked={showAll} onChange={(e) => setShowAll(e.currentTarget.checked)} />}
        {kind === PIN_KIND.TEACHER && !showAll && pickHidden > 0 && <Text size="xs" c="dimmed">{t('roster.teacher_set.hidden', { 수: pickHidden })}</Text>}
        <SegmentedControl size="xs" style={{ maxWidth: '100%' }} value={action} onChange={setAction} data={actions} />
        {action === PIN_KIND.FIX && kind === PIN_KIND.CLASS && <Select placeholder={t('school.pin.subject_ph')} description={t('school.pin.subject_hint')} clearable data={(subjects || []).map((x) => ({ value: String(x.id), label: x.name }))} value={subject} onChange={setSubject} w={140} />}
      </Group>
      {!target ? <Text size="sm" c="dimmed" data-testid={noTarget ? 'pin-no-target' : undefined}>{noTarget ? t(kind === PIN_KIND.CLASS ? 'school.pin.grid_no_target_class' : kind === PIN_KIND.TEACHER ? 'school.pin.grid_no_target_teacher' : 'school.pin.grid_no_target_room') : t('school.pin.grid_pick_target')}</Text> : (
        <div style={{ overflowX: 'auto', maxWidth: '100%' }} data-testid="pin-grid-scroll">
          <table style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: 2 }}><Text size="xs" c="dimmed">{t('school.pin.grid_period_head')}</Text></th>
                {DAYS.map((d, di) => <th key={d} style={{ padding: 2 }}><Button variant="subtle" size="compact-sm" color="gray" disabled={busy} title={headTitle({ weekday: di + 1 }, d)} data-testid={`pin-head-day-${di + 1}`} onClick={() => pressHead({ weekday: di + 1 })}>{d}</Button></th>)}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: shape.rows }, (_, i) => i + 1).map((p) => (
                <tr key={p}>
                  <th style={{ padding: 2 }}><Button variant="subtle" size="compact-sm" color="gray" disabled={busy} title={headTitle({ period: p }, null, p)} data-testid={`pin-head-period-${p}`} onClick={() => pressHead({ period: p })}>{p}</Button></th>
                  {DAYS.map((d, di) => {
                    const w = di + 1;
                    const on = picked.has(cellKey(w, p));
                    const { main: pin, corner } = cellLook(mine.get(cellKey(w, p)));
                    const avoidOnly = pin?.kind === PIN_KIND.AVOID;
                    const text = pin ? `${avoidOnly ? t('school.pin.grid_avoid_mark') : valueName('pin.kind', pin.kind)}${pin.subject_id ? ` ${subjectName(pin.subject_id)}` : ''}` : '';
                    return (
                      <td key={d} style={{ padding: 2 }}>
                        <Button size="compact-sm" w={64} px={2} variant={on ? 'filled' : pin ? (avoidOnly ? 'outline' : 'light') : 'default'} color={pin?.kind === PIN_KIND.FIX ? 'blue' : avoidOnly ? 'yellow' : 'gray'} style={{ position: 'relative' }} data-pin-kind={pin?.kind} disabled={!cellExists(shape, w, p)} title={pin ? `${valueName('pin.kind', pin.kind)}${pin.subject_id ? ` ${subjectName(pin.subject_id)}` : ''}${corner ? ` · ${t('school.pin.grid_avoid_corner_title')}` : ''}` : undefined} aria-pressed={on} aria-label={t('school.pin.grid_cell_label', { 요일: d, 교시: p })} data-testid={`pin-cell-${w}-${p}`} onClick={() => press(w, p)}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11 }}>{on ? '✓' : ''}{text}</span>
                          {corner && <span data-testid={`pin-corner-${w}-${p}`} style={{ position: 'absolute', top: 0, right: 2, fontSize: 9, lineHeight: 1 }}>{t('school.pin.grid_avoid_mark')}</span>}
                        </Button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Group>
        <Button disabled={!target || !picked.size || busy} loading={busy} onClick={send} data-testid="pin-send">{t('school.pin.grid_send', { 개수: picked.size })}</Button>
        <Button variant="subtle" disabled={!picked.size || busy} onClick={() => setPicked(new Set())}>{t('school.pin.grid_clear')}</Button>
      </Group>
      {err && <Alert color="red">{err}</Alert>}
      {msg && <Alert color="green">{msg}</Alert>}
      {counts && (
        <Alert color={res.rejected?.length ? 'yellow' : 'green'} data-testid="pin-result">
          <Text size="sm">{t('school.pin.grid_result', counts)}</Text>
          {(res.rejected || []).slice(0, 5).map((x, i) => <Text key={i} size="xs">{t('school.pin.grid_rejected_line', { 요일: DAYS[x.weekday - 1] ?? x.weekday, 교시: x.period, 사유: x.reason })}</Text>)}
          {(res.rejected || []).length > 5 && <Text size="xs">{t('school.pin.grid_rejected_more', { 개수: res.rejected.length - 5 })}</Text>}
          {res.batchId && <Button variant="subtle" size="compact-xs" disabled={busy} onClick={undo}>{t('school.pin.grid_undo')}</Button>}
        </Alert>
      )}
    </Stack>
  );
}
