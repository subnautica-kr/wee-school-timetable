// 특별실 시트(T-1391w) — 규칙 표(special_room_rule)를 엑셀 「특별실」 시트로 넣고 뺀다.
// 한 줄 = 방 + 규칙 하나 · 같은 방 이름 두 줄 = 방 하나 규칙 둘 · ○ 한 줄 = 그 규칙만 · 방 줄 전부 ○ = 방도(지우기 길 · dropCount) ·
// 새 열 없는 옛 파일 = 지금과 같음 · 받기→그대로 올리기 = 바뀜 0 · 반 칸 「3,4,5,6」 ≡ 「3~6」 · 교과 없이 학년만 = 그 칸만 오류
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPlans, makeWorkbook, planSheet, readWorkbook, roomsSpec, undoExcel } from '../server/export/import.js';
import { classText } from '../server/export/schoolImport.js';
import { t } from '../shared/text/index.js';
import { setupSchoolEnv, HAS_DB } from './fixtures/school-env.js';

test('반 칸 글자 — 연속 셋 이상은 a~b', () => {
  assert.equal(classText([3, 4, 5, 6]), '3~6');
  assert.equal(classText([6, 4]), '4,6');
  assert.equal(classText([1, 2, 4, 5, 6, 9]), '1,2,4~6,9');
});

test('특별실 시트 — 규칙 넣고 빼기', { skip: !HAS_DB && 'DATABASE_URL 없음' }, async (tt) => {
  const { pool, orgId, adminMid, call, P } = await setupSchoolEnv(tt, 'srs');
  const uid = Number((await pool.query(`SELECT user_id FROM membership WHERE id = $1`, [adminMid])).rows[0].user_id);
  const subj = async (name) => Number((await pool.query(`INSERT INTO subject (org_id, name) VALUES ($1, $2) RETURNING id`, [orgId, name])).rows[0].id);
  const sci = await subj('과학');
  const mus = await subj('음악');
  const H = { name: t('school.excel_rooms.name'), sub: t('school.excel_rooms.rule_subject'), grade: t('school.excel_rooms.rule_grade'), cls: t('school.excel_rooms.rule_classes'), hours: t('school.excel_rooms.rule_hours'), rm: t('school.excel.remove_name'), key: t('school.excel.key_name') };
  const head = [H.name, H.sub, H.grade, H.cls, H.hours, H.rm, H.key];
  const line = (o) => [o.name ?? '', o.sub ?? '', o.grade ?? '', o.cls ?? '', o.hours ?? '', o.rm ?? '', o.key ?? ''];
  const plan = (rows) => planSheet(pool, orgId, roomsSpec, rows);
  const apply = async (p) => {
    const c = await pool.connect();
    try { await c.query('BEGIN'); const out = await applyPlans(c, orgId, uid, [p], { remove: true }); await c.query('COMMIT'); return out; } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  };
  const rooms = async () => (await pool.query(`SELECT id, name FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows.map((r) => ({ id: Number(r.id), name: r.name }));
  const rules = async (roomId) => (await pool.query(`SELECT id, subject_id::int AS s, grade, classes, hours FROM special_room_rule WHERE org_id = $1 AND special_room_id = $2 AND deleted_at IS NULL ORDER BY id`, [orgId, roomId])).rows;
  const download = async () => {
    const ctx = await roomsSpec.context(pool, orgId);
    const buf = await makeWorkbook([roomsSpec], { rooms: await roomsSpec.rows(pool, orgId, ctx) }, { ctx: { rooms: ctx }, path: 'setup' });
    return { buf, rows: (await readWorkbook(buf))[roomsSpec.sheet] };
  };

  await tt.test('(가) 「과학실 / 과학 / 3~6」 한 줄 = 방 하나 규칙 하나', async () => {
    const p = await plan([head, line({ name: '과학실', sub: '과학', grade: '5', cls: '3,4,5,6', hours: '2' })]);
    assert.deepEqual(p.errors, []);
    const out = await apply(p);
    assert.equal(out.added, 1);
    const rs = await rooms();
    assert.deepEqual(rs.map((r) => r.name), ['과학실']);
    const rl = await rules(rs[0].id);
    assert.equal(rl.length, 1);
    assert.deepEqual([rl[0].s, rl[0].grade, rl[0].classes.map(Number), rl[0].hours], [sci, 5, [3, 4, 5, 6], 2]);
  });

  await tt.test('(나) 같은 방 이름 두 줄 = 방 하나 규칙 둘 · 받은 양식에 지금 규칙이 차 있다', async () => {
    const p = await plan([head, line({ name: '음악실', sub: '음악' }), line({ name: '음악실', sub: '과학', grade: '3' })]);
    assert.deepEqual(p.errors, []);
    await apply(p);
    const rs = await rooms();
    assert.deepEqual(rs.map((r) => r.name), ['과학실', '음악실']);
    assert.equal((await rules(rs[1].id)).length, 2);
    const { rows } = await download();
    const col = (k) => rows[0].indexOf(H[k]);
    const body = rows.slice(1).filter((r) => r.some(Boolean));
    assert.equal(body.length, 3, '방 둘 · 줄 셋');
    const sciLine = body.find((r) => r[col('name')] === '과학실');
    assert.deepEqual([sciLine[col('sub')], sciLine[col('grade')], sciLine[col('cls')], sciLine[col('hours')]], ['과학', '5', '3~6', '2']);
    assert.equal(Number(sciLine[col('key')]), rs[0].id, '앵커 줄 = 방 번호');
    assert.ok(body.some((r) => Number(r[col('key')]) < 0), '둘째 규칙 줄은 음수 번호');
  });

  await tt.test('(다) 받기 → 그대로 올리기 = 바뀜 0 · 반 칸 「3,4,5,6」 ≡ 「3~6」', async () => {
    const { rows } = await download();
    const p = await plan(rows);
    assert.deepEqual([p.add.length, p.change.length, p.remove.length, p.errors.length], [0, 0, 0, 0]);
    const cls = rows[0].indexOf(H.cls);
    const r2 = rows.map((r, i) => (i && r[cls] === '3~6' ? Object.assign([...r], { [cls]: '3,4,5,6' }) : r));
    const p2 = await plan(r2);
    assert.equal(p2.change.length, 0, '같은 반 목록의 다른 글자는 안 바뀜');
  });

  await tt.test('(라) 교과 없이 학년만 = 그 칸만 오류(방은 들어간다)', async () => {
    const p = await plan([head, line({ name: '미술실', grade: '3' })]);
    assert.equal(p.errors.length, 1);
    assert.equal(p.errors[0].key, 'rule_grade');
    assert.equal(p.add.length, 1, '줄은 그대로 넣는다');
  });

  await tt.test('(마) ○ 한 줄 = 그 규칙만 지움 · 되돌리기로 돌아온다', async () => {
    const { rows } = await download();
    const music = (await rooms()).find((r) => r.name === '음악실');
    const before = await rules(music.id);
    const rm = rows[0].indexOf(H.rm); const key = rows[0].indexOf(H.key);
    const neg = rows.map((r, i) => (i && Number(r[key]) === -Number(before[1].id) ? Object.assign([...r], { [rm]: t('school.excel.yes_mark') }) : r));
    const p = await plan(neg);
    assert.equal(p.remove.length, 1);
    assert.deepEqual(await roomsSpec.dropCount(pool, orgId, p), { rooms: 0, items: 0 });
    const out = await apply(p);
    assert.deepEqual([out.removed, out.changed], [1, 0]);
    assert.equal((await rules(music.id)).length, 1, '규칙 하나만 남음');
    assert.ok((await rooms()).some((r) => r.id === music.id), '방은 남음');
    const c = await pool.connect();
    try { await c.query('BEGIN'); await undoExcel(c, orgId, out.batchId); await c.query('COMMIT'); } finally { c.release(); }
    assert.equal((await rules(music.id)).length, 2, '되돌리면 규칙이 돌아온다');
  });

  await tt.test('(바) 방 줄 전부 ○ = 방도 지움 · 올리기 전 409 needDrop · dropCount 가 맞다', async () => {
    const { rows } = await download();
    const music = (await rooms()).find((r) => r.name === '음악실');
    const rm = rows[0].indexOf(H.rm); const nm = rows[0].indexOf(H.name);
    const all = rows.map((r, i) => (i && r[nm] === '음악실' ? Object.assign([...r], { [rm]: t('school.excel.yes_mark') }) : r));
    const p = await plan(all);
    assert.equal(p.remove.length, 2);
    const cnt = await roomsSpec.dropCount(pool, orgId, p);
    assert.deepEqual(cnt, { rooms: 1, items: 2 }, '방 하나 · 딸린 규칙 둘');
    // 화면 길: 묻기 → drop=ok
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet(roomsSpec.sheet);
    all.forEach((r) => ws.addRow(r));
    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const pv = await call('POST', `${P}/school-setup/rooms/preview`, buf);
    assert.deepEqual([pv.json.dropRooms, pv.json.dropItems], [1, 2]);
    const ask = await call('POST', `${P}/school-setup/rooms/apply`, buf, { expect: 409 });
    assert.equal(ask.status, 409);
    assert.equal(ask.json.needDrop, true);
    assert.ok((await rooms()).some((r) => r.id === music.id), '묻는 동안은 안 지움');
    const ok = await call('POST', `${P}/school-setup/rooms/apply?drop=ok`, buf);
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.equal(ok.json.removed, 2);
    assert.equal(ok.json.roomsDropped, 1);
    assert.ok(ok.json.note, '휴지통에서 되살린다는 알림');
    assert.ok(!(await rooms()).some((r) => r.id === music.id), '방이 지워짐');
    assert.ok((await rooms()).some((r) => r.name === '과학실'), '다른 방은 그대로');
    const aud = (await pool.query(`SELECT count(*)::int AS n FROM audit_log WHERE org_id = $1 AND action = 'special_room.delete' AND row_id = $2`, [orgId, music.id])).rows[0].n;
    assert.equal(aud, 1, '방 지움 감사 기록');
  });

  await tt.test('(사) 새 열 없는 옛 파일 = 지금과 같음(새 방 · 있는 이름은 같은 이름 실패 · 규칙 손 안 댐)', async () => {
    const sciRoom = (await rooms()).find((r) => r.name === '과학실');
    const ruleBefore = await rules(sciRoom.id);
    const oldHead = [H.name, t('school.excel_rooms.purpose_head'), t('school.excel_rooms.capacity_head'), H.key];
    const p = await plan([oldHead, ['과학실', '', '', String(sciRoom.id)], ['컴퓨터실', '', '', ''], ['과학실', '', '', '']]);
    // 셋째 줄(번호 없는 「과학실」)은 내용으로 맞출 짝이 이미 불렸으니 새 줄 → 같은 이름 실패
    assert.deepEqual(p.errors, []);
    const out = await apply(p);
    assert.equal(out.added, 1, '컴퓨터실만');
    assert.equal(out.failed.length, 1, '있는 이름은 지금처럼 같은 이름 실패');
    assert.deepEqual(await rules(sciRoom.id), ruleBefore, '규칙은 손 안 댐');
    assert.equal((await rooms()).filter((r) => r.name === '과학실').length, 1);
  });

  await tt.test('(아) 둘째 규칙 줄 이름 바꾸기 = 그 방으로 옮김 · 앵커 줄 이름 바꾸기 = 방 이름 바꿈', async () => {
    await apply(await plan([head, line({ name: '과학실', sub: '음악', grade: '1' })]));
    const sciRoom = (await rooms()).find((r) => r.name === '과학실');
    assert.equal((await rules(sciRoom.id)).length, 2);
    const { rows } = await download();
    const nm = rows[0].indexOf(H.name); const key = rows[0].indexOf(H.key);
    const moved = rows.map((r, i) => {
      if (!i) return r;
      const k = Number(r[key]);
      if (r[nm] === '과학실' && k < 0) return Object.assign([...r], { [nm]: '실험실' });
      if (r[nm] === '과학실' && k > 0) return Object.assign([...r], { [nm]: '과학실2' });
      return r;
    });
    const p = await plan(moved);
    assert.equal(p.change.length, 2);
    await apply(p);
    const rs = await rooms();
    assert.ok(rs.some((r) => r.id === sciRoom.id && r.name === '과학실2'), '앵커 = 방 이름 바꿈');
    const lab = rs.find((r) => r.name === '실험실');
    assert.ok(lab, '옮길 방을 만들었다');
    assert.equal((await rules(lab.id)).length, 1);
    assert.equal((await rules(sciRoom.id)).length, 1);
    assert.equal((await rules(lab.id))[0].s, mus);
  });
});
