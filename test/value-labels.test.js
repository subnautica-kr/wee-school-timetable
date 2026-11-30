// 저장 값 → 화면 낱말 표(labels.js)에 codes.js 의 값이 하나도 빠지지 않았는지(T-1348)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../shared/codes.js';
import { 값이름, LABELS } from '../shared/text/index.js';

const CASES = [
  ['role.name', Object.values(C.ROLE)],
  ['org.status', Object.values(C.ORG_STATUS)],
  ['org.kind', [...Object.values(C.SCHOOL_KIND), ...Object.values(C.ORG_KIND)]],
  ['timetable.status', Object.values(C.TIMETABLE_STATUS)],
  ['term.status', Object.values(C.TERM_STATUS)],
  ['substitute.status', Object.values(C.SUBSTITUTE_STATUS)],
  ['membership.status', Object.values(C.MEMBER_STATUS)],
  ['pin.kind', Object.values(C.PIN_KIND)],
];

for (const [field, values] of CASES) {
  test(`화면 낱말 표: ${field} 에 codes.js 값이 다 있다`, () => {
    assert.ok(values.length > 0, field);
    for (const v of values) {
      const name = 값이름(field, v);
      assert.ok(typeof name === 'string' && name.length > 0, `${field} = ${v}`);
    }
  });
}

test('화면 낱말 표: 모르는 값은 던지고(시험) 운영에선 값 그대로', () => {
  assert.throws(() => 값이름('org.status', '없는값'));
  assert.ok(LABELS.org);
});
