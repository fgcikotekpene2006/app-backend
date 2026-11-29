import type { Request, Response } from 'express';

import { HttpError } from '../../lib/http-error.js';
import * as adminService from './admin.service.js';
import type { ReviewRequestBody } from './admin.schemas.js';

export async function reviewMembershipRequest(req: Request, res: Response): Promise<void> {
  const request = await adminService.reviewMembershipRequest(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewRequestBody,
  );
  res.json(request);
}

export async function reviewBusiness(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('PATCH /admin/businesses/:id is not implemented yet');
}

export async function reviewReport(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('PATCH /admin/reports/:id is not implemented yet');
}

export async function listPayments(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('GET /admin/payments is not implemented yet');
}

export async function recordPayment(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('POST /admin/payments is not implemented yet');
}

export async function updatePayment(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('PATCH /admin/payments/:id is not implemented yet');
}

export async function exportPayments(req: Request, res: Response): Promise<void> {
  const jobId = await adminService.enqueuePaymentsExport(req.auth!.userId);
  res.status(202).json({ jobId });
}

export async function updateRoles(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('PATCH /admin/roles is not implemented yet');
}

export async function getSettings(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('GET /admin/settings is not implemented yet');
}

export async function putSettings(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('PUT /admin/settings is not implemented yet');
}

export async function getAudit(_req: Request, _res: Response): Promise<void> {
  throw HttpError.notImplemented('GET /admin/audit is not implemented yet');
}
