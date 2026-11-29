import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as adminController from './admin.controller.js';
import {
  adminIdParamSchema,
  adminPaymentSchema,
  adminPaymentsResponseSchema,
  auditQuerySchema,
  auditResponseSchema,
  businessReviewResultSchema,
  exportPaymentsResponseSchema,
  membershipRequestSchema,
  paymentsQuerySchema,
  putSettingBodySchema,
  recordPaymentBodySchema,
  reportReviewResultSchema,
  reviewBusinessBodySchema,
  reviewPaymentBodySchema,
  reviewReportBodySchema,
  reviewRequestBodySchema,
  rolesResultSchema,
  settingsResponseSchema,
  updateRolesBodySchema,
} from './admin.schemas.js';

export const adminRouter = Router();

registry.registerPath({
  method: 'patch',
  path: '/admin/requests/{id}',
  description: 'Approve or reject a membership request.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: {
    params: adminIdParamSchema,
    body: { content: { 'application/json': { schema: reviewRequestBodySchema } } },
  },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: membershipRequestSchema } },
    },
  },
});
adminRouter.patch(
  '/admin/requests/:id',
  requirePermission('approve'),
  validate({ params: adminIdParamSchema, body: reviewRequestBodySchema }),
  adminController.reviewMembershipRequest,
);

registry.registerPath({
  method: 'patch',
  path: '/admin/businesses/{id}',
  description:
    'Approve or reject a business listing. Replaying the same decision ' +
    'is idempotent; a conflicting decision is a 409.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: {
    params: adminIdParamSchema,
    body: { content: { 'application/json': { schema: reviewBusinessBodySchema } } },
  },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: businessReviewResultSchema } },
    },
    404: { description: 'Business not found' },
    409: { description: 'Conflicting decision on an already-reviewed business' },
  },
});
adminRouter.patch(
  '/admin/businesses/:id',
  requirePermission('approve'),
  validate({ params: adminIdParamSchema, body: reviewBusinessBodySchema }),
  adminController.reviewBusiness,
);

registry.registerPath({
  method: 'patch',
  path: '/admin/reports/{id}',
  description:
    'Action or dismiss a report. Replaying the same decision is ' +
    'idempotent; a conflicting decision is a 409.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: {
    params: adminIdParamSchema,
    body: { content: { 'application/json': { schema: reviewReportBodySchema } } },
  },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: reportReviewResultSchema } },
    },
    404: { description: 'Report not found' },
    409: { description: 'Conflicting decision on an already-reviewed report' },
  },
});
adminRouter.patch(
  '/admin/reports/:id',
  requirePermission('moderate'),
  validate({ params: adminIdParamSchema, body: reviewReportBodySchema }),
  adminController.reviewReport,
);

registry.registerPath({
  method: 'get',
  path: '/admin/payments',
  description: 'List payments for finance review, optionally filtered by status.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { query: paymentsQuerySchema },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: adminPaymentsResponseSchema } },
    },
  },
});
adminRouter.get(
  '/admin/payments',
  requirePermission('finance'),
  validate({ query: paymentsQuerySchema }),
  adminController.listPayments,
);

registry.registerPath({
  method: 'post',
  path: '/admin/payments',
  description:
    'Record a payment on behalf of a member (status is confirmed ' +
    'immediately — finance is recording an already-verified payment). ' +
    'bankRef is unique: a duplicate is a 409, not a 500.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: recordPaymentBodySchema } } } },
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: adminPaymentSchema } },
    },
    409: { description: 'bankRef already used by another payment' },
  },
});
adminRouter.post(
  '/admin/payments',
  requirePermission('finance'),
  validate({ body: recordPaymentBodySchema }),
  adminController.recordPayment,
);

registry.registerPath({
  method: 'patch',
  path: '/admin/payments/{id}',
  description:
    'Confirm or reject a pending payment. Replaying the same decision is ' +
    'idempotent; a conflicting decision is a 409. Confirming emails the member.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: {
    params: adminIdParamSchema,
    body: { content: { 'application/json': { schema: reviewPaymentBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: adminPaymentSchema } } },
    404: { description: 'Payment not found' },
    409: { description: 'Conflicting decision on an already-reviewed payment' },
  },
});
adminRouter.patch(
  '/admin/payments/:id',
  requirePermission('finance'),
  validate({ params: adminIdParamSchema, body: reviewPaymentBodySchema }),
  adminController.updatePayment,
);

registry.registerPath({
  method: 'get',
  path: '/admin/payments/export',
  description: 'Enqueue a payments export job; the signed download link is emailed on completion.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: {
    202: {
      description: 'Accepted',
      content: { 'application/json': { schema: exportPaymentsResponseSchema } },
    },
  },
});
adminRouter.get(
  '/admin/payments/export',
  requirePermission('finance'),
  adminController.exportPayments,
);

registry.registerPath({
  method: 'patch',
  path: '/admin/roles',
  description: "Replace a member's role set.",
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: updateRolesBodySchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: rolesResultSchema } } },
  },
});
adminRouter.patch(
  '/admin/roles',
  requirePermission('roles_settings'),
  validate({ body: updateRolesBodySchema }),
  adminController.updateRoles,
);

registry.registerPath({
  method: 'get',
  path: '/admin/settings',
  description: 'Get application settings.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: settingsResponseSchema } } },
  },
});
adminRouter.get(
  '/admin/settings',
  requirePermission('roles_settings'),
  adminController.getSettings,
);

registry.registerPath({
  method: 'put',
  path: '/admin/settings',
  description: 'Upsert a single application setting.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: putSettingBodySchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: settingsResponseSchema } } },
  },
});
adminRouter.put(
  '/admin/settings',
  requirePermission('roles_settings'),
  validate({ body: putSettingBodySchema }),
  adminController.putSettings,
);

registry.registerPath({
  method: 'get',
  path: '/admin/audit',
  description: 'List activity_log entries, most recent first.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { query: auditQuerySchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: auditResponseSchema } } },
  },
});
adminRouter.get(
  '/admin/audit',
  requirePermission('audit_read'),
  validate({ query: auditQuerySchema }),
  adminController.getAudit,
);
