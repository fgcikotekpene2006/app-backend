import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as duesService from './dues.service.js';
import type { CreatePaymentBody } from './dues.schemas.js';

export async function getDues(req: Request, res: Response): Promise<void> {
  const dues = await duesService.getDues(viewerFromReq(req));
  res.json(dues);
}

export async function createPayment(req: Request, res: Response): Promise<void> {
  const payment = await duesService.createPayment(
    viewerFromReq(req),
    req.body as CreatePaymentBody,
  );
  res.status(201).json(payment);
}
