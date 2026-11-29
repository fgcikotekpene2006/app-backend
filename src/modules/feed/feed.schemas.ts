import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as postIdParamSchema };

export const feedQuerySchema = registry.register(
  'FeedQuery',
  z.object({ tab: z.enum(['all', 'events', 'news']).default('all') }),
);
export type FeedQuery = z.infer<typeof feedQuerySchema>;

export const createPostBodySchema = registry.register(
  'CreatePostBody',
  z.object({
    kind: z.enum(['announcement', 'memory', 'event', 'update', 'opportunity']),
    body: z.string().min(1).max(5000),
    eventId: z.string().uuid().optional(),
  }),
);
export type CreatePostBody = z.infer<typeof createPostBodySchema>;

export const createCommentBodySchema = registry.register(
  'CreateCommentBody',
  z.object({ body: z.string().min(1).max(2000), parentId: z.string().uuid().optional() }),
);
export type CreateCommentBody = z.infer<typeof createCommentBodySchema>;

export const createReportBodySchema = registry.register(
  'CreateReportBody',
  z.object({
    targetType: z.string().min(1).max(50),
    targetId: z.string().min(1).max(100),
    reason: z.string().min(1).max(200),
    details: z.string().max(2000).optional(),
  }),
);
export type CreateReportBody = z.infer<typeof createReportBodySchema>;

export const postSchema = registry.register(
  'Post',
  z.object({
    id: z.string().uuid(),
    authorId: z.string().uuid(),
    kind: z.enum(['announcement', 'memory', 'event', 'update', 'opportunity']),
    body: z.string(),
    isOfficial: z.boolean(),
    isPinned: z.boolean(),
  }),
);
export type Post = z.infer<typeof postSchema>;

export const feedResponseSchema = registry.register(
  'FeedResponse',
  z.object({ posts: z.array(postSchema) }),
);

export const likePostResponseSchema = registry.register(
  'LikePostResponse',
  z.object({ postId: z.string().uuid(), liked: z.literal(true), likesCount: z.number().int() }),
);

export const commentSchema = registry.register(
  'Comment',
  z.object({
    id: z.string().uuid(),
    postId: z.string().uuid(),
    authorId: z.string().uuid(),
    parentId: z.string().uuid().nullable(),
    body: z.string(),
  }),
);

export const reportResultSchema = registry.register(
  'ReportResult',
  z.object({
    id: z.string().uuid(),
    targetType: z.string(),
    targetId: z.string(),
    status: z.enum(['open', 'actioned', 'dismissed']),
  }),
);
export type ReportResult = z.infer<typeof reportResultSchema>;
