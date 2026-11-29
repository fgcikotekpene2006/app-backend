import { randomUUID } from 'node:crypto';

import { cached } from '../../lib/cache.js';
import { createSignedUploadUrl } from '../../lib/supabase-admin.js';
import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as galleryRepository from './gallery.repository.js';
import type {
  Album,
  AlbumsQuery,
  CreateMemoryBody,
  CreatePhotoBody,
  Memory,
  Photo,
  SignedUpload,
  SignUploadBody,
} from './gallery.schemas.js';

const GALLERY_CACHE_TTL_SECONDS = 30;

function shapeAlbum(album: { id: string; title: string; category: string }): Album {
  return { id: album.id, title: album.title, category: album.category as Album['category'] };
}

export async function listAlbums(_viewer: Viewer, query: AlbumsQuery): Promise<Album[]> {
  const albums = await cached(`albums:${query.group}`, GALLERY_CACHE_TTL_SECONDS, () =>
    galleryRepository.findAlbums(query.group),
  );
  return albums.map(shapeAlbum);
}

function shapePhoto(photo: {
  id: string;
  albumId: string;
  storagePath: string;
  caption: string | null;
}): Photo {
  return {
    id: photo.id,
    albumId: photo.albumId,
    storagePath: photo.storagePath,
    caption: photo.caption,
  };
}

export async function listAlbumPhotos(_viewer: Viewer, albumId: string): Promise<Photo[]> {
  const album = await galleryRepository.findAlbumById(albumId);
  if (!album) {
    throw HttpError.notFound('Album not found');
  }
  const photos = await galleryRepository.findPhotosByAlbum(albumId);
  return photos.map(shapePhoto);
}

/**
 * The storage path is never taken from the client as-is — it's
 * server-generated and namespaced under the uploader's own id, so one
 * member can't guess or overwrite another member's object by choosing
 * the same filename.
 */
function sanitizeFilename(input: string): string {
  const basename = input.split('/').pop() ?? input;
  return basename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100);
}

export async function signUpload(viewer: Viewer, body: SignUploadBody): Promise<SignedUpload> {
  const path = `${viewer.id}/${randomUUID()}-${sanitizeFilename(body.path)}`;
  const signed = await createSignedUploadUrl(body.bucket, path);
  return { signedUrl: signed.signedUrl, token: signed.token, path: signed.path };
}

export async function createPhoto(viewer: Viewer, body: CreatePhotoBody): Promise<Photo> {
  const album = await galleryRepository.findAlbumById(body.albumId);
  if (!album) {
    throw HttpError.notFound('Album not found');
  }

  const photo = await galleryRepository.createPhoto({
    albumId: body.albumId,
    uploadedBy: viewer.id,
    storagePath: body.storagePath,
    caption: body.caption ?? null,
    takenYear: body.takenYear ?? null,
    classSet: body.classSet ?? null,
  });
  return shapePhoto(photo);
}

function shapeMemory(post: { id: string; body: string; createdAt: Date }): Memory {
  return { id: post.id, body: post.body, createdAt: post.createdAt.toISOString() };
}

export async function listMemories(_viewer: Viewer): Promise<Memory[]> {
  const posts = await cached('memories:all', GALLERY_CACHE_TTL_SECONDS, () =>
    galleryRepository.findMemories(),
  );
  return posts.map(shapeMemory);
}

export async function createMemory(viewer: Viewer, body: CreateMemoryBody): Promise<Memory> {
  const post = await galleryRepository.createMemory(viewer.id, body.body);
  return shapeMemory(post);
}
