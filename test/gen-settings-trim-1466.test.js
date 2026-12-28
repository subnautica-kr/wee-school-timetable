// T-1466 — 생성 설정 화면에서 사람별 값(회피 칸·교사 티어)을 걷어 내고 연결로 바꾼 것을 소스·문구로 잠근다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t } from '../shared/text/index.js';
import { routeHash } from '../web/src/tabRoute.js';

const SRC = readFileSync(new URL('../web/src/rules/SoftSettings.jsx', import.meta.url), 'utf8');

test('SoftSettings 에 회피 칸 고르개·교사 티어 표가 없다', () => {
  for (const bad of ['avoidKey', 'avoidParse', 'avoid_title', 'rules.tier.title', 'soft-weights/tier', '/specialists', 'extra.avoid[']) {
    assert.ok(!SRC.includes(bad), `남아 있음: ${bad}`);
  }
});

test('연결 두 줄 + 세부값 안내가 문구 키로 걸려 있다', () => {
  for (const k of ['avoid_moved_pre', 'avoid_moved_link', 'tier_moved_pre', 'tier_moved_link', 'per_teacher_pre', 'per_teacher_link']) {
    assert.ok(SRC.includes(`rules.detail.${k}`), `키 안 씀: ${k}`);
    assert.notEqual(t(`rules.detail.${k}`), `rules.detail.${k}`, `문구 없음: ${k}`);
  }
  assert.equal(t('rules.detail.tier_moved_pre') + t('rules.detail.tier_moved_link'), '사람마다의 교사 티어는 명단에서');
  assert.match(t('rules.detail.avoid_moved_link'), /피하기/);
  assert.equal(t('rules.detail.per_teacher_pre') + t('rules.detail.per_teacher_link'), '선생님마다 다르면 명단에서');
});

test('세부값 넷(연속수업·하루 상한·요일 배치·하루 한 학년 교과)에 안내가 붙는다', () => {
  assert.match(SRC, /PER_TEACHER_PARAM = new Set\(\['maxConsec', 'maxPerDay'\]\)/);
  assert.match(SRC, /PER_TEACHER_OPTION = new Set\(\['oneSubjectDay'\]\)/);
  // T-1853: 요일 배치는 「선생님 요일」 줄 고르개가 됐다 — 안내는 그 줄의 세부값(maxPerDay)을 따라 줄 밑에 붙는다(그리기 확인은 gen-settings-screen-5c)
  assert.ok(SRC.includes('PER_TEACHER_PARAM.has(k)') && SRC.includes('PER_TEACHER_OPTION.has(row.option)'), '줄 단위 안내 판정');
  assert.ok(SRC.includes('<PerTeacherHint />'), '요일 배치 안내');
});

test('연결 주소 — 명단·고정·금지', () => {
  assert.equal(routeHash(['roster']), '#/roster');
  assert.equal(routeHash(['school', 'pins']), '#/school/pins');
  assert.ok(SRC.includes("to={['roster']}") && SRC.includes("to={['school', 'pins']}"));
});
