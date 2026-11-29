import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { HttpError } from '../lib/http-error.js';
import { logger } from '../lib/logger.js';

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    const body: ErrorBody = { error: { code: err.code, message: err.message, details: err.details } };
    if (err.status >= 500) {
      logger.error({ err, reqId: req.id }, 'request failed');
    }
    res.status(err.status).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorBody = {
      error: { code: 'BAD_REQUEST', message: 'Invalid request', details: err.issues },
    };
    res.status(400).json(body);
    return;
  }

  logger.error({ err, reqId: req.id }, 'unhandled error');
  const body: ErrorBody = { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } };
  res.status(500).json(body);
}
