import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Group, MultiSelect, NumberInput, Select, Stack, Switch, Table, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { BAND, BANDS, DAY_MODE, SOFT_RULES, resolveWeights } from '../gen/soft.js';
import { diffFromDefault } from './diff.js';
import { RULE_TEXT } from './ruleText.js';
import { OPTION_SPEC, PARAM_SPEC, avoidKey, avoidParse, extraFrom, extraToWeights } from './extra.js';

// 자동 생성 설정(기관 관리자) — 권장 규칙 세기 · 규칙별 세기 · 교사 티어 배수 · 사람 티어 · 소규모교.
// 기본값은 soft.js 상수다. 여기서 바꾼 것만 서버(org.soft_weights)에 저장한다.
import { useOrgConfig } from '../orgConfig.js';
import T, { t } from '../T.jsx';
import { featureOn } from '../features.js';
const avoidCells = (DAY) => DAY.flatMap((_d, wi) => Array.from({ length: 8 }, (_p, pi) => `${wi + 1}-${pi + 1}`));
const avoidLabelOf = (DAY) => (v) => { const a = avoidParse(v); return t('rules.detail.avoid_cell', { 요일: DAY[a.weekday - 1] ?? a.weekday, 교시: a.period }); }; // 문구-예외: 문구 변수 이름
const TIER_LABEL = { 1: t('rules.tier.t1'), 2: t('rules.tier.t2'), 3: t('rules.tier.t3') };
// 묶음·요일 배치 고르개: 값은 저장 값(soft.js 상수), 보이는 글은 문구 키
const BAND_LABEL = { [BAND.MUST]: t('rules.band.must'), [BAND.IMPORTANT]: t('rules.band.important'), [BAND.PREFER]: t('rules.band.prefer') };
const BAND_OPTS = BANDS.map((b) => ({ value: b, label: BAND_LABEL[b] }));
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
const DAY_MODE_OPTS = [{ value: DAY_MODE.SPREAD, label: t('rules.day_mode.spread') }, { value: DAY_MODE.PACK, label: t('rules.day_mode.pack') }];

export default function SoftSettings({ P }) {
  const { weekdays: DAY, features } = useOrgConfig(P);
  const softOn = featureOn(features, 'soft'), smallOn = featureOn(features, 'small'); // 꺼진 구획은 숨기기만(자료·저장값 그대로)
  const AVOID_CELLS = avoidCells(DAY);
  const avoidLabel = avoidLabelOf(DAY);
  const [w, setW] = useState(null);
  const [tiers, setTiers] = useState({});
  const [people, setPeople] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [small, setSmall] = useState(null);
  const [extra, setExtra] = useState({ params: {}, options: {}, avoid: {} });
  const [msg, setMsg] = useState(null);
  const load = useCallback(async () => {
    try {
      const [sw, pe, su, cl, sm] = await Promise.all([api('GET', `${P}/soft-weights`), api('GET', `${P}/specialists`), api('GET', `${P}/subjects`), api('GET', `${P}/classrooms`), api('GET', `${P}/small-school`)]);
      setW(resolveWeights(sw.weights));
      setExtra(extraFrom(sw.weights));
      setTiers(Object.fromEntries(sw.tiers.map((t) => [t.membership_id, t.tier])));
      setPeople(pe); setSubjects(su); setClasses(cl); setSmall(sm);
    } catch (e) { setMsg({ color: 'red', text: e.message }); }
  }, [P]);
  useEffect(() => { load(); }, [load]);
  const run = (fn, ok) => async () => { setMsg(null); try { await fn(); setMsg({ color: 'green', text: ok }); } catch (e) { setMsg({ color: 'red', text: e.message }); } };
  if (!w || !small) return msg ? <Alert color="red">{msg.text}</Alert> : null;

  const setParam = (k, v) => setExtra({ ...extra, params: { ...extra.params, [k]: v } });
  const saveW = run(async () => { await api('PUT', `${P}/soft-weights`, { weights: { ...diffFromDefault(w), ...extraToWeights(extra) } }); }, t('rules.weights.saved'));
  const resetW = run(async () => { await api('PUT', `${P}/soft-weights`, { weights: extraToWeights(extra) }); setW(resolveWeights({})); }, t('rules.weights.reset_done'));
  const setTier = (mid) => async (v) => {
    const tier = v ? Number(v) : null;
    try { await api('PUT', `${P}/soft-weights/tier`, { membership_id: mid, tier }); setTiers({ ...tiers, [mid]: tier }); } catch (e) { setMsg({ color: 'red', text: e.message }); }
  };
  const saveSmall = run(async () => { setSmall(await api('PUT', `${P}/small-school`, { ...small, combined: combined.filter((c) => c.classroom_ids.length >= 2) })); }, t('rules.small.saved'));
  const subjOpt = subjects.map((s) => ({ value: String(s.id), label: s.name }));
  const classOpt = classes.map((c) => ({ value: String(c.id), label: `${c.grade}-${c.class_no}` }));
  const combined = small.combined || [];
  const setComb = (i, patch) => setSmall({ ...small, combined: combined.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  return (
    <Stack>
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
        <Group mt="sm"><Button onClick={saveW}>{t('rules.weights.save')}</Button><Button variant="default" onClick={resetW}>{t('rules.weights.reset')}</Button></Group>
      </Card>

      <Card withBorder>
        <Title order={4}>{t('rules.detail.title')}</Title>
        <Text size="sm" c="dimmed" mb="xs">{t('rules.detail.lead')}</Text>
        <Group align="start">
          {Object.entries(PARAM_SPEC).map(([k, m]) => (
            <NumberInput key={k} label={m.label} description={m.hint} placeholder={defaultPh(m.def)} min={m.min} max={m.max} allowDecimal={false} value={extra.params[k] ?? ''} onChange={(v) => setParam(k, typeof v === 'number' ? v : undefined)} w={200} />
          ))}
        </Group>
        <Select mt="sm" label={t('rules.detail.day_mode_label')} description={t('rules.detail.day_mode_desc')} clearable placeholder={t('rules.detail.day_mode_ph')} data={DAY_MODE_OPTS} value={extra.params.teacherDayMode ?? null} onChange={(v) => setParam('teacherDayMode', v || undefined)} w={200} />
        <MultiSelect mt="sm" label={t('rules.detail.round_label')} description={t('rules.detail.round_desc')} data={subjOpt} value={(extra.params.roundSubjects || []).map(String)} onChange={(v) => setParam('roundSubjects', v.map(Number))} />
        {Object.entries(OPTION_SPEC).map(([k, m]) => (
          <Switch key={k} mt="sm" label={m.label} description={m.hint} checked={extra.options[k] === true} onChange={(e) => setExtra({ ...extra, options: { ...extra.options, [k]: e.currentTarget.checked } })} />
        ))}
        <Text size="sm" mt="md" fw={600}>{t('rules.detail.avoid_title')}</Text>
        <Text size="xs" c="dimmed" mb="xs">{t('rules.detail.avoid_lead')}</Text>
        {people.map((p) => {
          const cur = extra.avoid[p.membership_id] || [];
          const opts = [...new Set([...AVOID_CELLS, ...cur.map(avoidKey)])].map((v) => ({ value: v, label: avoidLabel(v) }));
          return <MultiSelect key={p.membership_id} mt="xs" label={p.name} placeholder={t('rules.detail.avoid_none')} data={opts} value={cur.map(avoidKey)} onChange={(v) => setExtra({ ...extra, avoid: { ...extra.avoid, [p.membership_id]: v.map(avoidParse) } })} searchable />;
        })}
        <Group mt="sm"><Button onClick={saveW}>{t('rules.detail.save')}</Button></Group>
      </Card>

      <Card withBorder>
        <Title order={4}><T k="rules.tier.title" /></Title>
        <Text size="sm" c="dimmed" mb="xs">{t('rules.tier.lead')}</Text>
        <Table><Table.Tbody>
          {people.map((p) => (
            <Table.Tr key={p.membership_id}>
              <Table.Td>{p.name}</Table.Td>
              <Table.Td><Select clearable placeholder={t('rules.tier.none')} data={[1, 2, 3].map((t) => ({ value: String(t), label: TIER_LABEL[t] }))} value={tiers[p.membership_id] ? String(tiers[p.membership_id]) : null} onChange={setTier(p.membership_id)} w={160} /></Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody></Table>
      </Card>
      </>}

      {smallOn && <Card withBorder>
        <Title order={4}>{t('rules.small.title')}</Title>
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
          <Button onClick={saveSmall}>{t('rules.small.save')}</Button>
        </Group>
        <Text size="xs" c="dimmed" mt="xs">{t('rules.small.save_hint')}</Text>
      </Card>}
    </Stack>
  );
}
