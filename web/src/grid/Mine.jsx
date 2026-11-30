import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Group, Stack, Table, Text } from '@mantine/core';
import { api, appliedMinePath } from '../api.js';
import { EmptyHint } from './Guide.jsx';
import { emptyReason } from './mineReason.js';
import { isSecondMark } from './secondTeacher.js';
import { t } from '../T.jsx';

import { useOrgConfig } from '../orgConfig.js';
import { todayStr } from '../today.js';

const vNow = (x) => ({ 이름: x.name, 시작: x.starts_on ? t('grid.mine.since', { 날짜: x.starts_on }) : '' }); // 문구-예외: 문구 변수 이름

const subLine = (x) => t('operations.mine_sub.line', { 날짜: x.on_date, 교시: x.period, 반: `${x.grade}-${x.class_no}`, 과목: x.subject || '', 이름: x.absent_name }); // 문구-예외: 문구 변수 이름
const ymd = (d) => todayStr(d);
// 이번 주(월~일) 중 요일 w(1=월)의 날짜
const dateOfWeekday = (w) => { const n = new Date(); const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7) + (w - 1)); return ymd(d); };

// 교직원 「내 시간표」 — 내 칸만 모아 요일×교시로
export default function Mine({ P }) {
  const DAYS = useOrgConfig(P).weekdays;
  const [data, setData] = useState(null);
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  // 오늘 적용 중인 확정본의 내 칸(적용 시작일이 아직 안 온 확정본은 서버가 걸러 준다)
  useEffect(() => {
    api('GET', appliedMinePath(P)).then(setData).catch((e) => setError(e.message));
    api('GET', `${P}/timetables`).then(setList).catch(() => setList([]));
  }, [P]);

  if (error) return <Alert color="red">{error}</Alert>;
  if (!data) return null;
  const cells = data?.cells || [];
  const max = Math.max(5, ...cells.map((c) => c.period));
  const at = (w, p) => cells.filter((c) => c.weekday === w && c.period === p);
  const subs = data.substitutes || [];
  const subAt = (w, p) => subs.filter((x) => x.on_date === dateOfWeekday(w) && x.period === p); // 이번 주 그 요일·교시에 맡은 보결
  return (
    <Stack>
      <Group className="no-print" align="end" justify="space-between">
        <Text size="sm" c="dimmed">{data.timetable ? t('grid.mine.now', vNow(data.timetable)) : t('grid.mine.none')}</Text>
        <Button variant="default" onClick={() => window.print()}>{t('grid.mine.print')}</Button>
      </Group>
      {!cells.length && (() => { const r = emptyReason(data.timetable, list); return <EmptyHint title={r.title} body={r.body} />; })()}
      <div className="grid-scroll">
        <Table withTableBorder withColumnBorders className="tt-grid">
          <Table.Thead><Table.Tr><Table.Th w={50}>{t('grid.cell.period')}</Table.Th>{DAYS.map((x) => <Table.Th key={x} ta="center">{x}</Table.Th>)}</Table.Tr></Table.Thead>
          <Table.Tbody>
            {Array.from({ length: max }, (_, i) => i + 1).map((p) => (
              <Table.Tr key={p}>
                <Table.Td ta="center" fw={600}>{p}</Table.Td>
                {DAYS.map((_x, wi) => (
                  <Table.Td key={wi} >
                    {at(wi + 1, p).map((c) => (
                      <div key={c.classroom_id}>
                        <Text size="sm" fw={600}>{c.grade}-{c.class_no} {c.subject || ''}{isSecondMark(c) && <Badge size="xs" variant="light" ml={4}>{t('grid.mine.second')}</Badge>}</Text>
                        {c.room && <Text size="xs" c="dimmed">{c.room}</Text>}
                      </div>
                    ))}
                    {subAt(wi + 1, p).map((x) => (
                      <div key={`s${x.id}`}>
                        <Text size="sm" fw={600}><Badge size="xs" color="orange" mr={4}>{t('operations.mine_sub.badge')}</Badge>{x.grade}-{x.class_no} {x.subject || ''}</Text>
                      </div>
                    ))}
                  </Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </div>
      {subs.length > 0 && (
        <Stack gap={2}>
          <Text size="sm" fw={600}>{t('operations.mine_sub.title')}</Text>
          {subs.map((x) => <Text key={x.id} size="sm">{subLine(x)}</Text>)}
        </Stack>
      )}
    </Stack>
  );
}
