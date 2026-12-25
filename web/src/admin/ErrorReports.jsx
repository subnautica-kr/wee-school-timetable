import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Checkbox, Code, Group, Select, Stack, Table, Text, TextInput } from '@mantine/core';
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
  const [busy, setBusy] = useState(false); // 목록 불러오는 중 — 「더 보기」 잠금(T-1783)
  const [listFailed, setListFailed] = useState(false);
  const [opening, setOpening] = useState(null); // 여는 중인 번호
  const [screen, setScreen] = useState(null); // 거름 — 화면
  const [days, setDays] = useState(null); // 거름 — 기간(일)
  const [showHandled, setShowHandled] = useState(false); // 처리한 것도 보기(T-1788)
  const [screens, setScreens] = useState([]);
  const listSeq = useRef(0); // 늦게 온 옛 응답 버림
  const openSeq = useRef(0);

  const loadList = async (add) => {
    if (add && busy) return;
    const seq = ++listSeq.current;
    setErr(''); setBusy(true); setListFailed(false);
    try {
      const q = new URLSearchParams();
      if (add && items.length) q.set('before', items[items.length - 1].id);
      if (screen) q.set('screen', screen);
      if (days) q.set('days', days);
      if (showHandled) q.set('handled', '1');
      const qs = q.toString();
      const r = await api('GET', `/admin/error-reports${qs ? `?${qs}` : ''}`);
      if (seq !== listSeq.current) return;
      setItems((cur) => (add ? [...cur, ...r.items.filter((x) => !cur.some((c) => c.id === x.id))] : r.items));
      setMore(!!r.more);
      if (r.screens) setScreens(r.screens);
      setLoaded(true);
    } catch (e) { if (seq === listSeq.current) { setErr(e.message); setListFailed(true); } }
    finally { if (seq === listSeq.current) setBusy(false); }
  };
  useEffect(() => { loadList(false); }, [screen, days, showHandled]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = async (id) => {
    setErr('');
    const v = String(id).trim();
    if (!/^\d{1,15}$/.test(v)) { setErr(t('admin.errors.bad_no')); return; }
    const seq = ++openSeq.current;
    setOpening(v);
    try { const r = await api('GET', `/admin/error-reports?id=${v}`); if (seq === openSeq.current) setOne(r); }
    catch (e) { if (seq === openSeq.current) { setOne(null); setErr(e.status === 404 ? t('admin.errors.none_one') : e.message); } }
    finally { if (seq === openSeq.current) setOpening(null); }
  };
  const mark = async (id, handled) => {
    setErr('');
    try {
      const r = await api('POST', `/admin/error-reports/${id}/handled`, { handled });
      setItems((cur) => (showHandled ? cur.map((x) => (x.id === id ? { ...x, handledAt: r.handledAt } : x)) : cur.filter((x) => x.id !== id || !handled)));
      setOne((cur) => (cur && cur.id === id ? { ...cur, handledAt: r.handledAt } : cur));
    } catch (e) { setErr(e.message); }
  };
  const filtered = !!(screen || days);

  if (one) {
    return (
      <Stack>
        <Group><Button variant="default" onClick={() => setOne(null)}>{t('admin.errors.back')}</Button></Group>
        <Field label={t('admin.errors.col_no')}><Text>{one.id}</Text></Field>
        <Group>
          <Button size="xs" variant="default" onClick={() => mark(one.id, !one.handledAt)}>{t(one.handledAt ? 'admin.errors.unmark_handled' : 'admin.errors.mark_handled')}</Button>
          {one.handledAt && <Text size="sm" c="dimmed">{t('admin.errors.handled_on', { 때: when(one.handledAt) })}</Text>}
        </Group>
        <Field label={t('admin.errors.f_org')}><Text>{one.orgName ?? '-'}</Text></Field>
        <Field label={t('admin.errors.f_time')}><Text>{when(one.createdAt)}</Text></Field>
        <Field label={t('admin.errors.f_screen')}><Text>{one.screen || '-'}</Text></Field>
        <Field label={t('admin.errors.f_version')}><Text>{one.version || '-'}</Text></Field>
        {one.boardPostId != null && <Field label={t('admin.errors.f_post')}><Text>{one.boardPostTitle ? `#${one.boardPostId} ${one.boardPostTitle}` : one.boardPostId}</Text></Field>}
        <Field label={t('admin.errors.f_message')}><Text style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{one.message}</Text></Field>
        <Field label={t('admin.errors.f_stack')}><Code block>{one.stack || '-'}</Code></Field>
        <Field label={t('admin.errors.f_recent')}><Code block>{(one.recent ?? []).join('\n') || '-'}</Code></Field>
        <Field label={t('admin.errors.f_ua')}><Text size="xs" style={{ wordBreak: 'break-all' }}>{one.ua || '-'}</Text></Field>
      </Stack>
    );
  }

  return (
    <Stack>
      {err && <Alert color="red">{err}{listFailed && <Group mt="xs"><Button size="xs" variant="default" onClick={() => loadList(false)} loading={busy}>{t('admin.errors.retry')}</Button></Group>}</Alert>}
      <form onSubmit={(e) => { e.preventDefault(); open(no); }}>
        <Group align="flex-end">
          <TextInput label={t('admin.errors.no_label')} placeholder={t('admin.errors.no_ph')} value={no} onChange={(e) => setNo(e.currentTarget.value)} w={160} maxLength={15} />
          <Button type="submit" disabled={!no.trim()} loading={opening != null && opening === no.trim()}>{t('admin.errors.open')}</Button>
        </Group>
      </form>
      <Group justify="space-between" align="flex-end">
        <Text fw={600}>{t('admin.errors.recent')}</Text>
        <Group gap="xs">
          <Select aria-label={t('admin.errors.col_screen')} placeholder={t('admin.errors.f_screen_all')} data={screens} value={screen} onChange={setScreen} clearable searchable w={180} />
          <Select aria-label={t('admin.errors.f_days')} data={[['', 'days_all'], ['1', 'days_1'], ['7', 'days_7'], ['30', 'days_30']].map(([value, k]) => ({ value, label: t(`admin.errors.${k}`) }))} value={days ?? ''} onChange={(v) => setDays(v || null)} allowDeselect={false} w={110} />
        </Group>
      </Group>
      <Checkbox label={t('admin.errors.show_handled')} checked={showHandled} onChange={(e) => setShowHandled(e.currentTarget.checked)} />
      <Table.ScrollContainer minWidth={0} type="native">
        <Table striped highlightOnHover className="card-table">
          <Table.Thead><Table.Tr><Table.Th>{t('admin.errors.col_no')}</Table.Th><Table.Th>{t('admin.errors.col_time')}</Table.Th><Table.Th>{t('admin.errors.col_org')}</Table.Th><Table.Th>{t('admin.errors.col_screen')}</Table.Th><Table.Th>{t('admin.errors.col_message')}</Table.Th><Table.Th>{t('admin.errors.col_handled')}</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {items.map((r) => (
              <Table.Tr key={r.id} onClick={() => open(r.id)} style={{ cursor: 'pointer' }}>
                <Table.Td><Button variant="subtle" size="compact-sm" onClick={(e) => { e.stopPropagation(); open(r.id); }} loading={opening === String(r.id)}>{r.id}</Button></Table.Td>
                <Table.Td>{when(r.createdAt)}</Table.Td>
                <Table.Td>{r.orgName ?? '-'}</Table.Td>
                <Table.Td>{r.screen || '-'}</Table.Td>
                <Table.Td style={{ wordBreak: 'break-word' }}>{r.message}</Table.Td>
                <Table.Td onClick={(e) => e.stopPropagation()}>
                  <Button size="compact-xs" variant="default" onClick={() => mark(r.id, !r.handledAt)}>{t(r.handledAt ? 'admin.errors.unmark_handled' : 'admin.errors.mark_handled')}</Button>
                </Table.Td>
              </Table.Tr>
            ))}
            {loaded && !items.length && <Table.Tr><Table.Td colSpan={6}><Text c="dimmed">{t(filtered ? 'admin.errors.none_filtered' : 'admin.errors.none')}</Text></Table.Td></Table.Tr>}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      {more && <Button variant="default" onClick={() => loadList(true)} loading={busy} disabled={busy}>{t('admin.errors.more')}</Button>}
    </Stack>
  );
}
