import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Anchor, Button, Checkbox, Collapse, Group, SegmentedControl, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { todayStr } from '../today.js';
import { periodRange, recordQuery } from './subRecordLogic.js';

const CANCELED = '취소'; // 문구-예외: 저장 값
const failText = (msg) => t('operations.sub_rec.load_fail', { 내용: msg }); // 문구-예외: 문구 변수 이름
const saveFailText = (msg) => t('operations.sub_rec.save_fail', { 내용: msg }); // 문구-예외: 문구 변수 이름
const countText = (n) => t('operations.sub_rec.count', { 줄수: n }); // 문구-예외: 문구 변수 이름

// 보결 「기록」 탭(관리자) — 기간으로 본 표 · 입력함 표시 · 엑셀. 줄 만들기는 서버 한 곳이라 화면과 엑셀의 줄 수가 같다
export default function SubRecord({ P }) {
  const [kind, setKind] = useState('this'); // this · last · custom
  const [custom, setCustom] = useState({ from: todayStr(), to: todayStr() });
  const [who, setWho] = useState(null);
  const [hideEntered, setHideEntered] = useState(false);
  const [open, setOpen] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [more, setMore] = useState(false); // 접힌 체크 둘
  const [people, setPeople] = useState([]);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const range = useMemo(() => periodRange(kind, todayStr(), custom), [kind, custom]);
  const query = recordQuery({ ...range, open, cancelled, hideEntered, who });

  useEffect(() => { api('GET', `${P}/specialists`).then((r) => setPeople(r.map((x) => x.name))).catch(() => setPeople([])); }, [P]);
  const load = useCallback(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(range.from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(range.to || '')) { setRows([]); return Promise.resolve(); }
    setErr('');
    return api('GET', `${P}/substitutes/record?${query}`).then((r) => setRows(r.rows)).catch((e) => { setRows([]); setErr(failText(e.message)); }); // 실패를 빈 표로 삼키지 않는다
  }, [P, query, range.from, range.to]);
  useEffect(() => { setRows(null); load(); }, [load]);

  const names = useMemo(() => [...new Set([...people, ...(rows || []).flatMap((x) => [x.absent_name, x.taken_name]).filter(Boolean)])].sort(), [people, rows]);
  const toggle = async (x) => {
    setErr('');
    try { await api('POST', `${P}/substitutes/${x.id}/entered`, { on: !x.entered }); } catch (e) { setErr(saveFailText(e.message)); }
    load();
  };

  return (
    <Stack gap="sm" data-testid="sub-record">
      <SegmentedControl size="xs" value={kind} onChange={setKind} aria-label={t('operations.sub_rec.period_label')}
        data={[{ value: 'this', label: t('operations.sub_rec.period_this') }, { value: 'last', label: t('operations.sub_rec.period_last') }, { value: 'custom', label: t('operations.sub_rec.period_custom') }]} />
      {kind === 'custom' && (
        <Group gap="xs" grow>
          <TextInput type="date" label={t('operations.sub_rec.from_label')} value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
          <TextInput type="date" label={t('operations.sub_rec.to_label')} value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
        </Group>
      )}
      <Select label={t('operations.sub_rec.who_label')} placeholder={t('operations.sub_rec.who_ph')} clearable searchable data={names} value={who} onChange={setWho} />
      <Checkbox label={t('operations.sub_rec.hide_entered')} checked={hideEntered} onChange={(e) => setHideEntered(e.currentTarget.checked)} />
      <Button size="compact-xs" variant="subtle" w="fit-content" onClick={() => setMore(!more)}>{t(more ? 'operations.sub_rec.more_hide' : 'operations.sub_rec.more_show')}</Button>
      <Collapse in={more} transitionDuration={0}>
        <Stack gap={4}>
          <Checkbox size="xs" label={t('operations.sub_rec.more_open')} checked={open} onChange={(e) => setOpen(e.currentTarget.checked)} />
          <Checkbox size="xs" label={t('operations.sub_rec.more_cancelled')} checked={cancelled} onChange={(e) => setCancelled(e.currentTarget.checked)} />
        </Stack>
      </Collapse>
      <Group justify="space-between">
        <Text size="sm" c="dimmed">{rows ? countText(rows.length) : ''}</Text>
        <Anchor size="sm" href={`/api${P}/substitutes/record.xlsx?${query}`} download data-testid="sub-record-xlsx">{t('operations.sub_rec.download')}</Anchor>
      </Group>
      {err && <Alert color="red" data-testid="sub-record-fail">{err}</Alert>}
      {rows && rows.length === 0 && !err && <Text c="dimmed">{t('operations.sub_rec.none')}</Text>}
      {rows && rows.length > 0 && (
        <div style={{ overflowX: 'auto', maxWidth: '100%' }} data-testid="sub-record-scroll">
          <Table withTableBorder fz="sm" style={{ minWidth: 640 }}>
            <Table.Thead>
              <Table.Tr>
                {['date', 'period', 'grade', 'class', 'subject', 'absent', 'taken', 'kind', 'entered'].map((k) => <Table.Th key={k} style={{ whiteSpace: 'nowrap' }}>{t(`operations.sub_rec.th_${k}`)}</Table.Th>)}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((x) => (
                <Table.Tr key={x.id} opacity={x.status === CANCELED ? 0.5 : 1}>
                  <Table.Td style={{ whiteSpace: 'nowrap' }}>{x.on_date}</Table.Td>
                  <Table.Td>{x.period}</Table.Td>
                  <Table.Td>{x.grade}</Table.Td>
                  <Table.Td>{x.class_no}</Table.Td>
                  <Table.Td>{x.subject}</Table.Td>
                  <Table.Td>{x.absent_name}</Table.Td>
                  <Table.Td>{x.taken_name}</Table.Td>
                  <Table.Td>{x.reason_kind}</Table.Td>
                  <Table.Td>
                    <Button size="compact-xs" variant={x.entered ? 'filled' : 'default'} color="green" onClick={() => toggle(x)} aria-pressed={!!x.entered}>
                      {t(x.entered ? 'operations.sub_rec.entered_on' : 'operations.sub_rec.entered_off')}
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </div>
      )}
    </Stack>
  );
}
