export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static notImplemented(message = 'Not implemented'): HttpError {
    return new HttpError(501, 'NOT_IMPLEMENTED', message);
  }

  static unauthorized(message = 'Unauthorized'): HttpError {
    return new HttpError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(code: string, message = 'Forbidden'): HttpError {
    return new HttpError(403, code, message);
  }

  static notFound(message = 'Not found'): HttpError {
    return new HttpError(404, 'NOT_FOUND', message);
  }

  static conflict(message = 'Conflict', details?: unknown): HttpError {
    return new HttpError(409, 'CONFLICT', message, details);
  }

  static badRequest(message = 'Bad request', details?: unknown): HttpError {
    return new HttpError(400, 'BAD_REQUEST', message, details);
  }
}
