import { useState } from 'react';
import { Alert, Button, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../../../shared/text/index.js';

// 학교 자료 내려받기(백업) — 파일 하나(JSON). 훅은 early return 이 없지만 늘 맨 위에 둔다.
export default function BackupButton({ orgId }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const path = `/orgs/${orgId}/backup`;
      const res = await fetch(`/api${path}`, { credentials: 'same-origin' });
      if (res.status === 401 || res.status === 403) await api('GET', path); // 세션 끊김이면 api 가 로그인 화면으로 보내고, 아니면 서버 사유를 던진다
      if (!res.ok) throw new Error(t('admin.backup.failed'));
      const m = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '');
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url; a.download = m?.[1] || 'backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000); // 사파리는 내려받기가 시작되기 전에 주소를 풀면 빈 동작이 된다
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Stack mt="xl" gap={4} maw={420}>
      {err && <Alert color="red">{err}</Alert>}
      <Button variant="default" onClick={go} loading={busy} style={{ minHeight: 44 }} fullWidth>{t('admin.backup.button')}</Button>
      <Text size="xs" c="dimmed">{t('admin.backup.note')}</Text>
    </Stack>
  );
}
