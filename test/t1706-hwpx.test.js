import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import JSZip from 'jszip';
import { mergeSettings } from '../server/export/settings.js';
import { makeHwpx } from '../server/export/hwpx.js';

const st = mergeSettings({});
const sec = async (buf) => (await JSZip.loadAsync(buf)).file('Contents/section0.xml').async('string');
const wellFormed = (xml) => {
  const r = spawnSync('xmllint', ['--noout', '-'], { input: xml });
  return r.error ? null : r.status === 0;
};

test('T-1706: 빈 시간표 hwpx 의 표 열 수(colCnt)가 실제 칸 수와 같다', async () => {
  const xml = await sec(await makeHwpx([], st, '빈 시간표'));
  const col = Number(/colCnt="(\d+)"/.exec(xml)[1]);
  const firstRow = /<hp:tr>(.*?)<\/hp:tr>/s.exec(xml)[1];
  assert.equal((firstRow.match(/<hp:tc /g) || []).length, col);
});

test('T-1706: 제어 문자·짝 없는 서로게이트가 든 이름은 걸러져 XML 이 파싱된다', async () => {
  const bad = '김\x00담\x01임\x08\x0B\x0C\x0E\x1F\uD800박\uDC00';
  const sheets = [{ title: bad, header: [{ text: '교시' }, { text: '월' }], rows: [[{ text: '1' }, { text: bad + '\n둘째줄' }]] }];
  const xml = await sec(await makeHwpx(sheets, st, bad));
  assert.doesNotMatch(xml, /[\x00-\x08\x0B\x0C\x0E-\x1F\uD800-\uDFFF]/);
  assert.ok(xml.includes('김담임박'));
  const ok = wellFormed(xml);
  if (ok !== null) assert.equal(ok, true);
});
