import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type { HomeChapterBody } from './chapters.schemas.js';

export function listChapters(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /chapters is not implemented yet');
}

export function joinChapter(_viewer: Viewer, _chapterId: string): never {
  throw HttpError.notImplemented('POST /chapters/:id/join is not implemented yet');
}

export function leaveChapter(_viewer: Viewer, _chapterId: string): never {
  throw HttpError.notImplemented('DELETE /chapters/:id/join is not implemented yet');
}

export function setHomeChapter(_viewer: Viewer, _body: HomeChapterBody): never {
  throw HttpError.notImplemented('PATCH /me/home-chapter is not implemented yet');
}
