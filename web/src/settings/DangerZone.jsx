import { useEffect, useState } from 'react';
import { Alert, Button, Group, Paper, Radio, Stack, Text, Title } from '@mantine/core';
import { api } from '../api.js';
import { useDelete } from '../DeleteDialog.jsx';
import { t } from '../T.jsx';
import { liveText } from '../../../shared/text/index.js';

const LEVELS = liveText(() => [
  ['timetable', t('settings.danger_levels.timetable_name'), t('settings.danger_levels.timetable_desc')],
  ['hours', t('settings.danger_levels.hours_name'), t('settings.danger_levels.hours_desc')],
  ['classes', t('settings.danger_levels.classes_name'), t('settings.danger_levels.classes_desc')],
]);
const termName = (term) => (term ? t('settings.danger_clear.term_name', { 연: term.year, 학기: term.semester }) : ''); // 문구-예외: 문구 변수 이름
const clearTitle = (name, level) => t('settings.danger_clear.title', { 이름: name, 단계: LEVELS.find((l) => l[0] === level)[1] }); // 문구-예외: 문구 변수 이름
const clearLead = (name) => t('settings.danger_clear.lead', { 이름: name }); // 문구-예외: 문구 변수 이름
const clearedText = (name) => t('settings.danger_clear.done', { 이름: name }); // 문구-예외: 문구 변수 이름
const notNowText = (reason) => t('settings.danger_undo.not_now', { 사유: reason }); // 문구-예외: 문구 변수 이름
const undoLead = (undo) => t('settings.danger_undo.confirm_lead', { 현재: termName(undo.current), 이전: termName(undo.previous) }); // 문구-예외: 문구 변수 이름

// 「이번 학기 비우기」 단추 — 위험 구역 말고도 「이미 자료가 있어 막힘」 자리가 같은 확인 창을 연다(term 을 안 주면 스스로 읽는다)
export function ClearTermButton(props) {
  const { P, term: given, level = 'timetable', onDone, label = t('settings.danger_clear.button'), variant = 'outline' } = props;
  const hasGiven = 'term' in props;
  const [own, setOwn] = useState(null);
  const [fail, setFail] = useState(false);
  const [del, delBox] = useDelete();
  useEffect(() => { if (!hasGiven) api('GET', `${P}/term`).then((r) => { setOwn(r); setFail(false); }).catch(() => { setOwn(null); setFail(true); }); }, [P, hasGiven]); // 넘겨 받았으면(null 이어도) 스스로 안 읽는다
  const term = given ?? own;
  const name = termName(term);
  return (
    <>
      {delBox}
      <Button color="red" variant={variant} disabled={!term} title={!term && fail ? t('settings.danger_zone.term_fail') : undefined} onClick={() => del({
        title: clearTitle(name, level), danger: true, restorable: true, typeLabel: t('settings.danger_clear.type_label'), yes: t('settings.danger_clear.yes'),
        lead: clearLead(name),
        previewPath: `${P}/terms/${term.id}/clear-preview?level=${level}`,
        run: (typed) => api('POST', `${P}/terms/${term.id}/clear`, { level, confirm: typed }), onDone,
      })}>{label}</Button>
      {!term && fail && <Text size="xs" c="red">{t('settings.danger_zone.term_fail')}</Text>}
    </>
  );
}

// 기관 설정 맨 아래 「위험 구역」 — 이번 학기 비우기(이름 글자로 확인) · 방금 연 학기 되돌리기
export default function DangerZone({ P }) {
  const [term, setTerm] = useState(null);
  const [undo, setUndo] = useState(null);
  const [level, setLevel] = useState('timetable');
  const [msg, setMsg] = useState(null);
  const [termFail, setTermFail] = useState(false);
  const [del, delBox] = useDelete();
  const load = () => { api('GET', `${P}/term`).then((r) => { setTerm(r); setTermFail(false); }).catch(() => { setTerm(null); setTermFail(true); }); api('GET', `${P}/terms/undo-new-semester`).then(setUndo).catch((e) => setUndo({ ok: false, reason: [403, 404].includes(e.status) ? t('settings.danger_undo.no_perm') : e.message })); };
  useEffect(load, [P]); // eslint-disable-line
  const done = (text) => () => { setMsg(text); load(); };
  const name = termName(term);
  return (
    <Paper withBorder p="md" mt="xl" style={{ borderColor: 'var(--mantine-color-red-6)' }} data-testid="danger-zone">
      {delBox}
      <Stack gap="sm">
        <Title order={5} c="red">{t('settings.danger_zone.title')}</Title>
        <Text size="sm" c="dimmed">{t('settings.danger_zone.lead')}</Text>
        {msg && <Alert color="green" p="xs" withCloseButton onClose={() => setMsg(null)}>{msg}</Alert>}
        <Text fw={600}>{t('settings.danger_zone.clear_heading')}{name && ` — ${name}`}</Text>
        <Radio.Group value={level} onChange={setLevel}>
          <Stack gap="xs">{LEVELS.map(([v, title, d]) => <Radio key={v} value={v} label={title} description={d} />)}</Stack>
        </Radio.Group>
        <Group>
          <ClearTermButton P={P} term={term} level={level} onDone={done(clearedText(name))} />
          {termFail && <Text size="sm" c="red" data-testid="term-fail">{t('settings.danger_zone.term_fail')}</Text>}
        </Group>
        <Text fw={600} mt="sm">{t('settings.danger_undo.heading')}</Text>
        <Text size="sm" c="dimmed">{t('settings.danger_undo.lead')}</Text>
        {undo && !undo.ok && <Text size="sm" c="dimmed" data-testid="undo-reason">{notNowText(undo.reason)}</Text>}
        <Group>
          <Button color="red" variant="outline" disabled={!undo?.ok} onClick={() => del({
            title: t('settings.danger_undo.heading'), restorable: true, yes: t('settings.danger_undo.yes'),
            lead: undoLead(undo),
            run: () => api('POST', `${P}/terms/undo-new-semester`), onDone: done(t('settings.danger_undo.done')),
          })}>{t('settings.danger_undo.button')}</Button>
        </Group>
      </Stack>
    </Paper>
  );
}
