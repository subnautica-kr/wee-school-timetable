// T-1377w 고정·금지 여러 칸 길: 넣기 · 풀기 · 「그대로」 세기 · 안 되는 칸만 거부 · 되돌리기 · 감사 기록. DB 필요.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './sec-helpers.js';

const HAS_DB = !!(process.env.DATABASE_URL || process.env.DATABASE_URL_FILE);

test('pins/bulk: 한 번에 여러 칸 넣기·풀기·그대로·거부·되돌리기', { skip: !HAS_DB && 'DB 없음 — 건너뜀' }, async (t) => {
  const f = await setup(t);
  const { pool, A } = f;
  const c = await f.as('adminA');
  const P = `/api/orgs/${f.orgA}`;
  const live = async (kind) => (await pool.query(`SELECT weekday, period, kind, subject_id FROM pin WHERE org_id = $1 AND target_kind = '반' AND target_id = $2 AND deleted_at IS NULL ${kind ? `AND kind = '${kind}'` : ''} ORDER BY weekday, period`, [f.orgA, A.class])).rows;
  const post = (body) => c.call('POST', `${P}/pins/bulk`, { target_kind: '반', target_id: A.class, ...body });
  const wed = [1, 2, 3, 4, 5].map((period) => ({ weekday: 3, period }));

  // 1) 여러 칸 넣기(금지) — 수요일 1~5교시
  const a = await post({ action: '금지', cells: wed });
  assert.equal(a.status, 200, JSON.stringify(a.json));
  assert.deepEqual([a.json.added, a.json.released, a.json.same, a.json.rejected.length], [5, 0, 0, 0]);
  assert.equal((await live('금지')).length, 5);

  // 2) 다시 같은 것을 넣으면 오류가 아니라 「그대로」
  const b = await post({ action: '금지', cells: wed });
  assert.equal(b.status, 200);
  assert.deepEqual([b.json.added, b.json.released, b.json.same], [0, 0, 5]);

  // 3) 일부만 겹치면 새 칸만 센다 + 한 칸이 시간표에 없으면 그 칸만 거부하고 나머지는 들어간다
  const mix = await post({ action: '금지', cells: [{ weekday: 3, period: 5 }, { weekday: 3, period: 6 }, { weekday: 9, period: 1 }, { weekday: 3, period: 99 }] });
  assert.equal(mix.status, 200);
  assert.deepEqual([mix.json.added, mix.json.same, mix.json.rejected.length], [1, 1, 2]);
  assert.ok(mix.json.rejected.every((r) => typeof r.reason === 'string' && r.reason));
  assert.equal((await live('금지')).length, 6);

  // 4) 고정 + 교과 — 같은 칸에 금지와 고정은 따로(지금 단건 길과 같다)
  const fx = await post({ action: '고정', subject_id: A.subject, cells: [{ weekday: 1, period: 1 }, { weekday: 1, period: 2 }] });
  assert.deepEqual([fx.json.added, fx.json.same], [2, 0]);
  assert.ok((await live('고정')).every((r) => String(r.subject_id) === String(A.subject)));
  const fx2 = await post({ action: '고정', subject_id: A.subject, cells: [{ weekday: 1, period: 1 }] });
  assert.deepEqual([fx2.json.added, fx2.json.same], [0, 1]);

  // 5) 풀기 — 있는 칸은 풀고 없는 칸은 「그대로」
  const rel = await post({ action: '풀기', cells: [...wed, { weekday: 3, period: 6 }, { weekday: 4, period: 1 }] });
  assert.equal(rel.status, 200);
  assert.deepEqual([rel.json.added, rel.json.released, rel.json.same], [0, 6, 1]);
  assert.equal((await live('금지')).length, 0);
  assert.equal((await live('고정')).length, 2, '다른 칸은 그대로');

  // 6) 감사 기록 + 되돌리기(엑셀 반영과 같은 묶음 길)
  const au = (await pool.query(`SELECT action, row_id FROM audit_log WHERE org_id = $1 AND action = 'pins.bulk' ORDER BY id`, [f.orgA])).rows;
  assert.equal(au.length, 6, '호출마다 한 줄');
  const undoRel = await c.call('POST', `${P}/school-setup/undo`, { batchId: rel.json.batchId });
  assert.equal(undoRel.status, 200, JSON.stringify(undoRel.json));
  assert.equal(undoRel.json.undone, 6);
  assert.equal((await live('금지')).length, 6, '푼 것이 되살아난다');
  const undoAdd = await c.call('POST', `${P}/school-setup/undo`, { batchId: a.json.batchId });
  assert.equal(undoAdd.status, 200);
  assert.equal((await live('금지')).length, 1, '처음 넣은 5칸이 빠지고 수요일 6교시만 남는다');

  // 7) 막는 것은 물리·보안뿐 — 남의 기관 반 404 · 권한 없으면 403 · 모양이 틀리면 400
  const other = await c.call('POST', `${P}/pins/bulk`, { target_kind: '반', target_id: f.B.class, action: '금지', cells: [{ weekday: 1, period: 1 }] });
  assert.equal(other.status, 404);
  assert.equal((await post({ action: '엉뚱', cells: wed })).status, 400);
  assert.equal((await post({ action: '금지', cells: [] })).status, 400);
  const view = await f.as('viewA');
  const one = await view.call('POST', `${P}/pins`, { target_kind: '반', target_id: A.class, weekday: 2, period: 1, kind: '금지' });
  assert.ok(one.status >= 400);
  assert.equal((await view.call('POST', `${P}/pins/bulk`, { target_kind: '반', target_id: A.class, action: '금지', cells: wed })).status, one.status, '단건 길과 같은 막힘');
});
