import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import * as dashboardController from './dashboard.controller.js';
import { dashboardResponseSchema } from './dashboard.schemas.js';

export const dashboardRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/dashboard',
  description: 'Role-aware dashboard: counts, announcement, upcoming events, public activity.',
  tags: ['dashboard'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: dashboardResponseSchema } },
    },
    501: { description: 'Not implemented' },
  },
});
dashboardRouter.get('/dashboard', requirePermission('browse'), dashboardController.getDashboard);
