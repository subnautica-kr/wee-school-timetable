import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Group, NativeSelect, SegmentedControl, Stack, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { useTabRoute } from '../tabRoute.js';

import { todayStr as today } from '../today.js';
import { useOrgConfig } from '../orgConfig.js';
import { useConfirm } from '../Confirm.jsx';
import T, { t } from '../T.jsx';

// 특별실 — 예약 · 빈 교실 찾기 · (관리자) 고정 칸 잠금. 겹쳐도 저장되고 경고만 뜬다
export default function Rooms({ P, admin, onGo }) {
  const org = useOrgConfig(P);
  const [ask, confirmBox] = useConfirm();
  const DAYS = org.weekdays;
  const [tab, setTab] = useTabRoute(['rooms'], ['book', 'free', ...(admin ? ['lock'] : [])], 'book'); // 주소 해시 #/rooms/free
  const [rooms, setRooms] = useState([]);
  const [roomsLoaded, setRoomsLoaded] = useState(false);
  const [rows, setRows] = useState(null);
  const [locks, setLocks] = useState([]);
  const [locksFailed, setLocksFailed] = useState(false);
  const [error, setError] = useState('');
  const [warn, setWarn] = useState([]);
  const [notice, setNotice] = useState('');
  const [done, setDone] = useState(''); // 예약 성공 한 줄
  const [busyRun, setBusyRun] = useState(false); // 두 번 누르기 잠금
  const [f, setF] = useState({ room: '', date: today(), period: '1' });
  const [free, setFree] = useState(null);
  const [lk, setLk] = useState({ weekday: '1', period: '1', note: '' });

  const load = useCallback(() => {
    api('GET', `${P}/bookings?from=${today()}`).then((r) => setRows(r.rows)).catch((e) => setError(e.message));
    api('GET', `${P}/room-locks`).then((r) => { setLocks(r); setLocksFailed(false); }).catch(() => setLocksFailed(true));
  }, [P]);
  useEffect(() => {
    api('GET', `${P}/special-rooms`).then((r) => { setRooms(r); setRoomsLoaded(true); setF((p) => ({ ...p, room: p.room || String(r[0]?.id ?? '') })); }).catch((e) => setError(e.message));
    load();
  }, [P, load]);

  const run = async (fn) => { if (busyRun) return; setBusyRun(true); setError(''); try { await fn(); } catch (e) { setError(e.message); } setBusyRun(false); load(); };
  const book = (roomId = f.room) => run(async () => {
    setWarn([]); setNotice(''); setDone(''); // 지난 예약의 경고·안내를 걷는다
    // 겹치면 막지 않고 먼저 알린다 — 「그래도 예약」을 눌러야 넣는다
    const free = await api('GET', `${P}/rooms/free?on_date=${f.date}&period=${Number(f.period)}`);
    const pick = free.find((x) => String(x.id) === String(roomId));
    if (pick?.blocked) throw new Error(pick.lockNote ? t('operations.err.book_locked_note', { 메모: pick.lockNote }) : t('operations.err.book_locked')); // 문구-예외: 문구 변수 이름 · 잠근 칸은 선생님에게 되묻지 않고 바로 거절
    const busy = pick?.busy ?? [];
    const again = (overlaps) => ask(t('operations.rooms_ask.overlap', { 겹침: overlaps.join(' · ') }), { yes: t('operations.rooms_ask.yes'), no: t('operations.rooms_ask.no') }); // 문구-예외: 문구 변수 이름
    if (busy.length && !(await again(busy))) return;
    const body = { special_room_id: Number(roomId), on_date: f.date, period: Number(f.period) };
    let r;
    try { r = await api('POST', `${P}/bookings`, busy.length ? { ...body, force: true } : body); } catch (e) {
      // 조회 뒤 저장 사이에 겹침이 생겼으면 서버가 409 로 되묻는다 — 같은 재확인 뒤 force 로 저장
      if (e.status !== 409 || !e.body?.overlaps) throw e;
      if (!(await again(e.body.overlaps))) return;
      r = await api('POST', `${P}/bookings`, { ...body, force: true });
    }
    setWarn(r.warnings);
    setNotice(r.notice ?? '');
    setDone(t('operations.rooms_book.booked'));
  });
  const usedText = (r) => t('school.special.free_used', { 사용: r.used, 정원: r.slots }); // 문구-예외: 문구 변수 이름
  const bookLine = (b) => t('operations.rooms_book.line', { 날짜: b.on_date, 교시: b.period, 특별실: b.room_name }); // 문구-예외: 문구 변수 이름
  const lockLine = (l) => t('operations.rooms_lock.line', { 특별실: l.room_name, 요일: DAYS[l.weekday - 1], 교시: l.period }); // 문구-예외: 문구 변수 이름
  const periodHint = t('operations.form.period_hint', { 교시: org.limits.periods }); // 문구-예외: 문구 변수 이름
  const roomOpts = rooms.map((r) => ({ value: String(r.id), label: r.name }));
  const dateRow = (
    <Group grow wrap="nowrap">
      <TextInput type="date" label={t('operations.form.date_label')} value={f.date} onChange={(e) => { setF({ ...f, date: e.target.value }); setFree(null); }} />
      <TextInput type="number" label={t('operations.form.period_label')} min={1} max={org.limits.periods} description={periodHint} value={f.period} onChange={(e) => { setF({ ...f, period: e.target.value }); setFree(null); }} />
    </Group>
  );

  return (
    <Stack gap="sm" maw={560}>
      {confirmBox}
      <SegmentedControl fullWidth value={tab} onChange={setTab} data={[{ value: 'book', label: t('operations.rooms_tabs.book') }, { value: 'free', label: t('operations.rooms_tabs.free') }, ...(admin ? [{ value: 'lock', label: t('operations.rooms_tabs.lock') }] : [])]} />
      {error && <Alert color="red" withCloseButton onClose={() => setError('')}>{error}</Alert>}
      {locksFailed && <Alert color="yellow">{t('operations.rooms_lock.locks_failed')}</Alert>}
      {tab === 'book' && (
        <>
          {roomsLoaded && !roomOpts.length && (
            <Alert color="blue" data-testid="rooms-empty">
              <T k="operations.rooms_book.empty_lead" />
              <Group mt="xs"><Button size="compact-sm" variant="light" onClick={() => onGo?.('school')}>{t('operations.rooms_book.empty_go')}</Button></Group>
              {!admin && <Text size="xs" mt={4}>{t('operations.rooms_book.empty_admin_only')}</Text>}
            </Alert>
          )}
          <NativeSelect label={<T k="operations.rooms_book.room_label" />} data={roomOpts} value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
          {dateRow}
          <Button onClick={() => book()} disabled={!f.room || !f.date || !f.period} loading={busyRun}>{t('operations.rooms_book.book_button')}</Button>
          {done && <Alert color="green" withCloseButton onClose={() => setDone('')}>{done}</Alert>}
          {notice && <Alert color="yellow" withCloseButton onClose={() => setNotice('')}>{notice}</Alert>}
          {warn.map((w, i) => <Alert key={i} color={w.color} title={w.label}>{w.detail}</Alert>)}
          {rows?.map((b) => (
            <Card key={b.id} withBorder padding="sm">
              <Group justify="space-between" wrap="nowrap">
                <Text fw={600}>{bookLine(b)}</Text>
                {(b.mine || admin) && <Button size="compact-xs" variant="subtle" color="red" onClick={async () => { if (await ask(t('operations.rooms_book.cancel_ask', { 줄: bookLine(b) }))) run(() => api('DELETE', `${P}/bookings/${b.id}`)); }}>{t('operations.rooms_book.cancel')}</Button>} {/* 문구-예외: 문구 변수 이름 */}
              </Group>
              <Text size="sm">{b.who}{b.grade ? ` · ${b.grade}-${b.class_no}` : ''}</Text>
              {b.warnings.map((w, i) => <Badge key={i} mt={4} mr={4} color={w.color} variant="light" style={{ whiteSpace: 'normal', height: 'auto' }}>{w.detail}</Badge>)}
            </Card>
          ))}
          {rows?.length === 0 && <Text c="dimmed">{t('operations.rooms_book.none')}</Text>}
        </>
      )}
      {tab === 'free' && (
        <>
          {dateRow}
          <Button disabled={!f.date || !f.period} loading={busyRun} onClick={() => run(async () => setFree(await api('GET', `${P}/rooms/free?on_date=${f.date}&period=${f.period}`)))}>{t('operations.rooms_free.find_button')}</Button>
          {free?.map((r) => (
            <Group key={r.id} justify="space-between" wrap="nowrap">
              <Text>{r.name}</Text>
              <Group gap="xs" wrap="nowrap">
                {r.capacity > 0 && <Text size="xs" c="dimmed">{usedText(r)}</Text>}
                {r.free ? <><Badge color="green">{t('operations.rooms_free.free_badge')}</Badge><Button size="compact-xs" variant="light" loading={busyRun} onClick={async () => { await book(String(r.id)); setF((p) => ({ ...p, room: String(r.id) })); setTab('book'); }}>{t('operations.rooms_free.book')}</Button></> : <Text size="xs" c="dimmed">{r.busy.join(' · ')}</Text>}
              </Group>
            </Group>
          ))}
        </>
      )}
      {tab === 'lock' && admin && (
        <>
          <NativeSelect label={t('operations.rooms_lock.room_label')} data={roomOpts} value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
          <Group grow wrap="nowrap">
            <NativeSelect label={t('operations.rooms_lock.weekday_label')} data={DAYS.map((d, i) => ({ value: String(i + 1), label: d }))} value={lk.weekday} onChange={(e) => setLk({ ...lk, weekday: e.target.value })} />
            <TextInput type="number" label={t('operations.form.period_label')} min={1} max={org.limits.periods} description={periodHint} value={lk.period} onChange={(e) => setLk({ ...lk, period: e.target.value })} />
          </Group>
          <TextInput label={t('operations.rooms_lock.memo_label')} value={lk.note} onChange={(e) => setLk({ ...lk, note: e.target.value })} maxLength={60} />
          <Button loading={busyRun} onClick={() => run(() => api('POST', `${P}/room-locks`, { special_room_id: Number(f.room), weekday: Number(lk.weekday), period: Number(lk.period), note: lk.note || null }))}>{t('operations.rooms_lock.lock_button')}</Button>
          {locks.map((l) => (
            <Group key={l.id} justify="space-between" wrap="nowrap">
              <Text size="sm">{lockLine(l)}{l.note ? ` · ${l.note}` : ''}</Text>
              <Button size="compact-xs" variant="subtle" color="red" onClick={async () => { if (await ask(t('operations.rooms_lock.release_ask', { 줄: lockLine(l) }), { yes: t('operations.rooms_lock.release_yes') })) run(() => api('DELETE', `${P}/room-locks/${l.id}`)); }}>{t('operations.rooms_lock.release')}</Button>
            </Group>
          ))}
        </>
      )}
    </Stack>
  );
}
