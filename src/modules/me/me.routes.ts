import { Router } from 'express';

import { validate } from '../../middleware/validate.js';
import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import * as meController from './me.controller.js';
import { meProfileSchema, updateMeBodySchema } from './me.schemas.js';

export const meRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/me',
  description: "Get the authenticated member's own profile.",
  tags: ['me'],
  security: BEARER_AUTH,
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: meProfileSchema } } },
  },
});
// No requirePermission here, deliberately: own-profile access is identity-based,
// not role-gated, and a pending member must be able to reach this route (the
// loadMember pending-gate special-cases GET /me for exactly this reason).
meRouter.get('/me', meController.getMe);

registry.registerPath({
  method: 'patch',
  path: '/me',
  description: "Update the authenticated member's profile fields and visibility.",
  tags: ['me'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: updateMeBodySchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: meProfileSchema } } },
  },
});
// Same reasoning as GET /me above: no requirePermission, identity-based access.
meRouter.patch('/me', validate({ body: updateMeBodySchema }), meController.updateMe);
