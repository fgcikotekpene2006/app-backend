import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as businessesService from './businesses.service.js';
import type {
  AddBusinessMediaBody,
  BusinessesQuery,
  CreateBusinessBody,
} from './businesses.schemas.js';

export function listBusinesses(req: Request, _res: Response): void {
  businessesService.listBusinesses(viewerFromReq(req), req.query as BusinessesQuery);
}

export function createBusiness(req: Request, _res: Response): void {
  businessesService.createBusiness(viewerFromReq(req), req.body as CreateBusinessBody);
}

export function addBusinessMedia(req: Request, _res: Response): void {
  businessesService.addBusinessMedia(
    viewerFromReq(req),
    req.params.id as string,
    req.body as AddBusinessMediaBody,
  );
}
