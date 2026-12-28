import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Checkbox, Group, Modal, SegmentedControl, Select, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { api } from '../api.js';
import { useTabRoute } from '../tabRoute.js';
import T, { t, valueName } from '../T.jsx';
import { SUB_GRADES } from '../../../shared/sub-grades.js';
import { useConfirm } from '../Confirm.jsx';
import SubRecord from './SubRecord.jsx';
import { subTabValues } from './subRecordLogic.js';

import { todayStr as today, shiftDay } from '../today.js';
const ST = { OPEN: '열림', TAKEN: '맡음', CANCELED: '취소' }; // 문구-예외: 저장 값
const warnText = (w) => t('operations.sub_list.warn_prefix', { 내용: w.detail }); // 문구-예외: 문구 변수 이름
const dateText = (s) => t('operations.sub_list.date_period', { 날짜: s.on_date, 교시: s.period }); // 문구-예외: 문구 변수 이름
const absentText = (name) => t('operations.sub_list.absent', { 이름: name }); // 문구-예외: 문구 변수 이름
const takenText = (name) => t('operations.sub_list.taken', { 이름: name }); // 문구-예외: 문구 변수 이름
const noRoomTitle = (n) => t('operations.sub_cand.no_room_title', { 명수: n }); // 문구-예외: 문구 변수 이름
const takeCountText = (n) => t('operations.sub_cand.take_count', { 횟수: n }); // 문구-예외: 문구 변수 이름
const countText = (n) => t('operations.sub_fair.count', { 횟수: n }); // 문구-예외: 문구 변수 이름
const lastText = (d) => t('operations.sub_fair.last', { 날짜: d }); // 문구-예외: 문구 변수 이름
const lessonText = (x) => t('operations.sub_new.pick_line', { 교시: x.period, 반: `${x.grade}-${x.class_no}`, 과목: x.subject || '' }).trim(); // 문구-예외: 문구 변수 이름
const failText = (msg) => t('operations.sub_fair.load_fail', { 내용: msg }); // 문구-예외: 문구 변수 이름
// 목록 기간 — 다가올 결강은 오늘부터 · 지난 결강은 최근 30일(어제까지) · 날짜는 한국 날짜
export const rangeQuery = (range, day = today()) => (range === 'past' ? `from=${shiftDay(day, -30)}&to=${shiftDay(day, -1)}` : `from=${day}`);
const cancelAsk = (name) => t('operations.sub_list.cancel_confirm_taken', { 이름: name }); // 문구-예외: 문구 변수 이름
const GRADE_COLOR = { A: 'green', B: 'teal', C: 'blue', D: 'gray' };

// 보결 — 폰(390px) 먼저: 한 건이 카드 하나, 버튼은 줄바꿈되는 작은 버튼
export default function Substitute({ P, admin, onGo }) {
  const [tab, setTab] = useTabRoute(['sub'], subTabValues(admin), 'list'); // 주소 해시 #/sub/fair
  const [rows, setRows] = useState(null);
  const [hasTt, setHasTt] = useState(true); // 적용 중인 확정 시간표가 있나
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cand, setCand] = useState(null);
  const [ask, confirmBox] = useConfirm();
  const [range, setRange] = useState('upcoming'); // 다가올 / 지난 결강
  const [busy, setBusy] = useState(false); // 맡기·해제·지정·취소가 도는 동안 단추 잠금(두 번 누르기 막기)
  const load = useCallback(() => api('GET', `${P}/substitutes?${rangeQuery(range)}`).then((r) => { setRows(r.rows); setHasTt(r.has_timetable !== false); }).catch((e) => setError(e.message)), [P, range]);
  useEffect(() => { load(); }, [load]);

  const act = async (path, body, okMsg) => {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const r = await api('POST', `${P}/substitutes/${path}`, body);
      setNotice([okMsg, ...(r.warnings || []).map(warnText)].filter(Boolean).join(' · '));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
    load(); setCand(null);
  };

  return (
    <Stack gap="sm" maw={tab === 'rec' ? undefined : 560}>
      <SegmentedControl fullWidth value={tab} onChange={setTab} data={[{ value: 'list', label: t('operations.sub_tabs.list') }, { value: 'new', label: t('operations.sub_tabs.new') }, { value: 'fair', label: t('operations.sub_tabs.fair') }, ...(admin ? [{ value: 'rec', label: t('operations.sub_tabs.rec') }] : [])]} />
      {error && <Alert color="red" withCloseButton onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert color={notice.includes(t('operations.sub_list.warn_word')) ? 'yellow' : 'green'} withCloseButton onClose={() => setNotice('')}>{notice}</Alert>}
      {tab === 'new' && <NewForm P={P} admin={admin} onDone={(m) => { setTab('list'); setNotice(m || ''); load(); }} />}
      {tab === 'fair' && <Fairness P={P} />}
      {tab === 'rec' && admin && <SubRecord P={P} />}
      {tab === 'list' && <SegmentedControl size="xs" value={range} onChange={(v) => { setRows(null); setRange(v); }} data={[{ value: 'upcoming', label: t('operations.sub_list.range_upcoming') }, { value: 'past', label: t('operations.sub_list.range_past') }]} />}
      {tab === 'list' && (rows === null ? null : rows.length === 0 ? (hasTt ? <Text c="dimmed">{t(range === 'past' ? 'operations.sub_list.none_past' : 'operations.sub_list.none')}</Text> : <Alert color="yellow">{t('operations.sub_list.no_confirmed')}</Alert>) : rows.map((s) => (
        <Card key={s.id} withBorder padding="sm" opacity={s.status === ST.CANCELED ? 0.5 : 1}>
          <Group justify="space-between" wrap="nowrap">
            <Text fw={600}>{dateText(s)}{s.grade ? ` · ${s.grade}-${s.class_no}` : ''}{s.subject ? ` ${s.subject}` : ''}</Text>
            <Badge color={s.status === ST.OPEN ? 'orange' : s.status === ST.TAKEN ? 'green' : 'gray'}>{valueName('substitute.status', s.status)}</Badge>
          </Group>
          <Text size="sm">{absentText(s.absent_name)}{s.reason_kind ? ` (${s.reason_kind})` : ''}{s.reason ? ` — ${s.reason}` : ''}</Text>
          {s.status === ST.TAKEN && <Text size="sm">{takenText(s.taken_name || s.taken_outside_name)}{s.taken_outside_name ? t('operations.sub_list.outside_tag') : ''}{s.grade_ab ? ` · ${SUB_GRADES[s.grade_ab]?.name ?? s.grade_ab}` : ''}</Text>}
          <Group mt="xs" gap="xs">
            {s.status === ST.OPEN && !s.mine && <Button size="xs" disabled={busy} onClick={() => act(`${s.id}/take`, undefined, t('operations.sub_done.took'))}>{t('operations.sub_list.take')}</Button>}
            {s.status !== ST.CANCELED && <Button size="xs" variant="default" onClick={() => api('GET', `${P}/substitutes/${s.id}/candidates`).then(setCand).catch((e) => setError(e.message))}>{t('operations.sub_list.candidates')}</Button>}
            {s.status === ST.TAKEN && (s.taken_by_me || admin) && <Button size="xs" variant="default" disabled={busy} onClick={() => act(`${s.id}/release`, undefined, t('operations.sub_done.released'))}>{t('operations.sub_list.release')}</Button>}
            {s.status !== ST.CANCELED && (s.mine || admin) && <Button size="xs" variant="subtle" color="red" disabled={busy} onClick={async () => { if (!(await ask(s.status === ST.TAKEN ? cancelAsk(s.taken_name || s.taken_outside_name) : t('operations.sub_list.cancel_confirm_open')))) return; act(`${s.id}/cancel`, undefined, t('operations.sub_done.canceled')); }}>{t('operations.sub_list.cancel')}</Button>}
          </Group>
        </Card>
      )))}
      {confirmBox}
      <Modal opened={!!cand} onClose={() => setCand(null)} title={<T k="operations.sub_cand.title" />} fullScreen={typeof window !== 'undefined' && window.innerWidth < 600}>
        {cand && <Candidates data={cand} admin={admin} busy={busy} onGo={onGo ? () => { setCand(null); onGo('school'); } : null} onAssign={(body) => act(`${cand.substitute.id}/assign`, body, t('operations.sub_done.assigned'))} />}
      </Modal>
    </Stack>
  );
}

function Candidates({ data, admin, busy, onAssign, onGo }) {
  const [outside, setOutside] = useState('');
  const why = data.excluded.filter((e) => e.code !== 'teaching');
  const noRoom = data.candidates.filter((c) => c.warn?.code === 'no-homeroom');
  return (
    <Stack gap="xs">
      {noRoom.length > 0 && (
        <Alert color="yellow" title={noRoomTitle(noRoom.length)}>
          <Text size="sm">{noRoom.map((e) => e.name).join(' · ')}</Text>
          {onGo && <Button size="compact-sm" variant="subtle" onClick={onGo}>{t('operations.sub_cand.no_room_go')}</Button>}
        </Alert>
      )}
      {!data.tt && <Alert color="yellow">{t('operations.sub_cand.no_timetable')}</Alert>}
      {data.candidates.length > 0 && <Text size="xs" c="dimmed">{t('operations.sub_cand.order_hint')}</Text>}
      {data.candidates.map((c) => (
        <Group key={c.membership_id} justify="space-between" wrap="nowrap">
          <Group gap="xs"><Badge color={GRADE_COLOR[c.grade]} title={SUB_GRADES[c.grade]?.hint}>{SUB_GRADES[c.grade]?.name ?? c.grade}</Badge><Text>{c.name}</Text><Text size="xs" c="dimmed">{takeCountText(c.take_count ?? 0)}</Text>{c.taken && <Badge variant="outline" color="orange">{t('operations.sub_cand.same_time')}</Badge>}{c.warn && <Badge variant="light" color="yellow">{c.warn.detail}</Badge>}</Group>
          {admin && <Button size="xs" variant="default" disabled={busy} onClick={() => onAssign({ membership_id: c.membership_id })}>{t('operations.sub_cand.assign')}</Button>}
        </Group>
      ))}
      {why.length > 0 && <Text size="sm" fw={600} mt="sm">{t('operations.sub_cand.why_title')}</Text>}
      {why.map((e) => (
        <Group key={e.membership_id} gap="xs"><Text size="sm">{e.name}</Text><Text size="xs" c="dimmed">{e.reason}</Text>{admin && <Button size="compact-xs" variant="subtle" disabled={busy} onClick={() => onAssign({ membership_id: e.membership_id })}>{t('operations.sub_cand.assign_anyway')}</Button>}</Group>
      ))}
      {admin && (
        <Group mt="md" align="end" wrap="nowrap">
          <TextInput style={{ flex: 1 }} label={t('operations.sub_cand.outside_label')} value={outside} onChange={(e) => setOutside(e.target.value)} maxLength={40} />
          <Button disabled={busy || !outside.trim()} onClick={() => onAssign({ outside_name: outside.trim() })}>{t('operations.sub_cand.assign')}</Button>
        </Group>
      )}
    </Stack>
  );
}

function NewForm({ P, admin, onDone }) {
  const [people, setPeople] = useState([]);
  const [who, setWho] = useState(null); // 관리자가 남을 대신해 올릴 때 결강자(비우면 본인)
  useEffect(() => { if (admin) api('GET', `${P}/specialists`).then(setPeople).catch(() => setPeople([])); }, [P, admin]);
  const [date, setDate] = useState(today());
  const [allDay, setAllDay] = useState(true);
  const [lessons, setLessons] = useState(null); // 그 날 그 사람의 수업 칸
  const [hasTt, setHasTt] = useState(true); // 그 날 적용되는 확정 시간표가 있나
  const [picked, setPicked] = useState([]); // 고른 칸의 `교시:반`
  useEffect(() => {
    setLessons(null); setPicked([]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    api('GET', `${P}/substitutes/lessons?date=${date}${who ? `&membership_id=${who}` : ''}`).then((r) => { setLessons(r.rows); setHasTt(r.has_timetable !== false); }).catch((e) => { setLessons([]); setError(e.message); });
  }, [P, date, who]);
  const keyOf = (x) => `${x.period}:${x.classroom_id}`;
  const open = (lessons || []).filter((x) => !x.posted);
  const [kind, setKind] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const submit = async () => {
    setError('');
    try {
      await api('POST', `${P}/substitutes`, {
        on_date: date, all_day: allDay, absent_membership_id: who ? Number(who) : undefined, reason_kind: kind || null, reason: reason || null,
        items: allDay ? undefined : (lessons || []).filter((x) => picked.includes(keyOf(x))).map((x) => ({ period: x.period, classroom_id: x.classroom_id })),
      });
      onDone(t('operations.sub_done.posted'));
    } catch (e) { setError(e.message); }
  };
  return (
    <Stack gap="sm">
      {admin && <Select label={t('operations.sub_new.absent_label')} placeholder={t('operations.sub_new.absent_ph')} clearable searchable data={people.map((x) => ({ value: String(x.membership_id), label: x.name }))} value={who} onChange={setWho} />}
      <TextInput type="date" label={t('operations.form.date_label')} value={date} onChange={(e) => setDate(e.target.value)} />
      {lessons && !hasTt && <Alert color="yellow">{t('operations.sub_new.no_confirmed')}</Alert>}
      <Checkbox label={t('operations.sub_new.all_day')} checked={allDay} onChange={(e) => setAllDay(e.currentTarget.checked)} />
      {!allDay && lessons && (
        <Stack gap={4}>
          <Text size="sm" fw={600}>{t('operations.sub_new.pick_title')}</Text>
          {lessons.length === 0 && <Text size="sm" c="dimmed">{t('operations.sub_new.pick_none')}</Text>}
          {lessons.map((x) => (
            <Checkbox key={keyOf(x)} label={lessonText(x) + (x.posted ? ` · ${t('operations.sub_new.pick_posted')}` : '')} disabled={x.posted} checked={picked.includes(keyOf(x))}
              onChange={(e) => setPicked(e.currentTarget.checked ? [...picked, keyOf(x)] : picked.filter((k) => k !== keyOf(x)))} />
          ))}
        </Stack>
      )}
      <TextInput label={t('operations.sub_new.kind_label')} value={kind} onChange={(e) => setKind(e.target.value)} maxLength={20} />
      <Textarea label={t('operations.sub_new.reason_label')} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} autosize minRows={2} />
      {error && <Alert color="red">{error}</Alert>}
      <Button onClick={submit} disabled={allDay ? open.length === 0 : picked.length === 0}>{t('operations.sub_new.submit')}</Button>
    </Stack>
  );
}

function Fairness({ P }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState(''); // 조회 실패를 빈 표로 삼키지 않는다
  useEffect(() => { setErr(''); api('GET', `${P}/substitutes/fairness`).then((r) => setRows(r.rows)).catch((e) => setErr(e.message)); }, [P]);
  if (err) return <Alert color="red" data-testid="fair-fail">{failText(err)}</Alert>;
  if (!rows) return null;
  return (
    <Stack gap={4}>
      <Text size="sm" c="dimmed">{t('operations.sub_fair.lead')}</Text>
      {rows.map((x) => (
        <Group key={x.key} justify="space-between" wrap="nowrap">
          <Text>{x.name}{x.outside ? t('operations.sub_list.outside_tag') : ''}</Text>
          <Text c={x.count === 0 ? 'orange' : undefined} fw={x.count === 0 ? 700 : 400}>{countText(x.count)}{x.last ? lastText(x.last) : ''}</Text>
        </Group>
      ))}
    </Stack>
  );
}
