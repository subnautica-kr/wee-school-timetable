import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Group, NumberInput, Select, Stack, Table, Text, TextInput, Modal } from '@mantine/core';
import { api, onDataChanged } from '../api.js';
import ErrorList from '../ErrorList.jsx';
import { ATTENDANCE_MAX_HOURS } from '../../../shared/limits.js';

import { todayStr } from '../today.js';
import { t } from '../T.jsx';
import { askPick } from './askPick.js';
import { useConfirm } from '../Confirm.jsx';
const vWarn = (s) => ({ 목록: s }); // 문구-예외: 문구 변수 이름
const vDup = (x) => ({ 날짜: x.on_date, 시간: x.hours }); // 문구-예외: 문구 변수 이름
const vPerson = (p) => ({ 이름: p.name, 시간: p.total_hours, 일수: p.days }); // 문구-예외: 문구 변수 이름
const thisMonth = () => todayStr().slice(0, 7);

// 근태 — 폰에서 내 근무를 적고, 관리자는 월 집계 · 마감 · 남의 줄 고치기. 마감된 달을 고치면 한 번 되묻는다(거부 아님).
export default function Attendance({ P, admin }) {
  const [ym, setYm] = useState(thisMonth());
  const [data, setData] = useState({ rows: [], closed: false });
  const [sum, setSum] = useState({ people: [] });
  const [form, setForm] = useState({ on_date: todayStr(), hours: 4, allowed_subject: '', memo: '' });
  const [warn, setWarn] = useState([]);
  const [ask, setAsk] = useState(null); // 재확인 대기 { run, violations }
  const [err, setErr] = useState(null); // 오류 객체(칸별 목록은 err.body.fields) 또는 글자
  const [ok, setOk] = useState('');
  const [confirmAsk, confirmBox] = useConfirm();
  const [busy, setBusy] = useState(false); // 저장 중 — 두 번 눌러 「같은 날 덮을까요」가 뜨는 것을 막는다(T-1764)
  const busyRef = useRef(false);
  const [people, setPeople] = useState([]); // 관리자: 근태를 적을 수 있는 사람 목록
  const [who, setWho] = useState(null); // 관리자가 고른 「누구 근태인가」(null=나)
  const [edit, setEdit] = useState(null); // 고치는 줄 { id, on_date, hours, allowed_subject, memo }

  useEffect(() => {
    if (!admin) return;
    api('GET', `${P}/roster`).then((r) => setPeople(Array.isArray(r) ? r : [])).catch(() => setPeople([]));
  }, [P, admin]);

  const load = useCallback(async () => {
    if (!/^\d{4}-\d{2}$/.test(ym)) return; // 달을 지우는 중이면 조회하지 않는다(T-1764)
    try {
      setData(await api('GET', `${P}/attendance?ym=${ym}`));
      setSum(await api('GET', `${P}/attendance/summary?ym=${ym}`));
    } catch (e) { setErr(e); }
  }, [P, ym]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => onDataChanged(load), [load]); // 로그인 풀림 뒤 「다시 저장」이 끝나면 목록을 다시 불러온다(T-1349)

  // 저장·삭제 공통: 409 needConfirm 이면 묻고, 확인하면 confirm 을 붙여 다시 보낸다
  // 같은 날 줄이 이미 있으면 409(기존 값 함께) — 묻고, 확인하면 overwrite 를 붙여 다시 보낸다
  const send = async (method, path, payload, doneMsg) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setErr(null);
    setOk('');
    try {
      const r = await api(method, path, payload);
      setWarn(r.violations || []);
      setAsk(null);
      if (doneMsg) setOk(doneMsg);
      const m = payload?.on_date?.slice(0, 7);
      if (method !== 'DELETE' && /^\d{4}-\d{2}$/.test(m || '') && m !== ym) setYm(m); // 적은 날이 다른 달이면 그 달로 옮겨 보인다(T-1764)
      else await load();
      return true;
    } catch (e) {
      if (e.status === 409 && e.body?.existing) {
        setAsk({ dup: e.body.existing, run: () => send(method, path, { ...payload, overwrite: true }, doneMsg) });
      } else if (e.status === 409) {
        setAsk({ violations: e.body?.violations || [], run: () => send(method, path, { ...payload, confirm: true }, doneMsg) });
      } else { setAsk(null); setErr(e); }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const showWho = admin || new Set(data.rows.map((r) => String(r.membership_id))).size > 1; // 남의 줄이 섞이면 사람 칸

  return (
    <Stack>
      <Group>
        <TextInput type="month" label={t('attendance.bar.month')} value={ym} onChange={(e) => setYm(e.currentTarget.value)} />
        {data.closed ? <Badge color="gray">{t('attendance.bar.closed')}</Badge> : <Badge color="green">{t('attendance.bar.open')}</Badge>}
        {admin && (data.closed
          ? <Button variant="default" onClick={() => send('DELETE', `${P}/attendance/close/${ym}`)}>{t('attendance.bar.unclose')}</Button>
          : <Button variant="default" onClick={() => send('POST', `${P}/attendance/close`, { ym })}>{t('attendance.bar.close_month')}</Button>)}
      </Group>
      <ErrorList err={err} />
      {ok && <Alert color="green">{ok}</Alert>}
      {warn.length > 0 && <Alert color="yellow">{t('attendance.bar.warn_saved', vWarn(warn.map((v) => v.label).join(' · ')))}</Alert>}

      <Group align="end">
        <TextInput type="date" label={t('attendance.form.date')} value={form.on_date} onChange={(e) => setForm({ ...form, on_date: e.currentTarget.value })} />
        <NumberInput label={t('attendance.form.hours')} min={0} max={ATTENDANCE_MAX_HOURS} clampBehavior="none" step={0.5} w={90} value={form.hours} onChange={(v) => setForm({ ...form, hours: v === '' ? '' : Number(v) })} />
        <TextInput label={t('attendance.form.subject')} value={form.allowed_subject} onChange={(e) => setForm({ ...form, allowed_subject: e.currentTarget.value })} />
        <TextInput label={t('attendance.form.memo')} value={form.memo} onChange={(e) => setForm({ ...form, memo: e.currentTarget.value })} />
        {admin && <Select label={t('attendance.form.who')} placeholder={t('attendance.form.who_me')} clearable searchable data={people.map((x) => ({ value: String(x.id), label: x.name }))} value={who} onChange={setWho} />}
        <Button loading={busy} onClick={() => send('POST', `${P}/attendance`, { ...(admin && who ? { membership_id: Number(who) } : {}), on_date: form.on_date, hours: form.hours === '' ? undefined : form.hours, allowed_subject: form.allowed_subject || null, memo: form.memo || null }, t('attendance.done.saved'))}>{t('attendance.form.save')}</Button>
      </Group>

      {data.rows.length === 0 ? <Text c="dimmed">{t('attendance.table.empty')}</Text> : (
        <Table>
          <Table.Thead><Table.Tr>{showWho && <Table.Th>{t('attendance.table.th_person')}</Table.Th>}<Table.Th>{t('attendance.form.date')}</Table.Th><Table.Th>{t('attendance.form.hours')}</Table.Th><Table.Th>{t('attendance.table.th_subject')}</Table.Th><Table.Th>{t('attendance.table.th_memo')}</Table.Th><Table.Th /></Table.Tr></Table.Thead>
          <Table.Tbody>
            {data.rows.map((r) => (
              <Table.Tr key={r.id}>
                {showWho && <Table.Td>{r.name}</Table.Td>}{/* 관리자 목록엔 남의 줄도 있다 — 누구 줄인지 없으면 남의 같은 날 줄이 중복처럼 보인다(T-1349) */}
                <Table.Td>{r.on_date}</Table.Td><Table.Td>{r.hours}</Table.Td><Table.Td>{r.allowed_subject}</Table.Td><Table.Td>{r.memo}</Table.Td>
                <Table.Td>{admin && <Button size="xs" variant="subtle" onClick={() => setEdit({ id: r.id, on_date: r.on_date, hours: r.hours, allowed_subject: r.allowed_subject || '', memo: r.memo || '' })}>{t('attendance.table.edit')}</Button>}<Button size="xs" variant="subtle" color="red" onClick={async () => { if (await confirmAsk(t('attendance.table.delete_ask'))) send('DELETE', `${P}/attendance/${r.id}`, {}); }}>{t('attendance.table.delete')}</Button></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      {sum.people.length > 0 && <Text fw={600}>{t('attendance.sum.title')}</Text>}
      {sum.people.map((p) => <Text key={p.membership_id}>{t('attendance.sum.person', vPerson(p))}</Text>)}
      {confirmBox}

      <Modal opened={!!edit} onClose={() => setEdit(null)} title={t('attendance.edit.title')}>
        {edit && (
          <Stack>
            <TextInput type="date" label={t('attendance.form.date')} value={edit.on_date} onChange={(e) => setEdit({ ...edit, on_date: e.currentTarget.value })} />
            <NumberInput label={t('attendance.form.hours')} min={0} max={ATTENDANCE_MAX_HOURS} clampBehavior="none" step={0.5} value={edit.hours} onChange={(v) => setEdit({ ...edit, hours: v === '' ? '' : Number(v) })} />
            <TextInput label={t('attendance.form.subject')} value={edit.allowed_subject} onChange={(e) => setEdit({ ...edit, allowed_subject: e.currentTarget.value })} />
            <TextInput label={t('attendance.form.memo')} value={edit.memo} onChange={(e) => setEdit({ ...edit, memo: e.currentTarget.value })} />
            <Group>
              <Button loading={busy} onClick={async () => { const e0 = edit; if (await send('PATCH', `${P}/attendance/${e0.id}`, { on_date: e0.on_date, hours: e0.hours === '' ? undefined : e0.hours, allowed_subject: e0.allowed_subject || null, memo: e0.memo || null }, t('attendance.edit.done'))) setEdit(null); }}>{t('attendance.edit.save')}</Button>
              <Button variant="default" onClick={() => setEdit(null)}>{t('attendance.edit.cancel')}</Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {(() => {
        const pick = askPick(ask);
        return (
          <Modal opened={!!ask} onClose={() => setAsk(null)} title={t(pick.title)}>
            <Text mb="md">{pick.kind === 'dup' ? t(pick.body, vDup(ask.dup)) : t(pick.body)}</Text>
            {pick.labels.length > 0 && <Stack gap={2} mb="md">{pick.labels.map((l, i) => <Text key={i} size="sm" fw={600}>{l}</Text>)}</Stack>}
            <Group><Button onClick={() => ask.run()}>{t(pick.yes)}</Button><Button variant="default" onClick={() => setAsk(null)}>{t(pick.no)}</Button></Group>
          </Modal>
        );
      })()}
    </Stack>
  );
}
