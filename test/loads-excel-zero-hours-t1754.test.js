// T-1754 — 시수표 엑셀의 「함께 시수」·「방 시수」 칸에 0 을 적으면 그 줄 오류 · 1 은 통과 · 비움은 「전부」라 통과.
// DB 없이: 가짜 db(빈 결과)로 planWide 를 돌려, 그 두 칸의 오류만 본다(이름 못 찾는 오류는 따로 걸러낸다). 이름은 모두 지어낸 것.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planWide } from '../server/export/loadsWide.js';
import { parseLoadRows } from '../server/export/loadsImport.js';
import { t } from '../shared/text/index.js';

const H = (k) => t(`school.excel_wide.${k}`);
const db = { query: async () => ({ rows: [] }) };
const head = [H('teacher_head'), H('subject_head'), H('grade_head'), H('hours_head'), H('second_hours_head'), H('room_hours_head')];
const run = async (h2, rh) => {
  const plan = await planWide(db, 1, [head, ['가나다', '별보기', '1', '3', h2, rh]]);
  return plan.errors.filter((e) => e.key === 'second_hours' || e.key === 'room_hours').map((e) => e.key);
};

test('방 시수·함께 시수 0 → 줄 오류', async () => {
  assert.deepEqual(await run('0', ''), ['second_hours']);
  assert.deepEqual(await run('', '0'), ['room_hours']);
  assert.deepEqual(await run('-1', '-2'), ['second_hours', 'room_hours']);
});

test('1 → 통과 · 비움 → 통과', async () => {
  assert.deepEqual(await run('1', '1'), []);
  assert.deepEqual(await run('', ''), []);
});

test('옛 세로표 함께 시수 0 → 줄 오류', () => {
  const ctx = { people: [{ membership_id: 1, name: '가나다' }, { membership_id: 2, name: '라마바' }], classrooms: [], subjects: [{ id: 1, name: '별보기' }] };
  const hd = ['교사', '교과', '학년', '반', '주당 시수', '연강', '둘째 교사', '함께 시수'];
  const bad = (h2) => parseLoadRows([hd, ['가나다', '별보기', '', '', '3', '', '라마바', h2]], ctx);
  const msg = t('output.load_err.hours2_bad');
  assert.ok(JSON.stringify(bad('0')).includes(msg));
  assert.ok(!JSON.stringify(bad('1')).includes(msg));
});
