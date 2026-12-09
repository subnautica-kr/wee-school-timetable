// 화면 문구에서 「가로표」 낱말을 걷었는지(T-1452) · 새 키 존재 · 화면이 쓰는 키가 실제로 있는지
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { t } from '../shared/text/index.js';

const dir = new URL('../shared/text/', import.meta.url).pathname;

test('shared/text 어디에도 「가로표」가 없다(화면에 보이는 낱말은 「반 고르기 양식」·「시수표」)', () => {
  const hit = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.js'))) {
    fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => { if (l.includes('가로표')) hit.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(hit, []);
});

test('새 문구 키가 있고 변수가 채워진다', () => {
  for (const k of ['other_forms', 'marked_down', 'marked_none', 'marked_fail', 'redirect']) assert.ok(t(`school.wide_up.${k}`) && !t(`school.wide_up.${k}`).includes('wide_up'), k);
  const line = t('school.wide_up.lines_to_rows', { 가로줄: 10, 줄: 50 });
  assert.ok(line.includes('10') && line.includes('50'));
});

test('두 화면 파일이 쓰는 school.wide_up.* 키는 모두 있다', () => {
  const used = new Set();
  for (const f of ['../web/src/school/SchoolSetup.jsx', '../web/src/school/LoadUpload.jsx']) {
    for (const m of fs.readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/school\.wide_up\.(\w+)/g)) used.add(m[1]);
  }
  assert.ok(used.size > 5);
  for (const k of used) {
    let v; try { v = t(`school.wide_up.${k}`); } catch (e) { v = /text var missing/.test(e.message) ? 'ok' : `school.wide_up.${k}`; } // 변수가 든 문구는 변수 없이 부르면 던진다 — 던졌어도 키는 있다
    assert.notEqual(v, `school.wide_up.${k}`, k);
  }
});
