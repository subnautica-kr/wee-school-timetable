import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { currentDraft } from '../web/src/generate/draftGuard.js';
import { t } from '../shared/text/index.js';

const resp = (id) => ({ timetable: { id, name: `가상 시안 ${id}` }, cells: [], levels: {} });

test('저장한 시간표 패널 — 고른 시안과 받아 둔 응답이 같을 때만 쓴다(T-1666 항목 3)', () => {
  assert.equal(currentDraft(resp(5), 5).timetable.id, 5);
  assert.equal(currentDraft(resp(5), '5').timetable.id, 5); // 셀렉트는 문자열, tid 는 숫자
  assert.equal(currentDraft(resp(5), 6), null); // 시안을 바꿨는데 새 응답이 안 왔거나 실패
  assert.equal(currentDraft(resp(5), null), null);
  assert.equal(currentDraft(null, 5), null);
  assert.equal(currentDraft({}, 5), null);
});

test('자동 생성 화면 — 멈추기·일꾼 오류·저장 잠금이 걸려 있다(항목 13·14)', () => {
  assert.equal(t('generate.gen_run.stop'), '멈추기');
  assert.match(t('generate.gen_run.worker_dead'), /이어서 하기/);
  const src = fs.readFileSync(new URL('../web/src/generate/AutoGen.jsx', import.meta.url), 'utf8');
  assert.match(src, /w\.onerror\s*=/);
  assert.match(src, /data-testid="run-stop"/);
  assert.match(src, /onClick=\{save\} loading=\{saving\}/);
  assert.match(src, /if \(saving\) return/);
});

test('만들기 전 점검 문구 — 메뉴 이름과 맞다(판정 T-1658 4번)', () => {
  assert.match(t('generate.gen_warn.no_lunch', { 학년: '1학년' }), /학교 자료 › 학교 기본/);
  assert.match(t('generate.gen_warn.over_line', { 목록: 'x' }), /학교 자료 › 학교 기본/);
  assert.doesNotMatch(t('generate.gen_warn.over_line', { 목록: 'x' }), /「학교」 화면/);
});
