import type { Request, Response } from 'express';

import { ApiResponse } from '../../lib/http-response.js';
import { viewerFromReq } from '../../lib/viewer.js';
import * as galleryService from './gallery.service.js';
import type {
  AlbumsQuery,
  CreateMemoryBody,
  CreatePhotoBody,
  SignUploadBody,
} from './gallery.schemas.js';

export async function listAlbums(req: Request, res: Response): Promise<void> {
  const albums = await galleryService.listAlbums(viewerFromReq(req), req.query as AlbumsQuery);
  ApiResponse.ok(res, { albums });
}

export async function listAlbumPhotos(req: Request, res: Response): Promise<void> {
  const photos = await galleryService.listAlbumPhotos(viewerFromReq(req), req.params.id as string);
  ApiResponse.ok(res, { photos });
}

export async function signUpload(req: Request, res: Response): Promise<void> {
  const signed = await galleryService.signUpload(viewerFromReq(req), req.body as SignUploadBody);
  ApiResponse.ok(res, signed);
}

export async function createPhoto(req: Request, res: Response): Promise<void> {
  const photo = await galleryService.createPhoto(viewerFromReq(req), req.body as CreatePhotoBody);
  ApiResponse.created(res, photo);
}

export async function listMemories(req: Request, res: Response): Promise<void> {
  const memories = await galleryService.listMemories(viewerFromReq(req));
  ApiResponse.ok(res, { memories });
}

export async function createMemory(req: Request, res: Response): Promise<void> {
  const memory = await galleryService.createMemory(
    viewerFromReq(req),
    req.body as CreateMemoryBody,
  );
  ApiResponse.created(res, memory);
}
