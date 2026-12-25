import { useEffect, useState } from 'react';
import { Alert, Button, Code, Group, Stack, Table, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../../../shared/text/index.js';

const when = (v) => (v ? new Date(v).toLocaleString('ko-KR') : '-');

function Field({ label, children }) {
  return <div><Text size="xs" c="dimmed">{label}</Text>{children}</div>;
}

// 오류 기록 탭 — 번호로 한 건 열기 + 최근 목록(총괄관리자). 내용은 저장 때 이미 가려져 있다.
export default function ErrorReports() {
  const [no, setNo] = useState('');
  const [items, setItems] = useState([]);
  const [more, setMore] = useState(false);
  const [one, setOne] = useState(null);
  const [err, setErr] = useState('');
  const [loaded, setLoaded] = useState(false);

  const loadList = async (add) => {
    setErr('');
    try {
      const q = add && items.length ? `?before=${items[items.length - 1].id}` : '';
      const r = await api('GET', `/admin/error-reports${q}`);
      setItems(add ? [...items, ...r.items] : r.items);
      setMore(!!r.more);
      setLoaded(true);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { loadList(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = async (id) => {
    setErr('');
    if (!/^\d+$/.test(String(id).trim())) { setErr(t('admin.errors.bad_no')); return; }
    try { setOne(await api('GET', `/admin/error-reports?id=${String(id).trim()}`)); }
    catch (e) { setOne(null); setErr(e.status === 404 ? t('admin.errors.none_one') : e.message); }
  };

  if (one) {
    return (
      <Stack>
        <Group><Button variant="default" onClick={() => setOne(null)}>{t('admin.errors.back')}</Button></Group>
        <Field label={t('admin.errors.col_no')}><Text>{one.id}</Text></Field>
        <Field label={t('admin.errors.f_org')}><Text>{one.orgName ?? '-'}</Text></Field>
        <Field label={t('admin.errors.f_time')}><Text>{when(one.createdAt)}</Text></Field>
        <Field label={t('admin.errors.f_screen')}><Text>{one.screen || '-'}</Text></Field>
        <Field label={t('admin.errors.f_version')}><Text>{one.version || '-'}</Text></Field>
        {one.boardPostId != null && <Field label={t('admin.errors.f_post')}><Text>{one.boardPostId}</Text></Field>}
        <Field label={t('admin.errors.f_message')}><Text style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{one.message}</Text></Field>
        <Field label={t('admin.errors.f_stack')}><Code block>{one.stack || '-'}</Code></Field>
        <Field label={t('admin.errors.f_recent')}><Code block>{(one.recent ?? []).join('\n') || '-'}</Code></Field>
        <Field label={t('admin.errors.f_ua')}><Text size="xs" style={{ wordBreak: 'break-all' }}>{one.ua || '-'}</Text></Field>
      </Stack>
    );
  }

  return (
    <Stack>
      {err && <Alert color="red">{err}</Alert>}
      <form onSubmit={(e) => { e.preventDefault(); open(no); }}>
        <Group align="flex-end">
          <TextInput label={t('admin.errors.no_label')} placeholder={t('admin.errors.no_ph')} value={no} onChange={(e) => setNo(e.currentTarget.value)} w={160} />
          <Button type="submit" disabled={!no.trim()}>{t('admin.errors.open')}</Button>
        </Group>
      </form>
      <Text fw={600}>{t('admin.errors.recent')}</Text>
      <Table.ScrollContainer minWidth={0} type="native">
        <Table striped highlightOnHover className="card-table">
          <Table.Thead><Table.Tr><Table.Th>{t('admin.errors.col_no')}</Table.Th><Table.Th>{t('admin.errors.col_time')}</Table.Th><Table.Th>{t('admin.errors.col_org')}</Table.Th><Table.Th>{t('admin.errors.col_screen')}</Table.Th><Table.Th>{t('admin.errors.col_message')}</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {items.map((r) => (
              <Table.Tr key={r.id} onClick={() => open(r.id)} style={{ cursor: 'pointer' }}>
                <Table.Td>{r.id}</Table.Td>
                <Table.Td>{when(r.createdAt)}</Table.Td>
                <Table.Td>{r.orgName ?? '-'}</Table.Td>
                <Table.Td>{r.screen || '-'}</Table.Td>
                <Table.Td style={{ wordBreak: 'break-word' }}>{r.message}</Table.Td>
              </Table.Tr>
            ))}
            {loaded && !items.length && <Table.Tr><Table.Td colSpan={5}><Text c="dimmed">{t('admin.errors.none')}</Text></Table.Td></Table.Tr>}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      {more && <Button variant="default" onClick={() => loadList(true)}>{t('admin.errors.more')}</Button>}
    </Stack>
  );
}
