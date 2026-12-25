import { useEffect, useState } from 'react';
import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { api } from './api.js';
import { t } from './T.jsx';
import { mineAskKind } from './admin/linkView.js';

// 로그인 뒤 첫 화면 위 — 학교가 내 계정에 보낸 연결 요청 한 줄씩(받아들임 · 거절). 요청이 없으면 아무것도 안 그린다.
// onSession: 학교 없는 화면(승인 대기)에서 받아들인 뒤 세션을 다시 읽는다
export default function MyLinkRequests({ onSession }) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(0);
  const [msg, setMsg] = useState(null); // { text, orgId? }
  const [err, setErr] = useState('');
  useEffect(() => { api('GET', '/link-requests').then((r) => setItems(Array.isArray(r) ? r : [])).catch(() => setItems([])); }, []);
  const drop = (id) => setItems((xs) => xs.filter((x) => x.id !== id));
  const act = async (x, kind) => {
    setBusy(x.id); setErr('');
    try {
      const r = await api('POST', `/link-requests/${x.id}/${kind}`);
      drop(x.id);
      if (kind === 'accept') setMsg({ text: t('signup.link_mine.accepted', { 학교: x.orgName }), orgId: r.orgId }); // 문구-예외: 문구 변수 이름
      else setMsg({ text: t('signup.link_mine.declined') });
    } catch { setErr(t('signup.link_mine.fail')); } finally { setBusy(0); }
  };
  const [going, setGoing] = useState(false);
  const go = async (orgId) => {
    if (going) return;
    setGoing(true); setErr('');
    try {
      await api('POST', '/auth/switch-org', { orgId: Number(orgId) });
      if (onSession) await onSession();
      window.location.reload(); // 새 세션·새 CSRF 로 화면 전체를 다시 읽는다
    } catch { setErr(t('signup.link_mine.go_fail')); setGoing(false); }
  };
  if (!items.length && !msg && !err) return null;
  return (
    <Stack gap="xs" mb="md" data-testid="my-link-requests">
      {err && <Alert color="red" withCloseButton onClose={() => setErr('')}>{err}</Alert>}
      {msg && (
        <Alert color="green" withCloseButton onClose={() => setMsg(null)}>
          <Group gap="xs">
            <Text size="sm">{msg.text}</Text>
            {msg.orgId != null && <Button size="compact-sm" loading={going} onClick={() => go(msg.orgId)}>{t('signup.link_mine.go')}</Button>}
          </Group>
        </Alert>
      )}
      {items.map((x) => (
        <Alert key={x.id} color="blue" data-testid="my-link-request">
          <Group gap="xs" justify="space-between" wrap="wrap">
            <div style={{ minWidth: 0, flex: '1 1 220px' }}>
              <Text size="sm">{t(`signup.link_mine.${mineAskKind(x)}`, { 학교: x.orgName })}</Text>
              {x.concurrentUntil && <Text size="xs" c="dimmed">{t('signup.link_mine.until', { 기한: x.concurrentUntil })}</Text>}
            </div>
            <Group gap="xs" wrap="wrap">
              <Button size="compact-sm" loading={busy === x.id} disabled={busy !== 0 && busy !== x.id} onClick={() => act(x, 'accept')}>{t('signup.link_mine.accept')}</Button>
              <Button size="compact-sm" variant="default" disabled={busy !== 0} onClick={() => act(x, 'decline')}>{t('signup.link_mine.decline')}</Button>
            </Group>
          </Group>
        </Alert>
      ))}
    </Stack>
  );
}
