import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type {
  CreateCommentBody,
  CreatePostBody,
  CreateReportBody,
  FeedQuery,
} from './feed.schemas.js';

export function getFeed(_viewer: Viewer, _query: FeedQuery): never {
  throw HttpError.notImplemented('GET /feed is not implemented yet');
}

export function createPost(_viewer: Viewer, _body: CreatePostBody): never {
  throw HttpError.notImplemented('POST /posts is not implemented yet');
}

export function likePost(_viewer: Viewer, _postId: string): never {
  throw HttpError.notImplemented('POST /posts/:id/like is not implemented yet');
}

export function createComment(_viewer: Viewer, _postId: string, _body: CreateCommentBody): never {
  throw HttpError.notImplemented('POST /posts/:id/comments is not implemented yet');
}

export function createReport(_viewer: Viewer, _body: CreateReportBody): never {
  throw HttpError.notImplemented('POST /reports is not implemented yet');
}
