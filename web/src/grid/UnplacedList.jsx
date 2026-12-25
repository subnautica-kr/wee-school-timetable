import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Group, Stack, Table, Text, UnstyledButton } from '@mantine/core';
import { api } from '../api.js';
import T, { t } from '../T.jsx';
import { findById } from './pick.js';
import { unplacedRows } from './unplaced.js';
import { teacherNames } from './secondTeacher.js';

const vHours = (n) => ({ 시수: n }); // 문구-예외: 문구 변수 이름
const vCount = (n) => ({ 개수: n }); // 문구-예외: 문구 변수 이름

// 격자 곁 「못 놓은 수업」 — 고른 시안의 gen_info 가 있고 남은 수업이 있을 때만 보인다. 줄을 누르면 그 반 격자로.
export default function UnplacedList({ P, tid, d, classId, onPick }) {
  const [info, setInfo] = useState(null);
  const [lines, setLines] = useState(null);
  const [open, setOpen] = useState(true);
  const [failed, setFailed] = useState(false);
  const [again, setAgain] = useState(0); // 「다시 불러오기」 횟수
  useEffect(() => {
    let off = false;
    setInfo(null); setLines(null); setFailed(false);
    api('GET', `${P}/timetables/${tid}/gen-info`).then((x) => { if (!off) setInfo(x); }).catch(() => { if (!off) setFailed(true); });
    api('GET', `${P}/loads`).then((x) => { if (!off) setLines(x?.lines || null); }).catch(() => { if (!off) setLines(null); }); // 시수표는 「낡았나」 판정용 곁자료 — 못 읽어도 낡음 표시로 그린다
    return () => { off = true; };
  }, [P, tid, again]);
  const rows = useMemo(() => unplacedRows(info?.unplaced, d.cells, lines, d.classrooms), [info, d.cells, lines, d.classrooms]);
  if (failed) return <Alert className="no-print" color="red" variant="light" p="xs" data-testid="unplaced-error"><Group gap="xs"><Text size="sm">{t('grid.unplaced.load_failed')}</Text><Button size="compact-xs" variant="default" data-testid="unplaced-retry" onClick={() => setAgain((n) => n + 1)}>{t('grid.unplaced.retry')}</Button></Group></Alert>;
  if (!rows.length) return null;
  const stale = rows.some((r) => r.stale);
  const nameOf = (list, id) => findById(list, id);
  return (
    <Alert className="no-print" color="red" variant="light" p="xs" data-testid="unplaced-list">
      <Group justify="space-between" mb={open ? 4 : 0}>
        <Group gap="xs"><Text size="sm" fw={700}><T k="grid.unplaced.title" /></Text><Badge color="red" size="sm">{t('grid.unplaced.count', vCount(rows.length))}</Badge></Group>
        <Button size="compact-xs" variant="subtle" onClick={() => setOpen(!open)}>{open ? t('grid.unplaced.fold') : t('grid.unplaced.unfold')}</Button>
      </Group>
      {open && (
        <Stack gap={4}>
          <Text size="xs" c="dimmed">{stale ? t('grid.unplaced.note_stale') : t('grid.unplaced.note')}</Text>
          <div style={{ maxHeight: 180, overflowY: 'auto' }}>
            <Table withRowBorders={false} verticalSpacing={2} horizontalSpacing="xs">
              <Table.Thead><Table.Tr><Table.Th>{t('grid.unplaced.col_class')}</Table.Th><Table.Th>{t('grid.unplaced.col_subject')}</Table.Th><Table.Th>{t('grid.unplaced.col_teacher')}</Table.Th><Table.Th>{t('grid.unplaced.col_hours')}</Table.Th></Table.Tr></Table.Thead>
              <Table.Tbody>
                {rows.map((r) => {
                  const k = nameOf(d.classrooms, r.classroom_id);
                  const s = nameOf(d.subjects, r.subject_id);
                  const who = teacherNames({ membership_id: r.membership_id, second_membership_id: r.second_membership_id }, d.teachers, d.inactive_teachers, t('grid.vacant.mark')).join(' · ');
                  return (
                    <Table.Tr key={r.key} data-testid="unplaced-row" title={t('grid.unplaced.go')} style={{ cursor: 'pointer', background: String(classId) === String(r.classroom_id) ? 'var(--mantine-color-red-1)' : undefined }} onClick={() => onPick(r.classroom_id)}>
                      <Table.Td><UnstyledButton data-testid="unplaced-go" aria-label={t('grid.unplaced.go')} onClick={(e) => { e.stopPropagation(); onPick(r.classroom_id); }} style={{ fontSize: 'inherit' }}>{k ? `${k.grade}-${k.class_no}` : ''}</UnstyledButton></Table.Td>
                      <Table.Td>{s?.name || ''}</Table.Td>
                      <Table.Td>{who}</Table.Td>
                      <Table.Td>{t('grid.unplaced.hours', vHours(r.hours))}</Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </div>
        </Stack>
      )}
    </Alert>
  );
}
