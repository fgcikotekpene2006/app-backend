import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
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
  ApiResponse.ok(res, request);
}

export async function reviewBusiness(req: Request, res: Response): Promise<void> {
  const result = await adminService.reviewBusiness(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewBusinessBody,
  );
  ApiResponse.ok(res, result);
}

export async function reviewReport(req: Request, res: Response): Promise<void> {
  const result = await adminService.reviewReport(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewReportBody,
  );
  ApiResponse.ok(res, result);
}

export async function listPayments(req: Request, res: Response): Promise<void> {
  const payments = await adminService.listPayments(req.query as PaymentsQuery);
  ApiResponse.ok(res, { payments });
}

export async function recordPayment(req: Request, res: Response): Promise<void> {
  const payment = await adminService.recordPayment(req.auth!.userId, req.body as RecordPaymentBody);
  ApiResponse.created(res, payment);
}

export async function updatePayment(req: Request, res: Response): Promise<void> {
  const payment = await adminService.reviewPayment(
    req.auth!.userId,
    req.params.id as string,
    req.body as ReviewPaymentBody,
  );
  ApiResponse.ok(res, payment);
}

export async function exportPayments(req: Request, res: Response): Promise<void> {
  const jobId = await adminService.enqueuePaymentsExport(req.auth!.userId);
  ApiResponse.accepted(res, { jobId });
}

export async function updateRoles(req: Request, res: Response): Promise<void> {
  const result = await adminService.updateRoles(req.auth!.userId, req.body as UpdateRolesBody);
  ApiResponse.ok(res, result);
}

export async function getSettings(_req: Request, res: Response): Promise<void> {
  const settings = await adminService.getSettings();
  ApiResponse.ok(res, { settings });
}

export async function putSettings(req: Request, res: Response): Promise<void> {
  const { key, value } = req.body as PutSettingBody;
  const settings = await adminService.putSetting(req.auth!.userId, key, value);
  ApiResponse.ok(res, { settings });
}

export async function getAudit(req: Request, res: Response): Promise<void> {
  const entries = await adminService.getAudit(req.query as unknown as AuditQuery);
  ApiResponse.ok(res, { entries });
}
