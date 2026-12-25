import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Collapse, Group, Stack, Switch, Text, Title } from '@mantine/core';
import { api } from '../api.js';
import Term from '../Term.jsx';
import { t } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { configPath, mergeConfig } from '../orgConfig.js';
import { featureOn, featureDiff, featuresUpTo, featureStages, tryMenu, FEATURE_DATA, offNotice } from '../../../shared/features.js';
import { PITCH, PITCH_NOTE } from '../../../shared/feature-pitch.js';

const stageText = (key, n) => t(key, { 단계: n }); // 문구-예외: 문구 변수 이름
const switchLabel = (name) => t('settings.feature_card.switch_label', { 기능: name }); // 문구-예외: 문구 변수 이름
const saveFailText = (why) => t('settings.feature_notice.save_fail', { 이유: why }); // 문구-예외: 문구 변수 이름
const Row = ({ label, children }) => children ? <div><Text size="sm" fw={600}>{label}</Text><Text size="sm">{children}</Text></div> : null;

// 소개 글 한 장 — 스위치가 있으면 admin 만 보인다(교직원은 읽기만)
export function Pitch({ k, extra }) {
  const p = PITCH[k];
  if (!p) return null;
  return (
    <Stack gap="xs" mt="xs">
      <Row label={t('settings.feature_pitch.concept')}>{p.concept}</Row>
      {p.terms?.length > 0 && <Text size="sm" c="dimmed">{t('settings.feature_pitch.terms')} {p.terms.map((w, i) => <span key={w}>{i > 0 && ', '}<Term k={w} /></span>)}</Text>}
      <Row label={t('settings.feature_pitch.for_schools')}>{p.forSchools}</Row>
      <Row label={t('settings.feature_pitch.pain')}>{p.pain}</Row>
      <Row label={t('settings.feature_pitch.relief')}>{p.relief}</Row>
      <Row label={t('settings.feature_pitch.scene')}>{p.scene}</Row>
      <Text size="xs" c="dimmed">{PITCH_NOTE}</Text>
      <Row label={t('settings.feature_pitch.skip_if')}>{p.skipIf}</Row>
      {extra}
    </Stack>
  );
}

function Card1({ f, on, admin, busy, onToggle, onTry }) {
  const [open, setOpen] = useState(false);
  const p = PITCH[f.key];
  return (
    <Card withBorder padding="sm" data-testid={`feat-${f.key}`}>
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <div>
          <Group gap="xs"><Text fw={600} {...(admin ? { component: 'label', htmlFor: `feat-switch-${f.key}`, style: { cursor: 'pointer' } } : {})}>{f.name}</Text>{!admin && <Badge variant="light" color={on ? 'teal' : 'gray'} size="sm">{on ? t('settings.feature_card.on') : t('settings.feature_card.off')}</Badge>}</Group>
          <Text size="sm" c="dimmed">{p?.line || f.why}</Text>
        </div>
        {admin && <Switch id={`feat-switch-${f.key}`} checked={on} disabled={busy} onChange={(e) => onToggle(f.key, e.currentTarget.checked)} aria-label={switchLabel(f.name)} />}
      </Group>
      <Button variant="subtle" size="compact-xs" mt={4} onClick={() => setOpen((o) => !o)}>{open ? t('settings.feature_card.fold') : t('settings.feature_card.unfold')}</Button>
      <Collapse in={open}>
        <Pitch k={f.key} extra={admin && p?.tryIt && <Group gap="xs" align="center"><Text size="sm" style={{ flex: 1 }}><b>{t('settings.feature_card.try_title')}</b> {p.tryIt}</Text><Button size="compact-sm" disabled={busy} onClick={() => onTry(f.key)}>{on ? t('settings.feature_card.try_go') : t('settings.feature_card.try_on')}</Button></Group>} />
      </Collapse>
    </Card>
  );
}

// 기능 고르기 — 관리자는 스위치, 교직원은 읽기만. 저장은 이 화면 혼자 {features: {바뀐 키만}}.
export default function FeatureBoard({ P, admin, onChanged, onTry }) {
  const [features, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { text, bad }
  const [loadFail, setLoadFail] = useState(false); // 못 불러오면 빈 값({} = 전부 켜짐으로 읽힘)과 견주지 않게 켜기·끄기를 잠근다(T-1786)
  const [ask, confirmBox] = useConfirm();
  const load = useCallback(() => {
    setLoadFail(false);
    return api('GET', configPath(P)).then((r) => setF(mergeConfig(r).features || {})).catch(() => { setF({}); setLoadFail(true); });
  }, [P]);
  useEffect(() => { load(); }, [load]);
  if (!features) return null;
  const locked = busy || loadFail;

  async function apply(diff, text) {
    if (loadFail) return false;
    if (!Object.keys(diff).length) { setMsg({ text: t('settings.feature_notice.no_change') }); return true; }
    setBusy(true); setMsg(null);
    try {
      const r = await api('PUT', configPath(P), { features: diff });
      const next = mergeConfig(r.config || r).features || { ...features, ...diff };
      setF(next); onChanged?.(next); setMsg(text ? { text } : null);
      return true;
    } catch (e) { setMsg({ text: saveFailText(e.message), bad: true }); return false; } finally { setBusy(false); }
  }
  // 끌 때: 남는 자료를 이미 있는 API 로 세어 「메뉴만 숨고 자료는 남아요(n건)」 안내를 띄운다. 못 세면 건수 없이 문구만.
  const toggle = async (k, v) => {
    if (v) return apply({ [k]: v }, null);
    const d = FEATURE_DATA[k];
    let n;
    if (d) { try { n = d.count(await api('GET', `${P}${d.path}`)); } catch { n = undefined; } }
    return apply({ [k]: v }, offNotice(k, n));
  };
  const stage = async (n) => {
    if (!(await ask(n === 0 ? t('settings.feature_notice.confirm_zero') : stageText('settings.feature_notice.confirm_up_to', n)))) return;
    apply(featureDiff(features, featuresUpTo(n)), n === 0 ? t('settings.feature_notice.done_zero') : stageText('settings.feature_notice.done_up_to', n));
  };
  const tryOne = async (k) => {
    if (loadFail) return;
    if (!featureOn(features, k) && !(await apply({ [k]: true }, null))) return; // 켜기 저장이 실패하면 안 넘어간다
    onTry?.(tryMenu(k), PITCH[k]?.tryIt);
  };

  return (
    <Stack maw={760}>
      {confirmBox}
      <Title order={4}>{t('settings.feature_board.title')}</Title>
      <Text size="sm" c="dimmed">{admin ? t('settings.feature_board.lead_admin') : t('settings.feature_board.lead_staff')}</Text>
      {loadFail && (
        <Alert color="red" data-testid="feat-load-fail">
          <Stack gap="xs"><Text size="sm">{t('settings.feature_notice.load_fail')}</Text><Group><Button size="compact-sm" variant="default" onClick={load}>{t('settings.feature_notice.reload')}</Button></Group></Stack>
        </Alert>
      )}
      {msg && <Alert color={msg.bad ? 'red' : 'gray'} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      <Card withBorder padding="sm" data-testid="feat-intro">
        <Text fw={600}>{t('settings.feature_board.intro_title')}</Text><Text size="sm" c="dimmed">{PITCH.intro.line}</Text>
        <IntroMore />
      </Card>
      {admin && (
        <Group gap="xs" className="no-print">
          <Button variant="default" size="compact-sm" disabled={locked} onClick={() => stage(0)}>{t('settings.feature_board.stage_zero')}</Button>
          {[1, 2, 3, 4, 5, 6].map((n) => <Button key={n} variant="default" size="compact-sm" disabled={locked} onClick={() => stage(n)}>{t(`settings.feature_board.stage_up_to_${n}`)}</Button>)}
        </Group>
      )}
      {featureStages().map(({ stage: s, items }) => (
        <Stack key={s} gap="xs">
          <Text fw={700} mt="xs">{stageText('settings.feature_board.stage_head', s)}</Text>
          {items.map((f) => <Card1 key={f.key} f={f} on={featureOn(features, f.key)} admin={admin} busy={locked} onToggle={toggle} onTry={tryOne} />)}
        </Stack>
      ))}
    </Stack>
  );
}

function IntroMore() {
  const [open, setOpen] = useState(false);
  return <><Button variant="subtle" size="compact-xs" mt={4} onClick={() => setOpen((o) => !o)}>{open ? t('settings.feature_card.fold') : t('settings.feature_card.unfold')}</Button><Collapse in={open}><Pitch k="intro" /></Collapse></>;
}
