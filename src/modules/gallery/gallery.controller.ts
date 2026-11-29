import type { Request, Response } from 'express';

import { viewerFromReq } from '../../lib/viewer.js';
import * as galleryService from './gallery.service.js';
import type {
  AlbumsQuery,
  CreateMemoryBody,
  CreatePhotoBody,
  SignUploadBody,
} from './gallery.schemas.js';

export function listAlbums(req: Request, _res: Response): void {
  galleryService.listAlbums(viewerFromReq(req), req.query as AlbumsQuery);
}

export function listAlbumPhotos(req: Request, _res: Response): void {
  galleryService.listAlbumPhotos(viewerFromReq(req), req.params.id as string);
}

export function signUpload(req: Request, _res: Response): void {
  galleryService.signUpload(viewerFromReq(req), req.body as SignUploadBody);
}

export function createPhoto(req: Request, _res: Response): void {
  galleryService.createPhoto(viewerFromReq(req), req.body as CreatePhotoBody);
}

export function listMemories(req: Request, _res: Response): void {
  galleryService.listMemories(viewerFromReq(req));
}

export function createMemory(req: Request, _res: Response): void {
  galleryService.createMemory(viewerFromReq(req), req.body as CreateMemoryBody);
}
