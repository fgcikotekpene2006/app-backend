import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as duesService from './dues.service.js';
import type { CreatePaymentBody } from './dues.schemas.js';

export function getDues(req: Request, _res: Response): void {
  duesService.getDues(viewerFromReq(req));
}

export function createPayment(req: Request, _res: Response): void {
  duesService.createPayment(viewerFromReq(req), req.body as CreatePaymentBody);
}
