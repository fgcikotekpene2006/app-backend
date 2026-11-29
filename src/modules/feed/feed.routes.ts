import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as feedController from './feed.controller.js';
import {
  commentSchema,
  createCommentBodySchema,
  createPostBodySchema,
  createReportBodySchema,
  feedQuerySchema,
  feedResponseSchema,
  likePostResponseSchema,
  postIdParamSchema,
  postSchema,
  reportResultSchema,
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
  description:
    'Create a post. Posting kind "announcement" requires the publish ' +
    'permission — isOfficial is never client-set.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createPostBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: postSchema } } },
    400: { description: 'eventId does not reference an existing event' },
    403: { description: 'Not staff, cannot post an announcement' },
  },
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
  description:
    'Like a post. Idempotent — liking a post you already liked returns ' +
    '200 with the current like state instead of erroring.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: { params: postIdParamSchema },
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: likePostResponseSchema } },
    },
    404: { description: 'Post not found' },
  },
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
  description:
    'Comment on a post, or reply to another comment via parentId. Each ' +
    "call creates a new comment — this is not idempotent, so a client's " +
    'own retry logic must dedupe (e.g. disable the submit button) rather ' +
    'than relying on the server to.',
  tags: ['feed'],
  security: BEARER_AUTH,
  request: {
    params: postIdParamSchema,
    body: { content: { 'application/json': { schema: createCommentBodySchema } } },
  },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: commentSchema } } },
    400: { description: 'parentId does not reference a comment on this post' },
    404: { description: 'Post not found' },
  },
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
  responses: {
    201: {
      description: 'Created',
      content: { 'application/json': { schema: reportResultSchema } },
    },
  },
});
feedRouter.post(
  '/reports',
  requirePermission('participate'),
  validate({ body: createReportBodySchema }),
  feedController.createReport,
);
