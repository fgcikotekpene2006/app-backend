import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import * as meService from './me.service.js';
import type { UpdateMeBody } from './me.schemas.js';

export async function getMe(req: Request, res: Response): Promise<void> {
  const profile = await meService.getMe(req.auth!.userId);
  ApiResponse.ok(res, profile);
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  const body = req.body as UpdateMeBody;
  const profile = await meService.updateMe(req.auth!.userId, body);
  ApiResponse.ok(res, profile);
}
