// 최근 엑셀 반영 목록(T-1789) — 되돌리기 번호가 화면 기억에만 있어 파일을 다시 고르거나 한 번 더 반영하면 앞 반영을 못 되돌리던 것을,
// 서버의 최근 반영 목록(GET {P}/excel-batches?tid=… | ?table=…)에서 다시 집는다. 되돌리기 자체는 부르는 화면이 원래 길로 한다(onUndo).
// 명단 엑셀 · 시수표 올리기 · 시간표 격자 엑셀 셋이 같이 쓴다. 목록이 비면 아무것도 안 그린다.
import { useEffect, useState } from 'react';
import { Badge, Button, Group, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { useConfirm } from '../Confirm.jsx';
import { t } from '../T.jsx';

const when = (s) => new Date(s).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function RecentExcel({ P, query, stamp, busy, onUndo, testid = 'recent-excel' }) {
  const [rows, setRows] = useState([]);
  const [confirm, confirmBox] = useConfirm();
  const [mine, setMine] = useState(0);
  useEffect(() => {
    let live = true;
    api('GET', `${P}/excel-batches?${query}`).then((r) => { if (live) setRows(Array.isArray(r) ? r : []); }).catch(() => { if (live) setRows([]); });
    return () => { live = false; };
  }, [P, query, stamp, mine]);
  if (!rows.length) return null;
  const vars = (b) => ({ 시각: when(b.created_at), 이름: b.label, 건수: b.count }); // 문구-예외: 문구 변수 이름
  const undo = async (b) => {
    if (!(await confirm(t('school.excel_recent.ask', vars(b))))) return;
    await onUndo(b.id);
    setMine((n) => n + 1);
  };
  return (
    <Stack gap={2} data-testid={testid}>
      {confirmBox}
      <Text size="xs" fw={700} c="dimmed">{t('school.excel_recent.title')}</Text>
      {rows.map((b) => (
        <Group key={b.id} gap="xs" wrap="nowrap">
          <Text size="xs" style={{ flex: 1 }}>{t('school.excel_recent.line', vars(b))}{b.created_by_name ? t('school.excel_recent.by', { 사람: b.created_by_name }) : ''}</Text>
          {b.restored_at
            ? <Badge size="xs" color="gray" variant="light">{t('school.excel_recent.undone')}</Badge>
            : <Button size="compact-xs" variant="subtle" color="orange" disabled={busy} onClick={() => undo(b)} data-testid={`${testid}-undo`}>{t('school.excel_recent.undo')}</Button>}
        </Group>
      ))}
    </Stack>
  );
}
