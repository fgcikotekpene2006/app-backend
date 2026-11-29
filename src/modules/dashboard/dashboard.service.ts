import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';

export function getDashboard(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /dashboard is not implemented yet');
}
