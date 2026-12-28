import { Table, Text } from '@mantine/core';
import { t } from '../T.jsx';
import { ownerGrid } from './owners.js';

// 격자 선생님별·특별실별 한 주(T-1827 · 읽기 전용 — 끌기는 뒤 판).
// 자리마다 칸을 여럿 쌓아 그리고, 서버 위반이 걸린 자리는 반별 표처럼 바탕색을 칠한다(합반은 서버가 위반으로 안 낸다).
// 표·칸 이름표(tt-grid · data-w · data-p · day-on/off)는 반별 표와 같게 두어 폰 요일 넘기기가 그대로 돈다.
export default function OwnerWeek({ d, view, owner, days, day }) {
  const rows = ownerGrid(d, view, owner.id, days.length);
  return (
    <Table withTableBorder withColumnBorders className="tt-grid" data-testid="owner-week" data-view={view}>
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={50}>{t('grid.cell.period')}</Table.Th>
          {days.map((x, i) => <Table.Th key={x} ta="center" className={i + 1 === day ? 'day-on' : 'day-off'}>{x}</Table.Th>)}
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {rows.map((row) => (
          <Table.Tr key={row.period}>
            <Table.Td ta="center" fw={600}>{row.period}</Table.Td>
            {row.slots.map((s) => {
              const v = s.hit;
              return (
                <Table.Td key={s.weekday} data-w={s.weekday} data-p={row.period} className={`${s.weekday === day ? 'day-on' : 'day-off'} ${v ? `cell-${v.color}` : ''}`}
                  style={{ background: v ? (v.color === 'red' ? 'var(--mantine-color-red-1)' : 'var(--mantine-color-yellow-1)') : undefined }}>
                  {s.cells.map((c) => <Text size="xs" key={c.classroom_id} c={v?.color === 'red' ? 'red' : undefined} style={{ whiteSpace: 'pre-line' }} data-testid="owner-cell">{c.text}</Text>)}
                  {v && <Text size="xs" c={v.color} fw={700}>{v.label}</Text>}
                </Table.Td>
              );
            })}
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
