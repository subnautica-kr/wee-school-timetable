import { useEffect, useState } from 'react';
import { Alert, Button, Group, NumberInput, Select, Switch, SegmentedControl, SimpleGrid, Stack, TagsInput, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { t, valueName } from '../T.jsx';
import { DEFAULTS, configPath, mergeConfig } from '../orgConfig.js';
import DangerZone from './DangerZone.jsx';
import { TransferAutoSwitch } from '../admin/Transfers.jsx';
import { SUB_GRADES } from '../../../shared/sub-grades.js';
import { ROLE } from '../../../shared/codes.js';
import { WORD_SLOTS, wordChoices, setSchoolWords, liveText } from '../../../shared/text/index.js';

const LIMIT_LABELS = liveText(() => ({
  periods: t('settings.org_limits.periods'), grades: t('settings.org_limits.grades'), classNo: t('settings.org_limits.class_no'), students: t('settings.org_limits.students'), capacity: t('settings.org_limits.capacity'),
  loadPerWeek: t('settings.org_limits.load_per_week'), block: t('settings.org_limits.block'), cells: t('settings.org_limits.cells'), rosterRows: t('settings.org_limits.roster_rows'),
}));
const ROLE_KEYS = [ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER];
const LEVEL = liveText(() => [{ value: 'warn', label: t('settings.org_level.warn') }, { value: 'exclude', label: t('settings.org_level.exclude') }]);
const MONTH_RE = new RegExp(`^\\s*(\\d{1,2})\\s*${String.fromCharCode(0xC6D4)}?\\s*$`); // 숫자만 · 숫자 뒤 월 글자 둘 다 읽는다
const WORD_SELECT_OVER = 4; // 낱말 선택지가 이보다 많으면 고르기 단추 묶음 대신 목록(폰 폭에서 안 넘치게)

// 기관 설정(기관관리자) — 학교마다 다른 값. 막지 않고, 서버가 돌려주는 경고만 노랗게 보여 준다.
export default function OrgConfig({ P }) {
  const [c, setC] = useState(null);
  const [msg, setMsg] = useState(null);
  const [warn, setWarn] = useState([]);
  const [loadFailed, setLoadFailed] = useState(false); // 읽기 실패면 기본값은 보기만 — 저장을 잠근다(학교 설정이 통째 기본값으로 덮이지 않게)
  const [tick, setTick] = useState(0);
  const [monthBad, setMonthBad] = useState(false);
  useEffect(() => {
    setLoadFailed(false);
    api('GET', configPath(P)).then((r) => { setC(mergeConfig(r)); setMsg(null); }).catch(() => { setC(DEFAULTS); setLoadFailed(true); setMsg({ color: 'yellow', text: t('settings.org_page.load_fail') }); });
  }, [P, tick]);
  if (!c) return null;
  const set = (k, v) => setC({ ...c, [k]: v });
  const setIn = (k, sub, v) => setC({ ...c, [k]: { ...c[k], [sub]: v } });
  const save = async () => {
    setMsg(null); setWarn([]);
    try {
      const { features: _f, transferAutoApprove: _t, ...rest0 } = c;
      const rest = { ...rest0, limits: Object.fromEntries(Object.entries(rest0.limits).map(([k, n]) => [k, Number(n) >= 1 ? Number(n) : DEFAULTS.limits[k]])) }; // 칸을 비운 채 저장하면 그 칸만 기본값 // 전출 자동 승인은 켜고 끄는 즉시 따로 저장한다 · 스위치는 「기능 고르기」 혼자 저장한다(통째로 보내 덮지 않게)
      const r = await api('PUT', configPath(P), rest);
      setC(mergeConfig(r.config || r));
      setSchoolWords((r.config || r)?.words); // 고른 낱말이 화면 글에 바로 들어간다
      setWarn(Array.isArray(r.warnings) ? r.warnings : []);
      setMsg({ color: 'green', text: t('settings.org_page.saved') });
    } catch (e) { setMsg({ color: 'red', text: e.message }); }
  };
  const months = c.semesterStarts.map(String);
  return (
    <Stack maw={720}>
      <Title order={4}>{t('settings.org_page.title')}</Title>
      <Text size="sm" c="dimmed">{t('settings.org_page.lead')}</Text>
      {msg && <Alert color={msg.color} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {warn.map((w) => <Alert key={w.key} color="yellow">{w.msg}</Alert>)}
      <TagsInput label={t('settings.org_page.weekdays_label')} description={t('settings.org_page.weekdays_hint')} value={c.weekdays} onChange={(v) => set('weekdays', v)} />
      <TagsInput label={t('settings.org_page.months_label')} description={t('settings.org_page.months_hint')} value={months} error={monthBad ? t('settings.org_page.months_bad') : undefined}
        onChange={(v) => { const ns = v.map((x) => { const m = MONTH_RE.exec(x); return m ? Number(m[1]) : NaN; }); setMonthBad(ns.some((n) => !(n >= 1 && n <= 12))); set('semesterStarts', ns.filter((n) => n >= 1 && n <= 12)); }} />
      <Text fw={600}>{t('settings.org_limits.title')}</Text>
      <SimpleGrid cols={{ base: 1, xs: 2, sm: 3 }}>
        {Object.entries(LIMIT_LABELS).map(([k, label]) => (
          <NumberInput key={k} label={label} min={1} value={c.limits[k]} onChange={(v) => setIn('limits', k, v === '' ? '' : Number(v))} />
        ))}
      </SimpleGrid>
      <Text fw={600}>{t('settings.org_substitute.title')}</Text>
      <TagsInput label={t('settings.org_substitute.order_label')} description={t('settings.org_substitute.order_hint')} value={c.substitute.order} onChange={(v) => setIn('substitute', 'order', v)} />
      <Stack gap={0}>{Object.entries(SUB_GRADES).map(([g, x]) => <Text key={g} size="xs" c="dimmed">{g} — {x.name}: {x.hint}</Text>)}</Stack>
      <Group align="end">
        <div><Text size="sm">{t('settings.org_substitute.assistants')}</Text><SegmentedControl aria-label={t('settings.org_substitute.assistants')} data={LEVEL} value={c.substitute.assistants} onChange={(v) => setIn('substitute', 'assistants', v)} /></div>
        <div><Text size="sm">{t('settings.org_substitute.lunch_duty')}</Text><SegmentedControl aria-label={t('settings.org_substitute.lunch_duty')} data={LEVEL} value={c.substitute.lunchDuty} onChange={(v) => setIn('substitute', 'lunchDuty', v)} /></div>
      </Group>
      <Text fw={600}>{t('settings.org_second.title')}</Text>
      <Text size="xs" c="dimmed">{t('settings.org_second.lead')}</Text>
      <Switch label={t('settings.org_second.substitute_label')} checked={c.secondTeacher.inSubstitute} onChange={(e) => setIn('secondTeacher', 'inSubstitute', e.currentTarget.checked)}
        description={t('settings.org_second.substitute_hint')} />
      <Switch label={t('settings.org_second.score_label')} checked={c.secondTeacher.inSoftScore} onChange={(e) => setIn('secondTeacher', 'inSoftScore', e.currentTarget.checked)}
        description={t('settings.org_second.score_hint')} />
      <TagsInput label={t('settings.org_roles.duties_label')} description={t('settings.org_roles.duties_hint')} value={c.duties} onChange={(v) => set('duties', v)} />
      <Text fw={600}>{t('settings.org_roles.title')}</Text>
      <Text size="xs" c="dimmed">{t('settings.org_roles.hint')}</Text>
      <SimpleGrid cols={{ base: 1, xs: 3 }}>
        {ROLE_KEYS.map((r) => <TextInput key={r} label={valueName('role.name', r)} value={c.roleLabels[r] || ''} onChange={(e) => set('roleLabels', { ...c.roleLabels, [r]: e.currentTarget.value })} />)}
      </SimpleGrid>
      <Text fw={600}>{t('settings.org_words.title')}</Text>
      <Text size="xs" c="dimmed">{t('settings.org_words.lead')}</Text>
      <SimpleGrid cols={{ base: 1, xs: 2, sm: 3 }}>
        {WORD_SLOTS.map((b) => (
          <div key={b}><Text size="sm">{t('settings.org_words.slot', { 기본: b })}</Text>
            {wordChoices(b).length > WORD_SELECT_OVER
              ? <Select aria-label={t('settings.org_words.slot', { 기본: b })} data={wordChoices(b)} value={c.words?.[b] || b} allowDeselect={false} onChange={(v) => v && set('words', { ...c.words, [b]: v })} />
              : <SegmentedControl fullWidth aria-label={t('settings.org_words.slot', { 기본: b })} data={wordChoices(b)} value={c.words?.[b] || b} onChange={(v) => set('words', { ...c.words, [b]: v })} />}</div>
        ))}
      </SimpleGrid>
      <TextInput label={t('roster.contact.label')} description={t('roster.contact.setting_hint')} value={c.contact || ''} maxLength={100} onChange={(e) => set('contact', e.currentTarget.value)} w={360} />
      <TransferAutoSwitch P={P} value={c.transferAutoApprove} disabled={loadFailed} />
      <NumberInput label={t('settings.org_page.cap_label')} min={0} value={c.attendanceMonthlyCap ?? ''} onChange={(v) => set('attendanceMonthlyCap', v === '' ? null : Number(v))} w={220} />
      {loadFailed && <Group><Button variant="light" onClick={() => setTick(tick + 1)} data-testid="org-reload">{t('settings.org_page.reload')}</Button></Group>}
      <Group><Button onClick={save} disabled={loadFailed} data-testid="org-save">{t('settings.org_page.save')}</Button><Button variant="default" onClick={() => setC(DEFAULTS)}>{t('settings.org_page.reset')}</Button></Group>
      <DangerZone P={P} />
    </Stack>
  );
}
