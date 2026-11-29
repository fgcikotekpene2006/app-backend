import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { HttpError } from '../lib/http-error.js';
import { HttpStatus } from '../lib/http-status.js';
import { logger } from '../lib/logger.js';
import { mapPrismaError } from '../lib/prisma-errors.js';

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

function sendHttpError(res: Response, req: Request, err: HttpError): void {
  const body: ErrorBody = {
    error: { code: err.code, message: err.message, details: err.details },
  };
  if (err.status >= HttpStatus.INTERNAL_SERVER_ERROR) {
    logger.error({ err, reqId: req.id }, 'request failed');
  }
  res.status(err.status).json(body);
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    sendHttpError(res, req, err);
    return;
  }

  // A route that let a raw Prisma error bubble up (a unique-constraint hit
  // not pre-checked in the service, a stale update/delete target, ...)
  // still renders as a meaningful 4xx instead of a generic 500.
  const prismaError = mapPrismaError(err);
  if (prismaError) {
    sendHttpError(res, req, prismaError);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorBody = {
      error: { code: 'BAD_REQUEST', message: 'Invalid request', details: err.issues },
    };
    res.status(HttpStatus.BAD_REQUEST).json(body);
    return;
  }

  logger.error({ err, reqId: req.id }, 'unhandled error');
  const body: ErrorBody = { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } };
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(body);
}
