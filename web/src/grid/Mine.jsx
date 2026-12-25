import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Group, Stack, Table, Text } from '@mantine/core';
import { api, appliedMinePath } from '../api.js';
import { EmptyHint } from './Guide.jsx';
import { emptyReason } from './mineReason.js';
import { isSecondMark } from './secondTeacher.js';
import { t } from '../T.jsx';
import { placeView } from '../../../shared/sheetCalc.js';

import { useOrgConfig } from '../orgConfig.js';
import { todayStr } from '../today.js';

const vNow = (x) => ({ 이름: x.name, 시작: x.starts_on ? t('grid.mine.since', { 날짜: x.starts_on }) + (x.ends_on ? t('grid.mine.until', { 날짜: x.ends_on }) : '') : '' }); // 문구-예외: 문구 변수 이름

const subLine = (x) => t('operations.mine_sub.line', { 날짜: x.on_date, 교시: x.period, 반: `${x.grade}-${x.class_no}`, 과목: x.subject || '', 이름: x.absent_name }); // 문구-예외: 문구 변수 이름
const ymd = (d) => todayStr(d);
// 보고 있는 주(off=0 이번 주 · 1 다음 주 · -1 지난 주)의 월요일부터 일요일 날짜
const weekOf = (off) => { const n = new Date(); const mon = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7) + off * 7); const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6); return { from: ymd(mon), to: ymd(sun), mon }; };
// 그 주 중 요일 w(1=월)의 날짜
const dateOfWeekday = (mon, w) => ymd(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + (w - 1)));

// 교직원 「내 시간표」 — 내 칸만 모아 요일×교시로
export default function Mine({ P }) {
  const DAYS = useOrgConfig(P).weekdays;
  const [data, setData] = useState(null);
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [off, setOff] = useState(0); // 보는 주: 0 이번 주 · 다른 주로 넘기면 그 주의 보결과 그 주에 적용 중인 확정본
  const [tick, setTick] = useState(0); // 「다시 불러오기」를 누를 때마다 올라 불러오기를 다시 건다
  const [listFailed, setListFailed] = useState(false);
  const wk = weekOf(off);

  // 보는 주에 적용 중인 확정본의 내 칸(적용 시작일이 아직 안 온 확정본은 서버가 걸러 준다)
  useEffect(() => {
    let live = true; // 주를 빨리 넘길 때 늦게 온 옛 응답을 버린다
    api('GET', appliedMinePath(P, { from: wk.from, to: wk.to, date: off ? wk.from : undefined })).then((d) => { if (live) { setError(''); setData(d); } })
      .catch((e) => { if (live) { setData(null); setError(e.message); } }); // 낡은 주 칸이 새 주 아래 남지 않게 비운다
    return () => { live = false; };
  }, [P, wk.from, wk.to, off, tick]);
  useEffect(() => { api('GET', `${P}/timetables`).then((l) => { setList(l); setListFailed(false); }).catch(() => { setList([]); setListFailed(true); }); }, [P, tick]);

  const retry = <Button variant="default" size="xs" onClick={() => setTick(tick + 1)}>{t('grid.mine.reload')}</Button>;
  const weekNav = (
    <Group gap="xs">
      <Button variant="default" size="xs" onClick={() => setOff(off - 1)}>{t('grid.mine.prev_week')}</Button>
      <Text size="sm">{t('grid.mine.week_range', { 시작: wk.from, 끝: wk.to })}</Text>
      <Button variant="default" size="xs" onClick={() => setOff(off + 1)}>{t('grid.mine.next_week')}</Button>
      {off !== 0 && <Button variant="subtle" size="xs" onClick={() => setOff(0)}>{t('grid.mine.this_week')}</Button>}
    </Group>
  );
  if (!data && error) return <Stack><Alert color="red">{error}</Alert><Group gap="xs">{retry}{weekNav}</Group></Stack>; // 오류여도 주 넘기기는 남긴다
  if (!data) return null;
  const cells = data?.cells || [];
  const max = Math.max(5, ...cells.map((c) => c.period), ...(data.substitutes || []).map((x) => x.period));
  const at = (w, p) => cells.filter((c) => c.weekday === w && c.period === p);
  const subs = data.substitutes || [];
  const subAt = (w, p) => subs.filter((x) => x.on_date === dateOfWeekday(wk.mon, w) && x.period === p); // 보는 주 그 요일·교시에 맡은 보결
  return (
    <Stack>
      <Group className="no-print" align="end" justify="space-between">
        <Text size="sm" c="dimmed">{data.timetable ? t(off ? 'grid.mine.that_week' : 'grid.mine.now', vNow(data.timetable)) : t('grid.mine.none')}</Text>
        <Group gap="xs">
          {weekNav}
          <Button variant="default" onClick={() => window.print()}>{t('grid.mine.print')}</Button>
        </Group>
      </Group>
      {!cells.length && listFailed && <Alert color="red" data-testid="mine-list-fail">{t('grid.mine.list_fail')}<Group mt="xs">{retry}</Group></Alert>}
      {!cells.length && !listFailed && (() => { const r = emptyReason(data.timetable, list); return <EmptyHint title={r.title} body={r.body} />; })()}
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
                        {(() => { const pl = placeView(c.room, data.has_rooms || !!c.room); return pl && <Text size="xs" c={pl.special ? 'blue.8' : 'dimmed'} fw={pl.special ? 700 : 400} data-testid="cell-place">{pl.text}</Text>; })()}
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
