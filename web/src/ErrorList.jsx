import { Alert, List } from '@mantine/core';

// 서버 오류 공통 표시 — 칸별 목록(fields)이 오면 어느 칸이 왜 틀렸는지 한 줄씩, 없으면 문장 하나.
// err: api() 가 던진 Error(본문은 err.body) 또는 글자.
export default function ErrorList({ err }) {
  if (!err) return null;
  const fields = typeof err === 'object' ? err.body?.fields : null;
  if (!fields?.length) return <Alert color="red">{typeof err === 'string' ? err : err.message}</Alert>;
  return (
    <Alert color="red" title={err.body.head}>
      <List size="sm">{fields.map((f) => <List.Item key={`${f.field}|${f.message}`}><b>{f.label}</b> — {f.message}</List.Item>)}</List>
    </Alert>
  );
}
