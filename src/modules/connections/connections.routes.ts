import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as connectionsController from './connections.controller.js';
import {
  connectionIdParamSchema,
  createConnectionBodySchema,
  listConnectionsResponseSchema,
  updateConnectionBodySchema,
} from './connections.schemas.js';

export const connectionsRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/connections',
  description: "List the authenticated member's connections.",
  tags: ['connections'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: listConnectionsResponseSchema } },
    },
    501: { description: 'Not implemented' },
  },
});
connectionsRouter.get(
  '/connections',
  requirePermission('participate'),
  connectionsController.listConnections,
);

registry.registerPath({
  method: 'post',
  path: '/connections',
  description: 'Request a connection with another member.',
  tags: ['connections'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createConnectionBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
connectionsRouter.post(
  '/connections',
  requirePermission('participate'),
  validate({ body: createConnectionBodySchema }),
  connectionsController.createConnection,
);

registry.registerPath({
  method: 'patch',
  path: '/connections/{id}',
  description: 'Accept or decline a connection request.',
  tags: ['connections'],
  security: BEARER_AUTH,
  request: {
    params: connectionIdParamSchema,
    body: { content: { 'application/json': { schema: updateConnectionBodySchema } } },
  },
  responses: { 501: { description: 'Not implemented' } },
});
connectionsRouter.patch(
  '/connections/:id',
  requirePermission('participate'),
  validate({ params: connectionIdParamSchema, body: updateConnectionBodySchema }),
  connectionsController.updateConnection,
);
