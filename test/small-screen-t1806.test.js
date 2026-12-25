// T-1806 — 작은 화면 세 건: 선생님별 설정 칸 동기화 · 기록 표 합치기·비우기 · 대기 화면 다시 읽기 연결
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { shouldSyncField, mergeAuditItems, auditResetOnTarget } from '../web/src/admin/smallScreenSync.js';
import { makeSeq } from '../web/src/board/staleSeq.js';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('1 포커스 칸은 서버 값으로 안 되돌린다 · 다른 칸은 되돌린다', () => {
  assert.equal(shouldSyncField('perDay', 'perDay'), false);
  assert.equal(shouldSyncField('perDay', 'consec'), true);
  assert.equal(shouldSyncField(null, 'tier'), true);
});

test('2 기록: 더 보기는 잇고 찾기는 갈고 · 학교 비우면 표 비움 · 낡은 응답 버림', () => {
  assert.deepEqual(mergeAuditItems(true, [1], [2]), [1, 2]);
  assert.deepEqual(mergeAuditItems(false, [1], [2]), [2]);
  assert.deepEqual(auditResetOnTarget(null), { items: [], next: null, reload: false });
  assert.equal(auditResetOnTarget('7').reload, true);
  const s = makeSeq(); const a = s.next(); const b = s.next();
  assert.equal(s.isLatest(a), false); assert.equal(s.isLatest(b), true);
});

test('3 화면 연결: 대기 화면은 코드 창이 닫히면 다시 읽고 · 설정 칸은 칸마다 따로 · 기록은 잠금 대신 번호', () => {
  assert.match(read('../web/src/signup/Pending.jsx'), /onClose=\{\(\) => \{ setOpen\(false\); setTick/);
  assert.match(read('../web/src/admin/TeacherSettings.jsx'), /shouldSyncField\(focus\.current, 'perDay'\)/);
  const al = read('../web/src/admin/AuditLog.jsx');
  assert.match(al, /seq\.current\.isLatest/);
  assert.doesNotMatch(al, /lock\.current/);
});
