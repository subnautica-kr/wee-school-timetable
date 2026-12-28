import express from 'express';
import { z } from 'zod';
import { requireOrgAction } from '../guard.js';
import { audit } from '../audit.js';
import { inTx } from '../cascade.js';
import { fail } from '../fail.js';
import { loadConfig } from '../orgConfig.js';
import { weekPeriods } from '../../shared/periods.js';
import { applyPlans, makeWorkbook, markErrors, planSheet, readWorkbook, rosterSpec, undoExcel, gradeSpec, roomsSpec } from '../export/import.js';
import { addNames, loadsSpec, nameText, newNames, pinsSpec, similarMade, similarText } from '../export/loadsImport.js';
import { applyWide, findHead, isWideRows, planWideFile } from '../export/loadsWide.js';
import { dropAny, dropAsk, dropText } from '../export/schoolImport.js';
import { applyWhole, heldReply, previewWhole, sheetCounts, wholeWorkbook } from '../export/wholeFile.js';
import { currentTerm } from './school.js';
import { expandMaster, isIncomplete, mergeRuleRooms, roomRulesOf } from './loads.js';
import { t } from '../../shared/text/index.js';
import { ROLE } from '../../shared/codes.js';
import { similarKey, similarRooms } from '../../shared/roomKind.js';

// 「학교 자료 넣기」 일곱 단계의 서버(T-1308). 단계마다 내려받기·올리기(올리면 바로 저장 + 되돌리기) · 「넣은 것 확인」은 서버가 센다.
// 올리기 틀은 엑셀 바닥(import.js)을 그대로 부른다 — 이 파일은 단계 → 스펙 연결, 권한, 세기만 한다.
// 길(모두 /api/orgs/:orgId 아래):
//   GET  /school-setup/status               단계별 건수·빈 것 + 점검 항목(넣은 것 확인)
//   GET  /school-setup/:step/file           지금 값이 든 엑셀 양식(step: school·rooms·roster·loads·pins)
//   POST /school-setup/:step/preview        올린 파일 읽어 보기(쓰지 않음)
//   POST /school-setup/:step/apply          올린 파일 바로 저장. 못 읽은 줄은 빼고 넣고 errors 로 알림 · 처음 보는 이름이 자료 있는 종류면 409 needNames → ?names=add|skip
//   POST /school-setup/loads-wide/preview  시수표 가로표 읽어 보기(쓰지 않음) · /apply 반영(지울 칸이 있으면 409 needDrop → ?drop=ok · 처음 보는 이름 409 needNames → ?names=add|skip)
//   GET  /school-setup/whole · POST /school-setup/whole/preview · /whole/apply   다섯 시트 한 파일(받기·읽어 보기·반영 · 409 needNames·needDrop 은 단계별과 같다)
//   POST /school-setup/undo  { batchId }    방금 올린 것 되돌리기
const STEPS = {
  school: { spec: gradeSpec, perm: 'school.manage' },
  rooms: { spec: roomsSpec, perm: 'school.manage' },
  roster: { spec: rosterSpec, perm: 'school.manage' },
  loads: { spec: loadsSpec, perm: 'timetable.edit' },
  pins: { spec: pinsSpec, perm: 'timetable.edit' },
};
const ITEM_LIMIT = 50; // 점검 항목은 종류마다 앞 50개만 싣고 건수는 전체로 센다

const nf = (res) => fail(res, 404, 'common.err.not_found'); // 문구-예외: 앱 가드와 같은 404 본문
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function schoolSetupRouter(pool) {
  const r = express.Router({ mergeParams: true });
  const view = requireOrgAction('timetable.view');
  const rawXlsx = express.raw({ type: () => true, limit: '5mb' });
  const excelErr = (res, next, e) => (e.status && e.expose ? res.status(e.status).json({ error: e.message, code: e.code }) : next(e));
  // 단계 이름으로 스펙을 고르고 그 단계 권한으로 거른다. 모르는 단계·권한 없음은 404(앱 가드와 같다)
  const gate = (req, res, next) => {
    const st = Object.hasOwn(STEPS, req.params.step) ? STEPS[req.params.step] : null;
    if (!st) return nf(res);
    req.step = st;
    return requireOrgAction(st.perm)(req, res, next);
  };
  // 처음 보는 이름을 한 번 묻는 409(needNames) — 되묻는 길은 이 하나다. 비슷한 이름은 한 문장으로 짚는다(상자는 늘리지 않는다)
  const askNames = (res, ask) => {
    const names = nameText(Object.fromEntries(ask.ask.map((k) => [k, ask.list[k]])));
    const all = Object.values(names).flat();
    const maybe = ask.ask.includes('teacher') ? ask.similar : [];
    return fail(res, 409, 'school.setup_names.ask', { 개수: all.length, 이름: all.join(', '), 뒷말: maybe.length ? ` ${similarText(maybe)}` : '' }, { needNames: true, names, fill: nameText(ask.list), similar: maybe });
  };
  const lineCount = (plans) => new Set(plans.flatMap((p) => p.errors.map((e) => e.line))).size;
  const planOf = async (db, orgId, spec, buf) => {
    const book = await readWorkbook(buf);
    if (!book[spec.sheet]) throw Object.assign(new Error(t('school.excel_err.no_sheet', { 시트: spec.sheet })), { status: 400, expose: true, code: 'school.excel_err.no_sheet' });
    return planSheet(db, orgId, spec, book[spec.sheet]);
  };

  // ── 넣은 것 확인 ──
  async function status(orgId) {
    const term = await currentTerm(pool, orgId);
    const cfg = await loadConfig(pool, orgId);
    const pc = (await pool.query(`SELECT period_config FROM org WHERE id = $1`, [orgId])).rows[0]?.period_config ?? {};
    const rooms = (await pool.query(`SELECT id, grade, class_no, homeroom_membership_id FROM classroom WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY grade, class_no`, [orgId, term.id])).rows;
    const people = (await pool.query(`SELECT id, name, duty, role FROM membership WHERE org_id = $1 AND deleted_at IS NULL AND status = '사용' AND role <> '시스템관리자' ORDER BY name, id`, [orgId])).rows; // 문구-예외: 저장 값
    const dismissed = (await pool.query(`SELECT similar_room_dismissed AS d FROM org WHERE id = $1`, [orgId])).rows[0]?.d ?? [];
    const special = (await pool.query(`SELECT id, name, capacity FROM special_room WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows;
    const groups = (await pool.query(`SELECT id, name, room_ids FROM special_room_group WHERE org_id = $1 AND deleted_at IS NULL ORDER BY id`, [orgId])).rows;
    const lines = (await pool.query(`SELECT id, membership_id, second_membership_id, second_hours, subject_id, classroom_id, special_room_id, room_group_id, room_hours, weekly_hours FROM teaching_load WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL ORDER BY id`, [orgId, term.id])).rows
      .map((l) => ({ ...l, id: Number(l.id), classroom_id: l.classroom_id == null ? null : Number(l.classroom_id), membership_id: l.membership_id == null ? null : Number(l.membership_id), weekly_hours: Number(l.weekly_hours) || 0 }));
    const pinN = (await pool.query(`SELECT count(*)::int AS n FROM pin WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, term.id])).rows[0].n;
    const ttN = (await pool.query(`SELECT count(*)::int AS n FROM timetable WHERE org_id = $1 AND term_id = $2 AND deleted_at IS NULL`, [orgId, term.id])).rows[0].n;

    const days = cfg.weekdays.length;
    const grades = [...new Set(rooms.map((c) => c.grade))];
    const slotsOf = (grade) => weekPeriods(pc, grade, days);
    const maxSlots = Math.max(0, ...grades.map(slotsOf)) || weekPeriods(pc, 0, days);
    const cls = rooms.map((c) => ({ ...c, id: Number(c.id) }));
    // 특별실 규칙으로 붙는 방도 방 있음으로 센다(T-1390w · 생성기 입력과 같은 합치기 — 줄에서 고른 방이 이긴다)
    const merged = mergeRuleRooms(expandMaster(lines, cls), await roomRulesOf(pool, orgId), cls);
    const eff = merged.lines;

    const issues = {};
    // 주당 칸보다 시수 많은 반
    const sumByClass = new Map();
    for (const l of eff) sumByClass.set(l.classroom_id, (sumByClass.get(l.classroom_id) ?? 0) + l.weekly_hours);
    issues.over_class = rooms.filter((c) => (sumByClass.get(Number(c.id)) ?? 0) > slotsOf(c.grade))
      .map((c) => ({ id: Number(c.id), grade: c.grade, class_no: c.class_no, hours: sumByClass.get(Number(c.id)), cap: slotsOf(c.grade) }));
    // 들어갈 칸보다 맡은 시수 많은 교사 — 둘째 교사는 함께 시수(비우면 전부)만큼
    const sumByTeacher = new Map();
    const addT = (id, h) => { if (id != null) sumByTeacher.set(Number(id), (sumByTeacher.get(Number(id)) ?? 0) + h); };
    for (const l of eff) { addT(l.membership_id, l.weekly_hours); addT(l.second_membership_id, l.second_hours ?? l.weekly_hours); }
    issues.over_teacher = people.filter((p) => (sumByTeacher.get(Number(p.id)) ?? 0) > maxSlots)
      .map((p) => ({ id: Number(p.id), name: p.name, hours: sumByTeacher.get(Number(p.id)), cap: maxSlots }));
    // 교사·교과(·시수)가 빈 줄
    issues.incomplete = lines.filter(isIncomplete).map((l) => ({ id: l.id, classroom_id: l.classroom_id, no_teacher: !l.membership_id, no_subject: !l.subject_id, no_hours: !(l.weekly_hours > 0) }));
    // 받을 수 있는 수업보다 많은 특별실 — 한 번에 한 반, 주 칸 수 기준
    // 받을 수 있는 수업 = 주 칸 수 × 정원(한 번에 들어가는 반 수 · 비면 1) · 방을 쓰는 시수만 센다(room_hours 비면 주당 시수 전부)
    // 묶음 줄은 구성원 방들의 받을 수 있는 수업을 합쳐 한 덩이로 견준다(구성원 방에 직접 붙은 줄도 같이 센다)
    const used = (l) => Math.min(l.weekly_hours, l.room_hours ?? l.weekly_hours);
    const sumByRoom = new Map();
    const sumByGroup = new Map();
    for (const l of eff) {
      if (l.special_room_id) sumByRoom.set(Number(l.special_room_id), (sumByRoom.get(Number(l.special_room_id)) ?? 0) + used(l));
      else if (l.room_group_id) sumByGroup.set(String(l.room_group_id), (sumByGroup.get(String(l.room_group_id)) ?? 0) + used(l)); // 임시 묶음 id 는 글자
    }
    const slotsOfRoom = (s) => maxSlots * (s.capacity > 0 ? s.capacity : 1);
    const inGroup = new Set(groups.flatMap((g) => g.room_ids.map(Number)));
    issues.over_room = [
      ...special.filter((s) => !inGroup.has(Number(s.id)) && (sumByRoom.get(Number(s.id)) ?? 0) > slotsOfRoom(s))
        .map((s) => ({ id: Number(s.id), name: s.name, hours: sumByRoom.get(Number(s.id)), cap: slotsOfRoom(s) })),
      ...groups.map((g) => {
        const mem = special.filter((s) => g.room_ids.map(Number).includes(Number(s.id)));
        return { id: Number(g.id), name: g.name, group: true, hours: (sumByGroup.get(String(g.id)) ?? 0) + mem.reduce((a, s) => a + (sumByRoom.get(Number(s.id)) ?? 0), 0), cap: mem.reduce((a, s) => a + slotsOfRoom(s), 0) };
      }).filter((g) => g.hours > g.cap),
      // 규칙 임시 묶음(맞는 방 둘 이상) — 저장된 묶음처럼 구성원 방들의 자리를 합쳐 견준다. 이름은 방 이름을 잇는다(저장 값)
      ...merged.temp_groups.map((g) => {
        const mem = special.filter((s) => g.room_ids.includes(Number(s.id)));
        return { id: g.id, name: mem.map((s) => s.name).join(', '), group: true, rule: true, hours: (sumByGroup.get(String(g.id)) ?? 0) + mem.reduce((a, s) => a + (sumByRoom.get(Number(s.id)) ?? 0), 0), cap: mem.reduce((a, s) => a + slotsOfRoom(s), 0) };
      }).filter((g) => g.hours > g.cap),
    ];
    // 담임 없는 반 · 반 없는 담임
    issues.no_homeroom = rooms.filter((c) => !c.homeroom_membership_id).map((c) => ({ id: Number(c.id), grade: c.grade, class_no: c.class_no }));
    const homeIds = new Set(rooms.map((c) => Number(c.homeroom_membership_id)).filter(Boolean));
    issues.no_class = people.filter((p) => p.duty === '담임' && !homeIds.has(Number(p.id))).map((p) => ({ id: Number(p.id), name: p.name })); // 문구-예외: 저장 값
    const NOTICE = new Set(['no_homeroom']); // 알림일 뿐 — 문제 건수에서 뺀다(T-1371)
    const checks = Object.entries(issues).map(([key, items]) => ({ key, label: t(`school.setup_issue.${key}`), count: items.length, notice: NOTICE.has(key), items: items.slice(0, ITEM_LIMIT) }));
    const issueTotal = checks.filter((c) => !NOTICE.has(c.key)).reduce((a, c) => a + c.count, 0);

    const lineIds = new Set(lines.flatMap((l) => [l.membership_id, l.second_membership_id]).filter((x) => x != null).map(Number)); // 시수 줄을 가진 사람
    const base = [
      { key: 'school', count: grades.length, extra: { classes: rooms.length } },
      { key: 'rooms', count: special.length, optional: true },
      { key: 'roster', count: people.filter((p) => p.role !== ROLE.ORG_ADMIN || p.duty === '담임' || homeIds.has(Number(p.id)) || lineIds.has(Number(p.id))).length, optional: true }, // 필수는 반·시수표 둘뿐(T-1436) · 담임도 시수 줄도 없는 관리자만 뺀다(T-1500) // 문구-예외: 저장 값
      { key: 'loads', count: lines.length },
      { key: 'pins', count: pinN, optional: true },
    ].map((s, i) => ({ no: i + 1, ...s, label: t(`school.setup_step.${s.key}`), empty: s.count === 0, done: s.count > 0 }));
    const must = base.filter((s) => !s.optional);
    const filled = must.every((s) => s.done);
    const steps = [
      ...base,
      { no: 6, key: 'check', label: t('school.setup_step.check'), count: issueTotal, empty: false, unchecked: !filled, done: filled && issueTotal === 0 },
      { no: 7, key: 'generate', label: t('school.setup_step.generate'), count: ttN, empty: ttN === 0, done: ttN > 0 },
    ];
    // 이름이 비슷한 방 — 알림일 뿐(건수·준비 판정에 안 들어간다 · T-1439). 이미 묶음에 든 조합·「따로 써요」로 닫은 조합은 뺀다
    const similar = similarRooms(special, groups, dismissed).map((g) => ({ ...g, text: t('school.setup_similar.notice', { 이름: g.names.join('·') }) }));
    return { term: { id: Number(term.id), year: term.year, semester: term.semester }, steps, checks, issueTotal, ready: filled, similar };
  }

  r.get('/school-setup/status', view, async (req, res, next) => {
    try { res.json(await status(req.orgId)); } catch (e) { next(e); }
  });

  // 「따로 써요」 — 그 방 조합은 이 학교에서 다시 안 알린다(학교 단위로 서버에 적는다 · T-1439)
  r.post('/school-setup/similar-rooms/dismiss', requireOrgAction('school.manage'), async (req, res, next) => {
    try {
      const p = z.object({ room_ids: z.array(z.coerce.number().int().positive()).min(2).max(200) }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'admin.err.bad_input');
      const key = similarKey(p.data.room_ids);
      const ids = key.split(',').map(Number);
      const have = (await pool.query(`SELECT count(*)::int AS n FROM special_room WHERE org_id = $1 AND id = ANY($2::bigint[]) AND deleted_at IS NULL`, [req.orgId, ids])).rows[0].n;
      if (have !== ids.length) return nf(res);
      await pool.query(`UPDATE org SET similar_room_dismissed = similar_room_dismissed || to_jsonb($2::text) WHERE id = $1 AND NOT similar_room_dismissed @> to_jsonb($2::text)`, [req.orgId, key]);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });

  // ── 시수표 가로표(T-1386w) — 올리기 두 걸음. 일반 단계(:step)보다 먼저 걸어 이름이 겹쳐도 이쪽이 받는다 ──
  const wideGate = requireOrgAction('timetable.edit');
  // 올린 뒤 알림용 — 파일의 가로줄 수(머리 아래 빈 줄 아닌 줄) · 시수표 줄 수(읽힌 줄 = 새로+고침+같음) · 알림 줄(notes)
  const wideLineCount = async (buf, p) => {
    try { const rows = (await readWorkbook(buf))[p.sheet] ?? []; return rows.slice(findHead(rows) + 1).filter((r) => r.some((c) => String(c ?? '').trim())).length; } catch { return 0; }
  };
  const wideStat = async (buf, p) => ({ wideLines: p.form === 'wide' ? await wideLineCount(buf, p) : 0, loadRows: p.add.length + p.change.length + p.same.length, notes: p.notes ?? [] });
  const wideJson = (p) => ({ form: p.form, add: p.add.length, change: p.change.length, remove: p.remove.length, same: p.same.length, drop: p.drop, untouched: p.untouched, errors: p.errors });
  const widePreview = async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      await currentTerm(pool, req.orgId);
      const p = await planWideFile(pool, req.orgId, req.body);
      const fresh = await newNames(pool, req.orgId, p, req.session.userId);
      res.json({ ...wideJson(p), sheets: [{ sheet: p.sheet, name: loadsSpec.name, add: p.add.length, change: p.change.length, remove: p.remove.length, same: p.same.length, unread: new Set(p.errors.map((e) => e.line)).size, errors: p.errors, failed: [] }], empty: [], ...(await wideStat(req.body, p)), names: fresh ? nameText(fresh.list) : {}, ask: fresh?.ask ?? [], similar: fresh?.similar ?? [] });
    } catch (e) { excelErr(res, next, e); }
  };
  const wideApply = async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      await currentTerm(pool, req.orgId);
      const pick = ['add', 'skip'].includes(req.query.names) ? req.query.names : null;
      const sure = req.query.drop === 'ok'; // 지울 칸이 있을 때 화면이 한 번 물은 뒤에 붙인다
      let held = null;
      const out = await inTx(pool, async (c) => {
        let p = await planWideFile(c, req.orgId, req.body);
        const fresh = await newNames(c, req.orgId, p, req.session.userId);
        if (fresh?.ask.length && !pick) { held = { ask: fresh }; return null; }
        const { made, created } = await addNames(c, req.orgId, fresh, pick === 'add');
        if (made.length) p = await planWideFile(c, req.orgId, req.body); // 만든 이름으로 다시 읽는다
        if (p.drop > 0 && !sure) { held = { drop: p.drop }; throw Object.assign(new Error('drop'), { held }); } // 던져서 만든 이름도 되돌린다
        const todo = p.add.length + p.change.length + p.remove.length;
        if (!todo && !made.length) return { ...(await wideStat(req.body, p)), batchId: null, added: 0, changed: 0, removed: 0, failed: [], same: p.same.length, errors: p.errors, created: {}, similar: [], untouched: p.untouched, drop: 0 };
        const done = await applyWide(c, req.orgId, req.session.userId, p, { made });
        return { ...done, ...(await wideStat(req.body, p)), same: p.same.length, errors: p.errors, created, similar: similarMade(fresh, created), untouched: p.untouched, drop: p.drop };
      }).catch((e) => { if (e.held?.drop) return null; throw e; });
      if (held?.drop) return fail(res, 409, 'school.wide_up.ask_drop', { 개수: held.drop }, { needDrop: true, drop: held.drop });
      if (held?.ask) return askNames(res, held.ask);
      if (out.batchId) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'school-setup.loads-wide', table: 'delete_batch', rowId: out.batchId, after: { added: out.added, changed: out.changed, removed: out.removed, failed: out.failed.length, created: out.created } });
      res.json({ step: 'loads-wide', ...out });
    } catch (e) { excelErr(res, next, e); }
  };
  r.post('/school-setup/loads-wide/preview', wideGate, rawXlsx, widePreview);
  r.post('/school-setup/loads-wide/apply', wideGate, rawXlsx, wideApply);
  // 시수표 단계로 반 고르기 양식이 들어오면 가로표 길로 넘긴다(T-1449) — 가르는 곳은 loadsWide.isWideRows 하나. 세로 파일은 아래 일반 길 그대로.
  const wideBook = async (req) => {
    if (req.params.step !== 'loads') return false;
    try { return isWideRows((await readWorkbook(req.body))[loadsSpec.sheet]); } catch { return false; }
  };

  // ── 한 파일 길(T-1394w) — 다섯 시트를 한 파일·한 트랜잭션·한 되돌리기 묶음으로(wholeFile.js). 일반 단계(:step)보다 먼저 건다 ──
  // 다섯 시트를 다 만지니 두 권한(학교 관리 · 시간표 고치기)을 다 본다. 되돌리기는 /school-setup/undo 그대로.
  const wholeGate = [requireOrgAction('school.manage'), requireOrgAction('timetable.edit')];
  const pickNames = (req) => (['add', 'skip'].includes(req.query.names) ? req.query.names : null);
  const wholeSheets = (w) => w.sheets.map(sheetCounts);
  const markedOf = async (buf, w) => {
    const plans = w.sheets.map((s) => s.plan);
    return plans.some((p) => p.errors.length) ? { unreadLines: lineCount(plans), marked: (await markErrors(buf, plans)).toString('base64'), markedName: t('school.excel.file_marked') } : {};
  };
  r.get('/school-setup/whole', wholeGate, async (req, res, next) => {
    try {
      await currentTerm(pool, req.orgId);
      res.set('Content-Type', XLSX_MIME);
      res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(t('school.excel.file_whole'))}`);
      res.send(await wholeWorkbook(pool, req.orgId, { path: 'setup' }));
    } catch (e) { next(e); }
  });
  r.post('/school-setup/whole/preview', wholeGate, rawXlsx, async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      await currentTerm(pool, req.orgId);
      const w = await previewWhole(pool, req.orgId, req.session.userId, req.body, { names: pickNames(req) });
      res.json({
        sheets: wholeSheets(w), empty: w.empty,
        names: w.fresh ? nameText(w.fresh.list) : {}, ask: w.ask, similar: w.fresh?.similar ?? [],
        ...(w.drop.cells ? { dropCells: w.drop.cells } : {}),
        ...(dropAny(w.drop) ? { dropRooms: w.drop.rooms, dropItems: w.drop.items, dropClasses: w.drop.classes, dropText: dropText(w.drop) } : {}),
        ...(await markedOf(req.body, w)),
      });
    } catch (e) { excelErr(res, next, e); }
  });
  r.post('/school-setup/whole/apply', wholeGate, rawXlsx, async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      await currentTerm(pool, req.orgId);
      const w = await applyWhole(pool, req.orgId, req.session.userId, req.body, { names: pickNames(req), dropOk: req.query.drop === 'ok' });
      if (w.held) return heldReply(res, w.held);
      const { batchId, ...total } = w.total;
      if (batchId) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'school-setup.whole', table: 'delete_batch', rowId: batchId, after: { added: total.added, changed: total.changed, removed: total.removed, failed: total.failed.length, created: w.created } });
      res.json({ step: 'whole', batchId, ...total, sheets: wholeSheets(w), empty: w.empty, created: w.created, similar: similarMade(w.fresh, w.created), ...(await markedOf(req.body, w)) });
    } catch (e) { excelErr(res, next, e); }
  });

  // ── 단계별 내려받기 ──
  r.get('/school-setup/:step/file', gate, async (req, res, next) => {
    try {
      const { spec } = req.step;
      await currentTerm(pool, req.orgId);
      const ctx = await spec.context(pool, req.orgId);
      const rows = await spec.rows(pool, req.orgId, ctx);
      const name = t('school.setup_file.name', { 단계: t(`school.setup_step.${req.params.step}`) });
      res.set('Content-Type', XLSX_MIME);
      res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
      res.send(await makeWorkbook([spec], { [spec.name]: rows }, { ctx: { [spec.name]: ctx }, path: 'setup' }));
    } catch (e) { next(e); }
  });

  const stepSheets = (p) => [{ sheet: p.sheet, name: p.spec.name, add: p.add.length, change: p.change.length, remove: p.remove.length, same: p.same.length, unread: new Set(p.errors.map((e) => e.line)).size, errors: p.errors, failed: [] }]; // 한 파일 미리 보기(sheetCounts)와 같은 꼴(T-1832)
  const sheetJson = (p) => ({ sheet: p.sheet, name: p.spec.name, add: p.add.length, change: p.change.length, remove: p.remove.length, same: p.same.length, errors: p.errors });
  r.post('/school-setup/:step/preview', gate, rawXlsx, async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      if (await wideBook(req)) return widePreview(req, res, next);
      await currentTerm(pool, req.orgId);
      const p = await planOf(pool, req.orgId, req.step.spec, req.body);
      const fresh = await newNames(pool, req.orgId, p, req.session.userId); // 새로 만들 이름 목록(T-1378w) — 시수표·고정 금지만 처음 보는 이름이 나온다
      const drop = req.step.spec.dropCount ? await req.step.spec.dropCount(pool, req.orgId, p) : null; // 같이 지워질 방(T-1391w · 특별실 시트)
      res.json({ ...sheetJson(p), sheets: stepSheets(p), empty: [], ...(dropAny(drop) ? { dropRooms: drop.rooms, dropItems: drop.items, dropClasses: drop.classes, dropText: dropText(drop) } : {}), names: fresh ? nameText(fresh.list) : {}, ask: fresh?.ask ?? [], similar: fresh?.similar ?? [], ...(p.errors.length ? { marked: (await markErrors(req.body, [p])).toString('base64'), markedName: t('school.excel.file_marked') } : {}) });
    } catch (e) { excelErr(res, next, e); }
  });

  // ── 올리면 바로 저장 ──
  // 못 읽은 줄이 있어도 묻지 않는다 — 읽은 줄은 넣고, 못 읽은 줄은 errors·빨간 칸 파일로 돌려준다(T-1369). 읽은 줄이 하나도 없을 때만 400.
  // 처음 보는 이름(선생님·교과·반): 그 종류가 비었으면 만들어 넣는다 · 이미 있으면 한 번 묻는다(409 needNames) → ?names=add(만들고 반영) | skip(그 줄만 빼고 반영)
  r.post('/school-setup/:step/apply', gate, rawXlsx, async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body) || !req.body.length) return fail(res, 400, 'school.excel_err.empty_file');
      if (await wideBook(req)) return wideApply(req, res, next);
      const { spec } = req.step;
      await currentTerm(pool, req.orgId);
      const pick = ['add', 'skip'].includes(req.query.names) ? req.query.names : null;
      let held = null;
      const out = await inTx(pool, async (c) => {
        let p = await planOf(c, req.orgId, spec, req.body);
        const fresh = await newNames(c, req.orgId, p, req.session.userId);
        if (fresh?.ask.length && !pick) { held = { ask: fresh }; return null; }
        const { made, created } = await addNames(c, req.orgId, fresh, pick === 'add');
        if (made.length) p = await planOf(c, req.orgId, spec, req.body); // 만든 이름으로 다시 읽는다
        const drop = spec.dropCount ? await spec.dropCount(c, req.orgId, p) : null; // 방까지 지우는 파일은 한 번 묻는다(T-1391w)
        if (dropAny(drop) && req.query.drop !== 'ok') { held = { drop }; throw Object.assign(new Error('drop'), { held }); } // 던져서 만든 이름도 되돌린다
        const todo = p.add.length + p.change.length + p.remove.length;
        if (!todo && !made.length) {
          if (p.errors.length) { held = { p }; return null; }
          return { batchId: null, added: 0, changed: 0, removed: 0, failed: [], same: p.same.length, errors: [], created: {}, similar: [] };
        }
        const done = await applyPlans(c, req.orgId, req.session.userId, [p], { remove: true, made });
        return { ...done, same: p.same.length, errors: p.errors, created, similar: similarMade(fresh, created), p };
      }).catch((e) => { if (e.held?.drop) return null; throw e; });
      if (held?.drop) { const d = held.drop; const { key, vars } = dropAsk(d); return fail(res, 409, key, vars, { needDrop: true, dropRooms: d.rooms, dropItems: d.items, dropClasses: d.classes, dropText: t(key, vars) }); }
      if (held?.ask) return askNames(res, held.ask);
      if (held) return fail(res, 400, 'school.setup_err.unreadable', {}, { errors: held.p.errors, readable: 0, marked: (await markErrors(req.body, [held.p])).toString('base64'), markedName: t('school.excel.file_marked') });
      const { p, ...body } = out;
      if (p?.errors.length) Object.assign(body, { unreadLines: lineCount([p]), marked: (await markErrors(req.body, [p])).toString('base64'), markedName: t('school.excel.file_marked') });
      if (out.batchId) await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: `school-setup.${req.params.step}`, table: 'delete_batch', rowId: out.batchId, after: { added: out.added, changed: out.changed, removed: out.removed, failed: out.failed.length, created: out.created } });
      res.json({ step: req.params.step, ...body });
    } catch (e) { excelErr(res, next, e); }
  });

  // 되돌리기 — 올린 단계와 같은 권한(T-1769). 단계는 올릴 때 남긴 기록(school-setup.<단계>)으로 찾고, 전체·모르는 묶음은 두 권한 다
  const undoGate = async (req, res, next) => {
    try {
      let perms = ['school.manage', 'timetable.edit'];
      const bid = Number(req.body?.batchId);
      if (req.session.orgId != null && Number.isSafeInteger(bid) && bid > 0) {
        const a = (await pool.query(`SELECT action FROM audit_log WHERE org_id = $1 AND table_name = 'delete_batch' AND row_id = $2 AND action LIKE 'school-setup.%' ORDER BY id LIMIT 1`, [req.session.orgId, bid])).rows[0];
        const step = a?.action.slice('school-setup.'.length);
        if (step && Object.hasOwn(STEPS, step)) perms = [STEPS[step].perm];
      }
      const run = (i) => (i === perms.length ? next() : requireOrgAction(perms[i])(req, res, () => run(i + 1)));
      return run(0);
    } catch (e) { next(e); }
  };
  r.post('/school-setup/undo', undoGate, async (req, res, next) => {
    try {
      const p = z.object({ batchId: z.coerce.number().int().positive() }).safeParse(req.body);
      if (!p.success) return fail(res, 400, 'school.excel_err.no_batch');
      const out = await inTx(pool, (c) => undoExcel(c, req.orgId, p.data.batchId));
      await audit(pool, { orgId: req.orgId, userId: req.session.userId, action: 'school-setup.undo', table: 'delete_batch', rowId: p.data.batchId, after: { undone: out.undone, skipped: out.skipped.length } });
      res.json(out);
    } catch (e) { excelErr(res, next, e); }
  });

  return r;
}
