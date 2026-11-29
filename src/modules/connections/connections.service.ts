import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type { CreateConnectionBody, UpdateConnectionBody } from './connections.schemas.js';

export function listConnections(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /connections is not implemented yet');
}

export function createConnection(_viewer: Viewer, _body: CreateConnectionBody): never {
  throw HttpError.notImplemented('POST /connections is not implemented yet');
}

export function updateConnection(
  _viewer: Viewer,
  _otherUserId: string,
  _body: UpdateConnectionBody,
): never {
  throw HttpError.notImplemented('PATCH /connections/:id is not implemented yet');
}
