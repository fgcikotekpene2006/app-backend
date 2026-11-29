import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as connectionsController from './connections.controller.js';
import {
  connectionIdParamSchema,
  connectionSchema,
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
  description:
    'Request a connection with another member. Idempotent — requesting a ' +
    'relationship that already exists (in either direction) returns its ' +
    'current state instead of erroring.',
  tags: ['connections'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createConnectionBodySchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: connectionSchema } } },
    400: { description: 'Cannot connect with yourself' },
    404: { description: 'Target member not found' },
  },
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
  description:
    'Accept or decline a connection request sent *to* the viewer by :id. ' +
    'Replaying the same decision on an already-decided request is ' +
    'idempotent; a conflicting decision is a 409.',
  tags: ['connections'],
  security: BEARER_AUTH,
  request: {
    params: connectionIdParamSchema,
    body: { content: { 'application/json': { schema: updateConnectionBodySchema } } },
  },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: connectionSchema } } },
    404: { description: 'No pending connection request from that member' },
    409: { description: 'Conflicting decision on an already-decided request' },
  },
});
connectionsRouter.patch(
  '/connections/:id',
  requirePermission('participate'),
  validate({ params: connectionIdParamSchema, body: updateConnectionBodySchema }),
  connectionsController.updateConnection,
);
