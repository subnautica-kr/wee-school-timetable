import { t } from '../../shared/text/index.js';
import { inTx } from '../cascade.js';
import { fail } from '../fail.js';
import { applyPlans, labelBatch, makeWorkbook, openBatch, planSheet, readWorkbook, rosterSpec } from './import.js';
import { addNames, loadsSpec, nameText, newNames, NAME_KINDS, pinsSpec, similarText } from './loadsImport.js';
import { gradeSpec, roomsSpec, dropAny, dropAsk } from './schoolImport.js';
import { isWideRows, planWide } from './loadsWide.js';
import { fillLoadsWide, wideHelpLines } from './loadsWideTemplate.js';

// 한 파일 길(T-1394w) — 다섯 시트(학교 기본·특별실·명단·시수표·고정금지)를 한 파일·한 트랜잭션·한 되돌리기 묶음으로.
// 받기(wholeWorkbook) · 미리 보기(previewWhole — 반영해 보고 되감음) · 반영(applyWhole). 명단 탭 길(/roster/excel*)과
// 학교 자료 넣기 길(/school-setup/whole*)이 같이 부른다.
//  ① 넣는 차례는 아래 WHOLE_ORDER — 앞 시트를 반영한 뒤 뒤 시트를 풀이한다. 같은 파일 명단의 새 이름이 시수표에서 바로 맞는다.
//     사람에게 요구하는 차례가 아니다(아무 시트나 채우면 된다).
//  ② 빈 시트(머리줄만 · 시트 없음)는 건너뛴다. 오류 줄은 빼고 넣고 뒤 시트도 잇는다(빨간 칸 파일은 부른 쪽이 markErrors 로).
//  ③ 처음 보는 이름: 그 종류가 비었으면 묻지 않고 만든다 · 있으면 파일 통째로 한 번 묻는다(held.ask → 409 needNames).
//     묻는 동안에도 끝까지 「넣는다」로 풀어 이름을 다 모은 뒤 되감는다 — 뒤 시트의 이름까지 한 상자에 나온다.
//  ④ 특별실 시트가 방까지 지우면 한 번 묻는다(held.drop → 409 needDrop · ?drop=ok).
export const WHOLE_ORDER = [gradeSpec, roomsSpec, rosterSpec, loadsSpec, pinsSpec];

const err = (status, key, vars) => Object.assign(new Error(t(key, vars)), { status, expose: true, code: key });
const filled = (rows) => (rows ?? []).slice(1).some((r) => (r ?? []).some((c) => String(c ?? '').trim()));
// 시수표 시트가 반 고르기(가로표) 꼴이면 가로표 읽기로, 아니면 기존대로(T-1449)
const planOne = (c, orgId, spec, rows) => (spec === loadsSpec && isWideRows(rows) ? planWide(c, orgId, rows) : planSheet(c, orgId, spec, rows));
const anyDrop = (d) => dropAny(d) || (d?.cells ?? 0) > 0;
const errLines = (p) => new Set(p.errors.map((e) => e.line)).size;

// 지금 값이 든 다섯 시트 양식
export async function wholeWorkbook(db, orgId, { path = 'setup' } = {}) {
  const data = {};
  const ctx = {};
  for (const spec of WHOLE_ORDER) { ctx[spec.name] = await spec.context(db, orgId); data[spec.name] = await spec.rows(db, orgId, ctx[spec.name]); }
  // 시수표 시트는 반 고르기(가로표) 꼴로 — 올릴 땐 planOne 이 가로표 꼴을 알아본다(T-1451)
  const custom = { loads: { help: wideHelpLines(), fill: (wb) => fillLoadsWide(wb, db, orgId, { help: false, listSheet: t('school.excel_wide.list_sheet') }) } };
  return makeWorkbook(WHOLE_ORDER, data, { ctx, path, custom });
}

// 여러 시트의 처음 보는 이름을 한 덩이로(묻는 상자 하나)
const mergeNames = (all) => {
  const xs = all.filter(Boolean);
  if (!xs.length) return null;
  const list = {};
  for (const f of xs) for (const [k, us] of Object.entries(f.list)) for (const u of us) if (!(list[k] ??= []).some((x) => x.value === u.value)) list[k].push(u);
  const ask = NAME_KINDS.filter((k) => xs.some((f) => f.ask.includes(k)));
  const similar = [];
  for (const f of xs) for (const pair of f.similar ?? []) if (!similar.some((q) => q[0] === pair[0] && q[1] === pair[1])) similar.push(pair);
  return { term: xs[0].term, list, ask, similar };
};
// applyPlans 결과 합치기 — 수는 더하고 목록은 잇고 나머지(안내 글)는 덮는다
const mergeOut = (total, o) => {
  for (const [k, v] of Object.entries(o)) {
    if (k === 'batchId') continue;
    if (typeof v === 'number') total[k] = (total[k] ?? 0) + v;
    else if (Array.isArray(v)) total[k] = [...(total[k] ?? []), ...v];
    else total[k] = v;
  }
};

// 핵심 — 트랜잭션 안의 client 로 차례대로 풀이 → (이름 만들기) → 반영. 물을 것이 있어도 끝까지 간다(되감는 건 부른 쪽).
// names: 'add' | 'skip' | null(아직 안 물음 — 「넣는다」로 풀어 이름을 모은다)
// remove: true(모든 시트) 또는 지울 시트 이름 배열 · hooks.before(c, plan, book) / hooks.after(c, plan, book, out, mine) — 시트마다(명단 아이디 연결용)
// alwaysBatch: 바꿀 것이 없어도 되돌리기 묶음을 연다(명단 탭 길의 옛 응답 꼴 — batchId 가 늘 있음)
// reshape(book): 읽은 책을 풀이 전에 고친다(명단 열 맞추기 ?map= · T-1834)
export async function runWhole(c, orgId, userId, buf, { names = null, remove = true, hooks = {}, alwaysBatch = false, reshape = null } = {}) {
  const book = reshape ? reshape(await readWorkbook(buf)) : await readWorkbook(buf);
  const present = WHOLE_ORDER.filter((s) => book[s.sheet]);
  if (!present.length) throw err(400, 'school.excel_err.no_sheet', { 시트: WHOLE_ORDER.map((s) => s.sheet).join('·') });
  const empty = present.filter((s) => !filled(book[s.sheet])).map((s) => s.sheet);
  const specs = present.filter((s) => filled(book[s.sheet]));
  const sheets = [];
  const freshAll = [];
  const created = {};
  const drop = { rooms: 0, items: 0, classes: 0, classItems: 0, cells: 0 };
  const total = { added: 0, changed: 0, removed: 0, failed: [], homeroomChanged: 0 };
  let batchId = null;
  for (const spec of specs) {
    const rows = book[spec.sheet];
    let plan = await planOne(c, orgId, spec, rows);
    const fresh = await newNames(c, orgId, plan, userId);
    freshAll.push(fresh);
    const made0 = await addNames(c, orgId, fresh, names !== 'skip');
    const { made } = made0;
    for (const [k, vs] of Object.entries(made0.created)) (created[k] ??= []).push(...vs);
    if (made.length) plan = await planOne(c, orgId, spec, rows); // 만든 이름으로 다시 읽는다
    const doRemove = spec.removable && (remove === true || (Array.isArray(remove) && remove.includes(spec.sheet)));
    if ((doRemove || spec.dropAlways) && spec.dropCount) {
      const d = await spec.dropCount(c, orgId, plan);
      drop.rooms += d.rooms;
      drop.items += d.items;
      drop.classes += d.classes ?? 0;
      drop.classItems += d.classItems ?? 0;
    }
    if (plan.form && doRemove) drop.cells += plan.drop ?? 0; // 가로표의 빈 칸 = 지움 — 한 번 묻는다
    const mine = hooks.before ? await hooks.before(c, plan, book) : undefined;
    const todo = plan.add.length + plan.change.length + (doRemove ? plan.remove.length : 0);
    let out = null;
    if (todo || made.length) {
      batchId ??= await openBatch(c, orgId, userId);
      out = await applyPlans(c, orgId, userId, [plan], { remove, made, batchId });
      mergeOut(total, out);
    }
    if (hooks.after) await hooks.after(c, plan, book, out, mine);
    sheets.push({ spec, plan, out, doRemove });
  }
  if (!batchId && alwaysBatch) batchId = await openBatch(c, orgId, userId);
  const done = sheets.filter((s) => s.out).map((s) => s.plan);
  if (batchId) await labelBatch(c, batchId, done.length ? done : sheets.map((s) => s.plan));
  const fresh = mergeNames(freshAll);
  return { book, sheets, empty, fresh, ask: fresh?.ask ?? [], created, drop, total: { batchId, ...total } };
}

// 시트마다 「새로 · 고침 · 지움 · 그대로 · 못 읽음」(반영했으면 반영 수, 아니면 계획 수)
export const sheetCounts = (s) => ({
  sheet: s.plan.sheet,
  name: s.spec.name,
  add: s.out ? s.out.added : s.plan.add.length,
  change: s.out ? s.out.changed : s.plan.change.length,
  remove: s.out ? s.out.removed : s.doRemove ? s.plan.remove.length : 0,
  same: s.plan.same.length,
  unread: errLines(s.plan),
  errors: s.plan.errors,
  failed: s.out?.failed ?? [],
});

// 미리 보기 — 같은 거래 안에서 반영해 보고 되감는다(뒤 시트 풀이가 앞 시트 반영을 본다). 쓰지 않는다.
const ROLLBACK = Symbol('rollback');
export async function previewWhole(pool, orgId, userId, buf, opts = {}) {
  let got = null;
  await inTx(pool, async (c) => { got = await runWhole(c, orgId, userId, buf, opts); throw ROLLBACK; }).catch((e) => { if (e !== ROLLBACK) throw e; });
  return got;
}

// 반영 — 물을 것(처음 보는 이름 · 지울 방)이 남았으면 통째로 되감고 { held } 만 돌려준다. 이름이 먼저, 방이 다음.
// dropOk: 방 지움을 한 번 물은 뒤(?drop=ok)
export async function applyWhole(pool, orgId, userId, buf, { names = null, dropOk = false, ...opts } = {}) {
  let held = null;
  const got = await inTx(pool, async (c) => {
    const w = await runWhole(c, orgId, userId, buf, { names, ...opts });
    if (w.ask.length && !names) held = { ask: w.fresh };
    else if (anyDrop(w.drop) && !dropOk) held = { drop: w.drop };
    if (held) throw Object.assign(new Error('held'), { held }); // 던져서 만든 이름·넣은 줄을 모두 되돌린다
    return w;
  }).catch((e) => { if (e.held) return null; throw e; });
  return held ? { held } : got;
}

// 물을 것 → 409 하나(단계별 길의 needNames · needDrop 과 같은 꼴). 묻는 상자는 이 둘뿐이다.
export function heldReply(res, held) {
  if (held.ask) {
    const names = nameText(Object.fromEntries(held.ask.ask.map((k) => [k, held.ask.list[k]])));
    const all = Object.values(names).flat();
    const maybe = held.ask.ask.includes('teacher') ? held.ask.similar : [];
    const 개수 = all.length;
    const 이름 = all.join(', ');
    const 뒷말 = maybe.length ? ` ${similarText(maybe)}` : '';
    return fail(res, 409, 'school.setup_names.ask', { 개수, 이름, 뒷말 }, { needNames: true, names, fill: nameText(held.ask.list), similar: maybe });
  }
  const d = held.drop;
  const cells = d.cells ?? 0;
  if (!dropAny(d)) return fail(res, 409, 'school.wide_up.ask_drop', { 개수: cells }, { needDrop: true, drop: cells, dropCells: cells });
  const { key, vars } = dropAsk(d);
  const text = t(key, vars) + (cells ? ` ${t('school.wide_up.ask_drop_more', { 개수: cells })}` : '');
  return fail(res, 409, key, vars, { error: text, needDrop: true, dropRooms: d.rooms, dropItems: d.items, dropClasses: d.classes, dropCells: cells, dropText: text });
}
