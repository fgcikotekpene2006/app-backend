import { HttpStatus } from './http-status.js';

export class HttpError extends Error {
  readonly status: HttpStatus;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: HttpStatus, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static notImplemented(message = 'Not implemented'): HttpError {
    return new HttpError(HttpStatus.NOT_IMPLEMENTED, 'NOT_IMPLEMENTED', message);
  }

  static unauthorized(message = 'Unauthorized'): HttpError {
    return new HttpError(HttpStatus.UNAUTHORIZED, 'UNAUTHORIZED', message);
  }

  static forbidden(code: string, message = 'Forbidden'): HttpError {
    return new HttpError(HttpStatus.FORBIDDEN, code, message);
  }

  static notFound(message = 'Not found'): HttpError {
    return new HttpError(HttpStatus.NOT_FOUND, 'NOT_FOUND', message);
  }

  static conflict(message = 'Conflict', details?: unknown): HttpError {
    return new HttpError(HttpStatus.CONFLICT, 'CONFLICT', message, details);
  }

  static badRequest(message = 'Bad request', details?: unknown): HttpError {
    return new HttpError(HttpStatus.BAD_REQUEST, 'BAD_REQUEST', message, details);
  }
}
