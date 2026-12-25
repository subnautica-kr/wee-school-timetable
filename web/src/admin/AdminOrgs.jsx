import { useEffect, useState } from 'react';
import { Alert, Autocomplete, Badge, Button, Code, Group, Modal, Select, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { t, 값이름 as valueName } from '../../../shared/text/index.js'; // 문구-예외: 함수 이름
import { ORG_STATUS, ROLE } from '../../../shared/codes.js';
import { downloadTemp } from './csv.js';
import { useDelete } from '../DeleteDialog.jsx';
import { deleteOrgBlock } from '../deleteDialog.js';
import AdminAccounts from './AdminAccounts.jsx';
import { useConfirm } from '../Confirm.jsx';
import { useLastAdmin } from './LastAdminAsk.jsx';
import { forcePath } from './forceView.js';

const KINDS = ['초', '중', '고']; // 문구-예외: 저장 값 — 자주 쓰는 구분(글자는 자유)
const KIND_TOP = '상위 기관'; // 문구-예외: 저장 값
// 알려진 구분은 화면 낱말(초 → 초등학교)로, 그 밖 글자는 그대로. 입력 칸에서 낱말을 고르면 저장 값으로 되돌린다.
const kindName = (k) => (KINDS.includes(k) || k === KIND_TOP ? valueName('org.kind', k) : k);
const kindValue = (v) => KINDS.concat(KIND_TOP).find((k) => kindName(k) === v) ?? v;
const ROLES = [ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER];
// 제목·안내에 기관·사람 이름을 끼우는 글 — 변수 이름이 한글이라 한 줄씩 모았다
const orgTitle = (k, o) => t(`admin.orgs.${k}`, { 기관: o?.name ?? '' }); // 문구-예외: 문구 변수 이름
const delUserTitle = (a) => t('admin.orgs.delete_user_title', { 아이디: a.loginId }); // 문구-예외: 문구 변수 이름
const delUserLead = (a) => t('admin.orgs.delete_user_lead', { 이름: a.name }); // 문구-예외: 문구 변수 이름
// 시스템 관리자 화면 — 기관 등록 · 상태 · 첫 관리자 · 비밀번호 초기화. 기관 안 데이터는 이 화면에 없다.
export default function AdminOrgs() {
  const [orgs, setOrgs] = useState([]);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', ilgoaName: '', orgCode: '', kind: KINDS[0] });
  const [temp, setTemp] = useState(null); // { title, loginId, temp }
  const [admin, setAdmin] = useState(null); // 첫 관리자 만들기 대상 기관
  const [adminForm, setAdminForm] = useState({ name: '', loginId: '' });
  const [conc, setConc] = useState(null); // 겸임 소속 추가 대상 기관
  const [concForm, setConcForm] = useState({ loginId: '', role: ROLE.STAFF });
  const [reset, setReset] = useState(null); // { org, admins }
  const [gone, setGone] = useState([]); // T-1772 지운 기관(되살리기)
  const [note, setNote] = useState('');
  const [del, delBox] = useDelete();
  const [ask, confirmBox] = useConfirm();
  const [, askBox, guarded] = useLastAdmin();

  const load = () => Promise.all([api('GET', '/admin/orgs').then(setOrgs), api('GET', '/admin/orgs-deleted').then(setGone)]).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const run = async (fn) => {
    setErr('');
    setNote('');
    try { await fn(); await load(); } catch (e) { setErr(e.message); }
  };

  const register = (e) => {
    e.preventDefault();
    run(async () => {
      await api('POST', '/admin/orgs', { ...form, ilgoaName: form.ilgoaName || null, orgCode: form.orgCode || null });
      setForm({ name: '', ilgoaName: '', orgCode: '', kind: KINDS[0] });
    });
  };
  const toggle = (o) => run(() => api('PATCH', `/admin/orgs/${o.id}`, { status: o.status === ORG_STATUS.USE ? ORG_STATUS.STOPPED : ORG_STATUS.USE }));
  const makeAdmin = (e) => {
    e.preventDefault();
    run(async () => {
      // T-1772 이미 있는 계정이면 서버가 409 needConfirm 으로 누구 계정인지 알려 준다 — 되물어 확인받았을 때만 붙인다
      const send = (confirm) => api('POST', `/admin/orgs/${admin.id}/first-admin`, confirm ? { ...adminForm, confirm: true } : adminForm);
      let r;
      try { r = await send(false); } catch (e2) {
        if (!(e2.status === 409 && e2.body?.needConfirm)) throw e2;
        if (!(await ask(e2.message, { yes: t('admin.orgs.first_existing_yes') }))) return;
        r = await send(true);
      }
      setTemp({ title: orgTitle('temp_first', admin), loginId: r.loginId, temp: r.temp, existing: r.existing });
      setAdmin(null);
      setAdminForm({ name: '', loginId: '' });
    });
  };
  const addConc = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api('POST', `/admin/orgs/${conc.id}/members`, concForm);
      setTemp({ title: orgTitle('temp_conc', conc), loginId: r.loginId, temp: null });
      setConc(null);
      setConcForm({ loginId: '', role: ROLE.STAFF });
    });
  };
  const openReset = (o) => run(async () => setReset({ org: o, admins: await api('GET', `/admin/orgs/${o.id}/admins`) }));
  const doReset = (a) => run(async () => {
    const r = await api('POST', `/admin/orgs/${reset.org.id}/reset-password`, { userId: a.userId });
    setTemp({ title: orgTitle('temp_reset', reset.org), loginId: a.loginId, temp: r.temp });
    setReset(null);
  });

  const askDeleteOrg = (o) => {
    const block = deleteOrgBlock(o);
    if (block) { setErr(block); return; }
    setErr('');
    del({
      title: orgTitle('delete_org_title', o), danger: true, typeLabel: t('admin.orgs.delete_org_type'), yes: t('admin.orgs.delete_org_yes'),
      lead: t('admin.orgs.delete_org_lead'),
      previewPath: `/admin/orgs/${o.id}/delete-preview`, run: (typed) => api('DELETE', `/admin/orgs/${o.id}`, { confirm: typed }), onDone: load,
    });
  };
  const restore = async (o) => {
    if (!(await ask(t('admin.orgs.restore_ask', { 학교: o.name }), { yes: t('admin.orgs.restore_yes') }))) return;
    run(async () => {
      const r = await api('POST', `/admin/orgs/${o.id}/restore`);
      setNote(t('admin.orgs.restore_done', { 학교: r.name, 계정: r.accounts }));
    });
  };
  const demote = (a) => run(async () => {
    await guarded((force) => api('POST', forcePath(`/admin/orgs/${reset.org.id}/admins/${a.userId}/demote`, force)));
    setReset({ org: reset.org, admins: await api('GET', `/admin/orgs/${reset.org.id}/admins`) });
  });
  const askDeleteUser = (a) => del({
    title: delUserTitle(a), danger: true, typeLabel: t('admin.orgs.delete_user_type'), expect: a.loginId, yes: t('admin.orgs.delete_user_yes'),
    lead: delUserLead(a), previewPath: `/admin/users/${a.userId}/delete-preview`,
    run: (typed) => guarded((force) => api('DELETE', `/admin/users/${a.userId}`, force ? { confirm: typed, force: true } : { confirm: typed })),
    onDone: () => openReset(reset.org),
  });

  return (
    <Stack>
      {delBox}
      {confirmBox}
      {askBox}
      <Title order={4}>{t('admin.orgs.title')}</Title>
      {err && <Alert color="red">{err}</Alert>}
      {note && <Alert color="green">{note}</Alert>}
      <form onSubmit={register}>
        <Group align="flex-end">
          <TextInput label={t('admin.orgs.name_label')} value={form.name} onChange={(e) => setForm({ ...form, name: e.currentTarget.value })} required />
          <TextInput label={t('admin.orgs.ilgoa_label')} description={t('admin.orgs.ilgoa_hint')} value={form.ilgoaName} onChange={(e) => setForm({ ...form, ilgoaName: e.currentTarget.value })} />
          <TextInput label={t('admin.orgs.code_label')} value={form.orgCode} onChange={(e) => setForm({ ...form, orgCode: e.currentTarget.value })} w={140} />
          <Autocomplete label={t('admin.orgs.kind_label')} data={KINDS.map((k) => kindName(k))} value={kindName(form.kind)} onChange={(v) => setForm({ ...form, kind: kindValue(v) })} maxLength={20} w={130} />
          <Button type="submit">{t('admin.orgs.register')}</Button>
        </Group>
      </form>
      <Table.ScrollContainer minWidth={600}>
        <Table striped>
          <Table.Thead><Table.Tr><Table.Th>{t('admin.orgs.col_org')}</Table.Th><Table.Th>{t('admin.orgs.col_admins')}</Table.Th><Table.Th>{t('admin.orgs.col_users')}</Table.Th><Table.Th>{t('admin.orgs.col_last')}</Table.Th><Table.Th>{t('admin.orgs.col_status')}</Table.Th><Table.Th /></Table.Tr></Table.Thead>
          <Table.Tbody>
            {orgs.map((o) => (
              <Table.Tr key={o.id}>
                <Table.Td>{o.name} <Text span size="xs" c="dimmed">{kindName(o.kind)}</Text></Table.Td>
                <Table.Td>{o.admins}</Table.Td>
                <Table.Td>{o.users}</Table.Td>
                <Table.Td>{o.lastActive ? new Date(o.lastActive).toLocaleString('ko-KR') : '-'}</Table.Td>
                <Table.Td><Badge color={o.status === ORG_STATUS.USE ? 'green' : 'gray'}>{valueName('org.status', o.status)}</Badge></Table.Td>
                <Table.Td>
                  {o.kind !== KIND_TOP && (
                    <Group gap="xs" wrap="nowrap">
                      <Button size="xs" variant="default" onClick={() => toggle(o)}>{o.status === ORG_STATUS.USE ? t('admin.orgs.stop') : t('admin.orgs.to_use')}</Button>
                      <Button size="xs" variant="default" onClick={() => setAdmin(o)}>{t('admin.orgs.first_button')}</Button>
                      <Button size="xs" variant="default" onClick={() => setConc(o)}>{t('admin.orgs.conc_button')}</Button>
                      <Button size="xs" variant="default" onClick={() => openReset(o)}>{t('admin.orgs.manage_button')}</Button>
                      <Button size="xs" color="red" variant="light" onClick={() => askDeleteOrg(o)}>{t('admin.orgs.delete_button')}</Button>
                    </Group>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <Title order={5}>{t('admin.orgs.deleted_title')}</Title>
      {gone.length === 0 ? <Text size="sm" c="dimmed">{t('admin.orgs.deleted_none')}</Text> : (
        <Table.ScrollContainer minWidth={500}>
          <Table striped>
            <Table.Thead><Table.Tr><Table.Th>{t('admin.orgs.col_org')}</Table.Th><Table.Th>{t('admin.orgs.col_deleted_at')}</Table.Th><Table.Th>{t('admin.orgs.col_deleted_accounts')}</Table.Th><Table.Th /></Table.Tr></Table.Thead>
            <Table.Tbody>
              {gone.map((o) => (
                <Table.Tr key={o.id}>
                  <Table.Td>{o.name} <Text span size="xs" c="dimmed">{kindName(o.kind)}</Text></Table.Td>
                  <Table.Td>{new Date(o.deletedAt).toLocaleString('ko-KR')}</Table.Td>
                  <Table.Td>{o.accounts}</Table.Td>
                  <Table.Td><Button size="xs" variant="default" onClick={() => restore(o)}>{t('admin.orgs.restore_button')}</Button></Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}

      <AdminAccounts onGo={(s) => { const o = orgs.find((x) => x.id === s.id); if (o) setAdmin(o); }} />

      <Modal opened={!!admin} onClose={() => setAdmin(null)} title={orgTitle('first_modal', admin)}>
        <form onSubmit={makeAdmin}>
          <Stack>
            <TextInput label={t('admin.orgs.person_name')} value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.currentTarget.value })} required />
            <TextInput label={t('admin.orgs.login_label')} description={t('admin.orgs.first_hint')} value={adminForm.loginId} onChange={(e) => setAdminForm({ ...adminForm, loginId: e.currentTarget.value })} required />
            <Button type="submit">{t('admin.orgs.create')}</Button>
          </Stack>
        </form>
      </Modal>
      <Modal opened={!!conc} onClose={() => setConc(null)} title={orgTitle('conc_modal', conc)}>
        <form onSubmit={addConc}>
          <Stack>
            <TextInput label={t('admin.orgs.login_label')} description={t('admin.orgs.conc_hint')} value={concForm.loginId} onChange={(e) => setConcForm({ ...concForm, loginId: e.currentTarget.value })} required />
            <Select label={t('admin.orgs.role_label')} data={ROLES.map((r) => ({ value: r, label: valueName('role.name', r) }))} value={concForm.role} onChange={(v) => setConcForm({ ...concForm, role: v })} allowDeselect={false} />
            <Button type="submit">{t('admin.orgs.conc_submit')}</Button>
          </Stack>
        </form>
      </Modal>
      <Modal opened={!!reset} onClose={() => setReset(null)} title={orgTitle('manage_modal', reset?.org)}>
        <Stack>
          {reset?.admins.length === 0 && <Text>{t('admin.orgs.no_admin')}</Text>}
          {reset?.admins.map((a) => (
            <Group key={a.userId} justify="space-between">
              <Text>{a.name} ({a.loginId})</Text>
              <Group gap="xs">
                <Button size="xs" color="red" variant="light" onClick={() => doReset(a)}>{t('admin.orgs.reset')}</Button>
                <Button size="xs" variant="default" title={t('admin.orgs.demote_hint')} onClick={async () => { if (await ask(t('admin.orgs.demote_ask', { 이름: a.name }), { yes: t('admin.orgs.demote_yes') })) demote(a); }}>{t('admin.orgs.demote')}</Button>
                <Button size="xs" color="red" variant="outline" onClick={() => askDeleteUser(a)}>{t('admin.orgs.delete_account')}</Button>
              </Group>
            </Group>
          ))}
        </Stack>
      </Modal>
      <Modal opened={!!temp} onClose={() => setTemp(null)} title={temp?.title}>
        <Stack>
          <Text>ID <Code>{temp?.loginId}</Code></Text>
          {temp?.temp ? <Text>{t('admin.orgs.temp_pw')} <Code fz="lg">{temp.temp}</Code></Text> : <Text>{t('admin.orgs.existing_note')}</Text>}
          {temp?.temp && <Alert color="yellow">{t('admin.orgs.close_warn')}</Alert>}
          {temp?.temp && <Button variant="default" onClick={() => downloadTemp(t('admin.orgs.csv_name'), [{ name: temp.title, loginId: temp.loginId, temp: temp.temp }])}>{t('admin.orgs.csv_button')}</Button>}
          <Button onClick={() => setTemp(null)}>{t('admin.orgs.close')}</Button>
        </Stack>
      </Modal>
    </Stack>
  );
}
