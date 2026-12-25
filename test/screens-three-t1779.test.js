// T-1779: 특별실·내 시간표·계정 관리 화면 (판정 T-1776 25~30·33번). 소스 꼴 검사.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (p) => readFileSync(new URL(`../web/src/${p}`, import.meta.url), 'utf8');

test('Rooms 25: 예약·잠금 단추 잠금(busy)', () => {
  const s = src('operations/Rooms.jsx');
  assert.match(s, /if \(busyRun\) return; setBusyRun\(true\)/);
  assert.match(s, /loading=\{busyRun\}/);
});

test('Rooms 26: 예약 머리에서 옛 경고·안내를 걷고 성공 한 줄', () => {
  const s = src('operations/Rooms.jsx');
  assert.match(s, /const book = [\s\S]*?setWarn\(\[\]\); setNotice\(''\)/);
  assert.match(s, /operations\.rooms_book\.booked/);
});

test('Rooms 27: 교시 max · 칸이 바뀌면 옛 결과 비움 · 빈 교실 줄에 예약', () => {
  const s = src('operations/Rooms.jsx');
  assert.match(s, /max=\{org\.limits\.periods\}/);
  assert.match(s, /setFree\(null\)/);
  assert.match(s, /operations\.rooms_free\.book/);
});

test('Mine 28: 응답 순번(live) 걷기', () => {
  const s = src('grid/Mine.jsx');
  assert.match(s, /let live = true/);
  assert.match(s, /return \(\) => \{ live = false; \}/);
  assert.match(s, /if \(live\) \{ setError\(''\); setData\(d\)/);
});

test('Mine 29: 표 줄 수에 보결 교시도 넣는다', () => {
  const s = src('grid/Mine.jsx');
  assert.match(s, /Math\.max\(5, \.\.\.cells\.map\(\(c\) => c\.period\), \.\.\.\(data\.substitutes \|\| \[\]\)\.map\(\(x\) => x\.period\)\)/);
});

test('Mine 30: 목록 실패면 까닭 문구 대신 오류 + 다시 불러오기', () => {
  const s = src('grid/Mine.jsx');
  assert.match(s, /setListFailed\(true\)/);
  assert.match(s, /data-testid="mine-list-fail"/);
  assert.match(s, /!cells\.length && !listFailed/);
});

test('AdminAccounts 33: busy 잠금 · 저장 성공 안내 · 오류 닫기', () => {
  const s = src('admin/AdminAccounts.jsx');
  assert.match(s, /if \(busy\) return;/);
  assert.match(s, /contact_saved/);
  assert.match(s, /color="red" withCloseButton onClose=\{\(\) => setErr\(''\)\}/);
  assert.match(s, /disabled=\{busy\}/);
});
