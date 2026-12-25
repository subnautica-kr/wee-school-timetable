import { useCallback, useEffect, useState } from 'react';
import { Alert, Anchor, Button, Card, Group, MultiSelect, NumberInput, Select, Stack, Switch, Table, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { BAND, BANDS, DAY_MODE, SOFT_RULES, resolveWeights } from '../gen/soft.js';
import { diffFromDefault } from './diff.js';
import { RULE_TEXT } from './ruleText.js';
import { OPTION_SPEC, PARAM_SPEC, extraFrom, extraToWeights } from './extra.js';

// 자동 생성 설정(기관 관리자) — 권장 규칙 세기 · 규칙별 세기 · 세부값 · 소규모교. 사람마다 다른 값(회피 칸·교사 티어)은 고정·금지 화면과 명단에서 고친다.
// 기본값은 soft.js 상수다. 여기서 바꾼 것만 서버(org.soft_weights)에 저장한다.
import { useOrgConfig } from '../orgConfig.js';
import T, { t } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { liveText } from '../../../shared/text/index.js';
import { featureOn } from '../features.js';
import { routeHash } from '../tabRoute.js';
// 묶음·요일 배치 고르개: 값은 저장 값(soft.js 상수), 보이는 글은 문구 키
const BAND_LABEL = liveText(() => ({ [BAND.MUST]: t('rules.band.must'), [BAND.IMPORTANT]: t('rules.band.important'), [BAND.PREFER]: t('rules.band.prefer') }));
const BAND_OPTS = liveText(() => BANDS.map((b) => ({ value: b, label: BAND_LABEL[b] })));
// 세기 막대: 칸 셋 중 채운 칸 수(강하게 3 · 보통 2 · 약하게 1). 글자 없는 그림이라 읽기 프로그램에는 숨기고 낱말이 말한다.
const BAND_FILL = { [BAND.MUST]: 3, [BAND.IMPORTANT]: 2, [BAND.PREFER]: 1 };
export function BandBar({ band }) {
  return (
    <span aria-hidden="true" data-band-bar={BAND_FILL[band] ?? 0} style={{ display: 'inline-flex', gap: 2, flex: 'none' }}>
      {[1, 2, 3].map((i) => <span key={i} style={{ width: 8, height: 12, borderRadius: 2, background: i <= (BAND_FILL[band] ?? 0) ? 'var(--mantine-color-blue-6)' : 'var(--mantine-color-gray-3)' }} />)}
    </span>
  );
}
const renderBandOption = ({ option }) => <Group gap={6} wrap="nowrap"><BandBar band={option.value} /><span>{option.label}</span></Group>;
const defaultPh = (v) => t('rules.detail.default_ph', { 값: v }); // 문구-예외: 문구 변수 이름
const newGroupName = (n) => t('rules.small.new_name', { 번호: n }); // 문구-예외: 문구 변수 이름
const PER_TEACHER_PARAM = new Set(['maxConsec', 'maxPerDay']); // 선생님마다 다르게 둘 수 있는 값 — 명단 「선생님별 설정」
const PER_TEACHER_OPTION = new Set(['oneSubjectDay']);
const RouteLink = ({ to, k }) => <Anchor size="xs" href={routeHash(to)}>{t(k)}</Anchor>;
const PerTeacherHint = () => <Text component="span" size="xs" c="dimmed">{t('rules.detail.per_teacher_pre')}<RouteLink to={['roster']} k="rules.detail.per_teacher_link" /></Text>;
const DAY_MODE_OPTS = liveText(() => [{ value: DAY_MODE.SPREAD, label: t('rules.day_mode.spread') }, { value: DAY_MODE.PACK, label: t('rules.day_mode.pack') }]);

export default function SoftSettings({ P }) {
  const { features } = useOrgConfig(P);
  const softOn = featureOn(features, 'soft'), smallOn = featureOn(features, 'small'); // 꺼진 구획은 숨기기만(자료·저장값 그대로)
  const [w, setW] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [small, setSmall] = useState(null);
  const [smallNote, setSmallNote] = useState([]); // 서버가 묶음·담임 교과에서 뺀 것 안내(T-1798)
  const [extra, setExtra] = useState({ params: {}, options: {}, avoid: {} });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [ask, confirmBox] = useConfirm();
  // 받은 설정에서 뺀 것 안내(dropped·dropped_subjects)를 떼어 둔다 — 그대로 되보내면 저장 검사(strict)에 걸린다
  const takeSmall = useCallback(({ dropped = [], dropped_subjects: ds = 0, ...rest }) => {
    setSmall(rest);
    setSmallNote([
      ...dropped.map((d) => t(d.whole ? 'rules.small.dropped_group' : 'rules.small.dropped_classes', { 묶음: d.name, 수: d.count })), // 문구-예외: 문구 변수 이름
      ...(ds > 0 ? [t('rules.small.dropped_subjects', { 수: ds })] : []), // 문구-예외: 문구 변수 이름
    ]);
  }, []);
  const load = useCallback(async () => {
    try {
      const [sw, su, cl, sm] = await Promise.all([api('GET', `${P}/soft-weights`), api('GET', `${P}/subjects`), api('GET', `${P}/classrooms`), api('GET', `${P}/small-school`)]);
      setW(resolveWeights(sw.weights));
      setExtra(extraFrom(sw.weights));
      setSubjects(su); setClasses(cl); takeSmall(sm);
    } catch (e) { setMsg({ color: 'red', text: e.message }); }
  }, [P, takeSmall]);
  useEffect(() => { load(); }, [load]);
  const run = (fn, ok) => async () => { setMsg(null); setBusy(true); try { await fn(); setMsg({ color: 'green', text: ok }); } catch (e) { setMsg({ color: 'red', text: e.message }); } finally { setBusy(false); } };
  if (!w || !small) return msg ? <Alert color="red">{msg.text}</Alert> : null;

  const setParam = (k, v) => setExtra({ ...extra, params: { ...extra.params, [k]: v } });
  const saveW = run(async () => { await api('PUT', `${P}/soft-weights`, { weights: { ...diffFromDefault(w), ...extraToWeights(extra) } }); }, t('rules.weights.saved'));
  const resetNow = run(async () => { await api('PUT', `${P}/soft-weights`, { weights: extraToWeights(extra) }); setW(resolveWeights({})); }, t('rules.weights.reset_done'));
  const resetW = async () => { if (await ask(t('rules.weights.reset_ask'))) await resetNow(); };
  const saveSmall = run(async () => { takeSmall(await api('PUT', `${P}/small-school`, { ...small, combined: combined.filter((c) => c.classroom_ids.length >= 2) })); }, t('rules.small.saved'));
  const subjOpt = subjects.map((s) => ({ value: String(s.id), label: s.name }));
  const classOpt = classes.map((c) => ({ value: String(c.id), label: `${c.grade}-${c.class_no}` }));
  const combined = small.combined || [];
  const setComb = (i, patch) => setSmall({ ...small, combined: combined.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  return (
    <Stack>
      {confirmBox}
      {msg && <Alert color={msg.color} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {softOn && <>
      <Card withBorder>
        <Title order={4}><T k="rules.weights.title" /></Title>
        <Text size="sm" c="dimmed" mb="xs">{t('rules.weights.lead')}</Text>
        <Table mt="md"><Table.Tbody>
          {Object.entries(SOFT_RULES).map(([code, m]) => (
            <Table.Tr key={code}>
              <Table.Td><Text size="sm">{code === 'roundSync' ? <T k="rules.rule_name.round_sync" /> : (RULE_TEXT[code]?.[0] ?? m.label)}{m.optional ? t('rules.weights.optional') : ''}</Text>{RULE_TEXT[code] && <Text size="xs" c="dimmed">{RULE_TEXT[code][1]}</Text>}</Table.Td>
              <Table.Td><Group gap={6} wrap="nowrap"><BandBar band={w.ruleBand[code] || m.band} /><Select data={BAND_OPTS} value={w.ruleBand[code] || m.band} onChange={(v) => setW({ ...w, ruleBand: { ...w.ruleBand, [code]: v } })} renderOption={renderBandOption} w={110} allowDeselect={false} /></Group></Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody></Table>
        <Group mt="sm"><Button loading={busy} onClick={saveW}>{t('rules.weights.save')}</Button><Button variant="default" disabled={busy} onClick={resetW}>{t('rules.weights.reset')}</Button></Group>
      </Card>

      <Card withBorder>
        <Title order={4}>{t('rules.detail.title')}</Title>
        <Text size="sm" c="dimmed" mb="xs">{t('rules.detail.lead')}</Text>
        <Group align="start">
          {Object.entries(PARAM_SPEC).map(([k, m]) => (
            <NumberInput key={k} label={m.label} description={PER_TEACHER_PARAM.has(k) ? <>{m.hint}<br /><PerTeacherHint /></> : m.hint} placeholder={defaultPh(m.def)} min={m.min} max={m.max} allowDecimal={false} value={extra.params[k] ?? ''} onChange={(v) => setParam(k, typeof v === 'number' ? v : undefined)} w={200} />
          ))}
        </Group>
        <Select mt="sm" label={t('rules.detail.day_mode_label')} description={<>{t('rules.detail.day_mode_desc')}<br /><PerTeacherHint /></>} clearable placeholder={t('rules.detail.day_mode_ph')} data={DAY_MODE_OPTS} value={extra.params.teacherDayMode ?? null} onChange={(v) => setParam('teacherDayMode', v || undefined)} w={200} />
        <MultiSelect mt="sm" label={t('rules.detail.round_label')} description={t('rules.detail.round_desc')} data={subjOpt} value={(extra.params.roundSubjects || []).map(String)} onChange={(v) => setParam('roundSubjects', v.map(Number))} />
        {Object.entries(OPTION_SPEC).map(([k, m]) => (
          <Switch key={k} mt="sm" label={m.label} description={PER_TEACHER_OPTION.has(k) ? <>{m.hint}<br /><PerTeacherHint /></> : m.hint} checked={extra.options[k] === true} onChange={(e) => setExtra({ ...extra, options: { ...extra.options, [k]: e.currentTarget.checked } })} />
        ))}
        <Text size="sm" mt="md" data-testid="soft-avoid-moved">{t('rules.detail.avoid_moved_pre')}<RouteLink to={['school', 'pins']} k="rules.detail.avoid_moved_link" /></Text>
        <Text size="sm" mt="xs" data-testid="soft-tier-moved">{t('rules.detail.tier_moved_pre')}<RouteLink to={['roster']} k="rules.detail.tier_moved_link" /></Text>
        <Group mt="sm"><Button loading={busy} onClick={saveW}>{t('rules.detail.save')}</Button></Group>
      </Card>

      </>}

      {smallOn && <Card withBorder>
        <Title order={4}>{t('rules.small.title')}</Title>
        {smallNote.length > 0 && <Alert color="yellow" withCloseButton onClose={() => setSmallNote([])} mb="xs" data-testid="small-dropped">{smallNote.map((x, i) => <Text key={i} size="sm">{x}</Text>)}</Alert>}
        <Switch label={t('rules.small.enabled')} checked={small.enabled} onChange={(e) => setSmall({ ...small, enabled: e.currentTarget.checked })} mb="xs" />
        <MultiSelect label={t('rules.small.homeroom_subjects')} data={subjOpt} value={(small.homeroom_subject_ids || []).map(String)} onChange={(v) => setSmall({ ...small, homeroom_subject_ids: v.map(Number) })} />
        <Switch label={t('rules.small.homeroom_fill')} description={t('rules.small.homeroom_fill_desc')} checked={small.homeroom_fill !== false} onChange={(e) => setSmall({ ...small, homeroom_fill: e.currentTarget.checked })} mt="sm" />
        <Switch label={t('rules.small.combined_mode')} description={t('rules.small.combined_mode_desc')} checked={small.combined_mode !== 'separate'} onChange={(e) => setSmall({ ...small, combined_mode: e.currentTarget.checked ? 'same_slot' : 'separate' })} mt="xs" />
        <Text size="sm" mt="sm">{t('rules.small.groups_title')}</Text>
        {combined.map((c, i) => (
          <Group key={i} align="end" mt="xs">
            <TextInput label={t('rules.small.name')} value={c.name} onChange={(e) => setComb(i, { name: e.currentTarget.value })} w={140} />
            <MultiSelect label={t('rules.small.classes')} data={classOpt} value={c.classroom_ids.map(String)} onChange={(v) => setComb(i, { classroom_ids: v.map(Number) })} w={280} />
            <Button variant="subtle" color="red" onClick={() => setSmall({ ...small, combined: combined.filter((_, j) => j !== i) })}>{t('rules.small.remove')}</Button>
          </Group>
        ))}
        <Group mt="sm">
          <Button variant="default" onClick={() => setSmall({ ...small, combined: [...combined, { name: newGroupName(combined.length + 1), classroom_ids: [] }] })}>{t('rules.small.add')}</Button>
          <Button loading={busy} onClick={saveSmall}>{t('rules.small.save')}</Button>
        </Group>
        <Text size="xs" c="dimmed" mt="xs">{t('rules.small.save_hint')}</Text>
      </Card>}
    </Stack>
  );
}
