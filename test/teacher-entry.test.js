// 칸 편집 창 선생님 새 이름(T-1385w) — 무엇을 만들지 정하는 순수 함수
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planTeacherEntry } from '../web/src/grid/teacherEntry.js';

const list = [{ id: 1, name: '김하나' }, { id: 2, name: 'Kim Lee' }];
const inactive = [{ id: 9, name: '박두리' }];

test('빈 입력은 아무것도 안 한다', () => {
  assert.equal(planTeacherEntry('   ', list).kind, 'none');
  assert.equal(planTeacherEntry(undefined, list).kind, 'none');
});
test('명단에 없는 이름은 앞뒤 빈칸을 다듬어 새로 만든다', () => {
  assert.deepEqual(planTeacherEntry('  이셋  ', list, inactive), { kind: 'create', name: '이셋', similar: [] });
});
test('이미 있는 이름이면 새로 안 만들고 그 사람을 고른다(공백·대소문자만 달라도)', () => {
  assert.deepEqual(planTeacherEntry('김 하나', list), { kind: 'existing', id: 1, name: '김하나', similar: [] });
  assert.equal(planTeacherEntry('kimlee', list).id, 2);
  assert.equal(planTeacherEntry('박두리', list, inactive).id, 9);
});
test('한 글자만 다르면 새로 만들되 닮은 이름을 알린다(막지 않음)', () => {
  const p = planTeacherEntry('김하다', list);
  assert.equal(p.kind, 'create');
  assert.deepEqual(p.similar, ['김하나']);
});
test('재직 아닌 사람은 inactive 표시, 같은 이름 여럿은 many(T-1793)', () => {
  assert.equal(planTeacherEntry('박두리', list, inactive).inactive, true);
  assert.equal(planTeacherEntry('김하나', list, inactive).inactive, undefined);
  assert.equal(planTeacherEntry('김하나', list, [{ id: 7, name: '김하나' }]).kind, 'many');
});
