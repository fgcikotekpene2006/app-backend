import { Router } from 'express';

import { BEARER_AUTH, registry } from '../../lib/openapi.js';
import { requirePermission } from '../../middleware/require-permission.js';
import { validate } from '../../middleware/validate.js';
import * as galleryController from './gallery.controller.js';
import {
  albumIdParamSchema,
  albumsQuerySchema,
  albumsResponseSchema,
  createMemoryBodySchema,
  createPhotoBodySchema,
  memoriesResponseSchema,
  memorySchema,
  photoSchema,
  photosResponseSchema,
  signedUploadSchema,
  signUploadBodySchema,
} from './gallery.schemas.js';

export const galleryRouter = Router();

registry.registerPath({
  method: 'get',
  path: '/albums',
  description: 'List photo albums, grouped by event, year or set.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  request: { query: albumsQuerySchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: albumsResponseSchema } } },
  },
});
galleryRouter.get(
  '/albums',
  requirePermission('browse'),
  validate({ query: albumsQuerySchema }),
  galleryController.listAlbums,
);

registry.registerPath({
  method: 'get',
  path: '/albums/{id}/photos',
  description: 'List photos in an album.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  request: { params: albumIdParamSchema },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: photosResponseSchema } } },
    404: { description: 'Album not found' },
  },
});
galleryRouter.get(
  '/albums/:id/photos',
  requirePermission('browse'),
  validate({ params: albumIdParamSchema }),
  galleryController.listAlbumPhotos,
);

registry.registerPath({
  method: 'post',
  path: '/uploads/sign',
  description:
    'Get a signed upload URL for Supabase Storage. The storage path is ' +
    "server-generated and namespaced under the caller's own id — the " +
    "`path` in the request body is only a filename hint, it's never used " +
    'as-is.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: signUploadBodySchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: signedUploadSchema } } },
  },
});
galleryRouter.post(
  '/uploads/sign',
  requirePermission('participate'),
  validate({ body: signUploadBodySchema }),
  galleryController.signUpload,
);

registry.registerPath({
  method: 'post',
  path: '/photos',
  description: 'Attach an uploaded photo to an album.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createPhotoBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: photoSchema } } },
    404: { description: 'Album not found' },
  },
});
galleryRouter.post(
  '/photos',
  requirePermission('participate'),
  validate({ body: createPhotoBodySchema }),
  galleryController.createPhoto,
);

registry.registerPath({
  method: 'get',
  path: '/memories',
  description: 'List shared memories.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: memoriesResponseSchema } },
    },
  },
});
galleryRouter.get('/memories', requirePermission('browse'), galleryController.listMemories);

registry.registerPath({
  method: 'post',
  path: '/memories',
  description: 'Share a memory.',
  tags: ['gallery'],
  security: BEARER_AUTH,
  request: { body: { content: { 'application/json': { schema: createMemoryBodySchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: memorySchema } } },
  },
});
galleryRouter.post(
  '/memories',
  requirePermission('participate'),
  validate({ body: createMemoryBodySchema }),
  galleryController.createMemory,
);
