import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as adminIdParamSchema };

export const reviewRequestBodySchema = registry.register(
  'ReviewMembershipRequestBody',
  z.object({
    decision: z.enum(['approved', 'rejected']),
    note: z.string().max(1000).optional(),
  }),
);
export type ReviewRequestBody = z.infer<typeof reviewRequestBodySchema>;

export const membershipRequestSchema = registry.register(
  'MembershipRequest',
  z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    status: z.enum(['pending', 'approved', 'rejected']),
    reviewedBy: z.string().uuid().nullable(),
    reviewedAt: z.string().datetime().nullable(),
    note: z.string().nullable(),
  }),
);

export const exportPaymentsResponseSchema = registry.register(
  'ExportPaymentsResponse',
  z.object({ jobId: z.string().nullable() }),
);

export const reviewBusinessBodySchema = registry.register(
  'ReviewBusinessBody',
  z.object({
    decision: z.enum(['approved', 'rejected']),
    note: z.string().max(1000).optional(),
  }),
);
export type ReviewBusinessBody = z.infer<typeof reviewBusinessBodySchema>;

export const businessReviewResultSchema = registry.register(
  'BusinessReviewResult',
  z.object({ id: z.string().uuid(), status: z.enum(['pending', 'approved', 'rejected']) }),
);
export type BusinessReviewResult = z.infer<typeof businessReviewResultSchema>;

export const reviewReportBodySchema = registry.register(
  'ReviewReportBody',
  z.object({
    decision: z.enum(['actioned', 'dismissed']),
    note: z.string().max(1000).optional(),
  }),
);
export type ReviewReportBody = z.infer<typeof reviewReportBodySchema>;

export const reportReviewResultSchema = registry.register(
  'ReportReviewResult',
  z.object({ id: z.string().uuid(), status: z.enum(['open', 'actioned', 'dismissed']) }),
);
export type ReportReviewResult = z.infer<typeof reportReviewResultSchema>;

export const paymentsQuerySchema = registry.register(
  'AdminPaymentsQuery',
  z.object({ status: z.enum(['pending', 'confirmed', 'rejected']).optional() }),
);
export type PaymentsQuery = z.infer<typeof paymentsQuerySchema>;

export const recordPaymentBodySchema = registry.register(
  'RecordPaymentBody',
  z.object({
    memberId: z.string().uuid(),
    duesItemId: z.string().uuid().optional(),
    amountKobo: z.string().regex(/^\d+$/),
    bankRef: z.string().min(1).max(100),
    paidOn: z.string().datetime().optional(),
  }),
);
export type RecordPaymentBody = z.infer<typeof recordPaymentBodySchema>;

export const reviewPaymentBodySchema = registry.register(
  'ReviewPaymentBody',
  z.object({ decision: z.enum(['confirmed', 'rejected']) }),
);
export type ReviewPaymentBody = z.infer<typeof reviewPaymentBodySchema>;

export const adminPaymentSchema = registry.register(
  'AdminPayment',
  z.object({
    id: z.string().uuid(),
    memberId: z.string().uuid(),
    amountKobo: z.string(),
    bankRef: z.string(),
    source: z.enum(['member', 'finance']),
    status: z.enum(['pending', 'confirmed', 'rejected']),
  }),
);
export type AdminPayment = z.infer<typeof adminPaymentSchema>;

export const adminPaymentsResponseSchema = registry.register(
  'AdminPaymentsResponse',
  z.object({ payments: z.array(adminPaymentSchema) }),
);

export const updateRolesBodySchema = registry.register(
  'UpdateRolesBody',
  z.object({
    userId: z.string().uuid(),
    roles: z.array(z.enum(['member', 'admin', 'finance', 'super'])),
  }),
);
export type UpdateRolesBody = z.infer<typeof updateRolesBodySchema>;

export const rolesResultSchema = registry.register(
  'RolesResult',
  z.object({
    userId: z.string().uuid(),
    roles: z.array(z.enum(['member', 'admin', 'finance', 'super'])),
  }),
);

export const putSettingBodySchema = registry.register(
  'PutSettingBody',
  z.object({ key: z.string().min(1).max(100), value: z.unknown() }),
);
export type PutSettingBody = z.infer<typeof putSettingBodySchema>;

export const settingsResponseSchema = registry.register(
  'SettingsResponse',
  z.object({ settings: z.record(z.unknown()) }),
);

export const auditQuerySchema = registry.register(
  'AuditQuery',
  z.object({ limit: z.coerce.number().int().min(1).max(500).default(100) }),
);
export type AuditQuery = z.infer<typeof auditQuerySchema>;

export const auditEntrySchema = registry.register(
  'AuditEntry',
  z.object({
    id: z.string().uuid(),
    actorId: z.string().uuid().nullable(),
    action: z.string(),
    entity: z.string(),
    entityId: z.string(),
    isPublic: z.boolean(),
    at: z.string().datetime(),
  }),
);

export const auditResponseSchema = registry.register(
  'AuditResponse',
  z.object({ entries: z.array(auditEntrySchema) }),
);
