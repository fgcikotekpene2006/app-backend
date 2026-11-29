import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { can, type Permission } from '../lib/permissions.js';
import { HttpError } from '../lib/http-error.js';

export function requirePermission(permission: Permission): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.member) {
      next(HttpError.unauthorized());
      return;
    }

    if (!can(req.member.roles, permission)) {
      next(HttpError.forbidden('FORBIDDEN', `Missing required permission: ${permission}`));
      return;
    }

    next();
  };
}
