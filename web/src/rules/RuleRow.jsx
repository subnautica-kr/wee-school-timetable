import { Badge, Group, Select, SegmentedControl, Switch, Text } from '@mantine/core';
import { BAND, BANDS } from '../gen/soft.js';
import T, { t } from '../T.jsx';
import { ROW_BY_ID, readRow, rowChanged, writeRow } from './rows.js';

// 줄 하나(이름 · 고르개 또는 켜기 또는 세기 · 바뀜 표시). 저장값(weights)을 받아 그리고, 바꾸면 새 저장값을 onChange 로 알리기만 한다(저장은 부모 몫).
// 세부값 칸은 조립 판(C3b)이 줄 옆에 붙인다. 글자는 문구 키로만.
// 문구 키는 세 토막(영역.묶음.쓰임)만 읽는다 → rows.js 의 pickTextKey(점 넷)가 아니라 「줄이름_고름」 밑줄 꼴을 쓴다
const pickKey = (row, p) => `rules.pick.${row.textKey.split('.').pop()}_${p}`;
const BAND_KEY = { [BAND.MUST]: 'rules.band.must', [BAND.IMPORTANT]: 'rules.band.important', [BAND.PREFER]: 'rules.band.prefer' };

export default function RuleRow({ row: rowOrId, weights, onChange, disabled = false }) {
  const row = typeof rowOrId === 'string' ? ROW_BY_ID[rowOrId] : rowOrId;
  const cur = readRow(row, weights);
  const changed = rowChanged(row, weights);
  const name = t(row.textKey);
  const emit = (value) => onChange?.(writeRow(weights, row, value));
  let control;
  if (row.picks) {
    const data = row.picks.map((p) => ({ value: p, label: t(pickKey(row, p)) }));
    control = (
      <SegmentedControl
        size="xs" data={data} value={cur.pick ?? ''} disabled={disabled}
        aria-label={t('rules.rowui.pick_label', { 줄: name })}
        onChange={(v) => emit({ pick: v })}
      />
    );
  } else if (row.option) {
    control = <Switch checked={cur.on} disabled={disabled} label={t('rules.rowui.on')} onChange={(e) => emit({ on: e.currentTarget.checked })} />;
  } else {
    const k = row.rules[0];
    control = (
      <Select
        size="xs" w={120} allowDeselect={false} disabled={disabled}
        aria-label={t('rules.rowui.band_label', { 줄: name })}
        data={BANDS.map((b) => ({ value: b, label: t(BAND_KEY[b]) }))}
        value={cur.bands[k]} onChange={(v) => v && emit({ bands: { [k]: v } })}
      />
    );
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
