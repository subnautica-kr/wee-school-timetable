import { useEffect, useState } from 'react';
import { clearAllPartial } from './gen/store.js';
import { memoClear } from './generate/genMemo.js';
import { Alert, Anchor, Button, Center, Checkbox, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { api, clearPending, notifyDataChanged, onNeedConfirm, onSessionEnded, readPending } from './api.js';
import { useConfirm } from './Confirm.jsx';
import AdminScreens from './admin/Screens.jsx';
import { t, valueName } from './T.jsx';
import { CodeGate, SignupForm } from './signup/Signup.jsx';
import PendingScreen from './signup/Pending.jsx';
import CodeDialog from './signup/CodeDialog.jsx';
import MyLinkRequests from './MyLinkRequests.jsx';

function Login({ onDone, onSignup, ended }) {
  const [choose, setChoose] = useState(null); // 소속이 여럿이면 로그인 뒤 고른다
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = choose ? await api('POST', '/auth/pick-org', { orgId: Number(e.nativeEvent?.submitter?.value) }) : await api('POST', '/auth/login', { loginId, password, remember });
      if (r.choose) setChoose(r.choose);
      else {
        try { sessionStorage.setItem('signup.loginId', loginId); } catch { /* 없어도 된다 */ }
        onDone(r);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Center mih="100vh" p="md">
      <Container size={400} w="100%">
        <Title order={2} ta="center" mb="md">{t('common.login.title')}</Title>
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <form onSubmit={submit}>
            {choose ? (
              <Stack>
                <Text>{t('common.login.choose')}</Text>
                {choose.map((o) => <Button key={o.orgId} type="submit" value={o.orgId} loading={busy} variant="light">{o.name} ({valueName('role.name', o.role)})</Button>)}
                {error && <Alert color="red">{error}</Alert>}
              </Stack>
            ) : (
            <Stack>
              <TextInput label={t('common.login.id')}value={loginId} onChange={(e) => setLoginId(e.currentTarget.value)} autoComplete="username" required />
              <PasswordInput label={t('common.login.password')} value={password} onChange={(e) => setPassword(e.currentTarget.value)} autoComplete="current-password" description={t('signup.login.pw_help')} required />
              <Checkbox label={t('common.login.remember')} checked={remember} onChange={(e) => setRemember(e.currentTarget.checked)} />
              {ended && !error && <Alert color="yellow">{t('common.api.session_ended')}</Alert>}
              {error && <Alert color="red">{error}</Alert>}
              <Button type="submit" loading={busy}>{t('common.login.submit')}</Button>
              <Text size="sm" ta="center">{t('signup.form.to_login_first')} <Anchor component="button" type="button" onClick={onSignup}>{t('signup.form.to_signup')}</Anchor></Text>
            </Stack>
            )}
          </form>
        </Paper>
      </Container>
    </Center>
  );
}

// 끊기기 전에 저장하다 못 한 입력이 있으면 로그인한 뒤 다시 저장할지 묻는다
function PendingWrite() {
  const [p, setP] = useState(readPending);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false); // 두 번 눌러 같은 저장이 두 번 가지 않게 잠근다
  if (!p && !msg) return null;
  const drop = () => { clearPending(); setP(null); setMsg(null); };
  async function retry() {
    if (busy) return;
    setBusy(true);
    try { await api(p.method, p.path, p.body); clearPending(); setP(null); setMsg(t('common.api.pending_done')); notifyDataChanged(); } catch { setMsg(t('common.api.pending_fail')); setBusy(false); } // 떠 있는 화면(근태 목록 등)이 새로고침 없이 바로 보이게(T-1349)
  }
  if (!p) return <Alert color="blue" mb="md" withCloseButton onClose={drop}>{msg}</Alert>;
  return (
    <Alert color="yellow" mb="md">
      <Text size="sm">{t('common.api.pending_title')}</Text>
      {msg && <Text size="sm" c="red">{msg}</Text>}
      <Button size="compact-sm" mt="xs" mr="xs" loading={busy} onClick={retry}>{t('common.api.pending_retry')}</Button>
      <Button size="compact-sm" mt="xs" variant="default" disabled={busy} onClick={drop}>{t('common.api.pending_drop')}</Button>
    </Alert>
  );
}

function Home({ user, onLogout, onUser }) {
  return <><PendingWrite /><MyLinkRequests /><AdminScreens user={user} onLogout={onLogout} onUser={onUser} /></>;
}

// 주소의 ?code= — 초대 코드 링크로 들어왔는지
function codeFromUrl() {
  try { return new URLSearchParams(window.location.search).get('code') || ''; } catch { return ''; }
}

// 코드를 상태로 옮겼으면 주소에서 code 만 뗀다 — 새로 고칠 때마다 같은 코드가 다시 쓰이지 않게
function stripCodeFromUrl() {
  try {
    const u = new URL(window.location.href);
    if (!u.searchParams.has('code')) return;
    u.searchParams.delete('code');
    window.history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch { /* 주소를 못 고쳐도 화면은 그대로 쓴다 */ }
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [noOrg, setNoOrg] = useState(null);
  const [code, setCode] = useState(codeFromUrl); // 로그인 뒤 바로 쓸 코드(쓰고 나면 비운다)
  const [view, setView] = useState(() => (codeFromUrl() ? 'gate' : 'login')); // gate · login · signup
  useEffect(() => { stripCodeFromUrl(); }, []); // 위 code 상태가 이미 읽은 뒤
  const [ask, askBox] = useConfirm(); // 지난 학기 되묻기 창(api.js 가 부른다)
  useEffect(() => onNeedConfirm(ask), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ended, setEnded] = useState(false); // 쓰는 중에 세션이 끊겨 로그인 화면으로 돌아온 것

  // 세션 응답을 화면 상태로 — 학교 없는 세션이면 noOrg 가 붙어 온다
  function apply(r) {
    setNoOrg(r?.noOrg || null);
    setUser(r?.user || null);
  }
  async function reload() { apply(await api('GET', '/auth/session')); }

  useEffect(() => {
    api('GET', '/auth/session').then(apply).catch(() => setUser(null));
  }, []);
  useEffect(() => onSessionEnded(() => { memoClear(); setEnded(true); setView('login'); setUser(null); }), []); // 세션 끊김 → 로그인으로

  async function logout() {
    await api('POST', '/auth/logout');
    setView('login'); // 가입 직후 로그아웃해도 가입 화면이 아니라 로그인 화면으로
    setEnded(false);
    memoClear(); // 자동 생성 화면 기억도 비운다(남의 결과가 안 보이게)
    await clearAllPartial(); // 생성 중간 결과는 로그아웃 때 지운다
    await reload();
  }

  if (user === undefined) return null;
  if (!user) {
    if (view === 'gate') return <CodeGate code={code} onLogin={() => setView('login')} onSignup={() => setView('signup')} />;
    if (view === 'signup') return <SignupForm code={code} onBack={() => setView('login')} onSession={(r) => { if (r.result !== 'recheck' && r.result !== 'move') setCode(''); apply(r); }} />;
    return <Login onDone={(r) => { setEnded(false); apply(r); }} onSignup={() => setView('signup')} ended={ended} />;
  }
  const codeRun = code ? <CodeDialog initialCode={code} auto onClose={() => setCode('')} onSession={reload} /> : null; // 로그인 뒤 그 코드가 바로 쓰인다
  if (user.orgId == null && noOrg) return <><MyLinkRequests onSession={reload} /><PendingScreen user={user} onLogout={logout} onSession={reload} />{codeRun}{askBox}</>;
  return <><Home user={user} onLogout={logout} onUser={setUser} />{codeRun}{askBox}</>;
}
