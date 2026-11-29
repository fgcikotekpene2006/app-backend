import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import { viewerFromReq } from '../../lib/viewer.js';
import * as businessesService from './businesses.service.js';
import type {
  AddBusinessMediaBody,
  BusinessesQuery,
  CreateBusinessBody,
} from './businesses.schemas.js';

export async function listBusinesses(req: Request, res: Response): Promise<void> {
  const businesses = await businessesService.listBusinesses(
    viewerFromReq(req),
    req.query as BusinessesQuery,
  );
  ApiResponse.ok(res, { businesses });
}

export async function createBusiness(req: Request, res: Response): Promise<void> {
  const business = await businessesService.createBusiness(
    viewerFromReq(req),
    req.body as CreateBusinessBody,
  );
  ApiResponse.created(res, business);
}

export async function addBusinessMedia(req: Request, res: Response): Promise<void> {
  const media = await businessesService.addBusinessMedia(
    viewerFromReq(req),
    req.params.id as string,
    req.body as AddBusinessMediaBody,
  );
  ApiResponse.created(res, media);
}
