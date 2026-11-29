import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type {
  AddBusinessMediaBody,
  BusinessesQuery,
  CreateBusinessBody,
} from './businesses.schemas.js';

export function listBusinesses(_viewer: Viewer, _query: BusinessesQuery): never {
  throw HttpError.notImplemented('GET /businesses is not implemented yet');
}

export function createBusiness(_viewer: Viewer, _body: CreateBusinessBody): never {
  throw HttpError.notImplemented('POST /businesses is not implemented yet');
}

export function addBusinessMedia(
  _viewer: Viewer,
  _businessId: string,
  _body: AddBusinessMediaBody,
): never {
  throw HttpError.notImplemented('POST /businesses/:id/media is not implemented yet');
}
