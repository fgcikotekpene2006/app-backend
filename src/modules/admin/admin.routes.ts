import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as adminController from './admin.controller.js';
import {
  adminIdParamSchema,
  exportPaymentsResponseSchema,
  membershipRequestSchema,
  reviewRequestBodySchema,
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
  description: 'Approve or reject a business listing.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { params: adminIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.patch(
  '/admin/businesses/:id',
  requirePermission('approve'),
  validate({ params: adminIdParamSchema }),
  adminController.reviewBusiness,
);

registry.registerPath({
  method: 'patch',
  path: '/admin/reports/{id}',
  description: 'Action or dismiss a report.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { params: adminIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.patch(
  '/admin/reports/:id',
  requirePermission('moderate'),
  validate({ params: adminIdParamSchema }),
  adminController.reviewReport,
);

registry.registerPath({
  method: 'get',
  path: '/admin/payments',
  description: 'List payments for finance review.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.get('/admin/payments', requirePermission('finance'), adminController.listPayments);

registry.registerPath({
  method: 'post',
  path: '/admin/payments',
  description: 'Record a payment on behalf of a member.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.post('/admin/payments', requirePermission('finance'), adminController.recordPayment);

registry.registerPath({
  method: 'patch',
  path: '/admin/payments/{id}',
  description: 'Confirm or reject a payment.',
  tags: ['admin'],
  security: BEARER_AUTH,
  request: { params: adminIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.patch(
  '/admin/payments/:id',
  requirePermission('finance'),
  validate({ params: adminIdParamSchema }),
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
  description: "Grant or revoke a member's roles.",
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.patch('/admin/roles', requirePermission('roles_settings'), adminController.updateRoles);

registry.registerPath({
  method: 'get',
  path: '/admin/settings',
  description: 'Get application settings.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.get(
  '/admin/settings',
  requirePermission('roles_settings'),
  adminController.getSettings,
);

registry.registerPath({
  method: 'put',
  path: '/admin/settings',
  description: 'Replace application settings.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.put(
  '/admin/settings',
  requirePermission('roles_settings'),
  adminController.putSettings,
);

registry.registerPath({
  method: 'get',
  path: '/admin/audit',
  description: 'List activity_log entries.',
  tags: ['admin'],
  security: BEARER_AUTH,
  responses: { 501: { description: 'Not implemented' } },
});
adminRouter.get('/admin/audit', requirePermission('audit_read'), adminController.getAudit);
