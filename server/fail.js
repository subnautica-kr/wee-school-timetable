import { t } from '../shared/text/index.js';

// 서버 오류 보내기 — 문구 파일에서 골라 문장(error)으로 보내고 코드(code)·변수(vars)를 같이 싣는다.
// 화면(api.js)은 지금처럼 json.error 를 e.message 로 낸다. needConfirm·overlaps 같은 본문 깃발은 extra 로.
//   fail(res, 409, 'roster.err.already_linked', { 이름, 아이디 })
// 키는 그 영역 문구 파일의 err 묶음에 둔다(설계 1·4절).
export const makeFail = (tr) => (res, status, code, vars, extra) =>
  res.status(status).json({ error: tr(code, vars), code, vars, ...extra });
export const fail = makeFail(t);

// zod 이슈 하나 → 문구 키와 변수(칸 종류별 기본 문구)
const reasonOf = (is) => {
  const num = is.type === 'number';
  switch (is.code) {
    case 'invalid_type': return is.received === 'undefined' || is.received === 'null' ? ['common.input.required'] : ['common.input.invalid'];
    case 'too_small':
      if (is.type === 'string') return is.minimum <= 1 ? ['common.input.required'] : ['common.input.str_small', { 값: is.minimum }];
      return num ? ['common.input.num_small', { 값: is.minimum }] : ['common.input.invalid'];
    case 'too_big':
      if (is.type === 'string') return ['common.input.str_big', { 값: is.maximum }];
      return num ? ['common.input.num_big', { 값: is.maximum }] : ['common.input.invalid'];
    case 'invalid_string': return ['common.input.format'];
    default: return ['common.input.invalid'];
  }
};

// 검증(zod) 실패를 「어느 칸이 왜」까지 담아 400 으로 보낸다. error 는 한 문장(머리 — 칸: 이유 · 칸: 이유), fields 는 칸별 목록.
//   failInput(res, p.error, { labels: { on_date: 'attendance.form.date' }, messages: { hours: ['attendance.err.hours_range', { 최대: 24 }] } })
// labels: 칸 이름(경로 첫 토막, 또는 점으로 이은 경로) → 문구 키. messages: 칸 → [문구 키, 변수] 로 기본 이유를 바꾼다.
// more: 검증 밖에서 알게 된 칸 문제 [{ field, label(문구 키), message(글) }] 를 같이 싣는다(가입 비밀번호 규칙).
export const makeFailInput = (tr) => (res, zerr, opts = {}) => {
  const { code = 'common.err.bad_input', labels = {}, messages = {}, more = [], status = 400 } = opts;
  const fields = [];
  const seen = new Set();
  for (const is of zerr?.issues ?? []) {
    const path = is.path.filter((x) => typeof x !== 'number');
    const field = path.join('.') || '_';
    const head = path[0] ?? '_';
    const labelKey = labels[field] ?? labels[head] ?? labels[path[path.length - 1]]; // 줄 안의 칸(rows.name · grades.1.periods)은 마지막 토막으로도 찾는다
    const m = messages[field] ?? messages[head];
    const [key, vars] = m ?? reasonOf(is);
    const label = labelKey ? tr(labelKey) : tr('common.input.unknown_field');
    const message = tr(key, vars);
    if (seen.has(field)) continue; // 한 칸에는 이유 하나(첫 번째) — 비었는데 형식도 틀렸다고 두 줄 내지 않는다
    seen.add(field);
    fields.push({ field, label, message });
  }
  for (const x of more) fields.push({ field: x.field, label: tr(x.label), message: x.message });
  const list = fields.map((f) => tr('common.input.line', { 칸: f.label, 이유: f.message })).join(' · ');
  const error = list ? tr('common.input.joined', { 머리: tr(code), 목록: list }) : tr(code);
  return res.status(status).json({ error, code, head: tr(code), fields });
};
export const failInput = makeFailInput(t);

// 라우트 파일마다 쓰는 짧은 꼴 — const bad = inputFailer(LABELS); bad(res, p.error) 는 칸별, bad(res) 는 옛 한 문장.
export const inputFailer = (labels, opts = {}) => (res, zerr) => (zerr
  ? failInput(res, zerr, { labels, ...opts })
  : fail(res, 400, opts.code ?? 'common.err.bad_input'));
