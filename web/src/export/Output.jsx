import { useEffect, useState } from 'react';
import { Alert, Badge, Button, ColorInput, Group, NumberInput, Select, Stack, Table, Tabs, Text, TextInput } from '@mantine/core';
import { api } from '../api.js';
import { useTabRoute } from '../tabRoute.js';
import { useOrgConfig } from '../orgConfig.js';
import { t, valueName } from '../T.jsx';
import { OUT_TAB_FEATURE, visibleTabs } from '../features.js';
import SetupLink from '../school/SetupLink.jsx';
import { PickFile } from '../school/SchoolSetup.jsx';

// 출력 — 내려받기(PDF·엑셀·HWPX) · 급식 벽시계 · 반 비교 · 담임 과목 올리기
export default function Output({ P, admin, onGoSetup }) {
  // 출력(output)과 담임 과목 올리기(import)는 스위치가 따로다. 꺼진 탭은 숨기고 첫 탭은 켜진 첫째.
  const on = visibleTabs(OUT_TAB_FEATURE, useOrgConfig(P).features, ['down', 'lunch', 'cmp', ...(admin ? ['homeroom'] : [])]);
  const has = (tab) => on.includes(tab);
  const [tab, setTab] = useTabRoute(['out'], on, on[0]); // 보던 탭은 주소 해시에 — #/out/lunch
  return (
    <Tabs value={tab} onChange={setTab} keepMounted={false} variant="pills">
      <Tabs.List mb="md">
        {has('down') && <Tabs.Tab value="down">{t('output.screen_tabs.down')}</Tabs.Tab>}
        {has('lunch') && <Tabs.Tab value="lunch">{t('output.screen_tabs.lunch')}</Tabs.Tab>}
        {has('cmp') && <Tabs.Tab value="cmp">{t('output.screen_tabs.cmp')}</Tabs.Tab>}
        {has('homeroom') && <Tabs.Tab value="homeroom">{t('output.screen_tabs.homeroom')}</Tabs.Tab>}
      </Tabs.List>
      {has('down') && <Tabs.Panel value="down"><Download P={P} admin={admin} /></Tabs.Panel>}
      {has('lunch') && <Tabs.Panel value="lunch"><LunchClock P={P} /></Tabs.Panel>}
      {has('cmp') && <Tabs.Panel value="cmp"><Compare P={P} /></Tabs.Panel>}
      {has('homeroom') && <Tabs.Panel value="homeroom"><HomeroomUpload P={P} onGoSetup={onGoSetup} /></Tabs.Panel>}
    </Tabs>
  );
}

const statusOf = (x) => valueName('timetable.status', x.status);
const targetName = (x) => t('output.screen_down.target_line', { 이름: x.name, 상태: statusOf(x) }); // 문구-예외: 문구 변수 이름
const ymd = (v) => String(v).slice(0, 10);
const targetFrom = (x) => t('output.screen_down.target_from', { 날짜: ymd(x.starts_on) }) + (x.ends_on ? t('output.screen_down.target_until', { 날짜: ymd(x.ends_on) }) : ''); // 문구-예외: 문구 변수 이름
const barText = (s) => t('output.screen_lunch.bar', { 교대: s.shift, 학년: s.grades.join('·') }); // 문구-예외: 문구 변수 이름
const commaJoin = (a) => a.join(', ');
const gradesCell = (s) => t('output.screen_lunch.grades_cell', { 학년: commaJoin(s.grades) }); // 문구-예외: 문구 변수 이름
const noLunchText = (g) => t('output.screen_lunch.no_lunch', { 학년: commaJoin(g) }); // 문구-예외: 문구 변수 이름
const className = (c) => t('output.screen_compare.class_name', { 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름
const appliedText = (r) => t('output.screen_homeroom.applied', { 줄: r.applied }); // 문구-예외: 문구 변수 이름
const skippedText = (r) => t('output.screen_homeroom.skipped', { 줄: r.skipped }); // 문구-예외: 문구 변수 이름
const readText = (n) => t('output.screen_homeroom.read', { 수: n }); // 문구-예외: 문구 변수 이름
const unreadText = (n) => t('output.screen_homeroom.unread', { 수: n }); // 문구-예외: 문구 변수 이름
const applyText = (n) => t('output.screen_homeroom.apply', { 수: n }); // 문구-예외: 문구 변수 이름

// 시간표 고르기 — 확정본이 먼저, 시안도 된다
function useTargets(P) {
  const [list, setList] = useState(null);
  const [tid, setTid] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('GET', `${P}/export/targets`).then((r) => { setList(r); setTid(r[0]?.id ?? null); }).catch((e) => setError(e.message)); }, [P]);
  const picker = list && (
    <Select label={t('output.screen_down.picker_label')} w={300} allowDeselect={false} value={tid ? String(tid) : null} onChange={setTid}
      data={list.map((x) => ({ value: String(x.id), label: `${targetName(x)}${x.starts_on ? targetFrom(x) : ''}` }))} />
  );
  return { list, tid, picker, error };
}

async function download(path, fallback) {
  const res = await fetch(`/api${path}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('output.screen_down.fail'));
  const m = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get('content-disposition') || '');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await res.blob());
  a.download = m ? decodeURIComponent(m[1]) : fallback;
  a.click();
  URL.revokeObjectURL(a.href);
}

function Download({ P, admin }) {
  const { list, tid, picker, error } = useTargets(P);
  const [view, setView] = useState('class');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const go = async (fmt) => {
    setErr(''); setBusy(fmt);
    try { await download(`${P}/timetables/${tid}/export.${fmt}?view=${view}`, `timetable.${fmt}`); } catch (e) { setErr(e.message); }
    setBusy('');
  };
  if (error) return <Alert color="red">{error}</Alert>;
  if (!list) return null;
  if (!list.length) return <Text c="dimmed">{t('output.screen_down.empty')}</Text>;
  return (
    <Stack>
      {err && <Alert color="red">{err}</Alert>}
      <Group align="end">
        {picker}
        <Select label={t('output.screen_down.view_label')} w={160} allowDeselect={false} value={view} onChange={setView} data={[{ value: 'class', label: t('output.screen_down.view_class') }, { value: 'teacher', label: t('output.screen_down.view_teacher') }, { value: 'room', label: t('output.view.room') }]} />
      </Group>
      <Group>
        {['pdf', 'xlsx', 'hwpx'].map((f) => <Button key={f} loading={busy === f} disabled={!tid} onClick={() => go(f)}>{f === 'pdf' ? 'PDF' : f === 'xlsx' ? t('output.screen_down.btn_xlsx') : t('output.screen_down.btn_hwpx')}</Button>)}
      </Group>
      <Text size="sm" c="dimmed">{t('output.screen_down.color_note')}</Text>
      {admin && <Settings P={P} />}
    </Stack>
  );
}

function Settings({ P }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [failed, setFailed] = useState('');
  const [saving, setSaving] = useState(false);
  const [bad, setBad] = useState(false);
  useEffect(() => { api('GET', `${P}/export/settings`).then(setS).catch((e) => setFailed(e.message || ' ')); }, [P]);
  if (!s) return failed ? <Text size="sm" c="red" mt="md">{t('output.screen_setting.load_failed')} {failed.trim()}</Text> : null;
  const set = (k, v) => setS({ ...s, [k]: v });
  const words = (k) => <TextInput label={k === 'changcheNames' ? t('output.screen_setting.changche_words') : t('output.screen_setting.shade_words')} value={Array.isArray(s[k]) ? s[k].join(', ') : s[k]} onChange={(e) => set(k, e.currentTarget.value)} />;
  // 낱말 칸은 글자 그대로 두고 저장할 때만 쉼표로 쪼갠다(T-1774)
  const split = (v) => (Array.isArray(v) ? v : String(v).split(',').map((x) => x.trim()).filter(Boolean));
  const save = async () => {
    if (saving) return;
    setSaving(true); setMsg(''); setBad(false);
    try {
      setS(await api('PUT', `${P}/export/settings`, { ...s, changcheNames: split(s.changcheNames), shadeRoomKeywords: split(s.shadeRoomKeywords) }));
      setMsg(t('output.screen_setting.saved'));
    } catch (e) { setBad(true); setMsg(e.message); }
    setSaving(false);
  };
  return (
    <Stack gap="xs" mt="md">
      <Text fw={600}>{t('output.screen_setting.heading')}</Text>
      <Group align="end">
        <ColorInput label={t('output.screen_setting.changche')} w={130} value={s.changcheColor} onChange={(v) => set('changcheColor', v)} />
        <ColorInput label={t('output.screen_setting.specialist')} w={130} value={s.specialistColor} onChange={(v) => set('specialistColor', v)} />
        <ColorInput label={t('output.screen_setting.shade')} w={130} value={s.shadeColor} onChange={(v) => set('shadeColor', v)} />
        <NumberInput label={t('output.screen_setting.lunch_minutes')} w={130} min={10} max={120} value={s.lunchMinutes} onChange={(v) => set('lunchMinutes', Number(v) || 40)} />
      </Group>
      <Group align="end">{words('changcheNames')}{words('shadeRoomKeywords')}</Group>
      <Group>
        <Button variant="default" loading={saving} onClick={save}>{t('output.screen_setting.save')}</Button>
        {msg && <Text size="sm" c={bad ? 'red' : undefined}>{msg}</Text>}
      </Group>
    </Stack>
  );
}

const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

// 급식 3교대 벽시계 — 시계 눈금 위에 학년 막대. 같은 시각이면 같은 칸으로 보인다.
function LunchClock({ P }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('GET', `${P}/lunch-clock`).then(setD).catch((e) => setError(e.message)); }, [P]);
  if (error) return <Alert color="red">{error}</Alert>;
  if (!d) return null;
  if (!d.shifts.length) return <Text c="dimmed">{t('output.screen_lunch.empty')}</Text>;
  const from = Math.floor(Math.min(...d.shifts.map((x) => toMin(x.start))) / 30) * 30 - 30;
  const to = Math.ceil(Math.max(...d.shifts.map((x) => toMin(x.end))) / 30) * 30 + 30;
  const ticks = []; for (let m = from; m <= to; m += 30) ticks.push(m);
  const pct = (m) => `${((m - from) / (to - from)) * 100}%`;
  const label = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const colors = ['blue', 'teal', 'orange', 'grape', 'pink', 'gray'];
  return (
    <Stack>
      {d.notes.map((n) => <Alert key={n} color="yellow">{n}</Alert>)}
      <div style={{ position: 'relative', height: 40 + d.shifts.length * 34, borderLeft: '1px solid #bbb' }}>
        {ticks.map((tick) => (
          <div key={tick} style={{ position: 'absolute', left: pct(tick), top: 0, bottom: 0, borderLeft: '1px dashed #ddd' }}>
            <Text size="xs" c="dimmed" style={{ transform: 'translateX(-50%)' }}>{label(tick)}</Text>
          </div>
        ))}
        {d.shifts.map((s, i) => (
          <div key={s.shift} style={{ position: 'absolute', top: 28 + i * 34, left: pct(toMin(s.start)), width: `calc(${pct(toMin(s.end))} - ${pct(toMin(s.start))})`, height: 28, borderRadius: 6, background: `var(--mantine-color-${colors[i % colors.length]}-light)`, border: `1px solid var(--mantine-color-${colors[i % colors.length]}-4)`, padding: '3px 8px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            <Text size="sm" fw={600}>{barText(s)}</Text>
          </div>
        ))}
      </div>
      <Table withTableBorder>
        <Table.Thead><Table.Tr><Table.Th>{t('output.screen_lunch.th_shift')}</Table.Th><Table.Th>{t('output.screen_lunch.th_time')}</Table.Th><Table.Th>{t('output.screen_lunch.th_grade')}</Table.Th></Table.Tr></Table.Thead>
        <Table.Tbody>{d.shifts.map((s) => <Table.Tr key={s.shift}><Table.Td>{s.shift}</Table.Td><Table.Td>{s.start} ~ {s.end}</Table.Td><Table.Td>{gradesCell(s)}</Table.Td></Table.Tr>)}</Table.Tbody>
      </Table>
      {d.noLunch.length > 0 && <Text size="sm" c="dimmed">{noLunchText(d.noLunch)}</Text>}
    </Stack>
  );
}

// 창체·전담 글자색은 출력 설정(changcheColor·specialistColor)을 따르고, 없으면 지금 색
const colOf = (st) => ({ changche: st?.changcheColor || 'var(--mantine-color-blue-7)', specialist: st?.specialistColor || 'var(--mantine-color-red-7)' });

function Compare({ P }) {
  const { list, tid, picker, error } = useTargets(P);
  const [classes, setClasses] = useState([]);
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setD(null);
    if (!tid) return;
    api('GET', `${P}/timetables/${tid}`).then((r) => { setClasses(r.classrooms); setA(String(r.classrooms[0]?.id ?? '')); setB(String(r.classrooms[1]?.id ?? r.classrooms[0]?.id ?? '')); }).catch((e) => setErr(e.message));
  }, [P, tid]);
  useEffect(() => {
    setD(null);
    if (!tid || !a || !b) return;
    setErr('');
    api('GET', `${P}/timetables/${tid}/compare?a=${a}&b=${b}`).then(setD).catch((e) => setErr(e.message));
  }, [P, tid, a, b]);
  if (error) return <Alert color="red">{error}</Alert>;
  if (!list) return null;
  const opts = classes.map((c) => ({ value: String(c.id), label: className(c) }));
  return (
    <Stack>
      {err && <Alert color="red">{err}</Alert>}
      <Group align="end">{picker}<Select label={t('output.screen_compare.left')} w={140} data={opts} value={a} onChange={setA} allowDeselect={false} /><Select label={t('output.screen_compare.right')} w={140} data={opts} value={b} onChange={setB} allowDeselect={false} /></Group>
      {d && (
        <Group align="flex-start" grow wrap="wrap">
          {d.sheets.map((sh, i) => (
            <div key={i} style={{ minWidth: 300 }}>
              <Text fw={600} mb={4}>{sh.title}</Text>
              <Table withTableBorder withColumnBorders>
                <Table.Thead><Table.Tr>{sh.header.map((h, k) => <Table.Th key={k} ta="center">{h.text}</Table.Th>)}</Table.Tr></Table.Thead>
                <Table.Tbody>
                  {sh.rows.map((row, r) => (
                    <Table.Tr key={r}>
                      {row.map((c, k) => (
                        <Table.Td key={k} ta="center" style={{ color: colOf(d.settings)[c.kind], background: c.shade ? d.settings.shadeColor : undefined, whiteSpace: 'pre-line', fontSize: 12 }}>{c.text}</Table.Td>
                      ))}
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </div>
          ))}
        </Group>
      )}
    </Stack>
  );
}

// 담임 과목 취합본 올리기 — 읽은 줄은 초록, 못 읽은 줄은 빨강(거부 아님). 읽은 줄만 시수표에 넣는다.
function HomeroomUpload({ P, onGoSetup }) {
  const [pv, setPv] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [batch, setBatch] = useState(null); // 되돌리기 묶음 번호
  const [reading, setReading] = useState(false);
  const [applying, setApplying] = useState(false);
  async function pick(f) {
    setErr(''); setMsg(''); setBatch(null); setPv(null); setReading(true);
    try { setPv(await api('POST', `${P}/homeroom-subjects/preview`, f)); } catch (x) { setErr(x.message); }
    setReading(false);
  }
  async function apply() {
    if (applying || !pv) return;
    setApplying(true); setErr(''); setMsg('');
    try {
      const r = await api('POST', `${P}/homeroom-subjects/apply`, { rows: pv.rows.filter((x) => x.ok).map((x) => ({ classroom_id: x.classroom_id, subject_id: x.subject_id, hours: x.hours })) });
      setMsg(`${appliedText(r)}${r.skipped ? skippedText(r) : ''}${r.noHomeroom ? t('output.screen_homeroom.no_homeroom', { 수: r.noHomeroom }) : ''}`); setBatch(r.batchId || null); setPv(null);
    } catch (x) { setErr(x.message); }
    setApplying(false);
  }
  async function undo() {
    try { const u = await api('POST', `${P}/school-setup/undo`, { batchId: batch }); setBatch(null); setMsg([t('school.wizard_msg.undone'), u?.notice].filter(Boolean).join(' ')); } catch (x) { setErr(t('school.wizard_msg.fail', { 사유: x.message })); }
  }
  return (
    <Stack>
      <Text size="sm">{t('output.screen_homeroom.lead')}</Text>
      <Group>
        <PickFile variant="default" accept=".xlsx,.hwpx" onPick={pick}>{t('output.screen_homeroom.pick')}</PickFile>
        <Button variant="subtle" onClick={() => download(`${P}/homeroom-subjects/template`, t('school.excel.file_homeroom_template')).catch((e) => setErr(e.message))}>{t('output.screen_homeroom.template')}</Button>
        <SetupLink step="loads" onGo={onGoSetup} />
      </Group>
      {reading && <Text size="sm" c="dimmed">{t('output.screen_homeroom.reading')}</Text>}
      {err && <Alert color="red">{err}</Alert>}
      {msg && <Alert color="green">{msg}{batch && <> <Button variant="subtle" size="compact-xs" data-testid="homeroom-undo" onClick={undo}>{t('school.wizard_btn.undo')}</Button></>}</Alert>}
      {pv && (
        <>
          <Group><Badge color="green">{readText(pv.ok)}</Badge><Badge color="red">{unreadText(pv.unread)}</Badge></Group>
          <Table withTableBorder>
            <Table.Thead><Table.Tr><Table.Th>{t('output.screen_homeroom.th_line')}</Table.Th><Table.Th>{t('output.screen_homeroom.th_grade')}</Table.Th><Table.Th>{t('output.screen_homeroom.th_class')}</Table.Th><Table.Th>{t('output.screen_homeroom.th_subject')}</Table.Th><Table.Th>{t('output.screen_homeroom.th_hours')}</Table.Th><Table.Th>{t('output.screen_homeroom.th_note')}</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {pv.rows.map((x) => (
                <Table.Tr key={x.line} style={x.ok ? undefined : { color: 'var(--mantine-color-red-7)', background: 'var(--mantine-color-red-0)' }}>
                  <Table.Td>{x.line}</Table.Td><Table.Td>{x.grade ?? '?'}</Table.Td><Table.Td>{x.class_no ?? '?'}</Table.Td><Table.Td>{x.subject || '?'}</Table.Td><Table.Td>{x.hours ?? '?'}</Table.Td><Table.Td>{x.reason}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Group><Button disabled={!pv.ok} loading={applying} onClick={apply}>{applyText(pv.ok)}</Button>{pv.unread > 0 && <Text size="sm" c="red">{t('output.screen_homeroom.red_note')}</Text>}</Group>
        </>
      )}
    </Stack>
  );
}
