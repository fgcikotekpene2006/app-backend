import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type {
  AlbumsQuery,
  CreateMemoryBody,
  CreatePhotoBody,
  SignUploadBody,
} from './gallery.schemas.js';

export function listAlbums(_viewer: Viewer, _query: AlbumsQuery): never {
  throw HttpError.notImplemented('GET /albums is not implemented yet');
}

export function listAlbumPhotos(_viewer: Viewer, _albumId: string): never {
  throw HttpError.notImplemented('GET /albums/:id/photos is not implemented yet');
}

export function signUpload(_viewer: Viewer, _body: SignUploadBody): never {
  throw HttpError.notImplemented('POST /uploads/sign is not implemented yet');
}

export function createPhoto(_viewer: Viewer, _body: CreatePhotoBody): never {
  throw HttpError.notImplemented('POST /photos is not implemented yet');
}

export function listMemories(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /memories is not implemented yet');
}

export function createMemory(_viewer: Viewer, _body: CreateMemoryBody): never {
  throw HttpError.notImplemented('POST /memories is not implemented yet');
}
