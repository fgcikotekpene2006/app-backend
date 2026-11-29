import type { Request, Response } from 'express';

import * as adminService from './admin.service.js';
import type {
  AuditQuery,
  PaymentsQuery,
  PutSettingBody,
  RecordPaymentBody,
  ReviewBusinessBody,
  ReviewPaymentBody,
  ReviewReportBody,
  ReviewRequestBody,
  UpdateRolesBody,
} from './admin.schemas.js';

export async function reviewMembershipRequest(req: Request, res: Response): Promise<void> {
  const request = await adminService.reviewMembershipRequest(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewRequestBody,
  );
  res.json(request);
}

export async function reviewBusiness(req: Request, res: Response): Promise<void> {
  const result = await adminService.reviewBusiness(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewBusinessBody,
  );
  res.json(result);
}

export async function reviewReport(req: Request, res: Response): Promise<void> {
  const result = await adminService.reviewReport(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewReportBody,
  );
  res.json(result);
}

export async function listPayments(req: Request, res: Response): Promise<void> {
  const payments = await adminService.listPayments(req.query as PaymentsQuery);
  res.json({ payments });
}

export async function recordPayment(req: Request, res: Response): Promise<void> {
  const payment = await adminService.recordPayment(req.auth!.userId, req.body as RecordPaymentBody);
  res.status(201).json(payment);
}

export async function updatePayment(req: Request, res: Response): Promise<void> {
  const payment = await adminService.reviewPayment(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewPaymentBody,
  );
  res.json(payment);
}

export async function exportPayments(req: Request, res: Response): Promise<void> {
  const jobId = await adminService.enqueuePaymentsExport(req.auth!.userId);
  res.status(202).json({ jobId });
}

export async function updateRoles(req: Request, res: Response): Promise<void> {
  const result = await adminService.updateRoles(req.auth!.userId, req.body as UpdateRolesBody);
  res.json(result);
}

export async function getSettings(_req: Request, res: Response): Promise<void> {
  const settings = await adminService.getSettings();
  res.json({ settings });
}

export async function putSettings(req: Request, res: Response): Promise<void> {
  const { key, value } = req.body as PutSettingBody;
  const settings = await adminService.putSetting(req.auth!.userId, key, value);
  res.json({ settings });
}

export async function getAudit(req: Request, res: Response): Promise<void> {
  const entries = await adminService.getAudit(req.query as unknown as AuditQuery);
  res.json({ entries });
}
