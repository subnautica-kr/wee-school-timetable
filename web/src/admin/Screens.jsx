import { Fragment, createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Button, Container, Group, Select, Tabs, Text, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { pendingCount } from './pendingCount.js';
import { ROLE } from '../../../shared/codes.js';
import ChangePassword from './ChangePassword.jsx';
import AdminOrgs from './AdminOrgs.jsx';
import Roster from './Roster.jsx';
import Approve from './Approve.jsx';
import MyOrg from './MyOrg.jsx';
import AuditLog from './AuditLog.jsx';
import ErrorReports from './ErrorReports.jsx';
import SchoolPage from '../school/SchoolPage.jsx';
import Grid from '../grid/Grid.jsx';
import Mine from '../grid/Mine.jsx';
import AutoGen from '../generate/AutoGen.jsx';
import SoftSettings from '../rules/SoftSettings.jsx';
import OrgConfig from '../settings/OrgConfig.jsx';
import BackupButton from './BackupButton.jsx';
import TrashBox from './TrashBox.jsx';
import VersionHistory from './VersionHistory.jsx';
import Bell, { HelpRequestButton } from './Bell.jsx';
import BoardModal from '../board/BoardModal.jsx';
import { hasNewVersion } from '../changelog.js';
import { onSeenVersion, readSeenVersion } from '../seenVersion.js';
import { useSeenOnce } from '../useSeenOnce.js';
import OneLine from '../OneLine.jsx';
import { genOneLine, useSchoolStatus } from '../school/schoolStatus.js';
import { useWelcomeState } from '../welcomeState.js';
import FeatureBoard from '../settings/FeatureBoard.jsx';
import { HelpModal, Welcome } from '../grid/Guide.jsx';
import { orderLine } from '../../../shared/feature-guide.js';
import Attendance from '../attendance/Attendance.jsx';
import Substitute from '../operations/Substitute.jsx';
import Rooms from '../operations/Rooms.jsx';
import Output from '../export/Output.jsx';
import { useOrgConfig } from '../orgConfig.js';
import { groupedMenus, firstTab, visibleTabs, SCHOOL_TAB_FEATURE } from '../features.js';
import { pickTab, useRoute, useTabRoute, SYS_TABS } from '../tabRoute.js';
import { HELP_EVENT } from '../helpOpen.js';

const orderText = (features) => t('admin.screens.order_hint', { 순서: orderLine(features) }); // 문구-예외: 문구 변수 이름
// 머리줄 — 지금 고른 학교를 알면 같이 보인다(겸임이면 지금 들어와 있는 학교)
const userTitle = (u, school) => (school ? t('admin.screens.user_title_org', { 학교: school, 이름: u.name }) : t('admin.screens.user_title', { 이름: u.name })); // 문구-예외: 문구 변수 이름
// 화면 묶음 — 첫 로그인 비번 변경 · 시스템 관리자(기관 관리) · 기관 관리자(명단 · 내 정보)
const A2HS_KEY = 'tt-a2hs-dismissed';
// 「홈 화면에 추가」 안내 — 폰 폭에서 처음 한 번만 보이고 저절로 걷힌다(닫기 단추 없음 · T-1409w)
function AddToHome({ phone }) {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone;
  const shown = useSeenOnce(A2HS_KEY, { enabled: !!phone && !standalone, hideAfter: 15000 });
  if (!shown) return null;
  return <Alert className="no-print" color="blue" mb="md">{t('admin.screens.a2hs')}</Alert>;
}

const ORDER_KEY = 'tt-order-hint-dismissed';
// 관리자에게만 「처음이면 이 순서로」 — 처음 한 번 보이고 저절로 걷힌다(닫기 단추 없음 · T-1409w)
function OrderHint({ features }) {
  const shown = useSeenOnce(ORDER_KEY, { hideAfter: 20000 });
  const welcome = useWelcomeState(); // 환영 줄이 뜨는 중이거나 뜰지 모르는 동안엔 같은 말을 또 하지 않는다(T-1420w)
  if (!shown || welcome !== 'none') return null;
  return <Text size="sm" c="dimmed" mb="sm" className="no-print">{orderText(features)}</Text>;
}

const IntroCtx = createContext(null); // 화면 위 한 줄에 필요한 {user, features, admin}
// 화면 위 한 줄(T-1478) — 소개 상자 대신. 글 한 줄 + 「도움말에서 보기」(그 화면 소개로 열린다). 관리자에게만 「도움말에서 보기」가 붙는다
const LINE = { roster: 'school.oneline.roster', softset: 'school.oneline.softset' }; // 상태와 상관없이 늘 같은 줄인 화면
const HELP_KEY = { roster: 'setup', gen: 'gen', softset: 'soft', orgcfg: 'orgcfg', out: 'output', att: 'att', sub: 'sub', rooms: 'rooms', audit: 'audit' }; // 화면 → 도움말 소개 키(없으면 도움말 맨 위)
// 자동 생성 화면의 한 줄은 상태에 따라 바뀐다 — 상태 공용 자리를 쓴다
function GenLine({ P, help }) {
  const { st } = useSchoolStatus(P);
  const { key, vars } = genOneLine(st);
  return <OneLine text={t(`school.oneline.${key}`, vars)} helpScreen={help} testid="gen-one-line" />;
}
function Panel({ v, hint, children }) {
  const ctx = useContext(IntroCtx);
  // 교직원 화면은 지금도 한 줄(탭 힌트)뿐이라 그대로(T-1342). 학교 자료는 안쪽 탭마다 자기 한 줄을 단다
  const help = HELP_KEY[v] ?? '';
  let top = null;
  if (ctx?.admin && v === 'gen') top = <GenLine P={`/orgs/${ctx.user.orgId}`} help={help} />;
  else if (ctx?.admin && v !== 'school') top = <OneLine text={LINE[v] ? t(LINE[v]) : hint} helpScreen={help} testid="screen-one-line" />;
  else if (!ctx?.admin && hint) top = <Text size="sm" c="dimmed" className="no-print">{hint}</Text>;
  return <Tabs.Panel value={v}>{top && <div className="no-print" style={{ marginBottom: 'var(--mantine-spacing-sm)' }}>{top}</div>}{children}</Tabs.Panel>;
}

// 기관 화면 탭 — 폰도 위쪽 탭 한 줄을 그대로 두고 가로로 밀어 넘긴다. 메뉴를 보여 주는 곳은 이 한 줄뿐(「내 정보」 안 나머지 메뉴 카드는 같은 메뉴를 두 번 보여 줘서 뺐다, T-1215)
function OrgTabs({ user, admin, P, phone, tabProps, onUser, onLogout, features, loaded, setOv, jump }) {
  const edit = user.role !== ROLE.VIEWER;
  const onSession = () => api('GET', '/auth/session').then((r) => r.user && onUser(r.user));
  const all = [
    { v: 'roster', label: t('admin.screens.tab_roster'), hint: t('admin.screens.hint_roster'), show: admin },
    { v: 'approve', label: t('roster.approve.tab'), hint: t('roster.approve.lead'), show: admin }, // 승인 대기가 있을 때만 보인다(groupedMenus)
    { v: 'school', label: t('admin.screens.tab_school'), hint: admin ? t('admin.screens.hint_school_admin') : t('admin.screens.hint_school'), show: true },
    { v: 'grid', label: admin ? t('admin.screens.tab_grid_admin') : t('admin.screens.tab_grid'), phoneLabel: t('admin.screens.tab_grid'), hint: admin ? t('admin.screens.hint_grid_admin') : t('admin.screens.hint_grid'), show: true },
    { v: 'gen', label: t('admin.screens.tab_gen'), hint: t('admin.screens.hint_gen'), show: admin },
    { v: 'softset', label: t('admin.screens.tab_softset'), hint: t('admin.screens.hint_softset'), show: admin },
    { v: 'orgcfg', label: t('admin.screens.tab_orgcfg'), hint: t('admin.screens.hint_orgcfg'), show: admin },
    { v: 'out', label: t('admin.screens.tab_out'), hint: admin ? t('admin.screens.hint_out_admin') : t('admin.screens.hint_out'), show: true },
    { v: 'mine', label: t('admin.screens.tab_mine'), hint: t('admin.screens.hint_mine'), show: true },
    { v: 'att', label: t('admin.screens.tab_att'), hint: admin ? t('admin.screens.hint_att_admin') : t('admin.screens.hint_att'), show: edit },
    { v: 'sub', label: t('admin.screens.tab_sub'), hint: admin ? t('admin.screens.hint_sub_admin') : t('admin.screens.hint_sub'), show: edit },
    { v: 'rooms', label: t('admin.screens.tab_rooms'), hint: t('admin.screens.hint_rooms'), show: edit },
    { v: 'audit', label: t('admin.screens.tab_audit'), hint: t('admin.screens.hint_audit'), show: admin },
    { v: 'feat', label: t('admin.screens.tab_feat'), hint: admin ? t('admin.screens.hint_feat_admin') : t('admin.screens.hint_feat'), show: true },
    { v: 'me', label: t('admin.screens.tab_me'), hint: t('admin.screens.hint_me'), show: true },
  ];
  const [tip, setTip] = useState(null);
  const [focus, setFocus] = useState(null); // 자동 생성 점검 줄의 「빈 것 목록 보기」 → 학교 자료 시수표의 빈 것 목록
  const [setupGo, setSetupGo] = useState(null); // {k, n} — 옛 올리기 자리의 「학교 자료 넣기 n단계」 링크
  const goSetup = (k) => { setSetupGo({ k, n: Date.now() }); setTab('school'); };
  const [route, goRoute] = useRoute(); // 보던 탭은 주소 해시에 — 새로 고침하면 그 탭, 뒤로 가기는 앞 탭
  const [schoolEmpty, setSchoolEmpty] = useState(null); // 반이 하나도 없으면 true · 아직 모르면 null — 처음 화면을 정하는 데만 쓴다(T-1415w)
  useEffect(() => {
    if (!admin) return;
    api('GET', `/orgs/${user.orgId}/classrooms`).then((r) => setSchoolEmpty(!(Array.isArray(r) ? r : r?.items || []).length)).catch(() => setSchoolEmpty(false)); // 못 받으면 늘 하던 대로 명단
  }, [admin, user.orgId]);
  const dflt = firstTab({ admin, phone, schoolEmpty: !!schoolEmpty, features });
  const want = route[0] || dflt;
  const setTab = (v) => goRoute([v]);
  const [pendingFail, setPendingFail] = useState(false);
  const [pending, setPending] = useState(0); // 가입 승인 + 받은 전출 요청 수 — 0 이면 「가입 승인」 메뉴가 안 보인다
  useEffect(() => {
    if (!admin) return;
    const base = `/orgs/${user.orgId}`;
    Promise.allSettled([api('GET', `${base}/roster/approvals`), api('GET', `${base}/transfers`)]) // 한쪽이 실패해도 된 쪽은 센다 — 실패해도 「가입 승인」 메뉴는 보이고 그 안에서 안내(T-1757)
      .then(([a, r]) => { setPendingFail(a.status === 'rejected' || r.status === 'rejected'); setPending(pendingCount(a, r)); });
  }, [admin, user.orgId]);
  const groups = groupedMenus(all, features, { pending: pendingFail ? Math.max(pending, 1) : pending, current: want, admin }); // 권한(show) AND 기관 스위치 AND 다섯 묶음. 「기능 고르기」는 MENU_FEATURES 에 없어 늘 보인다
  const items = groups.flatMap((x) => x.items);
  useEffect(() => { if (jump) { setTab(jump.v); if (jump.f) setFocus(Date.now()); } }, [jump]); // eslint-disable-line react-hooks/exhaustive-deps
  // // 도움말 같은 바깥 화면이 시키는 탭 이동
  const tipTimer = useRef(null);
  const tryGo = (v, text) => { setTab(v); setTip(text); clearTimeout(tipTimer.current); tipTimer.current = setTimeout(() => setTip(null), 12000); };
  useEffect(() => () => clearTimeout(tipTimer.current), []);
  const on = (v) => items.some((i) => i.v === v);
  const H = Object.fromEntries(items.map((i) => [i.v, i.hint]));
  const tab = pickTab(want, items.map((i) => i.v), on(dflt) ? dflt : 'grid'); // 숨겼거나 권한 없는 탭이면 기본 탭(없으면 시간표)
  // 훅은 아래 early return 보다 먼저 — 뒤에 두면 loaded 가 바뀔 때 훅 수가 달라져 React #310 으로 빈 화면(T-1204v)
  const listRef = useRef(null);
  const [seen, setSeen] = useState(readSeenVersion);
  const isNew = hasNewVersion(seen, __APP_VERSION__);
  useEffect(() => onSeenVersion(() => setSeen(readSeenVersion())), []); // 내 정보를 열거나 종을 보면 점이 저절로 꺼진다(T-1409w)
  const [more, setMore] = useState(null); // 위 탭 줄이 넘칠 때 어느 쪽에 더 있나: null · right · left · both
  useEffect(() => { // 지금 탭이 가로 스크롤 밖에 있으면 보이게(가운데로 — 이웃 탭이 비쳐 더 있다는 걸 안다)
    if (!phone) return;
    const el = listRef.current;
    el?.querySelector('[data-active]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (!el) return undefined;
    const measure = () => {
      const l = el.scrollLeft > 4; const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setMore(l && r ? 'both' : r ? 'right' : l ? 'left' : null);
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => { el.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); };
  }, [phone, tab, loaded]);
  if (!loaded || (admin && !phone && !route[0] && schoolEmpty === null)) return null; // 학교 자료가 비었는지 알기 전엔 첫 화면을 못 정한다 // 설정을 받기 전엔 메뉴를 그리지 않는다(꺼진 탭이 잠깐 보였다 사라지는 깜빡임)
  return (
    <IntroCtx.Provider value={{ user, features, admin }}>
    {admin && <OrderHint features={features} />}
    {tip && <Alert className="no-print" color="blue" mb="sm" withCloseButton onClose={() => setTip(null)}>{tip}</Alert>}
    <Tabs value={tab} onChange={setTab} keepMounted={false} {...tabProps}>
      <Tabs.List ref={listRef} mb="md" mr={phone ? 0 : 'md'} className={phone ? 'app-tabs-scroll' : undefined} data-more={phone ? more ?? undefined : undefined}>
        {groups.map((x) => <Fragment key={x.g}>
          <Text size="xs" fw={700} c="dimmed" className="no-print app-tab-group" data-group={x.g}>{t(`admin.screens.group_${x.g}`)}</Text>
          {x.items.map((i) => <Tabs.Tab key={i.v} value={i.v} className="app-tab-item">{phone && i.phoneLabel ? i.phoneLabel : i.label}{i.v === 'me' && isNew && <span data-testid="new-dot" aria-label={t('admin.screens.new_feature')} style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--mantine-color-red-6)', marginLeft: 6 }} />}</Tabs.Tab>)}
        </Fragment>)}
      </Tabs.List>
      {on('roster') && <Panel v="roster" hint={H.roster}><Roster orgId={user.orgId} onGoSetup={admin ? goSetup : undefined} /></Panel>}
      {on('approve') && <Panel v="approve" hint={H.approve}><Approve orgId={user.orgId} onCount={setPending} /></Panel>}
      {on('school') && <Panel v="school" hint={H.school}><SchoolPage user={user} goTab={setTab} focus={focus} setupGo={setupGo} /></Panel>}
      <Panel v="grid" hint={H.grid}><Grid P={P} admin={admin} /></Panel>
      {on('gen') && <Panel v="gen"><AutoGen P={P} onGoVacant={() => { setFocus(Date.now()); setTab('school'); }} onGoLoads={on('school') && visibleTabs(SCHOOL_TAB_FEATURE, features, ['loads']).includes('loads') ? (classId) => goRoute(['school', 'loads', String(classId)]) : undefined} /></Panel>}
      {on('softset') && <Panel v="softset" hint={H.softset}><SoftSettings P={P} /></Panel>}
      {on('orgcfg') && <Panel v="orgcfg" hint={H.orgcfg}><OrgConfig P={P} /></Panel>}
      {on('out') && <Panel v="out" hint={H.out}><Output P={P} admin={admin} onGoSetup={admin ? goSetup : undefined} /></Panel>}
      {on('mine') && <Panel v="mine" hint={H.mine}><Mine P={P} /></Panel>}
      {on('att') && <Panel v="att" hint={H.att}><Attendance P={P} admin={admin} /></Panel>}
      {on('sub') && <Panel v="sub" hint={H.sub}><Substitute P={P} admin={admin} onGo={setTab} /></Panel>}
      {on('rooms') && <Panel v="rooms" hint={H.rooms}><Rooms P={P} admin={admin} onGo={setTab} /></Panel>}
      {on('audit') && <Panel v="audit" hint={H.audit}><AuditLog orgId={user.orgId} /></Panel>}
      <Panel v="feat" hint={H.feat}><FeatureBoard P={P} admin={admin} onChanged={setOv} onTry={tryGo} /></Panel>
      <Panel v="me" hint={H.me}>
        <ChangePassword onDone={onUser} />
        <MyOrg onSession={onSession} onLogout={onLogout} />
        {admin && <BackupButton orgId={user.orgId} />}
        {admin && <TrashBox orgId={user.orgId} />}
        <VersionHistory isNew={isNew} />
      </Panel>
    </Tabs>
    </IntroCtx.Provider>
  );
}

export default function Screens({ user, onLogout, onUser }) {
  const [help, setHelp] = useState(false);
  const [helpScreen, setHelpScreen] = useState(null); // openHelp(화면키)가 시킨 소개 자리(T-1475)
  useEffect(() => { const on = (e) => { setHelpScreen(e.detail?.screen ?? null); setHelp(true); }; window.addEventListener(HELP_EVENT, on); return () => window.removeEventListener(HELP_EVENT, on); }, []);
  const [board, setBoard] = useState(false);
  const [boardOpen, setBoardOpen] = useState(null); // {id} — 종 소식이 시킨 글
  const phone = useMediaQuery('(max-width: 48em)', false, { getInitialValueInEffect: false }); // 첫 그림부터 폭을 알아야 폰의 시작 탭이 격자로 잡힌다
  const tabProps = phone ? {} : { orientation: 'vertical', placement: 'left' }; // PC 는 왼쪽 세로 탭
  const [mems, setMems] = useState([]);
  const [switching, setSwitching] = useState(false);
  const [switchErr, setSwitchErr] = useState(null);
  const inOrg = !user.mustChange && user.role !== ROLE.SYSADMIN;
  const orgP = inOrg ? `/orgs/${user.orgId}` : null;
  const base = useOrgConfig(orgP);
  const [ov, setOv] = useState(null); // 스위치판·따라 하기가 방금 바꾼 값(메뉴에 바로 반영)
  const features = ov ?? base.features;
  const [jump, setJump] = useState(null); // {v, n} — 도움말·따라 하기가 탭을 옮기라고 시킨다
  const goTab = (v, f) => setJump({ v, f, n: Date.now() });
  const [rev, setRev] = useState(0); // 「안내 다시 보기」 — 메뉴 화면을 새로 그려 카드를 다시 띄운다
  const [sysSeen, setSysSeen] = useState(readSeenVersion); // 시스템 관리자 「내 정보」 의 새 기능 점
  const sysNew = hasNewVersion(sysSeen, __APP_VERSION__);
  const [sysTab, setSysTab] = useTabRoute([], SYS_TABS, 'orgs'); // 시스템 관리자 탭도 주소 해시에 — #/audit · #/errors
  useEffect(() => onSeenVersion(() => setSysSeen(readSeenVersion())), []);
  useEffect(() => {
    if (!user.mustChange) api('GET', '/auth/memberships').then((r) => setMems(r.items)).catch(() => setMems([]));
  }, [user.mustChange, user.orgId]);
  async function switchOrg(v) {
    if (!v || Number(v) === user.orgId) return;
    if (switching) return;
    setSwitching(true);
    try {
      const r = await api('POST', '/auth/switch-org', { orgId: Number(v) });
      onUser(r.user);
    } catch (e) {
      setSwitching(false);
      setSwitchErr(t('admin.screens.switch_fail'));
      return;
    }
    window.location.reload(); // 새 세션·새 CSRF 로 화면 전체를 다시 읽는다
  }
  let body;
  if (user.mustChange) {
    body = <ChangePassword forced onDone={onUser} />;
  } else if (user.role === ROLE.SYSADMIN) {
    body = (
      <Tabs value={sysTab} onChange={setSysTab} {...tabProps}>
        <Tabs.List mb="md" mr={phone ? 0 : 'md'} className={phone ? 'app-tabs-scroll' : undefined}>
          <Tabs.Tab value="orgs">{t('admin.screens.tab_orgs')}</Tabs.Tab>
          <Tabs.Tab value="audit">{t('admin.screens.tab_audit')}</Tabs.Tab>
          <Tabs.Tab value="errors">{t('admin.screens.tab_errors')}</Tabs.Tab>
          <Tabs.Tab value="me">{t('admin.screens.tab_me')}{sysNew && <span data-testid="new-dot" aria-label={t('admin.screens.new_feature')} style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--mantine-color-red-6)', marginLeft: 6 }} />}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="orgs"><AdminOrgs /></Tabs.Panel>
        <Tabs.Panel value="audit"><AuditLog /></Tabs.Panel>
        <Tabs.Panel value="errors"><ErrorReports /></Tabs.Panel>
        <Tabs.Panel value="me"><ChangePassword onDone={onUser} /><VersionHistory isNew={sysNew} /></Tabs.Panel>
      </Tabs>
    );
  } else {
    // 기관관리자 · 교직원 · 보기만 — 메뉴 하나로 묶는다(명단은 관리자만)
    const admin = user.role === ROLE.ORG_ADMIN;
    const P = `/orgs/${user.orgId}`;
    body = <OrgTabs key={rev} user={user} admin={admin} P={P} phone={phone} tabProps={tabProps} onUser={onUser} onLogout={onLogout} features={features} loaded={!!ov || base.loaded} setOv={setOv} jump={jump} />;
  }
  return (
    <Container size="lg" py="md" className="app-body">
      <Group justify="space-between" mb="md">
        <Title order={3}>{userTitle(user, inOrg ? mems.find((m) => Number(m.orgId) === Number(user.orgId))?.name : null)}</Title>
        <Group className="no-print">
          {switchErr && <Alert color="red" p="xs" withCloseButton onClose={() => setSwitchErr(null)}>{switchErr}</Alert>}
          {mems.length > 1 && <Select aria-label={t('admin.screens.switch_org')} data={mems.map((m) => ({ value: String(m.orgId), label: m.name }))} value={String(user.orgId)} onChange={switchOrg} disabled={switching} allowDeselect={false} w={200} />}
          {!user.mustChange && <><HelpRequestButton onClick={() => setBoard(true)} /><Bell onOpenBoard={(id) => { setBoardOpen({ id }); setBoard(true); }} onGoTab={inOrg ? goTab : undefined} onGoMe={inOrg ? () => goTab('me') : undefined} /></>}
          {inOrg && <Button variant="default" onClick={() => { setHelpScreen(null); setHelp(true); }}>{t('admin.screens.help')}</Button>}
          <Button variant="default" onClick={onLogout}>{t('admin.screens.logout')}</Button>
        </Group>
      </Group>
      {!user.mustChange && <BoardModal opened={board} onClose={() => setBoard(false)} openId={boardOpen} user={user} />}
      <AddToHome phone={phone} />
      {inOrg && <Welcome P={orgP} admin={user.role === ROLE.ORG_ADMIN} />}
      {body}
      {inOrg && <HelpModal screen={helpScreen} opened={help} onClose={() => setHelp(false)} admin={user.role === ROLE.ORG_ADMIN} P={orgP} user={user} features={features} onChanged={setOv} onGo={(v) => { setHelp(false); goTab(v); }} onReset={() => setRev((r) => r + 1)} />}
    </Container>
  );
}
