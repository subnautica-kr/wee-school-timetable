import { useState } from 'react';
import { Alert, Button, Paper, PasswordInput, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../../../shared/text/index.js';

// 비밀번호 바꾸기 — forced 면 첫 로그인 강제 변경(다른 화면이 안 열린다)
export default function ChangePassword({ forced, onDone }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [othersBusy, setOthersBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    if (next !== again) return setMsg({ color: 'red', text: t('admin.password.mismatch') });
    setBusy(true);
    try {
      const r = await api('POST', '/auth/password', { current, next });
      setCurrent(''); setNext(''); setAgain('');
      setMsg({ color: 'green', text: t('admin.password.changed') });
      onDone?.(r.user);
    } catch (err) {
      setMsg({ color: 'red', text: err.message });
    } finally {
      setBusy(false);
    }
  }
  async function others() {
    if (othersBusy) return;
    setOthersBusy(true); setMsg(null);
    try {
      await api('POST', '/auth/logout-others');
      setMsg({ color: 'green', text: t('admin.password.others_done') });
    } catch (err) {
      setMsg({ color: 'red', text: err.message });
    } finally {
      setOthersBusy(false);
    }
  }

  return (
    <Paper withBorder p="lg" radius="md" maw={420} mx={forced ? 'auto' : undefined}>
      <form onSubmit={submit}>
        <Stack>
          {forced && <Alert color="yellow">{t('admin.password.forced_lead')}</Alert>}
          <PasswordInput label={forced ? t('admin.password.temp_label') : t('admin.password.current_label')} value={current} onChange={(e) => setCurrent(e.currentTarget.value)} autoComplete="current-password" required />
          <PasswordInput label={t('admin.password.new_label')} value={next} onChange={(e) => setNext(e.currentTarget.value)} autoComplete="new-password" required />
          <PasswordInput label={t('admin.password.again_label')} value={again} onChange={(e) => setAgain(e.currentTarget.value)} autoComplete="new-password" required />
          {msg && <Alert color={msg.color}>{msg.text}</Alert>}
          <Button type="submit" loading={busy}>{t('admin.password.submit')}</Button>
          {!forced && (
            <>
              <Text size="sm" c="dimmed">{t('admin.password.others_lead')}</Text>
              <Button variant="default" onClick={others} loading={othersBusy}>{t('admin.password.others_button')}</Button>
            </>
          )}
        </Stack>
      </form>
    </Paper>
  );
}
