import { useEffect, useState } from 'react';
import { Alert, Anchor, Badge, Button, Group, Modal, Paper, Stack, Switch, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { dateText } from './linkView.js';

const countV = (n) => ({ 수: n }); // 문구-예외: 문구 변수 이름
const dateV = (iso) => ({ 날짜: dateText(iso) }); // 문구-예외: 문구 변수 이름
const doneV = (x) => ({ 이름: x.name ?? '', 학교: x.toOrg }); // 문구-예외: 문구 변수 이름
const nameV = (x) => ({ 이름: x.name ?? '' }); // 문구-예외: 문구 변수 이름
const rejectV = (x) => ({ 이름: x.name ?? '', 학교: x.toOrg }); // 문구-예외: 문구 변수 이름
const idV = (loginId, iso) => ({ 아이디: loginId, ...(iso ? { 날짜: dateText(iso) } : {}) }); // 문구-예외: 문구 변수 이름

// 가입 승인 탭의 「받은 전출 요청」 구간(T-1322b③ 1) — 다른 학교가 우리 학교 선생님의 전출을 요청한 것
// 요청이 없으면 아무것도 안 그린다. onCount(n): 기다리는 요청 수를 위로 알린다(탭 표시용) · onChanged: 승인 뒤 명단을 다시 읽게
export default function Transfers({ orgId, onCount, onChanged }) {
  const base = `/orgs/${orgId}/transfers`;
  const [data, setData] = useState(null); // { received, autoApprove }
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [stale, setStale] = useState(false); // 다시 읽기 실패 — 목록·숫자는 지난 값 그대로 두고 「다시 불러오기」(T-1784)
  const [busy, setBusy] = useState(() => new Set()); // 처리 중인 카드 id 들(자동 승인은 'auto') — 하나가 끝나도 다른 카드 잠금은 안 풀린다
  const [autoAsk, setAutoAsk] = useState(false); // 「자동 승인 켜기」 되묻기
  const [ask, setAsk] = useState(null); // 마지막 기관 관리자 되묻기 — { x, text }(런11-라 · 막지 않고 한 번 묻는다)
  const [rej, setRej] = useState(null); // 거절 되묻기 — { x, reason }(되돌릴 수 없어 한 번 묻는다 · 사유는 빈칸 허용)
  const lock = (id, on) => setBusy((b) => { const n = new Set(b); if (on) n.add(id); else n.delete(id); return n; });
  const isBusy = (id) => busy.has(id) || busy.has('auto');

  // 읽기 실패면 onCount 를 안 부른다 — 요청이 남았는데 탭 숫자가 0 이 되지 않게. 성공하면 true
  const load = async () => {
    try {
      const r = await api('GET', `${base}?only=received`);
      setData(r); setStale(false); onCount?.(r.received.length);
      return true;
    } catch { setStale(true); return false; }
  };
  useEffect(() => { load(); }, [orgId]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (x, what, { force = false, reason = '' } = {}) => {
    setErr(''); setMsg(''); lock(x.id, true);
    try {
      try {
        const body = what === 'approve' ? (force ? { force: true } : undefined) : (reason.trim() ? { reason: reason.trim() } : undefined);
        await api('POST', `${base}/${x.id}/${what}`, body);
      } catch (e) {
        if (what === 'approve' && !force && e.body?.lastAdmin) { setAsk({ x, text: e.message }); return; }
        setErr(e.message); await load(); return;
      }
      // 저장은 됐다 — 뒤따르는 다시 읽기 실패는 저장 실패와 갈라 알린다
      setMsg(what === 'approve' ? t('roster.transfer.approved_done', doneV(x)) : t('roster.transfer.rejected_done', nameV(x)));
      const fresh = await load();
      let changed = true;
      if (what === 'approve' && onChanged) { try { await onChanged(); } catch { changed = false; } }
      if (!fresh || !changed) setErr(t('roster.transfer.reload_failed'));
    } finally { lock(x.id, false); }
  };
  const auto = async () => {
    setErr(''); lock('auto', true);
    try { await api('PUT', `${base}/auto-approve`, { on: true }); setMsg(`${t('roster.transfer.auto_on')} ${t('roster.transfer.auto_safe')}`); } catch (e) { setErr(e.message); lock('auto', false); return; }
    if (!(await load())) setErr(t('roster.transfer.reload_failed'));
    lock('auto', false);
  };

  const reload = <Button size="xs" variant="light" onClick={load} data-testid="transfer-reload">{t('roster.transfer.reload')}</Button>;
  if (!data) return stale ? <Alert color="red"><Group justify="space-between"><Text size="sm">{t('roster.transfer.load_failed')}</Text>{reload}</Group></Alert> : null;
  if (!data.received.length && !msg && !err && !stale) return null;
  return (
    <Stack data-testid="transfer-received">
      {data.received.length > 0 && <Text fw={600}>{t('roster.transfer.head', countV(data.received.length))}</Text>}
      {err && <Alert color="red" withCloseButton onClose={() => setErr('')}>{err}</Alert>}
      {stale && <Group>{reload}</Group>}
      {msg && <Alert color="green" withCloseButton onClose={() => setMsg('')}>{msg}</Alert>}
      {data.received.map((x) => (
        <Paper key={x.id} withBorder p="sm" data-testid="transfer-card">
          <Stack gap="xs">
            <Text size="sm">{x.text}</Text>
            <Text size="xs" c="dimmed">{t('roster.transfer.since', dateV(x.createdAt))}{x.stale && <Badge ml="xs" size="sm" color="orange" variant="light" data-testid="transfer-stale">{t('roster.transfer.stale')}</Badge>}</Text>
            {data.autoApprove && <Text size="xs" c="dimmed" data-testid="transfer-held">{t('roster.transfer.held_note')}</Text>}
            <Group justify="space-between">
              {data.autoApprove ? <span /> : <Anchor component="button" type="button" size="xs" disabled={isBusy(x.id)} onClick={() => setAutoAsk(true)}>{t('roster.transfer.auto_link')}</Anchor>}
              <Group gap="xs">
                <Button size="xs" variant="default" disabled={isBusy(x.id)} onClick={() => setRej({ x, reason: '' })}>{t('roster.transfer.reject')}</Button>
                {!x.gone && <Button size="xs" loading={busy.has(x.id)} disabled={busy.has('auto')} onClick={() => act(x, 'approve')}>{t('roster.transfer.approve')}</Button>}
              </Group>
            </Group>
          </Stack>
        </Paper>
      ))}
      <Modal opened={!!rej} onClose={() => setRej(null)} title={rej ? t('roster.transfer.reject_title', rejectV(rej.x)) : ''} centered>
        {rej && (
          <Stack data-testid="transfer-reject-ask">
            <Text size="sm">{t('roster.transfer.reject_body', rejectV(rej.x))}</Text>
            <TextInput label={t('roster.transfer.reject_reason', rejectV(rej.x))} value={rej.reason} maxLength={200} onChange={(e) => { const v = e.currentTarget.value; setRej((r) => r && { ...r, reason: v }); }} data-testid="transfer-reject-reason" />
            <Group justify="flex-end" wrap="wrap">
              <Button variant="default" onClick={() => setRej(null)}>{t('roster.transfer.reject_no')}</Button>
              <Button color="red" onClick={() => { const { x, reason } = rej; setRej(null); act(x, 'reject', { reason }); }}>{t('roster.transfer.reject_yes')}</Button>
            </Group>
          </Stack>
        )}
      </Modal>
      <AutoAskModal opened={autoAsk} onNo={() => setAutoAsk(false)} onYes={() => { setAutoAsk(false); auto(); }} />
      <Modal opened={!!ask} onClose={() => setAsk(null)} title={t('roster.last_admin.title')} centered>
        {ask && (
          <Stack data-testid="transfer-last-admin">
            <Text size="sm">{ask.text}</Text>
            <Group justify="flex-end" wrap="wrap">
              <Button variant="default" onClick={() => setAsk(null)}>{t('roster.last_admin.no')}</Button>
              <Button color="red" onClick={() => { const x = ask.x; setAsk(null); act(x, 'approve', { force: true }); }}>{t('roster.last_admin.yes')}</Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}

// 「학교 옮기기」 확인창(T-1322b③ 2) — 아이디로 연결했더니 그 계정이 다른 학교 재직이라 전출 요청이 나갔거나 그 자리에서 옮겨졌을 때
export function TransferNote({ note, onClose }) {
  let body = '';
  if (note?.kind === 'auto') body = t('roster.transfer_sent.auto', idV(note.loginId));
  else if (note?.expiresAt) body = t('roster.transfer_sent.requested', idV(note.loginId, note.expiresAt));
  else if (note) body = t('roster.transfer_sent.requested_nodate', idV(note.loginId));
  return (
    <Modal opened={!!note} onClose={onClose} title={t('roster.transfer_sent.title')} centered>
      {note && (
        <Stack>
          <Text size="sm">{body}</Text>
          <Group justify="flex-end"><Button onClick={onClose}>{t('roster.transfer_sent.ok')}</Button></Group>
        </Stack>
      )}
    </Modal>
  );
}

// 「앞으로 전출 요청을 자동 승인할까요?」 되묻기 창 — 승인 화면 링크와 설정 화면 스위치가 같이 쓴다(켤 때만)
function AutoAskModal({ opened, onNo, onYes }) {
  return (
    <Modal opened={opened} onClose={onNo} title={t('roster.transfer.auto_ask_title')} centered>
      <Stack data-testid="transfer-auto-ask">
        <Text size="sm">{t('roster.transfer.auto_ask_body')}</Text>
        <Group justify="flex-end" wrap="wrap">
          <Button variant="default" onClick={onNo}>{t('roster.transfer.auto_ask_no')}</Button>
          <Button onClick={onYes}>{t('roster.transfer.auto_ask_yes')}</Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// 설정 화면 한 칸(T-1322b③ 5) — 다른 학교의 전출 요청을 묻지 않고 승인. 켜고 끄는 즉시 저장한다(기관 설정 저장 단추와 따로).
// disabled: 설정을 못 읽어 value 가 기본값일 때 — 보이는 「꺼짐」이 실제와 다를 수 있어 잠근다(T-1784)
export function TransferAutoSwitch({ P, value, onChanged, disabled = false }) {
  const [on, setOn] = useState(!!value);
  useEffect(() => { setOn(!!value); }, [value]); // 다시 읽은 설정 값을 따라간다
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [ask, setAsk] = useState(false); // 켤 때 되묻기(끌 때는 안 물음)
  const flip = async (v) => {
    setErr(''); setMsg(''); setBusy(true);
    try {
      const r = await api('PUT', `${P}/transfers/auto-approve`, { on: v });
      setOn(!!r.autoApprove); setMsg(r.autoApprove ? t('roster.transfer.auto_on') : t('roster.transfer.auto_off')); onChanged?.(!!r.autoApprove);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Stack gap={4}>
      <Switch label={t('roster.transfer.auto_label')} description={`${t('roster.transfer.auto_setting')} ${t('roster.transfer.auto_safe')}`} checked={on} disabled={busy || disabled} onChange={(e) => (e.currentTarget.checked ? setAsk(true) : flip(false))} />
      <AutoAskModal opened={ask} onNo={() => setAsk(false)} onYes={() => { setAsk(false); flip(true); }} />
      {err && <Alert color="red" p="xs">{err}</Alert>}
      {msg && <Text size="xs" c="dimmed">{msg}</Text>}
    </Stack>
  );
}
