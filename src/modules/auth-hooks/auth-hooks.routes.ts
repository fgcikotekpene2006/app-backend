import { Router, type NextFunction, type Request, type Response } from 'express';

import { env } from '../../config/env.js';
import { validate } from '../../middleware/validate.js';
import { handleAuthHook } from './auth-hooks.controller.js';
import { authHookBodySchema } from './auth-hooks.schemas.js';

export const authHooksRouter = Router();

function requireHookSecret(req: Request, res: Response, next: NextFunction): void {
  const header = req.header('authorization');
  if (header !== `Bearer ${env.AUTH_HOOK_SECRET}`) {
    res.status(401).json({ error: { http_code: 401, message: 'Invalid hook secret' } });
    return;
  }
  next();
}

// Express 5 forwards a rejected handler promise to error-handling
// middleware automatically, so handleAuthHook needs no manual try/catch.
authHooksRouter.post(
  '/',
  requireHookSecret,
  validate({ body: authHookBodySchema }),
  handleAuthHook,
);
