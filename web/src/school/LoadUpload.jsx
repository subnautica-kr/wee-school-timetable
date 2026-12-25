import { useState } from 'react';
import { Alert, Badge, Button, Checkbox, Collapse, Group, Stack, Table, Text } from '@mantine/core';
import { api, loadsWidePath } from '../api.js';
import { t } from '../T.jsx';
import { PickFile, WidePanel } from './SchoolSetup.jsx';
import { pairText } from '../../../shared/sameName.js';
import RecentExcel from './RecentExcel.jsx';

const undoneText = (r) => [t('school.wizard_msg.undone'), r?.notice].filter(Boolean).join(' '); // 반쯤 되돌렸으면 서버가 notice 로 까닭을 준다(T-1674)

// 시수표 엑셀 올리기 — 양식 받기 → 올리기 → 미리보기(읽음 초록 · 못 읽음 빨강) → 읽힌 줄만 반영.
// 교사를 못 찾은 줄은 버리지 않고 사유를 보이고, 「교사 빈 줄로 받기」(기본 꺼짐)를 켜면 교사 칸만 비운 채 받는다.
// 처음 보는 선생님·교과·반만 걸린 줄은 「새로 만들 이름」으로 읽은 줄에 세고, 반영하면 만들어 넣는다(T-1373 · 학교 자료 넣기와 같은 규칙).
// 반영은 올린 파일을 그대로 다시 보낸다 — 이미 자료가 있는 종류면 서버가 한 번 묻는다(409 needNames → 넣고 반영 | 그 줄만 빼고).
async function download(path, fallback) {
  const res = await fetch(`/api${path}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('school.load_upload.download_fail'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await res.blob());
  a.download = fallback;
  a.click();
  URL.revokeObjectURL(a.href);
}

const NOWRAP = { whiteSpace: 'nowrap' }; // 「4시수」·「연강」·「1-1」 이 칸 안에서 줄바꿈으로 잘리지 않게(T-1492 ㉕) — 좁으면 표 안에서만 가로로 민다
export default function LoadUpload({ P, onDone }) {
  const [pv, setPv] = useState(null);
  const [file, setFile] = useState(null);
  const [ask, setAsk] = useState(null);
  const [blank, setBlank] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [made, setMade] = useState([]); // 새로 만든 이름 알림 줄(이름을 펴서)
  const [batch, setBatch] = useState(null); // 되돌리기 묶음 번호
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false); // 접힌 「다른 양식」
  const [seed, setSeed] = useState(null); // 반 고르기 양식이 들어와 그 길로 넘긴 파일
  const [stamp, setStamp] = useState(0); // 최근 반영 목록 다시 읽기(다른 파일을 골라도 앞 반영은 거기서 되돌린다)
  async function pick(f) {
    if (busy) return;
    setErr(''); setMsg(''); setMade([]); setBatch(null); setPv(null); setBlank(false); setAsk(null); setFile(f); setSeed(null);
    setBusy(true);
    try { const r = await api('POST', `${P}/loads/preview`, f); if (r.wide) setSeed(f); else setPv(r); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  const take = pv ? pv.rows.filter((x) => x.ok || x.fill || (blank && x.blank_teacher_ok)) : [];
  const newNames = Object.values(pv?.names || {}).flat();
  const newList = newNames.join(', ');
  const maybeText = (pairs) => (pairs?.length ? t('school.setup_names.maybe_same', { 쌍: pairText(pairs) }) : '');
  const rowNames = (x) => x.names.map((n) => n.value).join(', ');
  // names: 처음 보는 이름을 물었을 때 고른 쪽 — 'add' | 'skip'
  async function apply(names) {
    if (busy) return;
    setErr(''); setAsk(null); setBusy(true);
    try {
      const q = [blank ? 'blank=1' : '', names ? `names=${names}` : ''].filter(Boolean).join('&');
      const r = await api('POST', `${P}/loads/apply${q ? `?${q}` : ''}`, file);
      const madeLine = (k, xs) => { const names = xs.join(', '); return ` ${t(`school.setup_names.${k}`, { 개수: xs.length, 이름: names })}`; };
      setMade([...Object.entries(r.made || {}).filter(([, xs]) => xs.length).map(([k, xs]) => madeLine(k, xs).trim()), ...(r.similar?.length ? [maybeText(r.similar)] : [])]);
      setBatch(r.batchId || null); setStamp((n) => n + 1);
      const shown = (r.notTaken || []).slice(0, 5).map((n) => t('school.load_upload.not_taken_item', { 줄: n.line, 이유: n.reason })).join(', ');
      const notTaken = shown ? t('school.load_upload.not_taken', { 목록: shown }) + ((r.notTaken || []).length > 5 ? t('school.load_upload.not_taken_more') : '') : '';
      setMsg(t('school.load_upload.applied', { 줄수: r.applied, 새로: r.created, 고침: r.updated, 건너뜀: r.skipped ? t('school.load_upload.applied_skipped', { 건너뜀: r.skipped }) : '' }) + notTaken + (r.warnings || []).map((w) => t('school.load_upload.applied_warn', { 내용: w.detail })).join('') );
      setPv(null); setFile(null); onDone?.();
    } catch (x) {
      if (x.status === 409 && x.body?.needNames) setAsk(x.message);
      else setErr(x.message);
    } finally { setBusy(false); }
  }
  async function undo(id = batch) {
    setBusy(true); setErr('');
    try { const u = await api('POST', `${P}/school-setup/undo`, { batchId: id }); if (id === batch) { setBatch(null); setMade([]); } setMsg(undoneText(u)); setStamp((n) => n + 1); onDone?.(); } catch (x) { setErr(t('school.wizard_msg.fail', { 사유: x.message })); } finally { setBusy(false); }
  }
  return (
    <Stack gap="xs">
      <Group>
        <Button variant="default" onClick={() => download(loadsWidePath(P), t('school.excel.file_wide')).catch((e) => setErr(e.message))} data-testid="load-wide-down">{t('school.wide_up.down_filled')}</Button>
        <PickFile variant="default" accept=".xlsx,.hwpx" onPick={pick} loading={busy} disabled={busy} data-testid="load-pick">{t('school.wide_up.pick')}</PickFile>
        <Button variant="subtle" onClick={() => setMore((v) => !v)} data-testid="load-more">{t('school.wide_up.other_forms')}</Button>
      </Group>
      <Collapse in={more}>
        <Stack gap="xs" data-testid="load-others-box">
        <Text size="sm">{t('school.load_upload.intro_a')}<b>1,3,5</b>{t('school.load_upload.intro_b')}<b>1~4</b>{t('school.load_upload.intro_c')}</Text>
        <Group data-testid="load-others">
          <Button variant="subtle" onClick={() => download(`${P}/loads/template`, t('school.excel.file_loads_template')).catch((e) => setErr(e.message))}>{t('school.load_upload.template_button')}</Button>
          <Button variant="subtle" onClick={() => download(loadsWidePath(P, true), t('school.excel.file_wide')).catch((e) => setErr(e.message))}>{t('school.wide_up.down_blank')}</Button>
        </Group>
        </Stack>
      </Collapse>
      {seed && <><Text size="sm" c="dimmed" data-testid="load-redirect">{t('school.wide_up.redirect')}</Text><WidePanel S={`${P}/school-setup`} P={P} onChanged={() => { setSeed(null); onDone?.(); }} seed={seed} bare /></>}
      <RecentExcel P={P} query="table=teaching_load" stamp={stamp} busy={busy} onUndo={undo} testid="load-recent" />
      {err && <Alert color="red">{err}</Alert>}
      {msg && (
        <Alert color="green">
          {msg}{batch && <> <Button variant="subtle" size="compact-xs" disabled={busy} data-testid="load-undo" onClick={() => undo()}>{t('school.wizard_btn.undo')}</Button></>}
          {made.map((x, i) => <Text key={i} size="sm" data-testid="load-made">{x}</Text>)}
        </Alert>
      )}
      {pv && (
        <>
          <Group><Badge color="green">{t('school.load_upload.read_badge', { 개수: pv.ok })}</Badge><Badge color="red">{t('school.load_upload.unread_badge', { 개수: pv.unread })}</Badge></Group>
          {newNames.length > 0 && <Text size="sm" c="blue" data-testid="load-new-names">{t('school.load_upload.new_names', { 개수: newNames.length, 이름: newList })}</Text>}
          {pv.similar?.length > 0 && <Text size="sm" c="orange" data-testid="load-maybe-same">{maybeText(pv.similar)}</Text>}
          <Table.ScrollContainer minWidth={0} type="native"><Table withTableBorder>
            <Table.Thead><Table.Tr><Table.Th>{t('school.load_upload.col_line')}</Table.Th><Table.Th>{t('school.load_upload.col_teacher')}</Table.Th><Table.Th>{t('school.load_upload.col_subject')}</Table.Th><Table.Th style={NOWRAP}>{t('school.load_upload.col_class')}</Table.Th><Table.Th style={NOWRAP}>{t('school.load_upload.col_hours')}</Table.Th><Table.Th style={NOWRAP}>{t('school.load_upload.col_block')}</Table.Th><Table.Th>{t('school.load_upload.col_second')}</Table.Th><Table.Th>{t('school.load_upload.col_note')}</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {pv.rows.map((x) => (
                <Table.Tr key={x.line} style={x.ok ? undefined : x.fill ? { background: 'var(--mantine-color-blue-0)' } : { color: 'var(--mantine-color-red-7)', background: 'var(--mantine-color-red-0)' }}>
                  <Table.Td>{x.line}</Table.Td><Table.Td>{x.teacher || '?'}</Table.Td><Table.Td>{x.subject || '?'}</Table.Td><Table.Td style={NOWRAP}>{x.target}</Table.Td><Table.Td style={NOWRAP}>{x.hours ?? '?'}</Table.Td><Table.Td style={NOWRAP}>{x.block > 1 ? t('school.load_upload.block_cell', { 연강: x.block }) : ''}</Table.Td><Table.Td>{x.second_teacher ? `${x.second_teacher}${x.second_hours != null ? t('school.load_upload.second_with', { 시수: x.second_hours }) : ''}` : ''}</Table.Td><Table.Td>{x.fill ? t('school.load_upload.fill_note', { 이름: rowNames(x) }) : x.reason}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table></Table.ScrollContainer>
          {pv.blankTeacher > 0 && <Checkbox checked={blank} onChange={(e) => setBlank(e.currentTarget.checked)} label={t('school.load_upload.blank_label', { 개수: pv.blankTeacher })} />}
          {ask && (
            <Alert color="yellow" data-testid="load-names-ask">
              <Stack gap={4}>
                <Text size="sm">{ask}</Text>
                <Group>
                  <Button size="xs" disabled={busy} onClick={() => apply('add')}>{t('school.setup_names.add')}</Button>
                  <Button size="xs" variant="default" disabled={busy} onClick={() => apply('skip')}>{t('school.setup_names.skip')}</Button>
                </Group>
              </Stack>
            </Alert>
          )}
          <Group><Button disabled={!take.length || !!ask || busy} loading={busy} onClick={() => apply(null)}>{t('school.load_upload.apply_button', { 개수: take.length })}</Button>{pv.unread - (blank ? pv.blankTeacher : 0) > 0 && <Text size="sm" c="red">{t('school.load_upload.red_note')}</Text>}</Group>
        </>
      )}
    </Stack>
  );
}
