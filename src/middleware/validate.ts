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

      if (key === 'body') {
        // req.body is a plain writable property set by express.json().
        req.body = result.data;
      } else {
        // Express 5 exposes req.query as a getter with no setter, so the
        // parsed/coerced values are written into the existing object
        // in place instead of replacing it.
        const target = req[key] as Record<string, unknown>;
        for (const existingKey of Object.keys(target)) {
          delete target[existingKey];
        }
        Object.assign(target, result.data);
      }
    }
    next();
  };
}
