import { t } from '../../shared/text/index.js';

// 서버와 말하는 한 곳. CSRF 토큰은 메모리에만 둔다.
let csrf = '';

// 세션이 끊긴 응답(401, 또는 403 세션·CSRF 사유)인지 — 로그인·비번 화면 자신의 실패는 세션 끊김이 아니다
export const isSessionEnded = (path, status, json) => !path.startsWith('/auth/') && (status === 401 || (status === 403 && json?.session === 'csrf') || json?.session === 'ended');

// 쓰던 입력을 잃지 않게: 저장하다 끊긴 요청(JSON 본문)을 세션스토리지에 두었다가 로그인한 뒤 다시 저장하자고 묻는다
export const PENDING_KEY = 'tt-pending-write';
let onEnded = null;
export const onSessionEnded = (fn) => { onEnded = fn; return () => { if (onEnded === fn) onEnded = null; }; };
export const readPending = () => { try { return JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); } catch { return null; } };
export const clearPending = () => { try { sessionStorage.removeItem(PENDING_KEY); } catch { /* 없어도 된다 */ } };
async function endSession(method, path, body) {
  if (method !== 'GET' && body && !(body instanceof Blob)) {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ method, path, body })); } catch { /* 못 남겨도 로그인으로는 보낸다 */ }
  }
  // 로그인 화면으로 넘기기 전에 새 세션의 CSRF 토큰을 받는다 — 옛 토큰을 쥔 채면 그 자리 로그인이 「새로고침 해 주세요」로 막힌다(T-1349)
  try { await api('GET', '/auth/session'); } catch { /* 못 받아도 로그인으로는 보낸다 */ }
  onEnded?.();
}

// 다른 길(다시 저장 등)로 자료가 바뀌었으니 떠 있는 화면은 다시 불러오라는 신호
const changed = new Set();
export const onDataChanged = (fn) => { changed.add(fn); return () => changed.delete(fn); };
export const notifyDataChanged = () => { for (const fn of [...changed]) { try { fn(); } catch { /* 한 화면 실패가 나머지를 막지 않게 */ } } };

// 지난 학기 되묻기(409 + needConfirm + archived) — 화면마다 따로 처리하지 않고 여기 한 곳에서 묻는다(T-1371)
let asker = null;
export const onNeedConfirm = (fn) => { asker = fn; return () => { if (asker === fn) asker = null; }; };
export const isArchivedAsk = (status, json) => status === 409 && json?.needConfirm === true && json?.archived === true;
const withForce = (path) => (/[?&]force=1(&|$)/.test(path) ? path : `${path}${path.includes('?') ? '&' : '?'}force=1`);

// fetch 가 던지는 통신 끊김(TypeError 'Failed to fetch' 등)을 영어 그대로 화면에 내지 않고 한글 오류로 바꾼다(T-1632)
const sendFetch = (url, init) => fetch(url, init).catch((cause) => { throw Object.assign(new Error(t('common.api.offline')), { offline: true, cause }); });

export async function api(method, path, body, forced = false) {
  const res = await sendFetch(`/api${forced ? withForce(path) : path}`, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': body instanceof Blob ? 'application/octet-stream' : 'application/json', 'X-CSRF-Token': csrf },
    body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined, // 파일(Blob)은 그대로
  });
  const json = await res.json().catch(() => ({}));
  if (json?.csrf) csrf = json.csrf; // 본문이 JSON null 인 성공 응답(시안에 생성 정보가 없을 때 gen-info)도 있다 — json.csrf 로 바로 읽으면 TypeError 로 실패가 된다(T-1719)
  // 서버의 오류 본문을 버리지 않는다: message 는 사람이 읽을 문장, body 는 통째(재확인 사유 목록 등)
  if (!res.ok && isSessionEnded(path, res.status, json)) await endSession(method, path, body);
  if (!forced && isArchivedAsk(res.status, json)) {
    const ok = asker ? await asker(json.error) : (typeof window !== 'undefined' && window.confirm(json.error)); // 확인하면 force 를 실어 한 번 더 보낸다
    if (ok) return api(method, path, body, true);
  }
  if (!res.ok) throw Object.assign(new Error(json?.error || json?.message || t('common.api.fail')), { status: res.status, body: json });
  return json;
}

// 파일을 올려 파일을 돌려받는 길(T-1452 · 반 고르기 빨간 칸 파일) — 204 면 null(돌려줄 파일 없음)
export async function apiFile(path, body) {
  const res = await sendFetch(`/api${path}`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream', 'X-CSRF-Token': csrf }, body });
  if (res.status === 204) return null;
  if (!res.ok) { const json = await res.json().catch(() => ({})); throw Object.assign(new Error(json?.error || json?.message || t('common.api.fail')), { status: res.status, body: json }); }
  return res.blob();
}

// 오늘 적용 중인 확정본의 내 칸 — 적용 시작일이 미래인 확정본은 서버가 걸러 준다
// week = { from, to }(YYYY-MM-DD)를 주면 그 주의 보결을 받는다(다음·지난 주로 넘겨 볼 때) · date 는 그 주에 적용 중인 확정본을 고른다
export const appliedMinePath = (P, week) => `${P}/timetables/applied/mine${week ? `?weekFrom=${week.from}&weekTo=${week.to}${week.date ? `&date=${week.date}` : ''}` : ''}`;

// 고정·금지·풀기를 칸 여럿에 한 번에(T-1379w) — 본문은 school/pinGrid.js 의 buildBody 가 만든다
// 응답: { added, released, same, rejected:[{weekday,period,reason}], batchId, warnings }
export const pinsBulk = (P, body) => api('POST', `${P}/pins/bulk`, body);

// 시수표 가로표 내려받기 주소(T-1383w) — blank 면 자료 없는 빈 양식 · 화면 단추는 T-1452
export const loadsWidePath = (P, blank = false) => `${P}/loads/template?shape=wide${blank ? '&blank=1' : ''}`;

// 특별실 규칙(T-1392w) — 방 하나에 규칙 여러 줄. 본문 꼴은 school/roomRuleInput.js 의 ruleBody·ruleChange 가 만든다
export const roomRulesGet = (P) => api('GET', `${P}/special-room-rules`);
export const roomRuleAdd = (P, body) => api('POST', `${P}/special-room-rules`, body);
export const roomRulePatch = (P, id, body) => api('PATCH', `${P}/special-room-rules/${id}`, body);
export const roomRuleDelete = (P, id) => api('DELETE', `${P}/special-room-rules/${id}`);
