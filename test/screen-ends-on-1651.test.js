// T-1651 끝나는 날(화면) — 확정 창이 ends_on 을 보내고 표시 자리에 「~ …까지」 가 붙는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { renderHTML } from './render-helpers.js';
import { t } from '../shared/text/index.js';

test('내 시간표 윗줄: 끝나는 날이 있으면 시작 곁에 「~ …까지」', async () => {
  const data = { timetable: { name: '행사 주간', starts_on: '2026-07-13', ends_on: '2026-07-17' }, cells: [], substitutes: [] };
  const html = await renderHTML('web/src/grid/Mine.jsx', { props: { P: '/orgs/3' }, seed: { 'Mine.jsx': [data, [], '', 0] } });
  assert.ok(html.includes(t('grid.mine.until', { 날짜: '2026-07-17' })), html);
  const open = await renderHTML('web/src/grid/Mine.jsx', { props: { P: '/orgs/3' }, seed: { 'Mine.jsx': [{ ...data, timetable: { ...data.timetable, ends_on: null } }, [], '', 0] } });
  assert.ok(!open.includes('까지'), open);
});

test('확정 창 둘은 끝나는 날을 ends_on 으로 보낸다(비우면 안 보냄)', () => {
  for (const f of ['web/src/generate/AutoGen.jsx', 'web/src/grid/Grid.jsx']) {
    const s = fs.readFileSync(f, 'utf8');
    assert.match(s, /endDate \? \{ starts_on: date, ends_on: endDate \} : \{ starts_on: date \}/, f);
    assert.match(s, /setEndDate\(e\.currentTarget\.value\)/, f);
  }
});
