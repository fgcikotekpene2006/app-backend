import type { NextFunction, Request, Response } from 'express';

import { HttpError } from '../lib/http-error.js';

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(HttpError.notFound(`No route for ${req.method} ${req.originalUrl}`));
}
