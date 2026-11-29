import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodSchema } from 'zod';

import { HttpError } from '../lib/http-error.js';

export interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    for (const [key, schema] of Object.entries(schemas) as Array<
      [keyof ValidationSchemas, ZodSchema | undefined]
    >) {
      if (!schema) continue;

      const result = schema.safeParse(req[key]);
      if (!result.success) {
        next(
          HttpError.badRequest(`Invalid request ${key}`, {
            issues: result.error.issues,
          }),
        );
        return;
      }
      req[key] = result.data;
    }
    next();
  };
}
