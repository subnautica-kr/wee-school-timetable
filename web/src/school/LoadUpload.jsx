import { useState } from 'react';
import { Alert, Badge, Button, Checkbox, Group, Stack, Table, Text } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';

// 시수표 엑셀 올리기 — 양식 받기 → 올리기 → 미리보기(읽음 초록 · 못 읽음 빨강) → 읽힌 줄만 반영.
// 교사를 못 찾은 줄은 버리지 않고 사유를 보이고, 「교사 빈 줄로 받기」(기본 꺼짐)를 켜면 교사 칸만 비운 채 받는다.
async function download(path, fallback) {
  const res = await fetch(`/api${path}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || t('school.load_upload.download_fail'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await res.blob());
  a.download = fallback;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function LoadUpload({ P, onDone }) {
  const [pv, setPv] = useState(null);
  const [blank, setBlank] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  async function pick(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setErr(''); setMsg(''); setPv(null); setBlank(false);
    try { setPv(await api('POST', `${P}/loads/preview`, f)); } catch (x) { setErr(x.message); }
  }
  const take = pv ? pv.rows.filter((x) => x.ok || (blank && x.blank_teacher_ok)) : [];
  async function apply() {
    try {
      const r = await api('POST', `${P}/loads/apply`, { rows: take.map((x) => ({ membership_id: x.ok ? x.membership_id : null, subject_id: x.subject_id, classroom_ids: x.classroom_ids, hours: x.hours, block: x.block, ...(x.second_membership_id ? { second_membership_id: x.second_membership_id, second_hours: x.second_hours ?? null } : {}) })) });
      setMsg(t('school.load_upload.applied', { 줄수: r.applied, 새로: r.created, 고침: r.updated, 건너뜀: r.skipped ? t('school.load_upload.applied_skipped', { 건너뜀: r.skipped }) : '' }) + (r.warnings || []).map((w) => t('school.load_upload.applied_warn', { 내용: w.detail })).join(''));
      setPv(null); onDone?.();
    } catch (x) { setErr(x.message); }
  }
  return (
    <Stack gap="xs">
      <Text size="sm">{t('school.load_upload.intro_a')}<b>1,3,5</b>{t('school.load_upload.intro_b')}<b>1~4</b>{t('school.load_upload.intro_c')}</Text>
      <Group>
        <Button component="label" variant="default">{t('school.load_upload.pick_button')}<input type="file" hidden accept=".xlsx,.hwpx" onChange={pick} /></Button>
        <Button variant="subtle" onClick={() => download(`${P}/loads/template`, 'loads-template.xlsx').catch((e) => setErr(e.message))}>{t('school.load_upload.template_button')}</Button>
      </Group>
      {err && <Alert color="red">{err}</Alert>}
      {msg && <Alert color="green">{msg}</Alert>}
      {pv && (
        <>
          <Group><Badge color="green">{t('school.load_upload.read_badge', { 개수: pv.ok })}</Badge><Badge color="red">{t('school.load_upload.unread_badge', { 개수: pv.unread })}</Badge></Group>
          <Table withTableBorder>
            <Table.Thead><Table.Tr><Table.Th>{t('school.load_upload.col_line')}</Table.Th><Table.Th>{t('school.load_upload.col_teacher')}</Table.Th><Table.Th>{t('school.load_upload.col_subject')}</Table.Th><Table.Th>{t('school.load_upload.col_class')}</Table.Th><Table.Th>{t('school.load_upload.col_hours')}</Table.Th><Table.Th>{t('school.load_upload.col_block')}</Table.Th><Table.Th>{t('school.load_upload.col_second')}</Table.Th><Table.Th>{t('school.load_upload.col_note')}</Table.Th></Table.Tr></Table.Thead>
            <Table.Tbody>
              {pv.rows.map((x) => (
                <Table.Tr key={x.line} style={x.ok ? undefined : { color: 'var(--mantine-color-red-7)', background: 'var(--mantine-color-red-0)' }}>
                  <Table.Td>{x.line}</Table.Td><Table.Td>{x.teacher || '?'}</Table.Td><Table.Td>{x.subject || '?'}</Table.Td><Table.Td>{x.target}</Table.Td><Table.Td>{x.hours ?? '?'}</Table.Td><Table.Td>{x.block > 1 ? t('school.load_upload.block_cell', { 연강: x.block }) : ''}</Table.Td><Table.Td>{x.second_teacher ? `${x.second_teacher}${x.second_hours != null ? t('school.load_upload.second_with', { 시수: x.second_hours }) : ''}` : ''}</Table.Td><Table.Td>{x.reason}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          {pv.blankTeacher > 0 && <Checkbox checked={blank} onChange={(e) => setBlank(e.currentTarget.checked)} label={t('school.load_upload.blank_label', { 개수: pv.blankTeacher })} />}
          <Group><Button disabled={!take.length} onClick={apply}>{t('school.load_upload.apply_button', { 개수: take.length })}</Button>{pv.unread - (blank ? pv.blankTeacher : 0) > 0 && <Text size="sm" c="red">{t('school.load_upload.red_note')}</Text>}</Group>
        </>
      )}
    </Stack>
  );
}
