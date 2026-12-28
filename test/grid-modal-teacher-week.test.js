// T-1861: 반별 칸 창 안에 그 수업 선생님의 한 주(OwnerWeek 읽기 전용)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../web/src/grid/Grid.jsx', import.meta.url), 'utf8');
const modal = src.slice(src.indexOf('<Modal opened={!!sel}'));

test('칸 창에 OwnerWeek 가 선생님별·읽기 전용(edit 없음)으로 들어간다', () => {
  const m = modal.match(/<OwnerWeek [^>]*\/>/);
  assert.ok(m, '칸 창 안에 OwnerWeek');
  assert.ok(/view="teacher"/.test(m[0]));
  assert.ok(!/edit=/.test(m[0]), '읽기 전용');
});

test('선생님 없는 칸은 안 그린다 · 좁은 창은 가로 스크롤', () => {
  assert.ok(/const selTeacher = selCell\?\.membership_id \?/.test(src), '선생님 없으면 null');
  assert.ok(/\{selTeacher && \(/.test(modal), '선생님 있을 때만 그림');
  assert.ok(/overflowX: 'auto'/.test(modal), '가로 스크롤');
});
