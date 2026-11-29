import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as membersController from './members.controller.js';
import {
  listMembersQuerySchema,
  listMembersResponseSchema,
  memberIdParamSchema,
  memberSummarySchema,
} from './members.schemas.js';

export const membersRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/members',
  description: 'Search and list members, privacy-filtered for the viewer.',
  tags: ['members'],
  security: BEARER_AUTH,
  request: { query: listMembersQuerySchema },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: listMembersResponseSchema } },
    },
  },
});
membersRouter.get(
  '/members',
  requirePermission('browse'),
  validate({ query: listMembersQuerySchema }),
  membersController.listMembers,
);

registry.registerPath({
  method: 'get',
  path: '/members/{id}',
  description: 'Get a single member profile, privacy-filtered for the viewer.',
  tags: ['members'],
  security: BEARER_AUTH,
  request: { params: memberIdParamSchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: memberSummarySchema } } },
    404: { description: 'Not found' },
  },
});
membersRouter.get(
  '/members/:id',
  requirePermission('browse'),
  validate({ params: memberIdParamSchema }),
  membersController.getMember,
);
