import { useState } from 'react';
import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';
import CodeDialog from '../signup/CodeDialog.jsx';
import { useLastAdmin } from './LastAdminAsk.jsx';
import { forcePath } from './forceView.js';

// 「내 정보」 › 초대 코드 입력 · 이 학교에서 나가기(T-1322a③)
// onSession: 세션을 다시 읽는다 · onLogout: 나간 뒤 로그인 화면으로
export default function MyOrg({ onSession, onLogout }) {
  const [code, setCode] = useState(false);
  const [ask, setAsk] = useState(false);
  const [left, setLeft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [, askBox, guarded] = useLastAdmin();
  const [org, setOrg] = useState(null); // 창을 열 때 읽은 지금 학교 { orgId, name } — 읽는 중 undefined · 못 읽으면 null(낱말 「이 학교」로)
  const schoolV = { 학교: org?.name || t('roster.leave.school') }; // 문구-예외: 문구 변수 이름
  const open = async () => {
    setErr(''); setOrg(undefined); setAsk(true);
    try {
      const r = await api('GET', '/auth/memberships');
      const m = (r.items || []).find((x) => Number(x.orgId) === Number(r.current));
      setOrg(m ? { orgId: Number(m.orgId), name: m.name } : null);
    } catch { setOrg(null); }
  };
  const leave = async () => {
    setErr(''); setBusy(true);
    try {
      // 창에 보인 학교 번호를 싣는다 — 그사이 다른 탭에서 학교를 바꿨으면 서버가 409 로 거절(T-1784)
      const r = await guarded((force) => api('POST', forcePath('/me/leave', force), org ? { orgId: org.orgId } : undefined));
      if (r) setLeft(true);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Stack gap="xs" mb="md">
      <Text size="sm">{t('roster.me_code.lead')}</Text>
      <Group>
        <Button size="xs" variant="light" onClick={() => setCode(true)}>{t('roster.me_code.button')}</Button>
        <Button size="xs" variant="light" color="red" onClick={open}>{t('roster.leave.button')}</Button>
      </Group>
      {askBox}
      {code && <CodeDialog onClose={() => setCode(false)} onSession={onSession} />}
      <Modal opened={ask} onClose={() => !busy && !left && setAsk(false)} title={t('roster.leave.title', schoolV)} centered withCloseButton={!left}>
        {left ? (
          <Stack>
            <Text>{t('roster.leave.relogin')}</Text>
            <Group justify="flex-end"><Button onClick={onLogout}>{t('roster.leave.ok')}</Button></Group>
          </Stack>
        ) : (
          <Stack>
            {org && <Text fw={700} data-testid="leave-school">{t('roster.leave.which', schoolV)}</Text>}
            <Text size="sm">{t('roster.leave.lead', schoolV)}</Text>
            <Text size="sm" c="dimmed">{t('roster.leave.back')}</Text>
            {err && <Alert color="red">{err}</Alert>}
            <Group justify="flex-end">
              <Button variant="default" disabled={busy} onClick={() => setAsk(false)}>{t('roster.leave.no')}</Button>
              <Button color="red" loading={busy || org === undefined} onClick={leave}>{t('roster.leave.yes')}</Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
