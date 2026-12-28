import { Badge, Group, Select, SegmentedControl, Switch, Text } from '@mantine/core';
import { BAND, BANDS } from '../gen/soft.js';
import T, { t } from '../T.jsx';
import { ROW_BY_ID, leadRules, pickTextKey as pickKey, readRow, rowChanged, secondBandRule, writeRow } from './rows.js';
import { RULE_TEXT } from './ruleText.js';

// 줄 하나(이름 · 고르개 또는 켜기 또는 세기 · 바뀜 표시). 저장값(weights)을 받아 그리고, 바꾸면 새 저장값을 onChange 로 알리기만 한다(저장은 부모 몫).
// 세부값 칸은 조립 판(C3b)이 줄 옆에 붙인다. 글자는 문구 키로만. 고름 문구 키 꼴은 rows.js pickTextKey 한 곳.
const BAND_KEY = { [BAND.MUST]: 'rules.band.must', [BAND.IMPORTANT]: 'rules.band.important', [BAND.PREFER]: 'rules.band.prefer' };

export default function RuleRow({ row: rowOrId, weights, onChange, disabled = false }) {
  const row = typeof rowOrId === 'string' ? ROW_BY_ID[rowOrId] : rowOrId;
  const cur = readRow(row, weights);
  const changed = rowChanged(row, weights);
  const name = t(row.textKey);
  const emit = (value) => onChange?.(writeRow(weights, row, value));
  const bandSelect = (k, label, attr) => (
    <Select
      size="xs" w={120} allowDeselect={false} disabled={disabled} data-band-rule={attr}
      aria-label={label}
      data={BANDS.map((b) => ({ value: b, label: t(BAND_KEY[b]) }))}
      value={cur.bands[k]} onChange={(v) => v && emit({ bands: { [k]: v } })}
    />
  );
  let control;
  if (row.picks) {
    // 고르개 + 지금 도는 주 규칙의 세기 고르개 + (딸린 쪽 세기가 기본과 다를 때만) 둘째 세기 고르개
    const [lead] = leadRules(row, weights);
    const second = secondBandRule(row, weights);
    const data = row.picks.map((p) => ({ value: p, label: t(pickKey(row, p)) }));
    control = (
      <Group gap={6} wrap="nowrap">
        <SegmentedControl
          size="xs" data={data} value={cur.pick ?? ''} disabled={disabled}
          aria-label={t('rules.rowui.pick_label', { 줄: name })}
          onChange={(v) => emit({ pick: v })}
        />
        {lead && bandSelect(lead, t('rules.rowui.band_label', { 줄: name }), 'lead')}
        {second && bandSelect(second, t('rules.rowui.band_label_rule', { 규칙: RULE_TEXT[second][0] }), 'second')}
      </Group>
    );
  } else if (row.option) {
    control = <Switch checked={cur.on} disabled={disabled} label={t('rules.rowui.on')} onChange={(e) => emit({ on: e.currentTarget.checked })} />;
  } else {
    control = bandSelect(row.rules[0], t('rules.rowui.band_label', { 줄: name }), 'lead');
  }
  return (
    <Group justify="space-between" wrap="nowrap" data-rule-row={row.id} data-changed={changed ? '1' : '0'}>
      <Group gap={8} wrap="nowrap">
        <Text size="sm"><T k={row.textKey} /></Text>
        {changed && <Badge size="xs" variant="light">{t('rules.rowui.changed')}</Badge>}
      </Group>
      {control}
    </Group>
  );
}
