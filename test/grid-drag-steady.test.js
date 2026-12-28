// T-1857: 끄는 동안 격자 줄 높이가 바뀌지 않는다 — 놓을 자리 글자(drag-preview)가 칸 흐름 밖에 떠야
// 놓는 순간 포인터 밑 칸(elementFromPoint)이 한 칸 위로 어긋나지 않는다. 시작 칸 내용·겹침 표시는 끌기와 무관하게 그대로.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PREVIEW_STYLE, PREVIEW_HOST } from '../web/src/grid/dragState.js';

const src = (f) => readFileSync(new URL(`../web/src/grid/${f}`, import.meta.url), 'utf8');

test('놓을 자리 글자는 흐름 밖 덧칠(absolute)·포인터 통과 · 칸은 relative', () => {
  assert.equal(PREVIEW_STYLE.position, 'absolute');
  assert.equal(PREVIEW_STYLE.pointerEvents, 'none');
  assert.equal(PREVIEW_HOST.position, 'relative');
});

for (const f of ['Grid.jsx', 'OwnerWeek.jsx']) {
  test(`${f}: drag-preview 는 PREVIEW_STYLE 로만 그리고 칸에 PREVIEW_HOST 를 입힌다`, () => {
    const s = src(f);
    const tags = s.match(/<Text[^>]*data-testid="drag-preview"[^>]*>/g) || [];
    assert.ok(tags.length >= 1);
    for (const tag of tags) assert.match(tag, /style=\{PREVIEW_STYLE\}/);
    assert.match(s, /\.\.\.\(here \? PREVIEW_HOST : \{\}\)/);
  });
}

test('Grid.jsx: 시작 칸 내용·겹침 표시(v.label)는 drag 상태로 가리지 않는다', () => {
  const s = src('Grid.jsx');
  const body = s.slice(s.indexOf('{c ? ('), s.indexOf('data-testid="drag-preview"'));
  assert.ok(body.length > 0);
  assert.doesNotMatch(body, /drag|over\b|cpv/); // 칸 내용 갈래가 끌기 상태를 읽으면 줄 높이가 끄는 동안 바뀔 수 있다
  assert.match(body, /\{v && <Text size="xs" c=\{v\.color\} fw=\{700\}>\{v\.label\}<\/Text>\}/);
});

test('T-1865: 놓을 자리 글자는 한 줄 말줄임 · 배경은 불투명 body 색이 아니다(밑 글자가 비친다)', () => {
  assert.equal(PREVIEW_STYLE.whiteSpace, 'nowrap');
  assert.equal(PREVIEW_STYLE.textOverflow, 'ellipsis');
  assert.equal(PREVIEW_STYLE.overflow, 'hidden');
  assert.notEqual(PREVIEW_STYLE.background, 'var(--mantine-color-body)');
  assert.match(PREVIEW_STYLE.background, /color-mix|rgba|transparent/);
  for (const f of ['Grid.jsx', 'OwnerWeek.jsx']) assert.doesNotMatch(src(f).match(/<Text[^>]*data-testid="drag-preview"[^>]*>/)[0], /lineClamp/);
});
