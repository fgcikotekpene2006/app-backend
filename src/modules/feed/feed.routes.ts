import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as feedController from './feed.controller.js';
import {
  createCommentBodySchema,
  createPostBodySchema,
  createReportBodySchema,
  feedQuerySchema,
  feedResponseSchema,
  postIdParamSchema,
} from './feed.schemas.js';

export const feedRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/feed',
  description:
    'Feed of posts, filterable by tab. The \'all\' tab is ranked ("for you"): ' +
    'pinned/official posts first, then people the viewer is connected to, ' +
    'then people with a similar profile (chapter, cohort, stream, arm, ' +
    'profession, city), with recency as the tiebreaker underneath that.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { query: feedQuerySchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: feedResponseSchema } } },
  },
});
feedRouter.get(
  '/feed',
  requirePermission('browse'),
  validate({ query: feedQuerySchema }),
  feedController.getFeed,
);

registry.registerPath({
  method: 'post',
  path: '/posts',
  description: 'Create a post.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createPostBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
feedRouter.post(
  '/posts',
  requirePermission('participate'),
  validate({ body: createPostBodySchema }),
  feedController.createPost,
);

registry.registerPath({
  method: 'post',
  path: '/posts/{id}/like',
  description: 'Like a post.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { params: postIdParamSchema },
  responses: { 501: { description: 'Not implemented' } },
});
feedRouter.post(
  '/posts/:id/like',
  requirePermission('participate'),
  validate({ params: postIdParamSchema }),
  feedController.likePost,
);

registry.registerPath({
  method: 'post',
  path: '/posts/{id}/comments',
  description: 'Comment on a post.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: {
    params: postIdParamSchema,
    body: { content: { 'application/json': { schema: createCommentBodySchema } } },
  },
  responses: { 501: { description: 'Not implemented' } },
});
feedRouter.post(
  '/posts/:id/comments',
  requirePermission('participate'),
  validate({ params: postIdParamSchema, body: createCommentBodySchema }),
  feedController.createComment,
);

registry.registerPath({
  method: 'post',
  path: '/reports',
  description: 'Report a post, comment, business or other member.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createReportBodySchema } } } },
  responses: { 501: { description: 'Not implemented' } },
});
feedRouter.post(
  '/reports',
  requirePermission('participate'),
  validate({ body: createReportBodySchema }),
  feedController.createReport,
);
