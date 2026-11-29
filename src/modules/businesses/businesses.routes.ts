import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as businessesController from './businesses.controller.js';
import {
  addBusinessMediaBodySchema,
  businessIdParamSchema,
  businessesQuerySchema,
  businessesResponseSchema,
  businessMediaSchema,
  businessSchema,
  createBusinessBodySchema,
} from './businesses.schemas.js';

export const businessesRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/businesses',
  description: 'List approved businesses, optionally filtered by category.',
  tags: ['businesses'],
  security: BEARER_AUTH,
  request: { query: businessesQuerySchema },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: businessesResponseSchema } },
    },
  },
});
businessesRouter.get(
  '/businesses',
  requirePermission('browse'),
  validate({ query: businessesQuerySchema }),
  businessesController.listBusinesses,
);

registry.registerPath({
  method: 'post',
  path: '/businesses',
  description: 'List a business for review (status starts pending).',
  tags: ['businesses'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createBusinessBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: businessSchema } } },
  },
});
businessesRouter.post(
  '/businesses',
  requirePermission('participate'),
  validate({ body: createBusinessBodySchema }),
  businessesController.createBusiness,
);

registry.registerPath({
  method: 'post',
  path: '/businesses/{id}/media',
  description: 'Attach media to a business listing (owner or staff only).',
  tags: ['businesses'],
  security: BEARER_AUTH,
  request: {
    params: businessIdParamSchema,
    body: { content: { 'application/json': { schema: addBusinessMediaBodySchema } } },
  },
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: businessMediaSchema } },
    },
    403: { description: 'Not the owner and not staff' },
    404: { description: 'Business not found' },
  },
});
businessesRouter.post(
  '/businesses/:id/media',
  requirePermission('participate'),
  validate({ params: businessIdParamSchema, body: addBusinessMediaBodySchema }),
  businessesController.addBusinessMedia,
);
