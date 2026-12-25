import { useRef, useState } from 'react';
import { Button, Group, Modal, Text } from '@mantine/core';
import { t } from './T.jsx';

// 둘째 선택(alt)을 주면 yes → true · alt → 'alt' · 취소 → false.
// window.confirm 대신 쓰는 확인창(Mantine 모달). const [ask, box] = useConfirm(); … if (!(await ask('글'))) return; … 화면에 {box}
export function useConfirm() {
  const [q, setQ] = useState(null);
  const res = useRef(null);
  const ask = (text, { yes = t('common.confirm.yes'), no = t('common.confirm.no'), alt = null } = {}) => new Promise((ok) => { res.current?.(false); res.current = ok; setQ({ text, yes, no, alt }); });
  const done = (v) => { res.current?.(v); res.current = null; setQ(null); };
  const box = (
    <Modal opened={!!q} onClose={() => done(false)} title={t('common.confirm.title')} centered>
      <Text size="sm" style={{ whiteSpace: 'pre-line' }}>{q?.text}</Text>
      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={() => done(false)}>{q?.no}</Button>
        {q?.alt && <Button variant="light" onClick={() => done('alt')} data-testid="confirm-alt">{q.alt}</Button>}
        <Button onClick={() => done(true)} data-testid="confirm-yes">{q?.yes}</Button>
      </Group>
    </Modal>
  );
  return [ask, box];
}
