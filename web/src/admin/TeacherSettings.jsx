import { useEffect, useRef, useState } from 'react';
import { Group, NumberInput, Paper, Select, Stack, Text } from '@mantine/core';
import { api } from '../api.js';
import { t } from '../T.jsx';
import { DAY_MODE } from '../../../shared/codes.js';
import { teacherSetView } from './teacherSettingsView.js';
import { shouldSyncField } from './smallScreenSync.js';

// 명단 줄을 펼친 자리 「선생님별 설정」 — 칸 넷(PATCH 명단 줄)과 교사 티어(PUT soft-weights/tier). 빈칸 = 학교 기본.
export default function TeacherSettings({ orgId, m, busy, onSaved, onError }) {
  const base = `/orgs/${orgId}/roster`;
  const [tier, setTier] = useState(m.tier ?? null);
  const [consec, setConsec] = useState(m.genMaxConsec ?? '');
  const [perDay, setPerDay] = useState(m.genMaxPerDay ?? '');
  const focus = useRef(null); // 지금 적고 있는 칸 — 서버 값이 다시 와도 이 칸은 안 건드린다
  useEffect(() => { setTier(m.tier ?? null); }, [m.id, m.tier]);
  useEffect(() => { if (shouldSyncField(focus.current, 'consec')) setConsec(m.genMaxConsec ?? ''); }, [m.id, m.genMaxConsec]);
  useEffect(() => { if (shouldSyncField(focus.current, 'perDay')) setPerDay(m.genMaxPerDay ?? ''); }, [m.id, m.genMaxPerDay]);
  const save = async (fn) => { try { await fn(); await onSaved(); } catch (e) { setTier(m.tier ?? null); setConsec(m.genMaxConsec ?? ''); setPerDay(m.genMaxPerDay ?? ''); onError(e.message); } };
  const patch = (body) => save(() => api('PATCH', `${base}/${m.id}`, body));
  const v = teacherSetView(m);
  const tierData = [1, 2, 3].map((n) => ({ value: String(n), label: t(`rules.tier.t${n}`) }));
  const modeData = [{ value: DAY_MODE.SPREAD, label: t('roster.teacher_set.mode_spread') }, { value: DAY_MODE.PACK, label: t('roster.teacher_set.mode_pack') }];
  const oneData = [{ value: 'true', label: t('roster.teacher_set.one_on') }, { value: 'false', label: t('roster.teacher_set.one_off') }];
  const num = (label, val, set, key, cur, fk) => (
    <NumberInput label={label} value={val} onChange={set} min={1} max={30} allowDecimal={false} allowNegative={false} placeholder={t('roster.teacher_set.mode_none')} disabled={busy} w={170}
      onFocus={() => { focus.current = fk; }}
      onBlur={() => { focus.current = null; const n = val === '' || val == null ? null : Number(val); if (n !== (cur ?? null)) patch({ [key]: n }); }} />
  );
  return (
    <Paper withBorder p="sm" aria-label={t('roster.teacher_set.title', { 이름: m.name })}>
      <Stack gap="xs">
        <Text size="sm" c="dimmed">{t('roster.teacher_set.lead')}</Text>
        <Group align="flex-start">
          <Select label={t('roster.teacher_set.tier')} data={tierData} value={tier == null ? null : String(tier)} placeholder={t('rules.tier.none')} clearable disabled={busy} w={170}
            onChange={(x) => { const n = x ? Number(x) : null; setTier(n); save(() => api('PUT', `/orgs/${orgId}/soft-weights/tier`, { membership_id: m.id, tier: n })); }} />
          {num(t('roster.teacher_set.max_consec'), consec, setConsec, 'genMaxConsec', m.genMaxConsec, 'consec')}
          <Select label={t('roster.teacher_set.day_mode')} data={modeData} value={m.genDayMode ?? null} placeholder={t('roster.teacher_set.mode_none')} clearable disabled={busy} w={170} onChange={(x) => patch({ genDayMode: x || null })} />
          {num(t('roster.teacher_set.max_per_day'), perDay, setPerDay, 'genMaxPerDay', m.genMaxPerDay, 'perDay')}
          <Select label={t('roster.teacher_set.one_subject')} data={oneData} value={m.genOneSubjectDay == null ? null : String(m.genOneSubjectDay)} placeholder={t('roster.teacher_set.one_none')} clearable disabled={busy} w={170} onChange={(x) => patch({ genOneSubjectDay: x == null ? null : x === 'true' })} />
        </Group>
        {v.perDayNote && <Text size="xs" c="dimmed">{t('roster.teacher_set.per_day_note')}</Text>}
      </Stack>
    </Paper>
  );
}
