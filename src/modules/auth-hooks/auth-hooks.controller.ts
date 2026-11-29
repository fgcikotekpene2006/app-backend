import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import type { AuthHookBody } from './auth-hooks.schemas.js';
import { buildClaims } from './auth-hooks.service.js';

export async function handleAuthHook(req: Request, res: Response): Promise<void> {
  const { user_id: userId, claims } = req.body as AuthHookBody;
  const nextClaims = await buildClaims(userId, claims);
  ApiResponse.ok(res, { claims: nextClaims });
}
