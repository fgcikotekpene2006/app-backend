import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import {
  createMemory,
  createPhoto,
  listAlbumPhotos,
  listAlbums,
  listMemories,
  signUpload,
} from './gallery.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('gallery.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listAlbums(viewer, { group: 'event' })).toThrow(HttpError);
    expect(() => listAlbumPhotos(viewer, 'a1')).toThrow(HttpError);
    expect(() => signUpload(viewer, { bucket: 'photos', path: 'x.jpg' })).toThrow(HttpError);
    expect(() => createPhoto(viewer, { albumId: 'a1', storagePath: 'x.jpg' })).toThrow(HttpError);
    expect(() => listMemories(viewer)).toThrow(HttpError);
    expect(() => createMemory(viewer, { body: 'hi' })).toThrow(HttpError);
  });
});
