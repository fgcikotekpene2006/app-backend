import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import type { CreatePaymentBody } from './dues.schemas.js';

export function getDues(_viewer: Viewer): never {
  throw HttpError.notImplemented('GET /dues is not implemented yet');
}

export function createPayment(_viewer: Viewer, _body: CreatePaymentBody): never {
  throw HttpError.notImplemented('POST /payments is not implemented yet');
}
