// 본인에게 온 연결 요청(T-1440) — /api/link-requests. 학교 없는 세션(승인 대기)도 쓴다 — 로그인만 본다.
//   GET  /                → [{ id, orgName, kind, role, concurrentUntil, since }] (명단 줄 실명은 안 준다)
//   POST /:id/accept      → { ok, orgId, membershipId, isConcurrent, concurrentUntil } — 그 학교로 옮기려면 화면이 /api/auth/switch-org
//   POST /:id/decline     → { ok }
// 남의 요청·닫힌 요청·없는 번호는 모두 같은 404.
import express from 'express';
import { z } from 'zod';
import { requireLogin } from '../guard.js';
import { fail } from '../fail.js';
import { withTx } from '../link.js';
import { myRequests, acceptLinkRequest, declineLinkRequest } from '../linkRequest.js';

const idParam = z.coerce.number().int().positive();

export function linkRequestRouter(pool) {
  const r = express.Router();
  r.use(requireLogin);
  const send = (res, out) => fail(res, out.status ?? 409, out.error);

  r.get('/', async (req, res, next) => {
    try {
      res.json(await myRequests(pool, req.session.userId));
    } catch (e) {
      next(e);
    }
  });

  for (const [path, fn] of [['accept', acceptLinkRequest], ['decline', declineLinkRequest]]) {
    r.post(`/:id/${path}`, async (req, res, next) => {
      try {
        const p = idParam.safeParse(req.params.id);
        if (!p.success) return fail(res, 404, 'roster.err.link_request_not_found');
        const out = await withTx(pool, (c) => fn(c, { id: p.data, userId: req.session.userId }));
        if (out.error) return send(res, out);
        res.json(out);
      } catch (e) {
        next(e);
      }
    });
  }

  return r;
}
