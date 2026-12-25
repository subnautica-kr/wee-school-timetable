import { Fragment, useEffect, useRef, useState } from 'react';
import { ActionIcon, Alert, Badge, Button, Checkbox, FileButton, Group, Menu, Modal, Paper, Select, Stack, Switch, Table, Text, TextInput, Title } from '@mantine/core';
import { api } from '../api.js';
import { downloadTemp } from './csv.js';
import { t } from '../T.jsx';
import SetupLink from '../school/SetupLink.jsx';
import { 값이름 } from '../../../shared/text/index.js'; // 문구-예외: 함수 이름
import { MEMBER_STATUS, ROLE, USER_STATUS } from '../../../shared/codes.js';
import { cascadeOpts, useDelete } from '../DeleteDialog.jsx';
import { ConcurrentUntilModal, LinkModal, LinkRequestsBox, UnlinkedBox } from './AccountLink.jsx';
import BulkLink from './BulkLink.jsx';
import { rowMenuItems } from './rowMenu.js';
import { changeAskKey } from './rowChangeAsk.js';
import RosterExcel from './RosterExcel.jsx';
import TeacherSettings from './TeacherSettings.jsx';
import { visibleRows } from './teacherSettingsView.js';
import { TransferNote } from './Transfers.jsx';
import { useLastAdmin } from './LastAdminAsk.jsx';
import { useConfirm } from '../Confirm.jsx';
import { flaggedRows, forcePath, mergeBulkStatus, transferNote } from './forceView.js';
import { accountColumnShown, requestBadgeKeys, requestByLine } from './linkView.js';
import { dutyOptions, roleLabel, useOrgConfig } from '../orgConfig.js';

const ROLES = [ROLE.ORG_ADMIN, ROLE.STAFF, ROLE.VIEWER];
import { homeroomView, toggleId, vacatedCounts } from './homeroomView.js';
const STATUS_KEYS = [MEMBER_STATUS.ACTIVE, MEMBER_STATUS.LEAVE, MEMBER_STATUS.TRANSFERRED, MEMBER_STATUS.RETIRED]; // 저장 값 — 화면 낱말은 값이름 으로
const STATE_USING = '사용 중'; // 문구-예외: 저장 값
const FIELDS = [['name', t('roster.import_ui.field_name')], ['loginId', t('roster.import_ui.field_login')], ['role', t('roster.import_ui.field_role')], ['duty', t('roster.import_ui.field_duty')]];
const colName = (i) => t('roster.import_ui.col_n', { 번호: i + 1 }); // 문구-예외: 문구 변수 이름
const oddRow = (x) => t('roster.import_ui.odd_row', { 줄: x.line, 이름: x.name, 담당: x.duty }); // 문구-예외: 문구 변수 이름
const oddList = (o) => t('roster.import_ui.odd_list', { 목록: o.duties.join('·') }); // 문구-예외: 문구 변수 이름
const resetAsk = (m) => t('roster.row.reset_ask', { 이름: m.name }); // 문구-예외: 문구 변수 이름
const goText = (n) => t('roster.import_ui.go', { 수: n }); // 문구-예외: 문구 변수 이름
const resultTitle = (r) => t('roster.import_ui.result_title', { 만듦: r?.made ?? '', 못읽음: r?.failed ?? '' }); // 문구-예외: 문구 변수 이름
const classMissingText = (x) => t('roster.import_ui.class_missing', { 줄: x.line, 이름: x.name, 반: x.classroom }); // 문구-예외: 문구 변수 이름
const classTakenText = (x) => t('roster.import_ui.class_taken_line', { 줄: x.line, 이름: x.name, 문구: x.text }); // 문구-예외: 문구 변수 이름
const madeText = (r) => (r.warnings?.length ? t('roster.import_ui.made_warn', { 경고: r.warnings.map((w) => w.msg).join(' ') }) : t('roster.import_ui.made')); // 문구-예외: 문구 변수 이름

const download = downloadTemp;

// 선생님별 설정 오류는 그 줄 안에 띄운다(화면 맨 위 err 는 멀다) — 저장이 되면 지운다
function TeacherSettingsBox({ orgId, m, busy, onSaved }) {
  const [e, setE] = useState('');
  return (
    <Stack gap="xs">
      {e && <Alert color="red" data-testid="teacher-set-err">{e}</Alert>}
      <TeacherSettings orgId={orgId} m={m} busy={busy} onSaved={async () => { setE(''); await onSaved(); }} onError={setE} />
    </Stack>
  );
}

export default function Roster({ orgId, onGoSetup }) {
  const base = `/orgs/${orgId}/roster`;
  const cfg = useOrgConfig(`/orgs/${orgId}`);
  const roleData = ROLES.map((r) => ({ value: r, label: roleLabel(cfg, r) })); // 권한 키는 그대로, 보이는 글자만
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', birthDate: '', loginId: '', role: ROLE.STAFF, duty: null });
  const [temp, setTemp] = useState(null); // { loginId, temp }
  const [imp, setImp] = useState(null); // 열 맞추기 상태
  const [result, setResult] = useState(null);

  const [classes, setClasses] = useState([]);
  const [gatherOn, setGatherOn] = useState(false); // 낱개 모으기를 켠 학교에만 「교과별로 따로 모으기」 스위치가 보인다(서버가 센 값)
  const [unlinked, setUnlinked] = useState([]); // 「연결 안 된 계정」 묶음
  const [linkReqs, setLinkReqs] = useState([]); // 보낸 연결 요청(본인 승낙 대기) — 서버가 실명은 안 준다
  const [linkLine, setLinkLine] = useState(null); // 「계정 연결」 창 대상 줄
  const [unlinkAsk, setUnlinkAsk] = useState(null); // 「연결 해제」 확인 대상 줄
  const [concLine, setConcLine] = useState(null); // 「겸임 기한 바꾸기」 창 대상 줄
  const [okMsg, setOkMsg] = useState(''); // 겸임 연결·기한 변경 완료 문구
  const [moved, setMoved] = useState(null); // 줄 지우기로 계정이 묶음에 간 사람 이름
  const load = () => {
    api('GET', `${base}/unlinked`).then(setUnlinked).catch(() => setUnlinked([]));
    api('GET', `${base}/link-requests`).then((r) => setLinkReqs(Array.isArray(r) ? r : [])).catch(() => setLinkReqs([]));
    api('GET', `/orgs/${orgId}/classrooms`).then(setClasses).catch(() => setClasses([])); // 반 열·담임 빠짐 상자용 — 못 받아도 명단은 그린다
    api('GET', `${base}/gather-on`).then((r) => setGatherOn(!!r.gatherOn)).catch(() => setGatherOn(false)); // 못 받으면 스위치만 숨는다
    return api('GET', base).then(setRows).catch((e) => setErr(e.message));
  };
  useEffect(() => { load(); }, [orgId]);
  const [selfName, setSelfName] = useState(''); // 본인 줄 알림용 — 명단 줄에 사용자 번호가 없어 이름으로 맞춘다
  useEffect(() => { api('GET', '/auth/session').then((r) => setSelfName(r.user?.name || '')).catch(() => {}); }, []);
  const [openIds, setOpenIds] = useState(() => new Set()); // 「선생님별 설정」을 펼친 줄
  const [showAll, setShowAll] = useState(false); // 수업 없는 사람도 보기
  const { shown, hidden } = visibleRows(rows, showAll);
  const toggleOpen = (id) => setOpenIds(toggleId(openIds, id));
  const showAccount = accountColumnShown(rows);
  const hv = homeroomView(rows, classes);
  const noClassText = hv.noClass.join(', ');
  const noTeacherText = hv.noTeacher.join(', ');
  const [del, delBox] = useDelete();
  const [busy, setBusy] = useState(false); // 서버에 보내는 동안 단추를 잠근다(두 번 눌림 막기)
  const [note, setNote] = useState(null); // { 담임, 수업 } 담당이 빈 안내
  const [sel, setSel] = useState(() => new Set()); // 여러 줄 고르기
  const [bulkStatus, setBulkStatus] = useState(null);
  const [bulkRes, setBulkRes] = useState(null);
  const [ask, askBox, guarded] = useLastAdmin(); // 마지막 기관 관리자 경고 → 확인하면 force 로 다시
  const [askReset, resetBox] = useConfirm(); // 비밀번호 초기화는 이름을 보이고 한 번 묻는다
  const [bulkLink, setBulkLink] = useState(false); // 계정 일괄 연결 창
  const [moveNote, setMoveNote] = useState(null); // 학교 옮기기 안내(전출 요청이 나갔거나 그 자리에서 옮겨짐)
  const statusData = STATUS_KEYS.map((v) => ({ value: v, label: 값이름('membership.status', v) })); // 문구-예외: 함수 이름
  const [impErr, setImpErr] = useState(''); // 열 맞추기 창 안 오류(창 뒤 화면 맨 위에 뜨면 안 보인다)
  const [unlinkErr, setUnlinkErr] = useState(''); // 연결 해제 창 안 오류
  const uploadReset = useRef(null); // 같은 이름 파일을 고쳐 다시 골라도 onChange 가 돌게 비운다
  const run = async (fn, onErr = setErr) => {
    if (busy) return;
    onErr(''); setBusy(true);
    try { await fn(); await load(); } catch (e) { onErr(e.message); } finally { setBusy(false); }
  };

  // 앵커 링크는 이 화면에서 내려받기가 안 돼(같은 주소 fetch 는 됨) 받아서 직접 저장한다
  const getTemplate = () => run(async () => {
    const res = await fetch(`/api${base}/template`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(t('roster.import_ui.template_failed'));
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url; a.download = t('roster.import_ui.template_file');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000); // 사파리는 내려받기가 시작되기 전에 주소를 풀면 빈 동작이 된다(BackupButton 과 같은 꼴)
  });
  const [idErr, setIdErr] = useState(''); // 중복 아이디 안내는 아이디 칸 바로 아래에
  const add = (e) => {
    e.preventDefault();
    setIdErr('');
    run(async () => {
      let r;
      const body = { name: form.name, role: form.role, duty: form.duty, ...(form.birthDate.trim() ? { birthDate: form.birthDate.trim() } : {}), ...(form.loginId.trim() ? { loginId: form.loginId.trim() } : {}) };
      try { r = await api('POST', base, body); } catch (x) {
        if (x.status === 409 && form.loginId.trim()) { setIdErr(x.message); return; }
        throw x;
      }
      if (r.temp) setTemp({ name: form.name, loginId: r.loginId, temp: r.temp }); // 계정 없는 줄은 임시 비밀번호가 없다
      setForm({ name: '', birthDate: '', loginId: '', role: ROLE.STAFF, duty: null });
    });
  };
  const patch = (m, body) => run(async () => {
    const r = await guarded((force) => api('PATCH', `${base}/${m.id}`, force ? { ...body, force: true } : body));
    if (r) setNote(vacatedCounts(r));
  });
  const bulkApply = async () => {
    const ids = shown.filter((m) => sel.has(m.id)).map((m) => m.id); // 숨은 줄은 보내지 않는다
    if (!ids.length) { setSel(new Set()); return; }
    const 상태 = 값이름('membership.status', bulkStatus); // 문구-예외: 함수 이름
    if (!(await askReset(t('roster.bulk.apply_ask', { 수: ids.length, 상태 }), { yes: t('roster.bulk.apply') }))) return;
    return bulkRun(ids);
  };
  const bulkRun = (ids) => run(async () => {
    let r = await api('POST', `${base}/status`, { ids, status: bulkStatus });
    const flagged = flaggedRows(r.results); // 마지막 기관 관리자가 든 줄은 멈춰 있다 — 한 번 묻고 그 줄만 force 로 다시
    if (flagged.length) {
      const names = flagged.map((x) => rows.find((m) => m.id === x.id)?.name ?? '').filter(Boolean).join(', ');
      if (await ask(flagged[0].text, names)) r = mergeBulkStatus(r, await api('POST', `${base}/status`, { ids: flagged.map((x) => x.id), status: bulkStatus, force: true }));
    }
    setNote(vacatedCounts(r));
    setBulkRes({ changed: r.changed, failed: (r.results || []).filter((x) => !x.ok) });
    setSel(new Set()); setBulkStatus(null);
  });
  const doUnlink = () => run(async () => {
    const r = await guarded((force) => api('DELETE', forcePath(`${base}/${unlinkAsk.id}/link`, force)));
    if (r) setUnlinkAsk(null);
  }, setUnlinkErr);
  const post = (m, what) => run(async () => {
    const r = await api('POST', `${base}/${m.id}/${what}`);
    if (r.temp) setTemp({ name: m.name, loginId: r.loginId, temp: r.temp });
  });

  async function pick(file) {
    if (!file) return;
    setErr(''); setImpErr('');
    try {
      const r = await api('POST', `${base}/import/preview`, file);
      setImp({ headers: r.headers, rows: r.rows, truncated: r.truncated, map: r.mapping });
    } catch (e) {
      setErr(e.message);
    }
  }
  const mapped = () => imp.rows.map((cells) => Object.fromEntries(FIELDS.map(([k]) => [k, imp.map[k] >= 0 ? cells[imp.map[k]] ?? '' : ''])));
  const [odd, setOdd] = useState(null); // 목록 밖 담당 구분 줄 — 「그래도 올리기」 한 번 묻기(재확인 수위)
  const doImport = (confirm) => run(async () => {
    try {
      const r = await api('POST', `${base}/import`, { rows: mapped(), ...(confirm === true ? { confirm: true } : {}) });
      setResult(r);
      setImp(null);
      setOdd(null);
    } catch (e) {
      if (e.body?.needConfirm) setOdd(e.body); else throw e;
    }
  }, setImpErr);
  // 못 읽은 줄 빨강: 올리기 전에 화면에서도 같은 기준으로 미리 표시한다(서버가 최종 판정)
  const preBad = (r) => !r.name.trim() ? t('roster.import_ui.bad_name') : r.role && !ROLES.includes(r.role.trim()) ? t('roster.import_ui.bad_role') : '';
  const preOdd = (r) => { const d = (r.duty || '').trim(); return d && !cfg.duties.includes(d) && !/담임|전담|비교과/.test(d) ? t('roster.import_ui.odd_duty') : ''; }; // 문구-예외: 저장 값(담당 구분 기본값)

  const doDelete = (m) => del(cascadeOpts(`/orgs/${orgId}`, 'membership', m.id, m.name, `${base}/${m.id}`, {
    run: async () => { const r = await guarded((force) => api('DELETE', forcePath(`${base}/${m.id}`, force))); if (r) setMoved(r.unlinked ? m.name : null); }, title: t('roster.del.title', { 이름: m.name }), yes: t('roster.del.yes'), onDone: load,
    lead: t('roster.del.lead') + (hv.byMember[m.id] ? ` ${t('roster.del.has_duty')}` : '') }));
  const menuDo = {
    unlink: (m) => setUnlinkAsk(m),
    link: (m) => setLinkLine(m),
    concurrent: (m) => setConcLine(m),
    reset: async (m) => { if (await askReset(resetAsk(m), { yes: t('roster.row.reset_yes') })) post(m, 'reset-password'); },
    delete: doDelete,
  };
  // 줄 단추는 「…」 메뉴 하나 — 항목은 rowMenuItems 가 고른다(지우기는 맨 아래·빨강)
  const actions = (m) => (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon variant="default" size="sm" aria-label={t('roster.row.more')} disabled={busy}>…</ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {rowMenuItems(m).map((it) => (
          <Fragment key={it.key}>
            {it.danger && <Menu.Divider />}
            <Menu.Item color={it.danger ? 'red' : undefined} onClick={() => menuDo[it.key](m)}>{t(it.text)}</Menu.Item>
          </Fragment>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
  const pickChange = async (m, body) => { // 로그인·계정 연결이 끊기는 바꿈은 저장 전에 한 번 묻는다. 취소하면 patch 가 안 돌아 고르개는 원래 값(m.*) 그대로
    const k = changeAskKey(m, body, !!selfName && m.name === selfName);
    if (k && !(await askReset(t(`roster.row.change_ask_${k}`, { 이름: m.name }), { yes: t('roster.row.change_ask_yes') }))) return; // 문구-예외: 문구 변수 이름
    patch(m, body);
  };
  const statusSel = (m) => <Select aria-label={t('roster.row.status_pick')} data={statusData} value={m.listStatus} onChange={(v) => v && v !== m.listStatus && pickChange(m, { status: v })} allowDeselect={false} disabled={busy} size="xs" w={100} />;
  const pickBox = (m) => <Checkbox aria-label={m.name} checked={sel.has(m.id)} onChange={() => setSel(toggleId(sel, m.id))} />;
  const roleSel = (m) => <Select data={roleData} value={m.role} onChange={(v) => v && v !== m.role && pickChange(m, { role: v })} allowDeselect={false} disabled={busy} size="xs" w={120} />;
  const stateBadge = (m) => <Badge color={m.state === USER_STATUS.LOCKED ? 'red' : m.state === STATE_USING ? 'green' : m.hasAccount ? 'yellow' : 'gray'}>{m.state}</Badge>;
  const concText = (m) => (m.isConcurrent ? (m.concurrentUntil ? t('roster.concurrent_ui.badge', { 기한: m.concurrentUntil }) : t('roster.concurrent_ui.badge_open')) : ''); // 문구-예외: 문구 변수 이름
  const reqOf = requestByLine(linkReqs);
  const loginCell = (m) => (m.hasAccount ? m.loginId : t('roster.col.no_account'));
  const reqBadges = (m) => requestBadgeKeys(reqOf, m.id).map((k) => <Badge key={k} color={k === 'sent' ? 'blue' : 'gray'} variant="light" tt="none">{t(`roster.link_wait.${k}`)}</Badge>);
  const gatherSw = (m) => <Switch size="xs" aria-label={t('roster.gather_ui.switch')} title={t('roster.gather_ui.hint')} checked={!!m.gatherBySubject} onChange={(e) => patch(m, { gatherBySubject: e.currentTarget.checked })} disabled={busy} />;
  const accountCell = (m) => (
    <Group gap={6} wrap="wrap">
      <span>{loginCell(m)}</span>
      {m.isConcurrent && <Badge color="grape" variant="light" tt="none">{concText(m)}</Badge>}
    </Group>
  );
  const setBtn = (m) => <Button size="compact-xs" variant="subtle" onClick={() => toggleOpen(m.id)}>{openIds.has(m.id) ? t('roster.teacher_set.close') : t('roster.teacher_set.open')}</Button>;
  const setBox = (m) => <TeacherSettingsBox key={m.id} orgId={orgId} m={m} busy={busy} onSaved={load} />;
  const off = (m) => m.listStatus !== MEMBER_STATUS.ACTIVE;

  return (
    <Stack>
      {delBox}
      {askBox}{resetBox}
      <TransferNote note={moveNote} onClose={() => setMoveNote(null)} />
      <Title order={4}>{t('roster.head.title', { 수: rows.length })}</Title>
      {err && <Alert color="red">{err}</Alert>}
      {note && <Alert color="yellow" withCloseButton onClose={() => setNote(null)}>{t('roster.bulk.vacated', note)}</Alert>}
      {okMsg && <Alert color="green" withCloseButton onClose={() => setOkMsg('')}>{okMsg}</Alert>}
      {moved && <Alert color="blue" withCloseButton onClose={() => setMoved(null)}>{t('roster.moved.unlinked', { 이름: moved })}</Alert>}
      {bulkRes && (
        <Alert color={bulkRes.failed.length ? 'orange' : 'green'} withCloseButton onClose={() => setBulkRes(null)}>
          <Text size="sm">{t('roster.bulk.done', { 수: bulkRes.changed })}{bulkRes.failed.length > 0 && ` · ${t('roster.bulk.failed', { 수: bulkRes.failed.length })}`}</Text>
          {bulkRes.failed.map((x) => <Text key={x.id} size="xs">{x.error}</Text>)}
        </Alert>
      )}
      <form onSubmit={add}>
        <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0 }}>
          <Group align="flex-end">
            <TextInput label={t('roster.add.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.currentTarget.value })} required />
            <TextInput label={t('roster.add.birth')} placeholder="2001-03-05" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.currentTarget.value })} w={190} />
            <TextInput label={t('roster.add.login_id')} value={form.loginId} error={idErr || undefined} onChange={(e) => { setIdErr(''); setForm({ ...form, loginId: e.currentTarget.value }); }} />
            <Select label={t('roster.add.role')} data={roleData} value={form.role} onChange={(v) => setForm({ ...form, role: v })} allowDeselect={false} w={130} />
            <Select label={t('roster.add.duty')} data={dutyOptions(cfg, form.duty)} value={form.duty} onChange={(v) => setForm({ ...form, duty: v })} clearable w={130} />
            <Button type="submit" loading={busy}>{t('roster.add.submit')}</Button>
          </Group>
        </fieldset>
      </form>
      <Group>
        <RosterExcel base={base} onDone={load} />
        <Button variant="default" onClick={() => setBulkLink(true)}>{t('roster.bulk_link.open')}</Button>
        <SetupLink step="roster" onGo={onGoSetup} />
      </Group>
      <Group gap="xs">
        <Text size="xs" c="dimmed">{t('roster.excel_ui.other_hint')}</Text>
        <Button size="xs" variant="subtle" onClick={getTemplate}>{t('roster.excel_ui.other_template')}</Button>
        <FileButton resetRef={uploadReset} onChange={(f) => { pick(f); uploadReset.current?.(); }} accept=".xlsx">{(p) => <Button size="xs" variant="subtle" {...p}>{t('roster.excel_ui.other_upload')}</Button>}</FileButton>
      </Group>

      {(hv.noClass.length > 0 || hv.noTeacher.length > 0) && (
        <Alert color="yellow" title={t('roster.head.gap')}>
          {hv.noClass.length > 0 && <Text size="sm">{t('roster.head.no_class', { 이름: noClassText })}</Text>}
          {hv.noTeacher.length > 0 && <Text size="sm">{t('roster.head.no_teacher', { 반: noTeacherText })}</Text>}
        </Alert>
      )}
      {sel.size > 0 && (
        <Group>
          <Text size="sm">{t('roster.bulk.picked', { 수: sel.size })}</Text>
          <Select aria-label={t('roster.bulk.status')} placeholder={t('roster.bulk.status')} data={statusData} value={bulkStatus} onChange={setBulkStatus} size="xs" w={140} disabled={busy} />
          <Button size="xs" disabled={!bulkStatus} loading={busy} onClick={bulkApply}>{t('roster.bulk.apply')}</Button>
          <Button size="xs" variant="subtle" disabled={busy} onClick={() => { setSel(new Set()); setBulkStatus(null); }}>{t('roster.bulk.clear')}</Button>
        </Group>
      )}
      <Group gap="xs">
        <Switch size="xs" label={t('roster.teacher_set.show_all')} checked={showAll} onChange={(e) => setShowAll(e.currentTarget.checked)} />
        {!showAll && hidden > 0 && <Text size="xs" c="dimmed">{t('roster.teacher_set.hidden', { 수: hidden })}</Text>}
      </Group>
      <LinkRequestsBox base={base} items={linkReqs} onChanged={load} onError={setErr} onDone={setOkMsg} />
      <Stack gap="xs" hiddenFrom="sm">
        {shown.map((m) => (
          <Paper key={m.id} withBorder p="sm" opacity={off(m) ? 0.5 : 1}>
            <Group justify="space-between" wrap="nowrap">
              <Group gap="xs" wrap="nowrap">{pickBox(m)}<Text fw={600}>{m.name}{m.duty && <Text span size="xs" c="dimmed"> {m.duty}</Text>}</Text></Group>
              <Group gap={4} wrap="nowrap">{stateBadge(m)}{reqBadges(m)}</Group>
            </Group>
            <Text size="xs" c="dimmed" mb={4}>{showAccount && `${t('roster.account.col')} ${loginCell(m)}${m.isConcurrent ? ` (${concText(m)})` : ''} · `}{m.birthDate && `${m.birthDate} · `}{t('roster.col.classes')} {hv.byMember[m.id] || '-'} · {t('roster.col.last')} {m.lastLogin ? new Date(m.lastLogin).toLocaleString('ko-KR') : '-'}</Text>
            <Stack gap={6}>{roleSel(m)}{statusSel(m)}{gatherOn && <Group gap="xs">{gatherSw(m)}<Text size="xs">{t('roster.gather_ui.switch')}</Text></Group>}<Group justify="flex-end">{setBtn(m)}{actions(m)}</Group>{openIds.has(m.id) && setBox(m)}</Stack>
          </Paper>
        ))}
      </Stack>
      <Table.ScrollContainer minWidth={700} visibleFrom="sm">
        <Table striped>
          <Table.Thead><Table.Tr><Table.Th w={36}><Checkbox aria-label={t('roster.bulk.pick_all')} checked={shown.length > 0 && shown.every((m) => sel.has(m.id))} indeterminate={shown.some((m) => sel.has(m.id)) && !shown.every((m) => sel.has(m.id))} onChange={() => setSel(shown.length > 0 && shown.every((m) => sel.has(m.id)) ? new Set() : new Set(shown.map((m) => m.id)))} /></Table.Th><Table.Th>{t('roster.col.name')}</Table.Th><Table.Th>{t('roster.col.birth')}</Table.Th>{showAccount && <Table.Th>{t('roster.account.col')}</Table.Th>}<Table.Th>{t('roster.col.classes')}</Table.Th><Table.Th>{t('roster.col.role')}</Table.Th><Table.Th>{t('roster.col.status')}</Table.Th>{gatherOn && <Table.Th>{t('roster.col.gather')}</Table.Th>}<Table.Th /><Table.Th>{t('roster.col.last')}</Table.Th><Table.Th /></Table.Tr></Table.Thead>
          <Table.Tbody>
            {shown.map((m) => (
              <Fragment key={m.id}>
              <Table.Tr opacity={off(m) ? 0.5 : 1}>
                <Table.Td>{pickBox(m)}</Table.Td>
                <Table.Td>{m.name}{m.duty && <Text span size="xs" c="dimmed"> {m.duty}</Text>}</Table.Td>
                <Table.Td>{m.birthDate || t('roster.col.no_account')}</Table.Td>
                {showAccount && <Table.Td>{accountCell(m)}</Table.Td>}
                <Table.Td>{hv.byMember[m.id] || '-'}</Table.Td>
                <Table.Td>{roleSel(m)}</Table.Td>
                <Table.Td>{statusSel(m)}</Table.Td>
                {gatherOn && <Table.Td>{gatherSw(m)}</Table.Td>}
                <Table.Td><Group gap={4} wrap="nowrap">{stateBadge(m)}{reqBadges(m)}</Group></Table.Td>
                <Table.Td>{m.lastLogin ? new Date(m.lastLogin).toLocaleString('ko-KR') : '-'}</Table.Td>
                <Table.Td><Group gap={4} wrap="nowrap">{setBtn(m)}{actions(m)}</Group></Table.Td>
              </Table.Tr>
              {openIds.has(m.id) && <Table.Tr><Table.Td colSpan={12}>{setBox(m)}</Table.Td></Table.Tr>}
              </Fragment>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <UnlinkedBox base={base} items={unlinked} rows={rows} onChanged={load} onError={setErr} />
      {concLine && <ConcurrentUntilModal line={concLine} base={base} onClose={() => setConcLine(null)} onChanged={load} onDone={setOkMsg} onError={setErr} />}
      {linkLine && <LinkModal line={linkLine} onDone={setOkMsg} base={base} onClose={() => setLinkLine(null)} onChanged={load} onTemp={setTemp} onError={setErr} onTransfer={(r) => setMoveNote(transferNote(r))} />}
      {bulkLink && <BulkLink base={base} lines={rows} onClose={() => setBulkLink(false)} onChanged={load} />}
      <Modal opened={!!unlinkAsk} onClose={() => { setUnlinkAsk(null); setUnlinkErr(''); }} title={t('roster.unlink.title', { 이름: unlinkAsk?.name ?? '' })} centered>
        {unlinkAsk && (
          <Stack>
            {unlinkErr && <Alert color="red">{unlinkErr}</Alert>}
            <Text size="sm">{t('roster.unlink.lead', { 이름: unlinkAsk.name })}</Text>
            <Group justify="flex-end">
              <Button variant="default" disabled={busy} onClick={() => setUnlinkAsk(null)}>{t('roster.unlink.no')}</Button>
              <Button color="red" loading={busy} onClick={doUnlink}>{t('roster.unlink.yes')}</Button>
            </Group>
          </Stack>
        )}
      </Modal>

      <Modal opened={!!temp} onClose={() => setTemp(null)} title={t('roster.temp.title')} closeOnClickOutside={false} closeOnEscape={false}>
        <Stack>
          <Text>{t('roster.temp.login', { 아이디: temp?.loginId ?? '' })}</Text>
          <Text>{t('roster.temp.pw', { 비밀번호: temp?.temp ?? '' })}</Text>
          <Alert color="yellow">{t('roster.temp.warn')}</Alert>
          <Button variant="default" onClick={() => download(t('roster.temp.file'), [{ ok: true, name: temp.name, loginId: temp.loginId, temp: temp.temp }])}>{t('roster.temp.download')}</Button>
          <Button onClick={() => setTemp(null)}>{t('roster.temp.close')}</Button>
        </Stack>
      </Modal>

      <Modal opened={!!imp} onClose={() => setImp(null)} title={t('roster.import_ui.map_title')} size="xl">
        {imp && (
          <Stack>
            {impErr && <Alert color="red">{impErr}</Alert>}
            <Text size="sm">{t('roster.import_ui.map_lead')}{imp.truncated && t('roster.import_ui.truncated')}</Text>
            <Group>
              {FIELDS.map(([k, label]) => (
                <Select key={k} label={label} data={[{ value: '-1', label: t('roster.import_ui.col_none') }, ...imp.headers.map((h, i) => ({ value: String(i), label: h || colName(i) }))]} value={String(imp.map[k])} onChange={(v) => setImp({ ...imp, map: { ...imp.map, [k]: Number(v) } })} allowDeselect={false} w={150} />
              ))}
            </Group>
            <Table.ScrollContainer minWidth={500} mah={320}>
              <Table>
                <Table.Thead><Table.Tr><Table.Th>{t('roster.import_ui.line_head')}</Table.Th>{FIELDS.map(([, l]) => <Table.Th key={l}>{l}</Table.Th>)}<Table.Th /></Table.Tr></Table.Thead>
                <Table.Tbody>
                  {mapped().map((r, i) => (
                    <Table.Tr key={i} bg={preBad(r) ? 'red.1' : preOdd(r) ? 'orange.1' : undefined} c={preBad(r) ? 'red.9' : preOdd(r) ? 'orange.9' : undefined}>
                      <Table.Td>{i + 1}</Table.Td>{FIELDS.map(([k]) => <Table.Td key={k}>{r[k]}</Table.Td>)}<Table.Td>{preBad(r) || preOdd(r)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
            {odd && (
              <Alert color="orange" title={t('roster.import_ui.odd_title')}>
                {odd.odd.map((x) => <Text key={x.line} size="sm">{oddRow(x)}</Text>)}
                <Text size="xs" c="dimmed">{oddList(odd)}</Text>
                <Button mt="xs" color="orange" loading={busy} onClick={() => doImport(true)}>{t('roster.import_ui.odd_go')}</Button>
              </Alert>
            )}
            <Button onClick={() => doImport()} loading={busy} disabled={imp.map.name < 0}>{goText(imp.rows.length)}</Button>
          </Stack>
        )}
      </Modal>

      <Modal opened={!!result} onClose={() => setResult(null)} title={resultTitle(result)} size="xl">
        {result && (
          <Stack>
            <Alert color="yellow">{t('roster.import_ui.result_warn')}</Alert>
            {result.classMissing?.length > 0 && (
              <Alert color="orange" title={t('roster.import_ui.class_missing_title')} data-testid="import-class-missing">
                {result.classMissing.map((x) => <Text key={x.line} size="sm">{classMissingText(x)}</Text>)}
              </Alert>
            )}
            {result.classTaken?.length > 0 && (
              <Alert color="orange" title={t('roster.import_ui.class_taken_title')} data-testid="import-class-taken">
                {result.classTaken.map((x) => <Text key={x.line} size="sm">{classTakenText(x)}</Text>)}
              </Alert>
            )}
            <Button onClick={() => download(t('roster.temp.file'), result.results)} disabled={!result.made}>{t('roster.temp.download')}</Button>
            <Table.ScrollContainer minWidth={500} mah={320}>
              <Table>
                <Table.Tbody>
                  {result.results.map((r) => (
                    <Table.Tr key={r.line} bg={r.ok ? undefined : 'red.1'} c={r.ok ? undefined : 'red.9'}>
                      <Table.Td>{r.line}</Table.Td><Table.Td>{r.name}</Table.Td><Table.Td>{r.loginId}</Table.Td><Table.Td>{r.ok ? madeText(r) : r.error}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
