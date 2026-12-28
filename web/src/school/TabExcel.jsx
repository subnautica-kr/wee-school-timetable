import { useRef, useState } from 'react';
import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { saveBlob } from '../download.js';
import { t } from '../T.jsx';
import { wholeLines } from './wholeResult.js';
import { AskBox, PickFile } from './SchoolSetup.jsx';

// 탭 위 한 줄 — 이 탭만 엑셀로 받고(GET …/{단계}/file) · 올려 미리 보고(POST …/preview) · 반영하고(POST …/apply) · 되돌린다(T-1839).
// 미리 보기 전엔 저장하지 않는다: 반영 단추는 미리 본 바로 그 파일을 보내고, 미리 보기가 있을 때만 그려진다.
// 한 줄(OneLine) 안에서 받기·올리기 단추 둘은 같은 줄에 서고, 미리 보기는 아래 줄(폭 100%)로 내려간다.
const undoneText = (r) => [t('school.wizard_msg.undone'), r?.notice].filter(Boolean).join(' ');

export default function TabExcel({ P, step, onDone }) {
  const S = `${P}/school-setup`;
  const [pv, setPv] = useState(null);
  const [file, setFile] = useState(null);
  const [ask, setAsk] = useState(null);
  const [drop, setDrop] = useState('');
  const [names, setNames] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const seq = useRef(0); // 마지막으로 고른 파일의 응답만 받는다
  const reset = () => { seq.current++; setPv(null); setFile(null); setAsk(null); setDrop(''); setNames(null); };
  async function down() {
    setErr('');
    try {
      const res = await fetch(`/api${S}/${step}/file`, { credentials: 'same-origin' });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('school.tab_excel.down_fail'));
      saveBlob(await res.blob(), t('school.setup_file.name', { 단계: t(`school.setup_step.${step}`) }) + '.xlsx');
    } catch (e) { setErr(e.message); }
  }
  async function pick(f) {
    if (!f || busy) return;
    const my = ++seq.current;
    setErr(''); setMsg(''); setBatch(null); setAsk(null); setDrop(''); setNames(null); setPv(null); setFile(null);
    try {
      const r = await api('POST', `${S}/${step}/preview`, f);
      if (my !== seq.current) return;
      setPv(r); setFile(f);
    } catch (e) { if (my === seq.current) setErr(e.message); }
  }
  async function apply(nm, sure) {
    if (!file) return; // 미리 보기 전엔 보낼 파일이 없다
    setBusy(true); setErr(''); setAsk(null); setDrop(''); setNames(nm || null);
    try {
      const q = [nm ? `names=${nm}` : '', sure ? 'drop=ok' : ''].filter(Boolean).join('&');
      const r = await api('POST', `${S}/${step}/apply${q ? `?${q}` : ''}`, file);
      setBatch(r.batchId || null);
      setMsg(t('school.tab_excel.applied', { 새로: r.added || 0, 고침: r.changed || 0, 지움: r.removed || 0 }));
      setPv(null); setFile(null); onDone?.();
    } catch (e) {
      if (e.status === 409 && e.body?.needNames) setAsk(e.message);
      else if (e.status === 409 && e.body?.needDrop) setDrop(e.message);
      else setErr(e.message);
    } finally { setBusy(false); }
  }
  async function undo() {
    setBusy(true); setErr('');
    try { const u = await api('POST', `${S}/undo`, { batchId: batch }); setBatch(null); setMsg(undoneText(u)); onDone?.(); } catch (e) { setErr(t('school.wizard_msg.fail', { 사유: e.message })); } finally { setBusy(false); }
  }
  const res = pv ? wholeLines(pv) : null;
  const dropText = pv?.dropText ?? '';
  const sure = !!dropText;
  return (
    <>
      <Button variant="subtle" size="compact-xs" data-testid={`tab-excel-down-${step}`} onClick={down}>{t('school.tab_excel.down')}</Button>
      <PickFile variant="subtle" size="compact-xs" accept=".xlsx" loading={busy} disabled={busy} data-testid={`tab-excel-pick-${step}`} onPick={pick}>{t('school.tab_excel.pick')}</PickFile>
      {(err || msg || pv || ask || drop) && (
        <Stack gap={4} w="100%" data-testid={`tab-excel-box-${step}`}>
          {err && <Alert color="red">{err}</Alert>}
          {msg && (
            <Alert color="green" data-testid={`tab-excel-done-${step}`}>
              {msg}{batch && <> <Button variant="subtle" size="compact-xs" disabled={busy} data-testid={`tab-excel-undo-${step}`} onClick={undo}>{t('school.wizard_btn.undo')}</Button></>}
            </Alert>
          )}
          {pv && (
            <Stack gap={4} data-testid={`tab-excel-preview-${step}`}>
              {res.lines.map((x, i) => <Text key={i} size="sm">{x}</Text>)}
              {!res.todo && !res.unread && <Text size="sm" c="dimmed">{t('school.whole_up.nothing')}</Text>}
              {res.unread > 0 && <Text size="sm" c="red">{t('school.whole_up.unread', { 개수: res.unread })}</Text>}
              {dropText && <Text size="sm" c="orange">{dropText}</Text>}
              <Group gap="xs">
                <Button size="xs" loading={busy} disabled={!res.todo || busy || !!ask} data-testid={`tab-excel-apply-${step}`} onClick={() => apply(null, sure)}>{t(dropText ? 'school.tab_excel.apply_drop' : 'school.tab_excel.apply')}</Button>
                <Button size="xs" variant="subtle" onClick={reset}>{t('school.tab_excel.cancel')}</Button>
              </Group>
            </Stack>
          )}
          {ask && <AskBox testid={`tab-excel-ask-${step}`} text={ask} busy={busy} onAdd={() => apply('add', sure)} onSkip={() => apply('skip', sure)} />}
          {drop && <AskBox testid={`tab-excel-drop-${step}`} text={drop} busy={busy} onAdd={() => apply(names, true)} addText={t('school.tab_excel.apply_drop')} />}
        </Stack>
      )}
    </>
  );
}
