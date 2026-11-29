import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as duesController from './dues.controller.js';
import { createPaymentBodySchema, duesResponseSchema } from './dues.schemas.js';

export const duesRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/dues',
  description: "The authenticated member's own dues items and payment history.",
  tags: ['dues'],
  security: BEARER_AUTH,
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: duesResponseSchema } } },
    501: { description: 'Not implemented' },
  },
});
duesRouter.get('/dues', requirePermission('own_dues'), duesController.getDues);

registry.registerPath({
  method: 'post',
  path: '/payments',
  description: 'Record a self-reported payment (status starts pending).',
  tags: ['dues'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createPaymentBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
duesRouter.post(
  '/payments',
  requirePermission('own_dues'),
  validate({ body: createPaymentBodySchema }),
  duesController.createPayment,
);
