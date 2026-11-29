import type { Request } from 'express';

import type { Viewer } from './privacy.js';

/** Builds a Viewer from the request's auth + member context (set by requireAuth/loadMember). */
export function viewerFromReq(req: Request): Viewer {
  return { id: req.auth!.userId, roles: req.member!.roles };
}
