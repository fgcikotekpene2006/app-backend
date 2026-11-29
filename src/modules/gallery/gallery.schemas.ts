import { z } from 'zod';

import { registry } from '../../lib/openapi.js';
import { idParamSchema } from '../../lib/schemas.js';

export { idParamSchema as albumIdParamSchema };

export const albumsQuerySchema = registry.register(
  'AlbumsQuery',
  z.object({ group: z.enum(['event', 'year', 'set']).default('event') }),
);
export type AlbumsQuery = z.infer<typeof albumsQuerySchema>;

export const signUploadBodySchema = registry.register(
  'SignUploadBody',
  z.object({
    bucket: z.enum(['photos', 'avatars', 'business-media', 'receipts']),
    path: z.string().min(1).max(500),
  }),
);
export type SignUploadBody = z.infer<typeof signUploadBodySchema>;

export const createPhotoBodySchema = registry.register(
  'CreatePhotoBody',
  z.object({
    albumId: z.string().uuid(),
    storagePath: z.string().min(1).max(500),
    caption: z.string().max(500).optional(),
    takenYear: z.number().int().optional(),
    classSet: z.string().max(100).optional(),
  }),
);
export type CreatePhotoBody = z.infer<typeof createPhotoBodySchema>;

export const createMemoryBodySchema = registry.register(
  'CreateMemoryBody',
  z.object({ body: z.string().min(1).max(2000) }),
);
export type CreateMemoryBody = z.infer<typeof createMemoryBodySchema>;

export const albumSchema = registry.register(
  'Album',
  z.object({
    id: z.string().uuid(),
    title: z.string(),
    category: z.enum(['school_days', 'reunions', 'projects']),
  }),
);

export const albumsResponseSchema = registry.register(
  'AlbumsResponse',
  z.object({ albums: z.array(albumSchema) }),
);
