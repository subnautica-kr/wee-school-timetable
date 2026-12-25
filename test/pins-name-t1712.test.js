// T-1712 — 앱 글자의 옛 이름 「고정·금지」·「고정금지」(뒤에 「·피하기」 없이)가 고친 자리에 다시 들어오지 않게.
import test from 'node:test';
import assert from 'node:assert/strict';
import { t, AREAS, LABELS } from '../shared/text/index.js';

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

// T-1714 — shared/text 전체에서 옛 이름이 0건. 남기는 키는 옛 양식 파일을 읽으려는 것뿐(이유: 올리기가 옛 시트·열 머리를 받는다).
const KEEP = new Set(['school.excel_pins.sheet_old', 'school.excel_pins.kind_old']);
const walk = (o, path, out) => {
  for (const [k, v] of Object.entries(o)) {
    const p = path ? `${path}.${k}` : k;
    if (typeof v === 'string') out.push([p, v]); else if (v && typeof v === 'object') walk(v, p, out);
  }
  return out;
};

test('shared/text 어디에도 옛 이름이 없다(옛 양식 읽기용 두 키만 예외)', () => {
  const bad = [];
  for (const [area, val] of Object.entries({ ...AREAS, labels: LABELS })) {
    for (const [p, s] of walk(val, area, [])) if (OLD.test(s) && !KEEP.has(p)) bad.push(`${p}: ${s.slice(0, 40)}`);
  }
  assert.deepEqual(bad, []);
});

test('엑셀 올리기는 옛 이름 시트·옛 열 머리 파일도 읽는다', async () => {
  const { pinsSpec } = await import('../server/export/loadsImport.js');
  const { sheetCols } = await import('../server/export/import.js');
  assert.equal(pinsSpec.sheet, NEW);
  assert.equal(pinsSpec.oldSheet, t('school.excel_pins.sheet_old'));
  const kind = pinsSpec.cols.findIndex((c) => c.key === 'kind');
  assert.equal(sheetCols(pinsSpec, ['대상 종류', t('school.excel_pins.kind_old')]).cols[kind], 1);
  assert.equal(sheetCols(pinsSpec, ['대상 종류', NEW]).cols[kind], 1);
});
