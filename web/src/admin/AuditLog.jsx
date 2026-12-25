import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Group, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../../../shared/text/index.js';
import { makeSeq } from '../board/staleSeq.js';
import { mergeAuditItems, auditResetOnTarget } from './smallScreenSync.js';
import { ACTION_LABEL as LABEL, TABLE_LABEL, summarizeChange } from '../../../shared/audit-labels.js';

const actionCode = (r) => t('admin.audit.action_code', { 동작: r.action }); // 문구-예외: 문구 변수 이름
const rowNo = (r) => t('admin.audit.row_no', { 번호: r.rowId }); // 문구-예외: 문구 변수 이름
const beforeText = (r) => t('admin.audit.before', { 값: JSON.stringify(r.before) }); // 문구-예외: 문구 변수 이름
const afterText = (r) => t('admin.audit.after', { 값: JSON.stringify(r.after) }); // 문구-예외: 문구 변수 이름
// 기록 탭 — 감사 로그(최근순). 기관 관리자는 orgId, 시스템 관리자는 기관을 골라서(orgId 없음).
export default function AuditLog({ orgId }) {
  const [orgs, setOrgs] = useState([]);
  const [pick, setPick] = useState(null);
  const [f, setF] = useState({ from: '', to: '', who: '', action: '' });
  const [items, setItems] = useState([]);
  const [next, setNext] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const lastQ = useRef('');
  const seq = useRef(makeSeq()); // 낡은 응답 버리기 — 학교를 바꾸면 앞 읽기 결과는 안 쓴다
  const target = orgId ?? pick;
  const base = orgId ? `/orgs/${orgId}/audit` : `/admin/orgs/${pick}/audit`;

  useEffect(() => { if (!orgId) api('GET', '/admin/orgs').then(setOrgs).catch((e) => setErr(e.message)); }, [orgId]);

  const qs = () => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
    return p.toString();
  };
  // 「더 보기」는 마지막 「찾기」 때 조건(lastQ)으로 잇는다 — 그 사이 칸을 고쳐도 새 조건 줄이 섞이지 않는다. 요청 번호가 낡은 응답을 버린다.
  const load = async (more) => {
    const k = seq.current.next();
    setBusy(true); setErr('');
    try {
      const q = more ? lastQ.current : qs();
      const r = await api('GET', `${base}?${q}${more && next ? `${q ? '&' : ''}before=${encodeURIComponent(next)}` : ''}`);
      if (!seq.current.isLatest(k)) return;
      if (!more) lastQ.current = q;
      setItems(mergeAuditItems(more, items, r.items));
      setNext(r.more ? r.next : null);
    } catch (e) { if (seq.current.isLatest(k)) setErr(e.message); } finally { if (seq.current.isLatest(k)) setBusy(false); }
  };
  useEffect(() => {
    const z = auditResetOnTarget(target);
    setItems(z.items); setNext(z.next);
    if (z.reload) load(false); else { seq.current.next(); setBusy(false); }
  }, [target]);

  const target_ = (r) => {
    const { text, raw: rawAny } = summarizeChange(r.before, r.after);
    return (
      <>
        {TABLE_LABEL[r.table] ?? r.table ?? ''} <Text span size="xs" c="dimmed">{text}</Text>
        <details>
          <summary style={{ cursor: 'pointer', fontSize: 12, color: 'var(--mantine-color-dimmed)' }}>{t('admin.audit.detail')}</summary>
          <Text size="xs" c="dimmed">{actionCode(r)}{r.rowId ? rowNo(r) : ''}</Text>
          {rawAny && <Text size="xs" c="dimmed" style={{ wordBreak: 'break-all' }}>{[r.before && beforeText(r), r.after && afterText(r)].filter(Boolean).join(' ')}</Text>}
        </details>
      </>
    );
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });

  return (
    <Stack>
      {err && <Alert color="red">{err}</Alert>}
      {!orgId && <Select label={t('admin.audit.org')} data={orgs.map((o) => ({ value: String(o.id), label: o.name }))} value={pick} onChange={setPick} searchable />}
      <form onSubmit={(e) => { e.preventDefault(); if (target) load(false); }}>
        <Group align="flex-end">
          <TextInput type="date" label={t('admin.audit.from')} value={f.from} onChange={set('from')} />
          <TextInput type="date" label={t('admin.audit.to')} value={f.to} onChange={set('to')} />
          <TextInput label={t('admin.audit.who_label')} value={f.who} onChange={set('who')} w={140} />
          <TextInput label={t('admin.audit.action_label')} placeholder={t('admin.audit.action_ph')} description={t('admin.audit.action_hint')} value={f.action} onChange={set('action')} w={160} />
          <Button type="submit" disabled={!target || busy}>{t('admin.audit.find')}</Button>
        </Group>
      </form>
      <Table.ScrollContainer minWidth={0} type="native">
        <Table striped className="card-table">
          <Table.Thead><Table.Tr><Table.Th>{t('admin.audit.col_time')}</Table.Th><Table.Th>{t('admin.audit.col_who')}</Table.Th><Table.Th>{t('admin.audit.col_what')}</Table.Th><Table.Th>{t('admin.audit.col_target')}</Table.Th></Table.Tr></Table.Thead>
          <Table.Tbody>
            {items.map((r) => (
              <Table.Tr key={r.id}>
                <Table.Td>{new Date(r.at).toLocaleString('ko-KR')}</Table.Td>
                <Table.Td>{r.who ?? '-'}</Table.Td>
                <Table.Td>{LABEL[r.action] ?? t('admin.audit.unknown_action')}</Table.Td>
                <Table.Td>{target_(r)}</Table.Td>
              </Table.Tr>
            ))}
            {target && !items.length && <Table.Tr><Table.Td colSpan={4}><Text c="dimmed">{t('admin.audit.none')}</Text></Table.Td></Table.Tr>}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      {next && <Button variant="default" onClick={() => load(true)} disabled={busy}>{t('admin.audit.more')}</Button>}
    </Stack>
  );
}
