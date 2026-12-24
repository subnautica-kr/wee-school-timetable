import { can } from './permissions.js';
import { t } from '../shared/text/index.js';

// 세션 로그인만 확인
export function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: t('admin.srv_guard.need_login'), session: 'ended' });
  if (req.session.mustChange && !req.path.startsWith('/password')) {
    return res.status(403).json({ error: t('admin.srv_guard.change_pw_first'), mustChange: true });
  }
  next();
}

// 세 번 거른다: ① 세션의 기관 = 요청의 기관 ② 이 역할이 이 동작을 하나 ③ (내 것인가는 각 경로에서)
// 하나라도 틀리면 404 — 남의 기관에 뭐가 있는지 알려 주지 않는다.
export function requireOrgAction(action) {
  return (req, res, next) => {
    const orgId = String(req.params.orgId);
    // 학교 없는 세션(orgId 비어 있음)은 역할이 무엇이든 학교 길목에 못 들어온다 — `/api/orgs/null/…` 도 막는다
    if (!req.session.userId) return res.status(401).json({ error: t('admin.srv_guard.need_login'), session: 'ended' }); // 세션이 끊긴 것 — 화면이 로그인으로 보낸다(T-1342)
    if (req.session.orgId == null || String(req.session.orgId) !== orgId) return res.status(404).json({ error: t('admin.err.not_found') });
    if (!can(req.session.role, action)) return res.status(404).json({ error: t('admin.err.not_found') });
    if (req.session.mustChange) return res.status(403).json({ error: t('admin.srv_guard.change_pw_first'), mustChange: true });
    req.orgId = req.session.orgId; // 이후 쿼리는 URL 이 아니라 세션의 기관을 쓴다
    next();
  };
}

// 기관 밖(상위 기관) 동작
export function requireSystemAction(action) {
  return (req, res, next) => {
    if (!req.session.userId || !can(req.session.role, action)) return res.status(404).json({ error: t('admin.err.not_found') });
    if (req.session.mustChange) return res.status(403).json({ error: t('admin.srv_guard.change_pw_first'), mustChange: true }); // 임시 비밀번호를 안 바꾼 총괄관리자도 막는다
    next();
  };
}
