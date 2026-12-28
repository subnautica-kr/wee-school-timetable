import { Fragment, useEffect, useRef, useState } from 'react';
import { Alert, Anchor, Button, Card, Collapse, FileButton, Group, Stack, Text } from '@mantine/core';
import { fixHref } from './fixHref.js';
import { api, apiFile, loadsWidePath } from '../api.js';
import { saveBlob } from '../download.js';
import { t } from '../T.jsx';
import { pairText } from '../../../shared/sameName.js';
import { wholeLines } from './wholeResult.js';
import OneLine from '../OneLine.jsx';
import { schoolOneLineKey, useSchoolStatus } from './schoolStatus.js';

const undoneText = (r) => [t('school.wizard_msg.undone'), r?.notice].filter(Boolean).join(' '); // 반쯤 되돌렸으면 서버가 notice 로 까닭을 준다(T-1674)

// 학교 자료 넣기 — 한 파일 받기·올리기(미리 보기 → 반영) · 점검 결과 · 자동 생성으로. 서버: /school-setup/*

const b64Blob = (b64) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'application/octet-stream' });

// 점검 항목 한 줄 — 서버가 주는 꼴(이름 · 학년-반 · 시수/한도)을 그대로 읽는다
const itemText = (i) => {
  const tag = i.group ? t('school.room.group_tag', { 이름: i.name }) : null; // 문구-예외: 문구 변수 이름
  const who = tag ?? i.name ?? (i.grade != null ? `${i.grade}-${i.class_no}` : t('school.setup_file.unnamed'));
  return i.cap != null ? `${who}(${i.hours}/${i.cap})` : who;
};

// 되묻는 노란 상자는 이 하나다(화면마다 상자를 따로 만들지 않는다) — 이름 묻기(넣고 반영 | 그 줄만 빼고)·지울 칸 묻기가 같이 쓴다
export function AskBox({ testid, text, busy, onAdd, onSkip, addText }) {
  return (
    <Alert color="yellow" data-testid={testid}>
      <Stack gap={4}>
        <Text size="sm">{text}</Text>
        <Group>
          <Button size="xs" loading={busy} onClick={onAdd}>{addText ?? t('school.setup_names.add')}</Button>
          {onSkip && <Button size="xs" variant="default" loading={busy} onClick={onSkip}>{t('school.setup_names.skip')}</Button>}
        </Group>
      </Stack>
    </Alert>
  );
}

// 시수표 가로표(T-1386w) — 받기(지금 자료 · 빈 양식) → 올리기 → 미리 보기 → 반영 · 지울 칸이 있을 때만 한 번 더 묻는다(0 이면 바로 반영)
// 파일 고르기 단추 — Mantine FileButton 이라 Tab 으로 닿고 Enter·Space 로 눌린다(T-1701). 고른 File 을 onPick 에 준다.
export function PickFile({ onPick, accept, children, ...btn }) {
  const reset = useRef(null);
  return <FileButton resetRef={reset} accept={accept} onChange={(f) => { reset.current?.(); if (f) onPick(f); }}>{(p) => <Button {...btn} {...p}>{children}</Button>}</FileButton>;
}

export function WidePanel({ S, P, onChanged, others, seed, bare }) {
  const [pv, setPv] = useState(null); // 미리 보기 응답
  const [file, setFile] = useState(null);
  const [ask, setAsk] = useState(null); // 처음 보는 이름을 묻는 중: 문장
  const [drop, setDrop] = useState(0); // 서버가 지울 칸을 알려 와 한 번 묻는 중(칸 수)
  const [names, setNames] = useState(null); // 이름 묻기에서 고른 쪽 — 지울 칸 묻기가 이어질 때 같이 보낸다
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [made, setMade] = useState([]);
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false); // 접힌 「다른 양식」
  async function down(blank) {
    setErr('');
    try {
      const res = await fetch(`/api${loadsWidePath(P, blank)}`, { credentials: 'same-origin' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('school.wide_up.down_fail'));
      saveBlob(await res.blob(), t('school.excel.file_wide'));
    } catch (e) { setErr(e.message); }
  }
  async function markedDown() {
    setErr('');
    try {
      const blob = await apiFile(`${P}/loads/wide/errors`, file);
      if (!blob) { setErr(t('school.wide_up.marked_none')); return; }
      saveBlob(blob, t('school.excel.file_marked'));
    } catch (e) { setErr(`${t('school.wide_up.marked_fail')}: ${e.message}`); }
  }
  async function load(f) {
    setErr(''); setMsg(''); setMade([]); setBatch(null); setAsk(null); setDrop(0); setNames(null); setPv(null); setFile(f);
    setBusy(true);
    try { setPv(await api('POST', `${S}/loads-wide/preview`, f)); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  async function pick(f) {
    if (!f || busy) return;
    await load(f);
  }
  // 시수표 탭의 옛 올리기가 반 고르기 양식을 만나 넘겨 준 파일 — 바로 미리 보기까지 간다
  useEffect(() => { if (seed) load(seed); }, [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  async function apply(nm, sure) {
    setBusy(true); setErr(''); setAsk(null); setDrop(0); setNames(nm || null);
    try {
      const q = [nm ? `names=${nm}` : '', sure ? 'drop=ok' : ''].filter(Boolean).join('&');
      const r = await api('POST', `${S}/loads-wide/apply${q ? `?${q}` : ''}`, file);
      setBatch(r.batchId || null);
      const done = { 새로: r.added || 0, 고침: r.changed || 0, 지움: r.removed || 0 };
      setMsg(t('school.wide_up.applied', done));
      const madeLine = (k, xs) => t(`school.setup_names.${k}`, { 개수: xs.length, 이름: xs.join(', ') }); // 문구-예외: 문구 변수 이름
      setMade([...(r.wideLines ? [t('school.wide_up.lines_to_rows', { 가로줄: r.wideLines, 줄: r.loadRows })] : []), ...(r.notes || []).map((x) => x.msg), ...Object.entries(r.created || {}).filter(([, xs]) => xs.length).map(([k, xs]) => madeLine(k, xs)), ...(r.similar?.length ? [t('school.setup_names.maybe_same', { 쌍: pairText(r.similar) })] : []), ...(r.failed?.length ? [t('school.wide_up.failed', { 개수: r.failed.length })] : [])]);
      setPv(null); setFile(null); onChanged();
    } catch (e) {
      if (e.status === 409 && e.body?.needNames) setAsk(e.message);
      else if (e.status === 409 && e.body?.needDrop) setDrop(e.body.drop);
      else setErr(e.message);
    } finally { setBusy(false); }
  }
  async function undo() {
    setBusy(true); setErr('');
    try { const u = await api('POST', `${S}/undo`, { batchId: batch }); setBatch(null); setMsg(undoneText(u)); setMade([]); onChanged(); } catch (e) { setErr(t('school.wizard_msg.fail', { 사유: e.message })); } finally { setBusy(false); }
  }
  const newNames = Object.values(pv?.names || {}).flat();
  const lineText = pv?.wideLines ? t('school.wide_up.lines_to_rows', { 가로줄: pv.wideLines, 줄: pv.loadRows }) : '';
  const readText = pv ? t('school.wide_up.read', { 새로: pv.add, 고침: pv.change, 같음: pv.same }) : '';
  const unreadText = pv?.errors?.length ? t('school.wide_up.unread', { 개수: pv.errors.length }) : '';
  const keepText = pv?.untouched?.lines > 0 ? t('school.wide_up.untouched', { 줄: pv.untouched.lines, 칸: pv.untouched.rows }) : '';
  const dropText = pv?.drop > 0 ? t('school.wide_up.ask_drop', { 개수: pv.drop }) : '';
  const newText = newNames.length ? t('school.load_upload.new_names', { 개수: newNames.length, 이름: newNames.join(', ') }) : '';
  const maybeText = pv?.similar?.length ? t('school.setup_names.maybe_same', { 쌍: pairText(pv.similar) }) : '';
  // 「새로 만들 이름」 줄이 이미 말한 이름은 줄별 「찾지 못했어요」에서 뺀다(T-1492 ⑧)
  const errLines = (pv?.errors || []).filter((x) => !(x.unknown && newNames.includes(x.unknown.value))).slice(0, 8).map((x) => t('school.wizard_msg.error_line', { 줄: x.line, 칸: x.col ?? '', 사유: x.msg ?? '' })); // 문구-예외: 문구 변수 이름
  const goText = t(pv?.drop > 0 ? 'school.wide_up.apply_drop' : 'school.wide_up.apply');
  const total = pv ? pv.add + pv.change + pv.remove : 0;
  return (
    <Stack gap="xs" data-testid="wide-panel">
      {!bare && <Group>
        <Button variant="default" size="xs" onClick={() => down(false)} data-testid="wide-down">{t('school.wide_up.down_filled')}</Button>
        <PickFile size="xs" loading={busy} disabled={busy} data-testid="wide-pick" accept=".xlsx" onPick={pick}>{t('school.wide_up.pick')}</PickFile>
        <Button variant="subtle" size="xs" onClick={() => setMore((v) => !v)} data-testid="wide-more">{t('school.wide_up.other_forms')}</Button>
      </Group>}
      {!bare && <Collapse in={more}>
        <Group data-testid="wide-others">
          <Button variant="default" size="xs" onClick={() => down(true)}>{t('school.wide_up.down_blank')}</Button>
          {others}
        </Group>
      </Collapse>}
      {err && <Alert color="red">{err}</Alert>}
      {msg && (
        <Alert color="green" data-testid="wide-done">
          {msg}{batch && <> <Button variant="subtle" size="compact-xs" disabled={busy} data-testid="wide-undo" onClick={undo}>{t('school.wizard_btn.undo')}</Button></>}
          {made.map((x, i) => <Text key={i} size="sm">{x}</Text>)}
        </Alert>
      )}
      {pv && (
        <Stack gap={4} data-testid="wide-preview">
          {lineText && <Text size="sm" data-testid="wide-lines">{lineText}</Text>}
          <Text size="sm">{readText}</Text>
          {(pv.notes || []).map((x, i) => <Text key={i} size="xs" c="dimmed" data-testid="wide-note">{x.msg}</Text>)}
          {unreadText && <Text size="sm" c="red">{unreadText}</Text>}
          {errLines.map((x, i) => <Text key={i} size="xs" c="red">{x}</Text>)}
          {pv.errors?.length > 0 && <Group><Button size="xs" variant="default" onClick={markedDown} data-testid="wide-marked">{t('school.wide_up.marked_down')}</Button></Group>}
          {keepText && <Text size="sm" c="dimmed" data-testid="wide-untouched">{keepText}</Text>}
          {newText && <Text size="sm" c="blue" data-testid="wide-new-names">{newText}</Text>}
          {maybeText && <Text size="sm" c="orange">{maybeText}</Text>}
          {dropText && <Text size="sm" c="orange" data-testid="wide-drop">{dropText}</Text>}
          <Group>
            <Button size="xs" loading={busy} disabled={!(total || newNames.length) || busy || !!ask} onClick={() => apply(null, pv.drop > 0)} data-testid="wide-apply">{goText}</Button>
            <Button size="xs" variant="subtle" onClick={() => { setPv(null); setFile(null); setAsk(null); setDrop(0); setNames(null); }}>{t('school.wide_up.cancel')}</Button>
          </Group>
        </Stack>
      )}
      {ask && (
        <AskBox testid="wide-names-ask" text={ask} busy={busy} onAdd={() => apply('add', pv?.drop > 0)} onSkip={() => apply('skip', pv?.drop > 0)} />
      )}
      {drop > 0 && (
        <AskBox testid="wide-drop-ask" text={t('school.wide_up.ask_drop', { 개수: drop })} busy={busy} onAdd={() => apply(names, true)} addText={t('school.wide_up.apply_drop')} />
      )}
    </Stack>
  );
}

// 한 파일 화면(T-1397w) — 전체 양식 받기 · 전체 올리기(다섯 시트) → 시트마다 결과 → 반영. 묻는 상자는 위 AskBox 그대로(처음 보는 이름 · 지울 방)
function WholePanel({ S, onChanged, start }) {
  const [pv, setPv] = useState(null);
  const [file, setFile] = useState(null);
  const [ask, setAsk] = useState(null);
  const [drop, setDrop] = useState('');
  const [names, setNames] = useState(null); // 이름 묻기에서 고른 쪽 — 방 지움 묻기가 이어질 때 같이 보낸다
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [made, setMade] = useState([]);
  const [hold, setHold] = useState(null); // 빨간 칸 파일: {n, marked, markedName}
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const pickSeq = useRef(0); // 미리 보기 요청 순번 — 마지막 요청의 응답만 화면에 반영한다(T-1768)
  async function down() {
    setErr('');
    try {
      const res = await fetch(`/api${S}/whole`, { credentials: 'same-origin' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('school.whole_up.down_fail'));
      saveBlob(await res.blob(), t('school.excel.file_whole'));
    } catch (e) { setErr(e.message); }
  }
  async function pick(f) {
    if (!f || busy) return;
    const my = ++pickSeq.current;
    setErr(''); setMsg(''); setMade([]); setBatch(null); setAsk(null); setDrop(''); setNames(null); setHold(null); setPv(null); setFile(null);
    try {
      const r = await api('POST', `${S}/whole/preview`, f);
      if (my !== pickSeq.current) return; // 더 나중에 고른 파일의 응답이 아니면 버린다
      setPv(r); setFile(f); // 반영 단추가 보내는 파일은 미리 본 바로 그 파일
      if (r.marked) setHold({ n: r.unreadLines || 0, marked: r.marked, markedName: r.markedName });
    } catch (e) { if (my === pickSeq.current) setErr(e.message); }
  }
  async function apply(nm, sure) {
    setBusy(true); setErr(''); setAsk(null); setDrop(''); setNames(nm || null);
    try {
      const q = [nm ? `names=${nm}` : '', sure ? 'drop=ok' : ''].filter(Boolean).join('&');
      const r = await api('POST', `${S}/whole/apply${q ? `?${q}` : ''}`, file);
      setBatch(r.batchId || null);
      const done = { 새로: r.added || 0, 고침: r.changed || 0, 지움: r.removed || 0 };
      setMsg(t('school.whole_up.applied', done));
      const madeLine = (k, xs) => t(`school.setup_names.${k}`, { 개수: xs.length, 이름: xs.join(', ') }); // 문구-예외: 문구 변수 이름
      setMade([...Object.entries(r.created || {}).filter(([, xs]) => xs.length).map(([k, xs]) => madeLine(k, xs)), ...(r.similar?.length ? [t('school.setup_names.maybe_same', { 쌍: pairText(r.similar) })] : []), ...(r.failed?.length ? [t('school.whole_up.failed', { 개수: r.failed.length })] : [])]);
      setHold(r.marked ? { n: r.unreadLines || 0, marked: r.marked, markedName: r.markedName } : null);
      setPv(null); setFile(null); onChanged();
    } catch (e) {
      if (e.status === 409 && e.body?.needNames) setAsk(e.message);
      else if (e.status === 409 && e.body?.needDrop) setDrop(e.message);
      else setErr(e.message);
    } finally { setBusy(false); }
  }
  async function undo() {
    setBusy(true); setErr('');
    try { const u = await api('POST', `${S}/undo`, { batchId: batch }); setBatch(null); setMsg(undoneText(u)); setMade([]); onChanged(); } catch (e) { setErr(t('school.wizard_msg.fail', { 사유: e.message })); } finally { setBusy(false); }
  }
  const res = pv ? wholeLines(pv) : null;
  const unreadText = res?.unread ? t('school.whole_up.unread', { 개수: pv.unreadLines || res.unread }) : '';
  const dropText = pv?.dropText ?? ''; // 서버가 방·반 어느 쪽이 지워지는지에 맞춰 만든 한 줄
  const goText = t(dropText ? 'school.whole_up.apply_drop' : 'school.whole_up.apply');
  const sure = !!dropText;
  return (
    <Card withBorder padding="sm" data-testid="whole-panel">
      <Stack gap="xs">
        <Text fw={600}>{t('school.whole_up.title')}</Text>
        <Text size="sm" c="dimmed">{t('school.whole_up.lead')}</Text>
        <Group>
          <Button variant="default" size="xs" onClick={down} data-testid="whole-down">{t('school.whole_up.down')}</Button>
          <PickFile size="xs" loading={busy} disabled={busy} data-testid="whole-pick" accept=".xlsx" onPick={pick}>{t('school.whole_up.pick')}</PickFile>
        </Group>
        {start}
        {err && <Alert color="red">{err}</Alert>}
        {msg && (
          <Alert color="green" data-testid="whole-done">
            {msg}{batch && <> <Button variant="subtle" size="compact-xs" disabled={busy} data-testid="whole-undo" onClick={undo}>{t('school.wizard_btn.undo')}</Button></>}
            {made.map((x, i) => <Text key={i} size="sm">{x}</Text>)}
          </Alert>
        )}
        {pv && (
          <Stack gap={4} data-testid="whole-preview">
            {res.lines.map((x, i) => <Text key={i} size="sm">{x}</Text>)}
            {!res.todo && !res.unread && <Text size="sm" c="dimmed">{t('school.whole_up.nothing')}</Text>}
            {unreadText && <Text size="sm" c="red">{unreadText}</Text>}
            {dropText && <Text size="sm" c="orange" data-testid="whole-drop">{dropText}</Text>}
            <Group>
              <Button size="xs" loading={busy} disabled={!res.todo || busy || !!ask} onClick={() => apply(null, sure)} data-testid="whole-apply">{goText}</Button>
              <Button size="xs" variant="subtle" onClick={() => { pickSeq.current++; setPv(null); setFile(null); setAsk(null); setDrop(''); setNames(null); }}>{t('school.whole_up.cancel')}</Button>
            </Group>
          </Stack>
        )}
        {ask && <AskBox testid="whole-names-ask" text={ask} busy={busy} onAdd={() => apply('add', sure)} onSkip={() => apply('skip', sure)} />}
        {drop && <AskBox testid="whole-drop-ask" text={drop} busy={busy} onAdd={() => apply(names, true)} addText={t('school.whole_up.apply_drop')} />}
        {hold?.marked && (
          <Group>
            <Button size="xs" variant="default" data-testid="whole-marked" onClick={() => saveBlob(b64Blob(hold.marked), hold.markedName || t('school.excel.file_marked'))}>{t('school.whole_up.marked')}</Button>
          </Group>
        )}
      </Stack>
    </Card>
  );
}

// 학교 자료 넣기 화면 — 넷만(T-1835): 전체 양식 받기 → 전체 올리기(한 파일 패널) → 점검 결과(늘 보임) → 자동 생성으로 가기.
// 상태 받기와 그리기를 나눈다 — 그리기(SetupScreen)는 st 를 받아 그려서 서버 없이 시험한다.
export default function SchoolSetup({ P, goOld, go, onMakeGroup, onHelp }) {
  const { st, err, refresh } = useSchoolStatus(P); // 공용 자리(schoolStatus.js) — 올리기·저장 뒤에만 다시 받는다
  return <SetupScreen P={P} st={st} err={err} load={refresh} goOld={goOld} go={go} onMakeGroup={onMakeGroup} onHelp={onHelp} />;
}

export function SetupScreen({ P, st, err, load, goOld, go, onMakeGroup, onHelp }) {
  const S = `${P}/school-setup`;
  const [actErr, setErr] = useState('');
  const ready = !!st;
  const startCard = useRef(null); // 처음 상태가 「반 없음」이면 true(런4)
  useEffect(() => { if (go?.k && ready) document.querySelector('[data-testid="whole-panel"]')?.scrollIntoView({ block: 'start' }); }, [go, ready]); // 옛 올리기 자리의 링크가 오면 한 파일 패널로(단계 카드는 걷었다)
  if (err && !st) return <Alert color="red">{err}</Alert>;
  if (!st) return <Text size="sm" c="dimmed">{t('school.wizard.loading')}</Text>;
  const byKey = Object.fromEntries(st.steps.map((s) => [s.key, s]));
  const termText = t('school.wizard.term', { 연도: st.term.year, 학기: st.term.semester }); // 문구-예외: 문구 변수 이름
  const issuesText = t('school.wizard_check.issues', { 개수: st.issueTotal }); // 문구-예외: 문구 변수 이름
  const countText = (c) => t('school.wizard_check.count', { 개수: c.count }); // 문구-예외: 문구 변수 이름
  const moreItems = (c) => ` ${t('school.wizard_check.more', { 개수: c.count - c.items.length })}`; // 문구-예외: 문구 변수 이름
  if (startCard.current === null) startCard.current = (byKey.school?.extra?.classes ?? 0) === 0; // 반이 없던 학교만 — 올린 뒤 카드가 사라지면 결과·되돌리기도 같이 사라지니 이 화면을 여는 동안은 그대로 둔다
  // 시작 카드는 한 파일 패널 안쪽 안내로 붙는다(판정 19) — 빈 학교는 가로표 한 장이 가장 짧다
  const start = startCard.current && (
    <Card withBorder padding="sm" data-testid="start-card">
      <Stack gap="xs">
        <Text fw={600}>{t('school.start.title')}</Text>
        <Text size="sm" c="dimmed">{t('school.start.lead_inside')}</Text>
        <WidePanel S={S} P={P} onChanged={load} />
      </Stack>
    </Card>
  );
  return (
    <Stack gap="sm" data-testid="school-setup">
      <OneLine text={`${t(schoolOneLineKey(st))} (${termText})`} onHelp={onHelp} testid="school-one-line" />
      {actErr && <Alert color="red">{actErr}</Alert>}
      {err && <Alert color="red" data-testid="recheck-fail">{err}</Alert>}
      <WholePanel S={S} onChanged={load} start={start} />
      <Card withBorder padding="sm" data-testid="setup-check">
        <Stack gap="xs">
          <Group justify="space-between">
            <Text fw={600}>{t('school.setup_check.title')}</Text>
            <Button variant="subtle" size="xs" onClick={load}>{t('school.wizard_btn.recheck')}</Button>
          </Group>
          {st.issueTotal === 0 ? <Text size="sm" c="green" data-testid="check-ok">{t('school.wizard_check.all_ok')}</Text> : <Text size="sm" c="orange" data-testid="check-issues">{issuesText}</Text>}
          {(st.similar || []).map((g) => (
            <Alert key={g.key} color="blue" data-testid="similar-room">
              <Stack gap={4}>
                <Text size="sm">{g.text}</Text>
                <Group>
                  <Button size="xs" onClick={() => onMakeGroup?.(g.room_ids)}>{t('school.setup_similar.make')}</Button>
                  <Button size="xs" variant="default" onClick={() => api('POST', `${S}/similar-rooms/dismiss`, { room_ids: g.room_ids }).then(load).catch((e) => setErr(e.message))}>{t('school.setup_similar.apart')}</Button>
                </Group>
              </Stack>
            </Alert>
          ))}
          {st.checks.filter((c) => c.count > 0).map((c) => (
            <div key={c.key} data-testid={`check-item-${c.key}`}>
              <Text size="sm" fw={500}>{t(`school.setup_issue.${c.key}`)} · {countText(c)}</Text>
              <Text size="xs" c="dimmed" data-testid={`check-links-${c.key}`}>
                {t('school.setup_fix.lead')}{' › '}
                {c.items.map((i, n) => { // 항목마다 「고치러 가기」 — 주소는 순수 함수 fixHref(T-1837)
                  const href = fixHref(c.key, i);
                  const txt = itemText(i);
                  return <Fragment key={`${i.id}:${n}`}>{n > 0 && ' · '}{href ? <Anchor size="xs" href={href} aria-label={t('school.setup_fix.go_aria', { 이름: txt })} data-testid={`fix-${c.key}`}>{txt}</Anchor> : txt}</Fragment>; // 문구-예외: 문구 변수 이름
                })}
                {c.count > c.items.length ? moreItems(c) : ''}
              </Text>
            </div>
          ))}
          {!st.ready && <Text size="sm" c="dimmed">{t('school.wizard_check.not_ready')}</Text>} {/* 알림일 뿐 — 단추는 늘 켠다 */}
          <Group><Button size="xs" onClick={() => goOld('generate')} data-testid="go-generate">{t('school.wizard_btn.go_generate')}</Button></Group>
        </Stack>
      </Card>
    </Stack>
  );
}
