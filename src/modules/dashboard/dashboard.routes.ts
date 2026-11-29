import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import * as dashboardController from './dashboard.controller.js';
import { dashboardResponseSchema } from './dashboard.schemas.js';

export const dashboardRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/dashboard',
  description:
    'Role-aware dashboard: counts, announcement, upcoming events, public ' +
    'activity. Staff with the approve permission additionally see a ' +
    'pendingMembershipRequests count, and finance staff a pendingPayments count.',
  tags: ['dashboard'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: dashboardResponseSchema } },
    },
  },
});
dashboardRouter.get('/dashboard', requirePermission('browse'), dashboardController.getDashboard);
