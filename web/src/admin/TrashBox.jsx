import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Paper, Stack, Table, Text, Title } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../../../shared/text/index.js';
import { KIND_NAME, effectLines, kindTag } from '../deleteDialog.js';

// 지운 것 보관함 — 기관 관리자가 지운 묶음을 언제·무엇·딸린 수로 보고 되살린다. 되살릴 수 없으면 서버가 이유(409)를 준다.
const restoredText = (b) => t('admin.trash.restored', { 이름: b.label }); // 문구-예외: 문구 변수 이름
export default function TrashBox({ orgId }) {
  const P = `/orgs/${orgId}`;
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [partialIds, setPartialIds] = useState([]); // 서버가 partial 을 준 묶음 — 마저 되살릴 때까지 배지
  const load = () => api('GET', `${P}/trash`).then(setRows).catch((e) => { setRows(null); setMsg({ color: 'red', text: e.message }); });
  useEffect(() => { load(); }, [orgId]); // eslint-disable-line
  const restore = async (b) => {
    if (busyId != null) return;
    setBusyId(b.id); setMsg(null);
    try { const r = await api('POST', `${P}/trash/${b.id}/restore`); setPartialIds((p) => (r.partial ? [...new Set([...p, b.id])] : p.filter((x) => x !== b.id))); setMsg(r.skipped || r.notice ? { color: 'yellow', text: [restoredText(b), r.notice].filter(Boolean).join(' ') } : { color: 'green', text: restoredText(b) }); } catch (e) { setMsg({ color: 'red', text: e.message }); }
    await load();
    setBusyId(null);
  };
  return (
    <Paper withBorder p="md" mt="md" data-testid="trash-box">
      <Stack gap="xs">
        <Title order={5}>{t('admin.trash.title')}</Title>
        <Text size="sm" c="dimmed">{t('admin.trash.lead')}</Text>
        {msg && <Alert color={msg.color} p="xs" withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
        {rows && rows.length === 0 && <Text size="sm">{t('admin.trash.none')}</Text>}
        {rows && rows.length > 0 && (
          <Table.ScrollContainer minWidth={500}>
            <Table>
              <Table.Thead><Table.Tr><Table.Th>{t('admin.trash.col_when')}</Table.Th><Table.Th>{t('admin.trash.col_what')}</Table.Th><Table.Th>{t('admin.trash.col_effects')}</Table.Th><Table.Th /></Table.Tr></Table.Thead>
              <Table.Tbody>
                {rows.map((b) => (
                  <Table.Tr key={b.id}>
                    <Table.Td>{new Date(b.created_at).toLocaleString('ko-KR')}{b.created_by_name && <Text size="xs" c="dimmed">{b.created_by_name}</Text>}</Table.Td>
                    <Table.Td>{b.label} <Text span size="xs" c="dimmed">{kindTag(b.label, b.kind)}</Text></Table.Td>
                    <Table.Td><Text size="xs">{effectLines({ effects: b.effects || [] }).join(' · ') || '-'}</Text></Table.Td>
                    <Table.Td>{b.restored_at ? <Badge color="gray">{t('admin.trash.restored_badge')}</Badge> : <>{partialIds.includes(b.id) && <Badge color="yellow" mb={4} data-testid="trash-partial">{t('admin.trash.partial_badge')}</Badge>}<Button size="xs" variant="default" onClick={() => restore(b)} loading={busyId === b.id} disabled={busyId != null && busyId !== b.id}>{t('admin.trash.restore')}</Button></>}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Stack>
    </Paper>
  );
}
