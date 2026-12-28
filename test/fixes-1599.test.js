// T-1599 — 대타 후보 횟수순 · 명단 머리글 「권한」(옛 「역할」도 읽힘) · 조사 고르개 · 선생님 학교 메뉴 빈 탭 묶음
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ExcelJS from 'exceljs';
import { rankCandidates } from '../server/candidates.js';
import { groupedMenus, featuresUpTo } from '../shared/features.js';
import { t } from '../shared/text/index.js';

const ctxFor = (takeCounts) => ({
  weekday: 1, period: 3, periodConfig: {}, cells: [], absentIds: new Set(), pins: [], takenIds: new Set(), exclude: new Set(), takeCounts,
  members: [{ id: 1, name: '가', duty: '전담', homeroom: null }, { id: 2, name: '나', duty: '전담', homeroom: null }, { id: 3, name: '다', duty: '전담', homeroom: null }],
});

test('대타 후보 — 이번 학기 횟수 적은 순, 동점은 이름 순', () => {
  const names = rankCandidates(ctxFor(new Map([[1, 3], [2, 0], [3, 3]]))).candidates.map((c) => c.name);
  assert.deepEqual(names, ['나', '가', '다']);
  assert.deepEqual(rankCandidates(ctxFor(undefined)).candidates.map((c) => c.name), ['가', '나', '다']);
});

test('명단 머리글 — 내보내기는 「권한」, 옛 「역할」 파일도 읽는다', () => {
  assert.equal(t('roster.legacy_sheet.h_role'), '권한');
  assert.equal(t('roster.legacy_sheet.read_role_old'), '역할');
  // 옛 올리기 길(roster.js guess)은 T-1860 에 걷혔다 — 명단 엑셀 길이 두 머리를 알아보고(읽고 버림) 맞추기를 묻지 않는다
  const src = fs.readFileSync(new URL('../server/export/import.js', import.meta.url), 'utf8');
  assert.match(src, /ignoreHeads: \['roster\.legacy_sheet\.h_role', 'roster\.legacy_sheet\.read_role_old'\]/);
  assert.ok(ExcelJS);
});

test('꺾쇠 뒤 조사 — 받침에 따라 고른다', () => {
  assert.equal(t('board.notify.raised', { 제목: '달' }).includes('「달」이 '), true);
});

test('선생님 학교 메뉴 — 규칙(levels)만 켜져 있으면 빈 탭 묶음이 안 뜬다', () => {
  const f = { ...featuresUpTo(0), levels: true };
  const items = [{ v: 'school', show: true }];
  assert.equal(groupedMenus(items, f, { admin: false }).length, 0);
  assert.equal(groupedMenus(items, f, { admin: true }).length, 1);
});

test('죽은 갈래와 주석', () => {
  assert.ok(!fs.readFileSync(new URL('../web/src/admin/Approve.jsx', import.meta.url), 'utf8').includes('roster.err.other_active'));
  assert.ok(fs.readFileSync(new URL('../shared/permissions.js', import.meta.url), 'utf8').includes('member.transfer'));
});
