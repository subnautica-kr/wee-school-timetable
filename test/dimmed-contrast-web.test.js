import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIMMED_LIGHT, cssVariablesResolver } from '../web/src/theme.js';

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('대비 함수 — 검정/흰 21:1, 옛 흐린 색 #868e96 은 4.5 미만', () => {
  assert.ok(Math.abs(ratio('#000000', '#ffffff') - 21) < 0.01);
  assert.ok(ratio('#868e96', '#ffffff') < 4.5);
});

test('흐린 글자 색 — 흰 바탕 4.5:1 이상이고 일반 글자(#000)와 구별되게 8.5 미만', () => {
  const r = ratio(DIMMED_LIGHT, '#ffffff');
  assert.ok(r >= 4.5, `대비 ${r}`);
  assert.ok(r < 8.5, `너무 진함 ${r}`);
});

test('테마가 실제로 그 값을 낸다 — 밝은 모드 --mantine-color-dimmed, 어두운 모드는 건드리지 않음', () => {
  const v = cssVariablesResolver({});
  assert.equal(v.light['--mantine-color-dimmed'], DIMMED_LIGHT);
  assert.deepEqual(v.dark, {});
  const main = readFileSync(new URL('../web/src/main.jsx', import.meta.url), 'utf8');
  assert.match(main, /cssVariablesResolver=\{cssVariablesResolver\}/);
});
