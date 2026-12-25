// T-1697 일괄 연결 창은 적은 것이 있으면 닫기 전에 되묻는다 · 선생님별 설정은 저장 실패 시 칸을 서버 값으로 되돌린다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';

const bulk = readFileSync(new URL('../web/src/admin/BulkLink.jsx', import.meta.url), 'utf8');
const ts = readFileSync(new URL('../web/src/admin/TeacherSettings.jsx', import.meta.url), 'utf8');

test('일괄 연결 창: 바깥 클릭으로 안 닫히고 닫기는 모두 되묻는 길을 지난다', () => {
  assert.match(bulk, /<Modal opened onClose=\{onClose\} closeOnClickOutside=\{false\}/);
  assert.match(bulk, /else if \(rows\.length\) \{ if \(!\(await ask\(t\('roster\.bulk_link\.discard_ids'\)\)\)\) return; \}/);
  assert.match(bulk, /if \(inv\) \{ if \(!\(await ask\(t\('roster\.bulk_link\.discard_invite'\)\)\)\) return; \}/);
  assert.match(bulk, /\{confirmBox\}/);
  assert.ok(t('roster.bulk_link.discard_ids') && t('roster.bulk_link.discard_invite'));
});

test('선생님별 설정: 저장 실패하면 티어·연강·하루 최대를 서버 값으로 되돌린다', () => {
  assert.match(ts, /catch \(e\) \{ setTier\(m\.tier \?\? null\); setConsec\(m\.genMaxConsec \?\? ''\); setPerDay\(m\.genMaxPerDay \?\? ''\); onError\(e\.message\); \}/);
});
