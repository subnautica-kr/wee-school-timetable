import { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Group, MultiSelect, NumberInput, Select, Stack, Text, TextInput } from '@mantine/core';
import { api, roomRulesGet, roomRuleAdd, roomRulePatch, roomRuleDelete } from '../api.js';
import { ruleBodies, editPlan, ruleMissing, classesText, afterAdd } from './roomRuleInput.js';
import { numOfText } from './numberText.js';
import { saveThen } from './saveThen.js';
import { saveQueue } from './saveQueue.js';
import { intOutOfRange } from './numberText.js';
import { CAPACITY_CEIL } from '../../../shared/periods.js';
import { cascadeOpts, useDelete } from '../DeleteDialog.jsx';
import { useConfirm } from '../Confirm.jsx';
import { t } from '../../../shared/text/index.js';

const PURPOSES = ['수업용', '예약용']; // 문구-예외: 저장 값

import { warnTexts } from './warnTexts.js';
export { warnTexts };

const RULE_KEYS = { room: 'rule_room', subject: 'rule_subject', grade: 'rule_grade', classes: 'rule_classes', hours: 'rule_hours' };

// 특별실 규칙 — 방마다 「교과 · 학년 · 반 · 쓰는 시수」 줄 더하기·고치기·지우기. 규칙이 없고 고칠 권한도 없으면 아무것도 안 그린다.
function RoomRules({ P, admin, rooms, onSaved }) {
  const [rules, setRules] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [nw, setNw] = useState({ room: '', subject: '', grade: '', classes: '', hours: '' });
  const [notes, setNotes] = useState([]);
  const [ask, askBox] = useConfirm();
  const [tried, setTried] = useState(false); // 빈 칸으로 더하기를 눌렀다 — 비운 칸에 오류 글씨
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); // 호출이 도는 동안 더하기 단추 잠금(T-1694)
  const q = useRef(saveQueue()); // 저장은 줄을 세워 하나씩 — 바쁜 동안 온 저장을 버리지 않는다(T-1805)
  const [failN, setFailN] = useState(0); // 실패 횟수 — 칸 key 에 섞어 서버 값으로 다시 세운다
  // 읽기가 겹치면(연달아 더하기) 늦게 떠난 읽기만 반영한다 — 먼저 떠난 읽기가 늦게 와서 새 줄을 가리지 않게
  const seq = useRef(0);
  const load = () => {
    const my = ++seq.current;
    return Promise.all([roomRulesGet(P), api('GET', `${P}/subjects`)])
      .then(([r, s]) => { if (my === seq.current) { setRules(r); setSubjects(s); } })
      .catch((e) => setError(e.message));
  };
  useEffect(() => { load(); }, [P]); // eslint-disable-line
  // 실패하면 표를 서버 값으로 다시 받고 칸 key 를 바꿔, 적어 둔 값이 남지 않게 한다. 호출은 한 번에 하나만.
  const run = (fn) => () => { setBusy(true); return q.current.push(async () => {
    setError(''); setNotes([]);
    try { setNotes(await saveThen(fn, onSaved)); await load(); } catch (e) { setFailN((n) => n + 1); await load(); setError(e.message); } finally { setBusy(q.current.pending() > 1); }
  }); };
  const badNote = (key) => {
    if (key === 'grade_one') { setNotes([t('school.room.rule_grade_one')]); return; }
    const 칸 = t(`school.room.${RULE_KEYS[key]}`); setNotes([t('school.room.rule_bad', { 칸 })]); // 문구-예외: 문구 변수 이름
  };
  if (!rules) return error ? <Alert color="red" data-testid="room-rules-error">{error}</Alert> : null;
  if (!rules.length && !admin) return null;
  const subjOpts = (subjects || []).map((x) => ({ value: String(x.id), label: x.name }));
  const roomOpts = (rooms || []).map((r) => ({ value: String(r.id), label: r.name }));
  const subjName = (id) => (subjects || []).find((x) => x.id === id)?.name ?? t('school.room.name_gone');
  const roomName = (id) => (rooms || []).find((r) => r.id === id)?.name ?? t('school.room.name_gone');
  const edit = (r, key, text) => {
    const c = editPlan(r, key, text);
    if (c.bad) { badNote(c.bad); if (c.revert) setFailN((n) => n + 1); return; } // 못 읽은 글자는 칸을 서버 값으로 되돌리고 안내는 남긴다(T-1805)
    if (c.body) run(() => roomRulePatch(P, r.id, c.body))();
  };
  const add = () => {
    const sent = nw;
    const b = ruleBodies(sent);
    if (b.bad === 'room' || b.bad === 'subject') { setTried(true); setNotes([t('school.room.rule_need')]); return; }
    setTried(false);
    if (b.bad) { badNote(b.bad); return; }
    // 학년 범위면 학년마다 한 줄 — 차례로 보낸다 · 끝나면 그 사이 새로 친 칸은 남기고 보낸 칸만 비운다(함수형 갱신)
    run(async () => {
      const warnings = [];
      let done = 0;
      try {
        for (const body of b.bodies) { warnings.push(...((await roomRuleAdd(P, body))?.warnings || [])); done++; }
      } catch (e) {
        // 반쯤 들어갔다 — 들어간 학년은 칸에서 빼고 남은 학년만 남겨, 다시 눌러도 겹치지 않게
        if (done) setNw((cur) => (cur.grade === sent.grade ? { ...cur, grade: b.bodies.slice(done).map((x) => x.grade).join(',') } : cur));
        throw e;
      }
      setNw((cur) => afterAdd(cur, sent));
      return { warnings };
    })();
  };
  const miss = tried ? ruleMissing(nw) : null;
  const needErr = t('school.room.rule_need_pick');
  const ruleLabel = (r, k) => `${roomName(r.special_room_id)} ${t(`school.room.${RULE_KEYS[k]}`)}`; // 문구-예외: 문구 변수 이름
  return (
    <Stack gap="xs" data-testid="room-rules">
      {askBox}
      <Text fw={600} mt="sm">{t('school.room.rule_title')}</Text>
      <Text size="xs" c="dimmed">{t('school.room.rule_lead')}</Text>
      {error && <Alert color="red">{error}</Alert>}
      {notes.map((m, i) => <Alert key={i} color="yellow">{m}</Alert>)}
      {rules.map((r) => (
        <Group key={r.id} gap="xs" align="end" data-testid={`room-rule-${r.id}`}>
          <Text size="sm" w={110}>{roomName(r.special_room_id)}</Text>
          {admin ? (
            <>
              <Select aria-label={ruleLabel(r, 'subject')} data={subjOpts} value={String(r.subject_id)} allowDeselect={false} onChange={(v) => v && Number(v) !== r.subject_id && run(() => roomRulePatch(P, r.id, { subject_id: Number(v) }))()} w={120} />
              <TextInput aria-label={ruleLabel(r, 'grade')} placeholder={t('school.room.rule_grade_ph')} key={`${r.id}:g:${r.grade ?? ''}:${failN}`} defaultValue={r.grade ?? ''} onBlur={(e) => edit(r, 'grade', e.currentTarget.value)} w={80} />
              <TextInput aria-label={ruleLabel(r, 'classes')} placeholder={t('school.room.rule_classes_ph')} key={`${r.id}:c:${classesText(r.classes)}:${failN}`} defaultValue={classesText(r.classes)} onBlur={(e) => edit(r, 'classes', e.currentTarget.value)} w={150} />
              <TextInput aria-label={ruleLabel(r, 'hours')} placeholder={t('school.room.rule_hours_ph')} key={`${r.id}:h:${r.hours ?? ''}:${failN}`} defaultValue={r.hours ?? ''} onBlur={(e) => edit(r, 'hours', e.currentTarget.value)} w={80} />
              <Button size="compact-xs" variant="subtle" color="red" onClick={async () => { if (await ask(t('school.room.rule_delete_ask', { 이름: roomName(r.special_room_id) }), { yes: t('school.room.rule_delete_yes') })) run(() => roomRuleDelete(P, r.id))(); }}>{t('school.room.rule_delete')}</Button>
            </>
          ) : <Text size="sm">{subjName(r.subject_id)} · {r.grade ? `${r.grade}` : t('school.room.rule_grade_ph')} · {r.classes?.length ? classesText(r.classes) : t('school.room.rule_classes_ph')}</Text>}
        </Group>
      ))}
      {admin && (
        <Group align="end">
          <Select aria-label={t('school.room.rule_room')} placeholder={t('school.room.rule_room')} data={roomOpts} value={nw.room || null} allowDeselect={false} error={miss?.room ? needErr : undefined} onChange={(v) => setNw({ ...nw, room: v || '' })} w={110} />
          <Select aria-label={t('school.room.rule_subject')} placeholder={t('school.room.rule_subject')} data={subjOpts} value={nw.subject || null} allowDeselect={false} error={miss?.subject ? needErr : undefined} onChange={(v) => setNw({ ...nw, subject: v || '' })} w={120} />
          <TextInput aria-label={t('school.room.rule_grade')} placeholder={t('school.room.rule_grade_ph')} value={nw.grade} onChange={(e) => setNw({ ...nw, grade: e.currentTarget.value })} w={80} />
          <TextInput aria-label={t('school.room.rule_classes')} placeholder={t('school.room.rule_classes_ph')} value={nw.classes} onChange={(e) => setNw({ ...nw, classes: e.currentTarget.value })} w={150} />
          <TextInput aria-label={t('school.room.rule_hours')} placeholder={t('school.room.rule_hours_ph')} value={nw.hours} onChange={(e) => setNw({ ...nw, hours: e.currentTarget.value })} w={80} />
          <Button loading={busy} onClick={add}>{t('school.room.rule_add')}</Button>
        </Group>
      )}
    </Stack>
  );
}

// 학교 기본 › 특별실(정원 고치기) · 특별실 묶음(만들기·이름·방 고르기·지우기)
// focus — 점검 결과의 「고치러 가기」로 왔을 때 강조할 방·묶음({kind:'room'|'group'|'rooms', id} · fixHref.js roomFocusOf)
export default function SpecialRooms({ P, admin, seed, focus, onSaved }) {
  const [rooms, setRooms] = useState(null);
  const [groups, setGroups] = useState(null);
  const [room, setRoom] = useState({ name: '', purpose: PURPOSES[0] });
  const [grp, setGrp] = useState({ name: '', room_ids: (seed?.ids || []).map(String) });
  useEffect(() => { if (seed?.ids) setGrp((g) => ({ ...g, room_ids: seed.ids.map(String) })); }, [seed?.n]); // eslint-disable-line
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); // 호출이 도는 동안 더하기 단추 잠금(T-1694)
  const q = useRef(saveQueue());
  const [failN, setFailN] = useState(0); // 실패 횟수 — 칸 key 에 섞어 서버 값으로 다시 세운다
  const [capDraft, setCapDraft] = useState({}); // 정원 칸에 적는 중인 값(방 id → 값) — 범위 밖이면 저장 전에 칸 아래 안내
  const capBad = (id) => capDraft[id] !== undefined && intOutOfRange(capDraft[id], 0, CAPACITY_CEIL, true);
  useEffect(() => { setCapDraft({}); }, [failN]); // 실패해 서버 값으로 칸이 다시 서면 적던 값도 버린다
  const [del, delBox] = useDelete();
  const [ask, askBox] = useConfirm();
  const load = () => Promise.all([api('GET', `${P}/special-rooms`).then(setRooms), api('GET', `${P}/special-room-groups`).then(setGroups)]).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [P]); // eslint-disable-line
  const box = useRef(null);
  const hit = (kind, id) => focus?.kind === kind && Number(id) === focus.id; // 문제 된 방 이름 강조(T-1837)
  useEffect(() => { if (focus && rooms && groups) (box.current?.querySelector('[data-focus="1"]') ?? box.current)?.scrollIntoView({ block: 'center' }); }, [focus?.kind, focus?.id, !!rooms, !!groups]); // eslint-disable-line
  const focusMark = <Badge color="orange" variant="filled" size="sm">{t('school.room_focus.badge')}</Badge>;
  // 호출 하나 — 오류는 빨강, 서버 알림(warnings)은 노랑으로 보여 주고 다시 읽는다
  const run = (fn) => () => { setBusy(true); return q.current.push(async () => {
    setError(''); setNotes([]);
    try { setNotes(warnTexts(await fn())); setCapDraft({}); onSaved?.(); await load(); } catch (e) { setFailN((n) => n + 1); await load(); setError(e.message); } finally { setBusy(q.current.pending() > 1); }
  }); };
  const capLabel = (r) => t('school.room.capacity_label', { 이름: r.name }); // 문구-예외: 문구 변수 이름
  const capShow = (r) => t('school.room.capacity_show', { 정원: r.capacity }); // 문구-예외: 문구 변수 이름
  const delAsk = (g) => t('school.room.group_delete_ask', { 이름: g.name }); // 문구-예외: 문구 변수 이름
  const roomOpts = (rooms || []).map((r) => ({ value: String(r.id), label: r.name }));
  const roomName = (id) => (rooms || []).find((r) => r.id === id)?.name ?? t('school.room.name_gone');
  return (
    <Stack gap="xs" data-testid="special-rooms" ref={box}>
      {delBox}
      {askBox}
      <Text fw={600}>{t('school.room.title')}</Text>
      {error && <Alert color="red">{error}</Alert>}
      {notes.map((m, i) => <Alert key={i} color="yellow">{m}</Alert>)}
      {rooms && !rooms.length && <Text size="sm" c="dimmed">{t('school.room.room_none')}</Text>}
      {(rooms || []).map((r) => (
        <Group key={r.id} gap="xs" data-focus={hit('room', r.id) ? '1' : undefined} data-testid={hit('room', r.id) ? 'room-focus' : undefined}>
          <Text size="sm" fw={hit('room', r.id) ? 700 : undefined} c={hit('room', r.id) ? 'orange.8' : undefined}>{r.name}</Text>
          {hit('room', r.id) && focusMark}
          <Badge variant="light">{r.purpose}</Badge>
          {admin ? (
            <NumberInput aria-label={capLabel(r)} placeholder={t('school.room.capacity_ph')} min={0} max={CAPACITY_CEIL} step={1} clampBehavior="none" error={capBad(r.id) ? t('school.room.capacity_range', { 하한: 0, 상한: CAPACITY_CEIL }) : undefined} onChange={(v) => setCapDraft((d) => ({ ...d, [r.id]: v }))} key={`${r.id}:cap:${r.capacity ?? ''}:${failN}`} defaultValue={r.capacity ?? ''}
              onBlur={(e) => { if (capBad(r.id)) return; const v = numOfText(e.currentTarget.value); if (v !== (r.capacity ?? null)) run(() => api('PATCH', `${P}/special-rooms/${r.id}`, { capacity: v }))(); }} w={150} prefix={t('school.room.capacity_prefix')} />
          ) : (r.capacity ? <Text size="sm">{capShow(r)}</Text> : null)}
          {admin && <Button size="compact-xs" variant="subtle" color="red" onClick={() => del(cascadeOpts(P, 'special_room', r.id, r.name, `${P}/special-rooms/${r.id}`, { lead: t('school.room.delete_lead'), onDone: load }))}>{t('school.room.delete_button')}</Button>}
        </Group>
      ))}
      {admin && (
        <Group>
          <TextInput placeholder={t('school.room.name_ph')} value={room.name} onChange={(e) => setRoom({ ...room, name: e.currentTarget.value })} />
          <Select data={PURPOSES} value={room.purpose} onChange={(v) => setRoom({ ...room, purpose: v })} w={110} />
          <Button loading={busy} disabled={!room.name.trim()} onClick={run(async () => { const r = await api('POST', `${P}/special-rooms`, room); setRoom({ ...room, name: '' }); return r; })}>{t('school.room.add_button')}</Button>
        </Group>
      )}
      <Text size="xs" c="dimmed">{t('school.room.capacity_hint')}</Text>

      <Text fw={600} mt="sm">{t('school.room.group_title')}</Text>
      <Text size="xs" c="dimmed">{t('school.room.group_lead')}</Text>
      {groups && !groups.length && <Text size="sm" c="dimmed">{t('school.room.group_none')}</Text>}
      {(groups || []).map((g) => (
        <Group key={g.id} gap="xs" align="end" data-testid={`room-group-${g.id}`} data-focus={hit('group', g.id) ? '1' : undefined}>
          {hit('group', g.id) && focusMark}
          {admin ? (
            <>
              <TextInput aria-label={t('school.room.group_name_label')} key={`${g.id}:n:${g.name}:${failN}`} defaultValue={g.name} maxLength={40} w={150}
                onBlur={(e) => { const v = e.currentTarget.value.trim(); if (v && v !== g.name) run(() => api('PATCH', `${P}/special-room-groups/${g.id}`, { name: v }))(); }} />
              <MultiSelect aria-label={t('school.room.group_rooms_label')} placeholder={t('school.room.group_rooms_ph')} data={roomOpts} key={`${g.id}:r:${g.room_ids.join(',')}:${failN}`} defaultValue={g.room_ids.map(String)} w={280}
                onChange={(v) => run(() => api('PATCH', `${P}/special-room-groups/${g.id}`, { room_ids: v.map(Number) }))()} />
              <Button size="compact-xs" variant="subtle" color="red" onClick={async () => { if (await ask(delAsk(g), { yes: t('school.room.group_delete_yes') })) run(() => api('DELETE', `${P}/special-room-groups/${g.id}`))(); }}>{t('school.room.group_delete')}</Button>
            </>
          ) : <Text size="sm">{g.name} · {g.room_ids.map(roomName).join(', ')}</Text>}
        </Group>
      ))}
      {admin && (
        <Group>
          <TextInput placeholder={t('school.room.group_name_ph')} maxLength={40} value={grp.name} onChange={(e) => setGrp({ ...grp, name: e.currentTarget.value })} w={150} />
          <MultiSelect placeholder={t('school.room.group_rooms_ph')} data={roomOpts} value={grp.room_ids} onChange={(v) => setGrp({ ...grp, room_ids: v })} w={280} />
          <Button loading={busy} disabled={!grp.name.trim()} onClick={run(async () => { const r = await api('POST', `${P}/special-room-groups`, { name: grp.name.trim(), room_ids: grp.room_ids.map(Number) }); setGrp({ name: '', room_ids: [] }); return r; })}>{t('school.room.group_add')}</Button>
        </Group>
      )}
      <RoomRules P={P} admin={admin} rooms={rooms} onSaved={onSaved} />
    </Stack>
  );
}
