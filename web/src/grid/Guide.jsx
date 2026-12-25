import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Checkbox, Divider, Group, Modal, Paper, Stack, Text, TextInput, List } from '@mantine/core';
import { GLOSSARY } from '../glossary.js';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { useConfirm } from '../Confirm.jsx';
import { configPath, mergeConfig } from '../orgConfig.js';
import { Pitch } from '../settings/FeatureBoard.jsx';
import { featureOn, featureDiff, tryMenu, FEATURES } from '../../../shared/features.js';
import { PITCH } from '../../../shared/feature-pitch.js';
import { setWelcomeState } from '../welcomeState.js';
import { writeSeenVersion } from '../seenVersion.js';
import { sampleNote, screenIntroKey, WALKTHROUGH, clearSeen, parseDone, seenPrefix, stageTarget, toggleDone, walkKey, welcomeSteps } from '../../../shared/feature-guide.js';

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

// 따라 하기 — 단계마다 할 일과 「이 단계 켜고 해 보기」. 저장은 기능 고르기와 같은 {features: 바뀐 키만}.
function Walkthrough({ P, user, onChanged, onGo }) {
  const [features, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [ask, confirmBox] = useConfirm();
  const dk = walkKey(user.orgId, user.id);
  const [done, setDone] = useState(() => { try { return parseDone(localStorage.getItem(dk)); } catch { return []; } });
  const [loadFail, setLoadFail] = useState(false); // 못 불러오면 빈 값과 견주지 않게 켜기 단추를 잠근다(T-1786)
  const load = useCallback(() => { setLoadFail(false); api('GET', configPath(P)).then((r) => setF(mergeConfig(r).features || {})).catch(() => { setF({}); setLoadFail(true); }); }, [P]);
  useEffect(load, [load]);
  const check = (n) => { const next = toggleDone(done, n); setDone(next); try { localStorage.setItem(dk, JSON.stringify(next)); } catch { /* 가벼운 표시라 못 남겨도 된다 */ } };
  async function turnOn(n) {
    if (loadFail) return;
    const diff = featureDiff(features, stageTarget(n));
    if (!Object.keys(diff).length) return;
    if (!(await ask(t('grid.walk.confirm_on', vStage(n))))) return;
    setBusy(true); setMsg(null);
    try {
      const r = await api('PUT', configPath(P), { features: diff });
      const next = mergeConfig(r.config || r).features || { ...features, ...diff };
      setF(next); onChanged?.(next); setMsg({ text: t('grid.walk.turned_on', vStage(n)) });
      onGo?.(tryMenu(Object.keys(stageTarget(n))[0]));
    } catch (e) { setMsg({ text: t('grid.walk.save_fail', vReason(e.message)), bad: true }); } finally { setBusy(false); }
  }
  if (!features) return null;
  return (
    <Stack gap="xs" data-testid="walkthrough">
      {confirmBox}
      <Text fw={600}>{t('grid.walk.title')}</Text>
      <Text size="sm" c="dimmed">{t('grid.walk.lead')}</Text>
      <Text size="sm" c="dimmed">{sampleNote()}</Text>
      {loadFail && (
        <Alert color="red" data-testid="walk-load-fail">
          <Stack gap="xs"><Text size="sm">{t('grid.walk.load_fail')}</Text><Group><Button size="compact-sm" variant="default" onClick={load}>{t('grid.walk.reload')}</Button></Group></Stack>
        </Alert>
      )}
      {msg && <Alert color={msg.bad ? 'red' : 'gray'} withCloseButton onClose={() => setMsg(null)}>{msg.text}</Alert>}
      {WALKTHROUGH.map((w) => {
        const allOn = Object.keys(stageTarget(w.stage)).every((k) => featureOn(features, k));
        return (
          <Paper key={w.stage} withBorder p="xs">
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={600}>{w.title}</Text>
              <Checkbox size="xs" label={t('grid.walk.done_label')} checked={done.includes(w.stage)} onChange={() => check(w.stage)} />
            </Group>
            <List type="ordered" size="sm" mt={4}>{w.steps.map((t) => <List.Item key={t}>{t}</List.Item>)}</List>
            <Button size="compact-sm" mt={6} variant="light" disabled={busy || (loadFail && !allOn)} onClick={() => (allOn ? onGo?.(tryMenu(Object.keys(stageTarget(w.stage))[0])) : turnOn(w.stage))}>{allOn ? t('grid.walk.go_menu') : t('grid.walk.turn_on')}</Button>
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

// 자동 생성 소개에 이어 붙는 본문 — 화면 위 소개 상자가 걷힌 자리(T-1481). 글은 자동 생성 화면이 쓰던 문구 키를 그대로 읽는다
function GenIntroMore({ features }) {
  const softOn = featureOn(features, 'soft');
  const notice = t('generate.gen_intro.notice');
  return (
    <Stack gap={4} mt="xs" data-testid="help-gen-more">
      <Text size="sm" fw={600}>{t('guide.help_gen.title')}</Text>
      <Text size="sm">{softOn ? notice : notice.replace(t('generate.gen_intro.soft_tab'), t('generate.gen_intro.soft_off'))}</Text>
      <Text size="xs" c="dimmed">{t('generate.gen_intro.hard_note')}</Text>
    </Stack>
  );
}

// 화면별 소개 — 화면 목록 → 고르면 그 소개(자료 PITCH · 부품 Pitch 그대로). screen 이 소개 키면 그 자리로 열려 펼쳐진다.
function ScreenIntros({ screen, features }) {
  const want = screenIntroKey(screen, PITCH);
  const [sel, setSel] = useState(want);
  const ref = useRef(null);
  useEffect(() => { setSel(want); }, [want, screen]);
  useEffect(() => { if (want && ref.current?.scrollIntoView) ref.current.scrollIntoView({ block: 'start' }); }, [want, screen]);
  return (
    <Stack gap="xs" data-testid="help-screens" ref={ref}>
      <Text fw={600} size="sm">{t('grid.help.screens')}</Text>
      <Group gap={4}>
        {Object.keys(PITCH).map((k) => (
          <Button key={k} size="compact-xs" variant={sel === k ? 'filled' : 'default'} data-testid={`help-screen-${k}`} aria-expanded={sel === k} onClick={() => setSel(sel === k ? null : k)}>{FEATURES.find((f) => f.key === k)?.name ?? PITCH[k].line}</Button>
        ))}
      </Group>
      {sel && <Paper withBorder p="sm" data-testid="help-screen-body"><Text fw={600} size="sm">{PITCH[sel].line}</Text><Pitch k={sel} />{sel === 'gen' && <GenIntroMore features={features} />}</Paper>}
    </Stack>
  );
}

export function HelpModal({ opened, onClose, admin, P, user, features, onChanged, onGo, onReset, screen }) {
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
        <ScreenIntros screen={screen} features={features} />
        <Divider />
        <Group gap="xs"><Button variant="default" size="compact-sm" onClick={again}>{t('grid.help.again')}</Button>{reset && <Text size="sm" c="dimmed">{reset}</Text>}</Group>
        <Divider />
        <Glossary />
      </Stack>
    </Modal>
  );
}

// 처음 로그인 환영 — 첫 화면 위 한 줄. 모달이 아니라 닫아야 할 것이 없다: 처음 뜨는 순간 서버에 「봤다」를 적고(다음 로그인부터 안 뜸),
// 이번 화면에서도 20초 뒤 저절로 걷힌다(T-1415w · T-1418w 에서 한 문장으로).
export function Welcome({ P, admin }) {
  const [open, setOpen] = useState(false); // 처음일 때만 true
  useEffect(() => {
    let live = true;
    api('GET', `${P}/me/guide`).then((r) => {
      if (!live) return;
      if (r.done) { setWelcomeState('none'); return; }
      setOpen(true);
      setWelcomeState('open');
      writeSeenVersion(__APP_VERSION__); // 새 계정 첫 로그인은 지금 버전을 본 것으로 — 볼 새 기능이 없다(T-1418w)
      api('PUT', `${P}/me/guide`, { done: true }).catch(() => {});
    }).catch(() => { if (live) setWelcomeState('none'); });
    return () => { live = false; setWelcomeState('pending'); };
  }, [P]);
  useEffect(() => {
    if (!open) return undefined;
    const id = setTimeout(() => { setOpen(false); setWelcomeState('none'); }, 20000);
    return () => clearTimeout(id);
  }, [open]);
  if (!open) return null;
  return <Text size="sm" mb="sm" className="no-print" data-testid="welcome-line"><b>{t('grid.welcome.title')}</b> {admin ? t('grid.welcome.lead') : t('grid.welcome.staff')}</Text>;
}
