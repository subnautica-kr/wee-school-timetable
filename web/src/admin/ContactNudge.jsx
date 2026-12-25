import { useState } from 'react';
import { Alert, Button, Group, Stack, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { contactLooksOdd } from './linkView.js';

// 연락처 적기 권유 — 서버가 「지금 보일 차례」라고 한 한 번만 뜬다(그 판단은 서버가 하고 여기선 그리기만 한다).
// 「저장」은 명단 길(school.manage)로 연락처를 적고, 「나중에」는 「보였다」를 적고 닫는다 — 저장 실패·새로고침이면 다음에 또 뜬다(T-1790).
export default function ContactNudge({ orgId, onClose }) {
  const [v, setV] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [odd, setOdd] = useState(false); // 숫자·@ 가 없어 한 번 되물은 뒤
  const [saved, setSaved] = useState(false);
  const save = async () => {
    if (!odd && contactLooksOdd(v)) { setOdd(true); return; }
    setErr(''); setBusy(true);
    try { await api('PUT', `/orgs/${orgId}/roster/contact`, { contact: v.trim() }); setSaved(true); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  // 「나중에」 — 이때 서버에 「보였다」를 적는다(저장 성공은 서버가 저장하며 같이 적는다). 적기 실패여도 닫는다 — 다음에 한 번 더 뜰 뿐.
  const later = () => { api('POST', `/orgs/${orgId}/roster/contact-nudge/seen`).catch(() => {}); onClose(); };
  if (saved) {
    return (
      <Alert color="green" data-testid="contact-saved">
        <Group gap="xs" justify="space-between"><Text size="sm">{t('roster.contact.saved')}</Text><Button size="xs" variant="default" onClick={onClose}>{t('roster.contact.saved_close')}</Button></Group>
      </Alert>
    );
  }
  return (
    <Alert color="blue" data-testid="contact-nudge">
      <Stack gap="xs">
        <Text size="sm">{t('roster.contact.nudge')}</Text>
        <TextInput size="xs" aria-label={t('roster.contact.label')} placeholder={t('roster.contact.label')} maxLength={100} value={v} onChange={(e) => { setV(e.currentTarget.value); setOdd(false); }} />
        {odd && <Text size="xs" c="orange" data-testid="contact-odd">{t('roster.contact.odd')}</Text>}
        {err && <Text size="xs" c="red">{err}</Text>}
        <Group gap="xs">
          <Button size="xs" loading={busy} disabled={!v.trim()} onClick={save}>{odd ? t('roster.contact.save_anyway') : t('roster.contact.save')}</Button>
          <Button size="xs" variant="default" disabled={busy} onClick={later}>{t('roster.contact.later')}</Button>
        </Group>
      </Stack>
    </Alert>
  );
}
