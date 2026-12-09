// T-1434 세기 이름 — 저장 값은 옛 낱말 그대로, 화면 이름만 강하게·보통·약하게. 옛 낱말로 저장된 자료도 새 이름으로 읽히고 생성 결과는 그대로다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../shared/text/index.js';
import { BAND, BANDS, SOFT_RULES, resolveWeights } from '../web/src/gen/soft.js';
import { BAND as CODE_BAND } from '../shared/codes.js';
import { GEN_SCHOOLS, SEEDS, genSchool, runGen, fingerprintOf } from './fixtures/gen-schools.js';

const NEW_NAME = { [BAND.MUST]: t('rules.band.must'), [BAND.IMPORTANT]: t('rules.band.important'), [BAND.PREFER]: t('rules.band.prefer') };

test('세기: 저장 값(코드 값)은 옛 낱말 그대로이고 화면 이름만 새 낱말이다', () => {
  assert.deepEqual({ ...CODE_BAND }, { MUST: '거의필수', IMPORTANT: '중요', PREFER: '선호' });
  assert.deepEqual([...BANDS].sort(), ['거의필수', '선호', '중요']);
  assert.deepEqual(NEW_NAME, { 거의필수: t('rules.band.must'), 중요: t('rules.band.important'), 선호: t('rules.band.prefer') });
  assert.equal(new Set(Object.values(NEW_NAME)).size, 3);
  assert.deepEqual(Object.values(NEW_NAME), ['강하게', '보통', '약하게'], '화면 이름은 강하게·보통·약하게(옛 낱말 아님)');
});

test('세기: 옛 낱말로 저장된 세기를 그대로 읽고 새 이름으로 비추며 새 낱말은 저장 값으로 안 받는다', () => {
  const stored = { ruleBand: { consecutive: '선호', gradeBlock: '거의필수', classGap: '중요' } };
  const w = resolveWeights(stored);
  assert.deepEqual(w.ruleBand, stored.ruleBand);
  assert.deepEqual(Object.values(w.ruleBand).map((b) => NEW_NAME[b]), [t('rules.band.prefer'), t('rules.band.must'), t('rules.band.important')]);
  assert.deepEqual(resolveWeights({ ruleBand: { consecutive: NEW_NAME[BAND.PREFER] } }).ruleBand, {}, '화면 낱말은 저장 값이 아니다');
});

test('세기: 옛 낱말로 규칙마다 기본 세기를 적어 둔 자료와 비어 있는 자료의 생성 결과가 글자째 같다', () => {
  const name = Object.keys(GEN_SCHOOLS)[0];
  const explicit = Object.fromEntries(Object.entries(SOFT_RULES).map(([k, m]) => [k, m.band]));
  const base = genSchool(name);
  const withBands = { ...base, weights: { ruleBand: explicit } };
  for (const seed of SEEDS.slice(0, 2)) {
    assert.equal(fingerprintOf(runGen(withBands, seed)), fingerprintOf(runGen(base, seed)), `${name}/${seed}`);
  }
});
