import { useEffect, useState } from 'react';
import { Alert, Button, Checkbox, Collapse, Divider, Group, Modal, Paper, Stack, Text, TextInput, List } from '@mantine/core';
import { GLOSSARY } from '../glossary.js';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { configPath, mergeConfig } from '../orgConfig.js';
import { Pitch } from '../settings/FeatureBoard.jsx';
import { featureOn, featureDiff, tryMenu } from '../../../shared/features.js';
import { PITCH } from '../../../shared/feature-pitch.js';
import { SAMPLE_NOTE, WALKTHROUGH, clearSeen, parseDone, pitchKeyFor, seenKey, seenPrefix, stageTarget, toggleDone, walkKey, welcomeSteps } from '../../../shared/feature-guide.js';

const vStage = (n) => ({ 단계: n }); // 문구-예외: 문구 변수 이름
const vReason = (s) => ({ 사유: s }); // 문구-예외: 문구 변수 이름
const vSpots = (n) => ({ 곳: n }); // 문구-예외: 문구 변수 이름

// 처음 안내 — 환영 · 손가락(다음 할 일 가리키기) · 빈 화면 안내 · 도움말
export function Finger({ text, children }) {
  return (
    <Stack gap="xs" className="no-print">
      <Alert color="blue" icon={<span>👉</span>}>{text}</Alert>
      {children}
    </Stack>
  );
}

export function EmptyHint({ title, body }) {
  return (
    <Paper withBorder p="xl" ta="center" className="no-print">
      <Text fw={600}>{title}</Text>
      <Text size="sm" c="dimmed" mt="xs">{body}</Text>
    </Paper>
  );
}

// 메뉴를 처음 열 때 한 번 — 그 메뉴 기능의 소개 한 장. 닫으면 이 사람·이 기관에선 다시 안 뜬다(localStorage).
export function MenuIntro({ menu, user, features, pitchKey }) {
  const key = seenKey(user.orgId, user.id, menu);
  const [shown, setShown] = useState(() => { try { return !localStorage.getItem(key); } catch { return false; } });
  const [more, setMore] = useState(false);
  const k = pitchKey && PITCH[pitchKey] ? pitchKey : pitchKeyFor(menu, features, PITCH);
  if (!shown || !k) return null;
  const p = PITCH[k];
  const close = () => { try { localStorage.setItem(key, '1'); } catch { /* 저장 못 해도 이번엔 닫힌다 */ } setShown(false); };
  return (
    <Paper withBorder p="sm" mb="sm" className="no-print" data-testid="menu-intro">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Text fw={600} size="sm">{p.line}</Text>
        <Button variant="subtle" size="compact-xs" color="gray" onClick={close}>{t('grid.intro.close')}</Button>
      </Group>
      <Text size="sm" mt={4}><b>{t('grid.intro.for_schools')}</b> {p.forSchools}</Text>
      <Text size="sm" mt={4}><b>{t('grid.intro.relief')}</b> {p.relief}</Text>
      <Button variant="subtle" size="compact-xs" mt={4} onClick={() => setMore((o) => !o)}>{more ? t('grid.intro.fold') : t('grid.intro.more')}</Button>
      <Collapse in={more}><Pitch k={k} /></Collapse>
    </Paper>
  );
}

// 따라 하기 — 단계마다 할 일과 「이 단계 켜고 해 보기」. 저장은 기능 고르기와 같은 {features: 바뀐 키만}.
function Walkthrough({ P, user, onChanged, onGo }) {
  const [features, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [ask, confirmBox] = useConfirm();
  const dk = walkKey(user.orgId, user.id);
  const [done, setDone] = useState(() => { try { return parseDone(localStorage.getItem(dk)); } catch { return []; } });
  useEffect(() => { api('GET', configPath(P)).then((r) => setF(mergeConfig(r).features || {})).catch(() => setF({})); }, [P]);
  const check = (n) => { const next = toggleDone(done, n); setDone(next); try { localStorage.setItem(dk, JSON.stringify(next)); } catch { /* 가벼운 표시라 못 남겨도 된다 */ } };
  async function turnOn(n) {
    const diff = featureDiff(features, stageTarget(n));
    if (!Object.keys(diff).length) return;
    if (!(await ask(t('grid.walk.confirm_on', vStage(n))))) return;
    setBusy(true); setMsg(null);
    try {
      const r = await api('PUT', configPath(P), { features: diff });
      const next = mergeConfig(r.config || r).features || { ...features, ...diff };
      setF(next); onChanged?.(next); setMsg(t('grid.walk.turned_on', vStage(n)));
      onGo?.(tryMenu(Object.keys(stageTarget(n))[0]));
    } catch (e) { setMsg(t('grid.walk.save_fail', vReason(e.message))); } finally { setBusy(false); }
  }
  if (!features) return null;
  return (
    <Stack gap="xs" data-testid="walkthrough">
      {confirmBox}
      <Text fw={600}>{t('grid.walk.title')}</Text>
      <Text size="sm" c="dimmed">{t('grid.walk.lead')}</Text>
      <Text size="sm" c="dimmed">{SAMPLE_NOTE}</Text>
      {msg && <Alert color="gray" withCloseButton onClose={() => setMsg(null)}>{msg}</Alert>}
      {WALKTHROUGH.map((w) => {
        const allOn = Object.keys(stageTarget(w.stage)).every((k) => featureOn(features, k));
        return (
          <Paper key={w.stage} withBorder p="xs">
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={600}>{w.title}</Text>
              <Checkbox size="xs" label={t('grid.walk.done_label')} checked={done.includes(w.stage)} onChange={() => check(w.stage)} />
            </Group>
            <List type="ordered" size="sm" mt={4}>{w.steps.map((t) => <List.Item key={t}>{t}</List.Item>)}</List>
            <Button size="compact-sm" mt={6} variant="light" disabled={busy} onClick={() => (allOn ? onGo?.(tryMenu(Object.keys(stageTarget(w.stage))[0])) : turnOn(w.stage))}>{allOn ? t('grid.walk.go_menu') : t('grid.walk.turn_on')}</Button>
          </Paper>
        );
      })}
    </Stack>
  );
}

function Glossary() {
  const [q, setQ] = useState('');
  const rows = Object.entries(GLOSSARY).sort((a, b) => a[0].localeCompare(b[0], 'ko')).filter(([k, v]) => !q.trim() || (k + v).includes(q.trim()));
  return (
    <Stack gap="xs">
      <Text fw={600}>{t('grid.glossary.title')}</Text>
      <TextInput placeholder={t('grid.glossary.search_ph')} value={q} onChange={(e) => setQ(e.currentTarget.value)} />
      {rows.length === 0 && <Text size="sm" c="dimmed">{t('grid.glossary.none')}</Text>}
      {rows.map(([k, v]) => <div key={k}><Text size="sm" fw={600}>{k}</Text><Text size="sm">{v}</Text></div>)}
    </Stack>
  );
}

export function HelpModal({ opened, onClose, admin, P, user, features, onChanged, onGo, onReset }) {
  const [reset, setReset] = useState(null);
  const again = () => {
    let n = 0;
    try { n = clearSeen(localStorage, seenPrefix(user.orgId, user.id)); localStorage.removeItem('tt-order-hint-dismissed'); } catch { /* 저장소를 못 쓰면 지울 것도 없다 */ }
    setReset(t('grid.help.reset_done', vSpots(n))); onReset?.();
  };
  return (
    <Modal opened={opened} onClose={onClose} title={t('grid.help.title')}>
      <Stack>
        {admin ? (
          <>
            <Text size="sm">{t('grid.help.order')}</Text>
            <List type="ordered" size="sm">{welcomeSteps(features).map((s) => <List.Item key={s}>{s}</List.Item>)}</List>
            <Text size="sm">{t('grid.help.grid')}</Text>
          </>
        ) : (
          <Text size="sm">{t('grid.help.staff')}</Text>
        )}
        {admin && <><Divider /><Walkthrough P={P} user={user} onChanged={onChanged} onGo={onGo} /></>}
        <Divider />
        <Group gap="xs"><Button variant="default" size="compact-sm" onClick={again}>{t('grid.help.again')}</Button>{reset && <Text size="sm" c="dimmed">{reset}</Text>}</Group>
        <Divider />
        <Glossary />
      </Stack>
    </Modal>
  );
}

// 처음 로그인 환영 — 닫으면 서버에 기억한다
export function Welcome({ P, admin, features }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { api('GET', `${P}/me/guide`).then((r) => setOpen(!r.done)).catch(() => {}); }, [P]);
  const close = () => { setOpen(false); api('PUT', `${P}/me/guide`, { done: true }).catch(() => {}); };
  return (
    <Modal opened={open} onClose={close} title={t('grid.welcome.title')} centered>
      <Stack>
        {admin ? (
          <>
            <Text size="sm">{t('grid.welcome.lead')}</Text>
            <List type="ordered" size="sm">{welcomeSteps(features).map((s) => <List.Item key={s}>{s}</List.Item>)}</List>
          </>
        ) : <Text size="sm">{t('grid.welcome.staff')}</Text>}
        <Group justify="flex-end"><Button onClick={close}>{t('grid.welcome.start')}</Button></Group>
      </Stack>
    </Modal>
  );
}
