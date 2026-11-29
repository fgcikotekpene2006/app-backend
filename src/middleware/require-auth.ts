import type { NextFunction, Request, Response } from 'express';

import { verifySupabaseJwt } from '../lib/jwt.js';
import { HttpError } from '../lib/http-error.js';

const BEARER_PREFIX = 'Bearer ';

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.header('authorization');
  if (!header || !header.startsWith(BEARER_PREFIX)) {
    next(HttpError.unauthorized('Missing or malformed Authorization header'));
    return;
  }

  const token = header.slice(BEARER_PREFIX.length).trim();
  if (!token) {
    next(HttpError.unauthorized('Missing bearer token'));
    return;
  }

  try {
    const claims = await verifySupabaseJwt(token);
    req.auth = { userId: claims.sub, claims };
    next();
  } catch {
    next(HttpError.unauthorized('Invalid or expired token'));
  }
}
