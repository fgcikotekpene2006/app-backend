import type { Response } from 'express';

import { HttpStatus } from './http-status.js';

/**
 * Thin, consistent wrappers around `res.status(...).json(...)` (and the
 * couple of non-JSON cases) so controllers never repeat a raw status
 * number — they call `ApiResponse.created(res, body)` instead of
 * `res.status(201).json(body)`.
 */
export class ApiResponse {
  static ok<T>(res: Response, body: T): void {
    res.status(HttpStatus.OK).json(body);
  }

  static created<T>(res: Response, body: T): void {
    res.status(HttpStatus.CREATED).json(body);
  }

  static accepted<T>(res: Response, body: T): void {
    res.status(HttpStatus.ACCEPTED).json(body);
  }

  static noContent(res: Response): void {
    res.status(HttpStatus.NO_CONTENT).end();
  }

  /** For a non-JSON body, e.g. the .ics calendar file. */
  static raw(
    res: Response,
    contentType: string,
    body: string,
    status: HttpStatus = HttpStatus.OK,
  ): void {
    res.status(status).type(contentType).send(body);
  }
}
