// T-1712 — 앱 글자의 옛 이름 「고정·금지」·「고정금지」(뒤에 「·피하기」 없이)가 고친 자리에 다시 들어오지 않게.
import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../shared/text/index.js';

const KEYS = [
  'guide.feature_pins.name',
  'generate.gen_relax.pins',
  'school.excel.file_school',
  'school.err.new_semester_confirm',
  'school.semester.skipped_teachers',
  'guide.welcome.s3',
];
const NEW = t('school.setup_step.pins'); // 새 이름은 단계 이름 한 곳에서 읽는다
const OLD = /고정금지|고정·금지(?!·피하기)/;

test('고친 문구 자리에 옛 이름이 없고 새 이름이 있다', () => {
  for (const k of KEYS) {
    const s = t(k, { 명: 1, 현재연도: 2026, 현재학기: 1, 다음연도: 2026, 다음학기: 2 });
    assert.ok(!OLD.test(s), `${k}: ${s}`);
    assert.ok(s.includes(NEW), `${k}: ${s}`);
  }
});

test('새 학기 건너뜀 안내는 화면 이름 「퇴직」으로 보이고 저장값 「숨김」을 안 보인다', () => {
  const s = t('school.semester.skipped_teachers', { 명: 2 });
  assert.match(s, /전출·퇴직 선생님 2명/);
  assert.ok(!s.includes('숨김'));
});
