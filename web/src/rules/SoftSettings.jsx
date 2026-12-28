import { useCallback, useEffect, useState } from 'react';
import { Alert, Anchor, Button, Card, Group, MultiSelect, NumberInput, Stack, Switch, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { PARAM_SPEC } from './extra.js';
import { PARAM_DEFAULT } from './paramDefault.js';
import { GROUP, changedRowCount, foldedChangedCount, readRow, resetRows, saveBody, shownParams, visibleRows, writeRow } from './rows.js';
import RuleRow from './RuleRow.jsx';

// 자동 생성 설정(기관 관리자) — 줄 카드 하나(세기·고르개·세부값·켜기 · T-1853) · 소규모교. 사람마다 다른 값(회피 칸·교사 티어)은 고정·금지 화면과 명단에서 고친다.
// 화면 상태는 받은 저장값(org.soft_weights) 통째다. 줄은 그 위에 고친 것만 얹고(rows.js writeRow), 저장 본문은 상태 전체(saveBody) — 접힌 줄·숨은 줄 값도 실린다.
import { useOrgConfig } from '../orgConfig.js';
import T, { t } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { featureOn } from '../features.js';
import { routeHash } from '../tabRoute.js';
const defaultPh = (v) => t('rules.detail.default_ph', { 값: v }); // 문구-예외: 문구 변수 이름
const newGroupName = (n) => t('rules.small.new_name', { 번호: n }); // 문구-예외: 문구 변수 이름
const PER_TEACHER_PARAM = new Set(['maxConsec', 'maxPerDay']); // 선생님마다 다르게 둘 수 있는 값 — 명단 「선생님별 설정」
const PER_TEACHER_OPTION = new Set(['oneSubjectDay']);
const perTeacher = (row) => (row.params || []).some((k) => PER_TEACHER_PARAM.has(k)) || PER_TEACHER_OPTION.has(row.option); // 연속 수업·선생님 요일·하루 한 학년 교과
const RouteLink = ({ to, k }) => <Anchor size="xs" href={routeHash(to)}>{t(k)}</Anchor>;
const PerTeacherHint = () => <Text component="span" size="xs" c="dimmed">{t('rules.detail.per_teacher_pre')}<RouteLink to={['roster']} k="rules.detail.per_teacher_link" /></Text>;

// 줄 옆 세부값 칸 하나 — 바꾸면 그 줄 쓰기(writeRow)로 새 저장값을 낸다
function ParamField({ row, k, weights, subjOpt, onChange, disabled }) {
  const cur = readRow(row, weights).params[k];
  const put = (v) => onChange(writeRow(weights, row, { params: { [k]: v } }));
  if (k === 'roundSubjects') {
    return <MultiSelect size="xs" w={320} label={t('rules.detail.round_label')} description={t('rules.detail.round_desc')} data={subjOpt} disabled={disabled} value={(cur || []).map(String)} onChange={(v) => put(v.map(Number))} data-param={k} />;
  }
  const m = PARAM_SPEC[k];
  return <NumberInput size="xs" w={200} label={m.label} description={m.hint} placeholder={defaultPh(PARAM_DEFAULT[k])} min={m.min} max={m.max} allowDecimal={false} disabled={disabled} value={cur ?? ''} onChange={(v) => put(typeof v === 'number' ? v : undefined)} data-param={k} />;
}

function RowLine({ row, weights, subjOpt, onChange, disabled }) {
  const params = shownParams(row, weights);
  return (
    <Stack gap={4} data-row-line={row.id}>
      <RuleRow row={row} weights={weights} onChange={onChange} disabled={disabled} />
      {params.length > 0 && <Group gap="xs" align="start" pl="md">{params.map((k) => <ParamField key={k} row={row} k={k} weights={weights} subjOpt={subjOpt} onChange={onChange} disabled={disabled} />)}</Group>}
      {perTeacher(row) && <Text size="xs" pl="md" data-per-teacher={row.id}><PerTeacherHint /></Text>}
    </Stack>
  );
}

// 줄 카드(그리기만 · 상태는 부모) — 늘 보임 여섯 + 쓰는 학교 줄(신호·값으로 보임 판정) + 「더 보기」 안 나머지. 저장 단추 하나.
export function SoftCard({ weights, signals, subjOpt = [], more = false, onMore, onChange, onSave, onReset, busy = false }) {
  const line = (r) => <RowLine key={r.id} row={r} weights={weights} subjOpt={subjOpt} onChange={onChange} disabled={busy} />;
  const changed = changedRowCount(weights);
  const folded = foldedChangedCount(weights);
  return (
    <Card withBorder data-testid="soft-card">
      <Title order={4}><T k="rules.weights.title" /></Title>
      <Text size="sm" c="dimmed" mb="xs">{t('rules.rowui.lead')}</Text>
      {changed > 0 && <Text size="sm" mb="xs" data-testid="soft-changed-n">{t('rules.rowui.changed_n', { 수: changed })}</Text>}
      <Stack gap="sm">
        {visibleRows(weights, signals, GROUP.ALWAYS).map(line)}
        {visibleRows(weights, signals, GROUP.USED).map(line)}
      </Stack>
      <Group mt="sm"><Button variant="subtle" size="xs" onClick={onMore} aria-expanded={more} data-testid="soft-more">{more ? t('rules.rowui.less') : folded > 0 ? t('rules.rowui.more_n', { 수: folded }) : t('rules.rowui.more')}</Button></Group>
      {more && <Stack gap="sm" mt="xs" data-testid="soft-more-rows">{visibleRows(weights, signals, GROUP.MORE).map(line)}</Stack>}
      <Text size="sm" mt="md" data-testid="soft-avoid-moved">{t('rules.detail.avoid_moved_pre')}<RouteLink to={['school', 'pins']} k="rules.detail.avoid_moved_link" /></Text>
      <Text size="sm" mt="xs" data-testid="soft-tier-moved">{t('rules.detail.tier_moved_pre')}<RouteLink to={['roster']} k="rules.detail.tier_moved_link" /></Text>
      <Group mt="sm"><Button loading={busy} onClick={onSave} data-testid="soft-save">{t('rules.rowui.save')}</Button><Button variant="default" disabled={busy} onClick={onReset} data-testid="soft-reset">{t('rules.rowui.reset')}</Button></Group>
    </Card>
  );
}

export default function SoftSettings({ P }) {
  const { features } = useOrgConfig(P);
  const softOn = featureOn(features, 'soft'), smallOn = featureOn(features, 'small'); // 꺼진 구획은 숨기기만(자료·저장값 그대로)
  const [sw, setSw] = useState(null); // 받은 저장값 통째(고친 것 얹음)
  const [signals, setSignals] = useState(undefined); // 못 받으면 undefined → 쓰는 학교 줄이 보이는 쪽으로
  const [more, setMore] = useState(false); // 들어올 때마다 닫힘
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [small, setSmall] = useState(null);
  const [smallNote, setSmallNote] = useState([]); // 서버가 묶음·담임 교과에서 뺀 것 안내(T-1798)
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
      const [got, su, cl, sm] = await Promise.all([api('GET', `${P}/soft-weights`), api('GET', `${P}/subjects`), api('GET', `${P}/classrooms`), api('GET', `${P}/small-school`)]);
      setSw(got.weights && typeof got.weights === 'object' ? got.weights : {});
      setSignals(got.signals);
      setSubjects(su); setClasses(cl); takeSmall(sm);
    } catch (e) { setMsg({ color: 'red', text: e.message }); }
  }, [P, takeSmall]);
  useEffect(() => { load(); }, [load]);
  const run = (fn, ok) => async () => { setMsg(null); setBusy(true); try { await fn(); setMsg({ color: 'green', text: ok }); } catch (e) { setMsg({ color: 'red', text: e.message }); } finally { setBusy(false); } };
  if (!sw || !small) return msg ? <Alert color="red">{msg.text}</Alert> : null;

  const put = async (next) => { const r = await api('PUT', `${P}/soft-weights`, { weights: saveBody(next) }); setSw(r.weights ?? saveBody(next)); };
  const saveW = run(() => put(sw), t('rules.rowui.saved'));
  const resetNow = run(() => put(resetRows(sw)), t('rules.rowui.reset_done'));
  const resetW = async () => { if (await ask(t('rules.rowui.reset_ask'))) await resetNow(); };
  const saveSmall = run(async () => { takeSmall(await api('PUT', `${P}/small-school`, { ...small, combined: combined.filter((c) => c.classroom_ids.length >= 2) })); }, t('rules.small.saved'));
  const subjOpt = subjects.map((s) => ({ value: String(s.id), label: s.name }));
  const classOpt = classes.map((c) => ({ value: String(c.id), label: `${c.grade}-${c.class_no}` }));
  const combined = small.combined || [];
  const setComb = (i, patch) => setSmall({ ...small, combined: combined.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  return (
    <Stack>
      {confirmBox}
      {msg && <Alert color={msg.color} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {softOn && <SoftCard weights={sw} signals={signals} subjOpt={subjOpt} more={more} onMore={() => setMore(!more)} onChange={setSw} onSave={saveW} onReset={resetW} busy={busy} />}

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
