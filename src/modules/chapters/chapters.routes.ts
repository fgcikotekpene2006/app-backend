import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as chaptersController from './chapters.controller.js';
import {
  chapterIdParamSchema,
  chaptersResponseSchema,
  homeChapterBodySchema,
} from './chapters.schemas.js';

export const chaptersRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/chapters',
  description: 'List chapters.',
  tags: ['chapters'],
  security: BEARER_AUTH,
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: chaptersResponseSchema } } },
    501: { description: 'Not implemented' },
  },
});
chaptersRouter.get('/chapters', requirePermission('browse'), chaptersController.listChapters);

registry.registerPath({
  method: 'post',
  path: '/chapters/{id}/join',
  description: 'Join a chapter.',
  tags: ['chapters'],
  security: BEARER_AUTH,
  request: { params: chapterIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
chaptersRouter.post(
  '/chapters/:id/join',
  requirePermission('participate'),
  validate({ params: chapterIdParamSchema }),
  chaptersController.joinChapter,
);

registry.registerPath({
  method: 'delete',
  path: '/chapters/{id}/join',
  description: 'Leave a chapter.',
  tags: ['chapters'],
  security: BEARER_AUTH,
  request: { params: chapterIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
chaptersRouter.delete(
  '/chapters/:id/join',
  requirePermission('participate'),
  validate({ params: chapterIdParamSchema }),
  chaptersController.leaveChapter,
);

registry.registerPath({
  method: 'patch',
  path: '/me/home-chapter',
  description: "Set the authenticated member's home chapter.",
  tags: ['chapters'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: homeChapterBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
chaptersRouter.patch(
  '/me/home-chapter',
  requirePermission('participate'),
  validate({ body: homeChapterBodySchema }),
  chaptersController.setHomeChapter,
);
