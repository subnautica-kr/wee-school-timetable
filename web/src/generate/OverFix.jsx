import { Button, Group } from '@mantine/core';
import { t } from '../T.jsx';
import { overTargets } from '../grid/unplaced.js';

const vClass = (c) => ({ 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름

// 시수 초과 경고 아래 단추 — 반마다 「시수표에서 고치기」. 시수표를 열 수 없으면(onGoLoads 없음) 아무것도 안 그린다.
export default function OverFix({ over, classrooms, onGoLoads }) {
  const targets = overTargets(over, classrooms);
  if (!onGoLoads || !targets.length) return null;
  return (
    <Group gap={6} data-testid="over-fix-list">
      <Button size="compact-sm" variant="light" data-testid="go-loads-alert" onClick={() => onGoLoads(targets[0].id)}>{t('generate.gen_warn_fix.lead')}</Button>
      {targets.map((c) => <Button key={c.id} size="compact-xs" variant="default" data-testid="over-fix-class" onClick={() => onGoLoads(c.id)}>{t('generate.gen_warn_fix.class', vClass(c))}</Button>)}
    </Group>
  );
}
