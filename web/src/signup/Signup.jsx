import { useEffect, useState } from 'react';
import { Button, Center, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import ErrorList from '../ErrorList.jsx';
import T, { t } from '../T.jsx';
import { digitsOnly, isBirth8 } from './birth.js';

// 보내기 전에 화면에서 아는 틀림을 한꺼번에 모은다 — 서버가 주는 칸별 목록과 같은 꼴(ErrorList 가 같이 그린다)
const PW_MIN = 8;
function localProblems(f) {
  const out = [];
  const add = (field, label, message) => out.push({ field, label: t(label), message });
  if (!f.name.trim()) add('name', 'signup.form.name', t('common.input.required'));
  if (!isBirth8(f.birth)) add('birthDate', 'signup.form.birth', t('signup.err.birth_format'));
  if (!f.loginId.trim()) add('loginId', 'signup.form.login_id', t('common.input.required'));
  if (f.password.length < PW_MIN) add('password', 'signup.form.password', t('admin.srv_password.too_short'));
  else if (f.loginId.trim() && f.password.toLowerCase() === f.loginId.trim().toLowerCase()) add('password', 'signup.form.password', t('admin.srv_password.same_as_id'));
  return out;
}

function Shell({ children }) {
  return (
    <Center mih="100vh" p="md">
      <Container size={400} w="100%">
        <Title order={2} ta="center" mb="md">{t('signup.form.title')}</Title>
        <Paper withBorder shadow="sm" p="lg" radius="md">{children}</Paper>
      </Container>
    </Center>
  );
}

// 코드 링크 첫 갈래 — 이미 계정이 있는 선생님이 새 계정을 만드는 길을 첫 화면에서 끊는다.
export function CodeGate({ code, onLogin, onSignup }) {
  const [info, setInfo] = useState(undefined); // undefined 확인 중 · null 못 읽음
  useEffect(() => {
    api('GET', `/signup/code/${encodeURIComponent(code)}`).then(setInfo).catch((e) => setInfo(e?.status === 404 ? { bad: true } : null)); // 404 는 없는·만료 코드 / 그 밖은 끊김(T-1757)
  }, [code]);
  if (info === undefined) return null;
  const inviteVars = { 학교: info?.orgName }; // 문구-예외: 문구 변수 이름
  return (
    <Shell>
      <Stack>
        <Text fw={600}>{info?.bad ? t('signup.gate.invite_bad') : info?.orgName ? <T k="signup.gate.invite" v={inviteVars} /> : <T k="signup.gate.invite_plain" />}</Text>
        <Button onClick={onLogin}><T k="signup.gate.have_account" /></Button>
        <Button variant="light" onClick={onSignup}><T k="signup.gate.new_account" /></Button>
      </Stack>
    </Shell>
  );
}

// 가입 양식 — 칸 넷 + 초대 코드(선택). 숨은 칸 website 는 항상 빈 값.
export function SignupForm({ code: codeProp, onBack, onSession }) {
  const [f, setF] = useState({ name: '', birth: '', loginId: '', password: '', code: codeProp || '' });
  const [captcha, setCaptcha] = useState(null); // 켜졌으면 { question }
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState(null); // 오류 객체(칸별 목록은 body.fields) 또는 글자
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });

  useEffect(() => {
    api('GET', '/signup/config').then((r) => setCaptcha(r.captcha ? { question: r.question } : null)).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const problems = localProblems(f);
    if (problems.length) { const head = t('signup.err.bad_input'); setError({ message: head, body: { head, fields: problems } }); return; }
    setBusy(true);
    let posted = false;
    try {
      const body = { name: f.name.trim(), birthDate: f.birth, loginId: f.loginId.trim(), password: f.password, website: '' };
      if (f.code.trim()) body.code = f.code.trim();
      if (captcha) body.captcha = captchaAnswer;
      const r = await api('POST', '/signup', body);
      try { sessionStorage.setItem('signup.loginId', body.loginId); } catch { /* 저장 못 해도 화면은 선다 */ }
      posted = true;
      await onSession(r);
    } catch (err) {
      if (posted) { setError(t('signup.err.signed_up_login_fail')); return; } // 가입 POST 는 됐다 — 같은 양식으로 다시 보내면 「이미 있는 아이디」(T-1757)
      if (err?.body?.code === 'signup.err.captcha' && err.body.question) { setCaptcha({ question: err.body.question }); setCaptchaAnswer(''); }
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <form onSubmit={submit}>
        <Stack>
          <TextInput label={t('signup.form.name')} value={f.name} onChange={set('name')} autoComplete="name" required />
          <TextInput
            label={t('signup.form.birth')}
            placeholder={t('signup.form.birth_ph')}
            description={t('signup.form.birth_hint')}
            value={f.birth}
            onChange={(e) => setF({ ...f, birth: digitsOnly(e.currentTarget.value) })}
            inputMode="numeric"
            maxLength={8}
            autoComplete="bday"
            required
          />
          <TextInput label={t('signup.form.login_id')} value={f.loginId} onChange={set('loginId')} autoComplete="username" required />
          <PasswordInput label={t('signup.form.password')} description={t('signup.form.password_hint')} value={f.password} onChange={set('password')} autoComplete="new-password" required />
          <TextInput label={t('signup.form.code')} value={f.code} onChange={set('code')} />
          {captcha && <TextInput label={t('signup.form.captcha_q', { 문제: captcha.question })} value={captchaAnswer} onChange={(e) => setCaptchaAnswer(e.currentTarget.value)} required />}
          <Text size="sm" c="dimmed"><T k="signup.form.old_account" /></Text>
          <Text size="sm" c="dimmed"><T k="signup.form.admin_first" /></Text>
          <ErrorList err={error} />
          <Button type="submit" loading={busy}>{t('signup.form.submit')}</Button>
          <Button variant="subtle" onClick={onBack}>{t('signup.form.back')}</Button>
        </Stack>
      </form>
    </Shell>
  );
}
