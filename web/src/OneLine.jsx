import { Button, Group, Text } from '@mantine/core';
import { t } from './T.jsx';

// 화면 맨 위 「할 일 한 줄」 — 글 한 줄 + 「도움말에서 보기」. 화면마다 이 부품을 꽂는다.
// text: 이미 만든 글 한 줄 · onHelp: 도움말 창의 그 화면 소개를 여는 함수(도움말 쪽이 준다) — 없으면 단추를 그리지 않는다.
export default function OneLine({ text, onHelp, testid = 'one-line' }) {
  if (!text) return null;
  return (
    <Group gap="xs" wrap="nowrap" align="baseline" data-testid={testid}>
      <Text size="sm">{text}</Text>
      {onHelp && <Button variant="subtle" size="compact-xs" data-testid={`${testid}-help`} onClick={onHelp}>{t('school.oneline.help')}</Button>}
    </Group>
  );
}
