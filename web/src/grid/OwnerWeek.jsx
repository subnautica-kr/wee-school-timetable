import { Table, Text } from '@mantine/core';
import { t } from '../T.jsx';
import { ownerGrid } from './owners.js';
import { spotOf, toneStyle, TONE_TEXT, PREVIEW_HOST, PREVIEW_STYLE } from './dragState.js';

// 격자 선생님별·특별실별 한 주(T-1827).
// 자리마다 칸을 여럿 쌓아 그리고, 서버 위반이 걸린 자리는 반별 표처럼 바탕색을 칠한다(합반은 서버가 위반으로 안 낸다).
// 표·칸 이름표(tt-grid · data-w · data-p · day-on/off)는 반별 표와 같게 두어 폰 요일 넘기기·끌기 좌표 찾기가 그대로 돈다.
// edit 를 받으면(선생님별 · 관리자 — T-1852) 칸 덩이를 끌고 누른다. 끄는 동안 전 칸을 미리 색칠하고, 놓을 자리엔 판정 글자를 단다.
//   edit = { drag, over, preview(w, p) → 판정|null, tip(판정) → 글자, start(칸 자리), open(칸 자리), moved(ref) }
// 끌기 상태·놓기·저장은 Grid 의 반별과 같은 줄(drag → drop → swapCells → write)을 탄다. 특별실별은 edit 없이 읽기 전용.
export default function OwnerWeek({ d, view, owner, days, day, edit }) {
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
              const pv = edit?.drag ? edit.preview(s.weekday, row.period) : null; // 전 칸 미리 색칠
              const here = pv && edit.over && edit.over.weekday === s.weekday && edit.over.period === row.period;
              return (
                <Table.Td key={s.weekday} data-w={s.weekday} data-p={row.period} className={`${s.weekday === day ? 'day-on' : 'day-off'} ${v ? `cell-${v.color}` : ''}`}
                  data-tone={pv ? pv.tone : undefined}
                  style={{ background: v ? (v.color === 'red' ? 'var(--mantine-color-red-1)' : 'var(--mantine-color-yellow-1)') : undefined, ...(toneStyle(pv) || {}), ...(here ? PREVIEW_HOST : {}) }}>
                  {s.cells.map((c) => {
                    const at = spotOf(c.classroom_id, s.weekday, row.period);
                    return (
                      <Text size="xs" key={c.classroom_id} c={v?.color === 'red' ? 'red' : undefined} data-testid="owner-cell"
                        style={{ whiteSpace: 'pre-line', ...(edit ? { cursor: 'pointer', touchAction: edit.drag ? 'none' : 'pan-y', userSelect: 'none' } : {}) }}
                        {...(edit ? {
                          'data-drag': 1,
                          onPointerDown: (e) => { edit.moved.current = false; if (e.button === 0) edit.start(at); },
                          onClick: () => { if (edit.moved.current) { edit.moved.current = false; return; } edit.open(at); },
                        } : {})}>{c.text}</Text>
                    );
                  })}
                  {v && <Text size="xs" c={v.color} fw={700}>{v.label}</Text>}
                  {here && <Text size="xs" fw={700} c={TONE_TEXT[pv.tone]} data-testid="drag-preview" title={edit.tip(pv)} style={PREVIEW_STYLE}>{edit.tip(pv)}</Text>}
                </Table.Td>
              );
            })}
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
