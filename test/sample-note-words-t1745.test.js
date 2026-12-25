// T-1745 ⑤ 따라 하기 견본 글도 고른 학교 낱말을 따른다(모듈 로드 때 한 번만 만들지 않는다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, setSchoolWords, wordChoices } from '../shared/text/index.js';
import { sampleNote } from '../shared/feature-guide.js';

test('견본 글: 낱말을 바꾸면 다시 만든다', (tt) => {
  const orig = AREAS.guide.sample.note;
  tt.after(() => { AREAS.guide.sample.note = orig; setSchoolWords({}); });
  AREAS.guide.sample.note = '{낱말:교과}를 먼저 보세요.';
  setSchoolWords({});
  const base = sampleNote();
  const alt = wordChoices('교과').find((w) => w !== '교과');
  assert.ok(alt, '바꿀 낱말이 있다');
  setSchoolWords({ 교과: alt });
  assert.ok(sampleNote().includes(alt), sampleNote());
  assert.notEqual(sampleNote(), base);
});
