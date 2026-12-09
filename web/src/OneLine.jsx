import { Button, Group, Text } from '@mantine/core';
import { t } from './T.jsx';
import { openHelp } from './helpOpen.js';

// 화면 맨 위 「할 일 한 줄」 — 글 한 줄 + 「도움말에서 보기」. 화면마다 이 부품을 꽂는다.
// text: 이미 만든 글 한 줄 · onHelp: 도움말 창의 그 화면 소개를 여는 함수(도움말 쪽이 준다) — 없으면 openHelp(helpScreen) 을 부른다(기본 화면 키 school).
export default function OneLine({ text, onHelp, helpScreen = 'school', testid = 'one-line', link = null }) {
  if (!text) return null;
  const open = onHelp ?? (() => openHelp(helpScreen));
  return (
    <Group gap={4} wrap="wrap" align="baseline" data-testid={testid}>
      <Text size="sm">{text}</Text>
      <Button variant="subtle" size="compact-xs" data-testid={`${testid}-help`} onClick={open}>{t('school.oneline.help')}</Button>
      {link}
    </Group>
  );
}
