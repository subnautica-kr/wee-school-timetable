import { Button, Group, Text } from '@mantine/core';
import { t } from '../T.jsx';
import { findById } from '../grid/pick.js';

const vClass = (c) => ({ 학년: c.grade, 반: c.class_no }); // 문구-예외: 문구 변수 이름

// 시수표 위 한 줄 — 다른 화면(자동 생성의 「시수표에서 고치기」)에서 반을 골라 왔으면 그 반 줄만 보인다는 말과 「모든 반 보기」
export default function LoadsFilter({ classes, classId, onAll }) {
  const k = classId ? findById(classes, classId) : null;
  if (!k) return null;
  return (
    <Group gap="xs" data-testid="loads-filter">
      <Text size="sm" fw={600}>{t('school.loads_filter.only', vClass(k))}</Text>
      <Button size="compact-xs" variant="light" onClick={onAll}>{t('school.loads_filter.all')}</Button>
    </Group>
  );
}
